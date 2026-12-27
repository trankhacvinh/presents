// Tạo bởi video-src/build-web.mjs
// Tạo bởi build-lib.mjs
const FRAGMENT = `
precision highp float;
uniform vec2 R; uniform float T, V; uniform vec4 W;
const float SH = .30;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n2(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
vec3 pick(vec3 a, vec3 b, vec3 c, vec3 d){ return a*W.x+b*W.y+c*W.z+d*W.w; }
float pick(float a, float b, float c, float d){ return dot(vec4(a,b,c,d), W); }
float ridge(float x, float s){ return n1(x*s)*.6+n1(x*s*2.3+7.)*.28+n1(x*s*5.1+3.)*.12; }

float pines(vec2 p, float n, float base, float hgt, float seed, float sides){
  float m = 0., px = 1.5/R.y;
  for(int k=-1;k<=1;k++){
    float i = floor(p.x*n)+float(k), r = h1(i+seed), cx = (i+.5+(r-.5)*.7)/n;
    float H = hgt*(.5+.6*h1(i*1.7+seed))*mix(1., smoothstep(.22,.85,abs(cx)), sides);
    float y = (p.y-base)/max(H,.001);
    if(y>-.2 && y<1.){
      float sway = sin(T*.7+cx*9.+r*3.)*.012*y*y*H*8.;
      float tier = fract(y*6.);
      float w = (1.-y)*(.55+.55*(1.-tier))*H*.23;
      m = max(m, smoothstep(px,-px,abs(p.x-cx-sway)-w));
    }
  }
  return m;
}

vec3 world(vec2 p){
  float px = 1.5/R.y, up = clamp((p.y-SH)/.7,0.,1.);
  vec3 fog = pick(vec3(.86,.90,.84),vec3(.80,.90,.93),vec3(.93,.55,.38),vec3(.13,.21,.25));
  vec3 col = mix(pick(vec3(.96,.91,.78),vec3(.80,.92,.95),vec3(.98,.62,.36),vec3(.17,.26,.30)),
                 pick(vec3(.58,.75,.76),vec3(.36,.66,.80),vec3(.28,.25,.40),vec3(.035,.07,.10)), pow(up,.75));
  vec2 sun = vec2(pick(.30,-.15,-.30,.25), pick(.56,1.10,.435,.85));
  float d = length(p-sun), live = 1.+V*.35;
  vec3 sc = pick(vec3(1.,.93,.72),vec3(1.,.98,.88),vec3(1.,.72,.38),vec3(.35,.5,.55));
  col += sc*exp(-d*d*pick(13.,3.,10.,5.))*pick(.20,.24,.46,.12)*live;
  col = mix(col, sc*1.03, smoothstep(.050,.047,d)*pick(.9,0.,1.,0.));
  float c = fbm(vec2(p.x*1.5+T*.012, p.y*4.5-T*.002));
  col = mix(col, pick(vec3(1.,.97,.90),vec3(1.),vec3(1.,.55,.42),vec3(.16,.23,.27)),
            smoothstep(.46,.78,c)*pick(.45,.85,.6,.55)*smoothstep(SH+.12,SH+.42,p.y));
  if(W.x>.01) for(int i=0;i<4;i++){
    float f=float(i); vec2 b=p-vec2(mod(T*.018+f*.055,2.6)-1.2, .74+sin(f*2.1)*.035+sin(T*.3+f)*.008);
    float flap=sin(T*4.5+f*1.9)*.55+.35;
    float s=abs(b.y-abs(b.x)*flap+abs(b.x)*abs(b.x)*28.);
    col=mix(col,vec3(.20,.30,.29),smoothstep(.0028,.0008,s)*step(abs(b.x),.014)*W.x);
  }
  float mist = pick(.95,.45,.55,.75);
  float y1 = SH+.10+.20*ridge(p.x+1.,1.3), y2 = SH+.035+.13*ridge(p.x+5.3,2.1);
  col = mix(col, mix(pick(vec3(.55,.68,.66),vec3(.42,.63,.71),vec3(.56,.32,.36),vec3(.07,.125,.155)), fog, smoothstep(y1,SH,p.y)*mist), smoothstep(px,-px,p.y-y1));
  col = mix(col, mix(pick(vec3(.34,.50,.44),vec3(.28,.52,.47),vec3(.36,.19,.25),vec3(.05,.095,.115)), fog, smoothstep(y2,SH,p.y)*mist*.85), smoothstep(px,-px,p.y-y2));
  float bank = SH+.012+.022*n1(p.x*3.+2.);
  vec3 tree = pick(vec3(.19,.34,.28),vec3(.13,.36,.29),vec3(.19,.10,.15),vec3(.028,.062,.07));
  float far = max(pines(p,24.,bank,.085,3.,0.), smoothstep(px,-px,p.y-bank));
  col = mix(col, mix(tree,fog,mist*.38), far);
  float roll = fbm(vec2(p.x*2.2-T*.02, p.y*7.));
  col = mix(col, fog, mist*.75*exp(-abs(p.y-SH-.04)*15.)*smoothstep(.25,.7,roll));

  float dusk = W.z+W.w;
  vec2 q = p-vec2(.36,SH+.010+.022*n1(3.08));
  float roof = step(0.,q.y-.036)*step(abs(q.x),.040-(q.y-.036)*1.15);
  float hut = max(step(abs(q.x),.031)*step(-.05,q.y)*step(q.y,.037), roof);
  col = mix(col, tree*.75, hut*step(q.y,.072));
  vec2 g = abs(vec2(abs(q.x)-.013,q.y-.019))-vec2(.006,.008);
  col = mix(col, vec3(1.,.74,.36)*(.95+V*.3), smoothstep(px,-px,max(g.x,g.y))*dusk);
  col += vec3(1.,.55,.2)*exp(-dot(q-vec2(0.,.02),q-vec2(0.,.02))*260.)*.38*dusk*live;

  if(W.z>.01){
    vec2 f = p-vec2(.08,SH+.008);
    float fl = .8+.2*n1(T*7.)+V*.45, hh = .058*fl;
    float wob = (n2(vec2(f.x*60.,f.y*38.-T*3.2))-.5)*.016;
    float s = abs(f.x+wob)-.013*(1.-clamp(f.y/hh,0.,1.))*(.6+.4*sin(clamp(f.y/hh,0.,1.)*3.14));
    float flame = smoothstep(.003,-.004,s)*step(0.,f.y)*step(f.y,hh);
    col += vec3(1.,.42,.13)*exp(-dot(f,f)*95.)*.62*fl*W.z;
    col = mix(col, mix(vec3(1.,.86,.48),vec3(1.,.42,.12),clamp(f.y/hh,0.,1.)), flame*W.z);
    for(int i=0;i<9;i++){
      float k=float(i), life=fract(T*(.10+.06*h1(k))+h1(k*3.1));
      vec2 e=f-vec2(sin(life*7.+k)*.016+(h1(k*5.)-.5)*.07*life, life*.27);
      col += vec3(1.,.6,.22)*smoothstep(.0026,.0005,length(e))*(1.-life)*W.z;
    }
  }
  float side = SH-.004+.040*smoothstep(.30,.95,abs(p.x))*(.7+.6*n1(p.x*7.));
  return mix(col, tree*.62, max(pines(p,8.5,SH-.004,.50,11.,1.), smoothstep(px,-px,p.y-side)*step(.30,abs(p.x))));
}

vec2 drops(vec2 u, float s, float t){
  u *= vec2(s, s*.32);
  float cx = floor(u.x), sp = .22+.35*h1(cx+.3);
  u.y += t*sp+h1(cx)*20.;
  vec2 id = floor(u), f = fract(u)-.5; float r = h2(id);
  if(r<.45) return vec2(0.);
  float x = (r-.72)*.9+sin(u.y*5.+r*9.)*.05;
  vec2 d = vec2(f.x-x, f.y/.32);
  d.y *= d.y>0. ? .62 : 1.;
  float m = smoothstep(.21*r,.10*r,length(d));
  float trail = smoothstep(.055,.0,abs(f.x-x))*smoothstep(0.,.06,f.y)*(.5-f.y);
  return -d*m*2.2-vec2(f.x-x,0.)*trail*4.;
}
vec2 beads(vec2 u, float t){
  u *= 34.; vec2 id = floor(u), f = fract(u)-.5; float r = h2(id);
  vec2 d = f-vec2(r-.5,fract(r*17.)-.5)*.6;
  float life = fract(t*.05+r*7.);
  return -d*smoothstep(.24*fract(r*31.),0.,length(d))*smoothstep(1.,.6,life)*smoothstep(0.,.05,life);
}

void main(){
  vec2 uv = gl_FragCoord.xy/R; float asp = R.x/R.y;
  vec2 p = vec2((uv.x-.5)*asp, uv.y), o = vec2(0.);
  if(W.w>.01){ vec2 u=vec2(p.x+3.,p.y); o=(drops(u,6.,T*.7)+drops(u+4.7,11.,T)*.8+beads(u,T)*1.1)*W.w; p+=o*.6; }
  vec3 col;
  if(p.y<SH){
    float dep = SH-p.y;
    float w = n2(vec2(p.x*7.,p.y*75.+T*.55))-.5, w2 = n2(vec2(p.x*22.-T*.3,p.y*160.+T*.9))-.5;
    vec2 q = vec2(p.x+(w*.030+w2*.010)*(.25+dep*5.), SH+dep*1.05+w*.012);
    col = world(q)*pick(vec3(.86,.92,.90),vec3(.70,.88,.92),vec3(.84,.74,.76),vec3(.66,.78,.82));
    col = mix(col, pick(vec3(.42,.56,.53),vec3(.17,.45,.54),vec3(.22,.13,.20),vec3(.03,.06,.075)), smoothstep(0.,.42,dep)*.62);
    float gl = smoothstep(.80,.97,n2(vec2(p.x*46.+T*.4,p.y*190.-T*.8)))*exp(-abs(p.x-pick(.30,-.1,-.30,.36))*pick(5.,1.6,9.,8.));
    col += pick(vec3(1.,.95,.8),vec3(1.),vec3(1.,.66,.36),vec3(.7,.5,.25))*gl*pick(.30,.42,.60,.10);
  } else col = world(p);
  if(W.w>.01){
    vec2 s = vec2(uv.x*asp+uv.y*.10, uv.y);
    for(int i=0;i<2;i++){
      float k=float(i), n=95.+k*70., cx=floor(s.x*n), a=h1(cx+k*37.), y=fract(s.y*(1.1+k*.5)+T*(1.7+a*.8)+a*13.);
      float thin=smoothstep(.5,.1,abs(fract(s.x*n)-.5));
      col += vec3(.45,.6,.65)*smoothstep(.80,.97,y)*smoothstep(1.,.97,y)*step(.6,a)*thin*(.13-k*.05)*W.w;
    }
    col += vec3(.55,.72,.78)*(clamp(o.y*1.5,0.,.35)+clamp(-o.y,0.,.10))*W.w;
  }
  col *= 1.-.22*pow(length((uv-.5)*vec2(1.,.9))*1.25,2.5);
  gl_FragColor = vec4(col+(h2(gl_FragCoord.xy+fract(T))-.5)/200., 1.);
}`
const THINGS = {"10":[{"tag":"path","d":"M70 50c12-6 16 4 13 13-2 7-8 10-15 11","fill":"none","stroke":"#44707f","stroke-width":"6"},{"tag":"path","d":"M24 58C14 56 14 44 5 42l6-7c11 2 12 12 18 13z","fill":"#5f8ea3"},{"tag":"path","d":"M48 36c19 0 27 11 27 26 0 17-10 26-27 26S21 79 21 62c0-15 8-26 27-26z","fill":"#5f8ea3"},{"tag":"path","d":"M62 40c18 12 14 44-10 48 16-1 23-10 23-26 0-10-4-18-13-22z","fill":"#44707f"},{"tag":"path","d":"M32 38c4-9 28-9 32 0z","fill":"#8fb8c0"},{"tag":"circle","cx":"48","cy":"26","r":"5","fill":"#dca94b"},{"tag":"path","d":"M30 66c5-5 8 5 13 0s8 5 13 0 7 4 11 0","fill":"none","stroke":"#eef5f3","stroke-width":"2.500","stroke-linecap":"round"}],"11":[{"tag":"path","d":"M39 80L25 18","stroke":"#c8744a","stroke-width":"5","stroke-linecap":"round"},{"tag":"path","d":"M19 8l9-2 4 18-9 2z","fill":"#f7f2e4"},{"tag":"path","d":"M52 80l16-60","stroke":"#4f9a72","stroke-width":"5","stroke-linecap":"round"},{"tag":"path","d":"M65 6l9 3-5 18-9-3z","fill":"#f7f2e4"},{"tag":"path","d":"M26 46h42l-4 42H30z","fill":"#a9cdd1","opacity":".82"},{"tag":"path","d":"M28 62h38l-2 26H30z","fill":"#7fb0b7","opacity":".7"},{"tag":"path","d":"M34 52l2 30","stroke":"#fff","stroke-width":"3","opacity":".7","stroke-linecap":"round"}],"12":[{"tag":"circle","cx":"50","cy":"35","r":"13","fill":"#e8913c"},{"tag":"path","d":"M50 23c2-6 7-8 12-7-1 6-6 8-12 7z","fill":"#4f9a72"},{"tag":"path","d":"M18 48h58v13H18z","fill":"#c8563f"},{"tag":"path","d":"M70 50h8v9h-8z","fill":"#f3ead6"},{"tag":"path","d":"M12 61h62v13H12z","fill":"#44707f"},{"tag":"path","d":"M8 63h8v9H8z","fill":"#f3ead6"},{"tag":"path","d":"M20 74h64v14H20z","fill":"#dca94b"},{"tag":"path","d":"M78 76h8v10h-8z","fill":"#f3ead6"},{"tag":"path","d":"M28 48v13M62 61v13M34 74v14","stroke":"#fff","stroke-width":"2","opacity":".35"}],"00":[{"tag":"path","d":"M68 47h6a11 11 0 0 1 0 22h-8","fill":"none","stroke":"#38775a","stroke-width":"6"},{"tag":"path","d":"M20 38h50v30a20 20 0 0 1-20 20H40a20 20 0 0 1-20-20z","fill":"#4f9a72"},{"tag":"path","d":"M58 38h12v30a20 20 0 0 1-20 20h-6c10-2 14-10 14-20z","fill":"#38775a","opacity":".55"},{"tag":"ellipse","cx":"45","cy":"38","rx":"25","ry":"5","fill":"#cfe5d2"},{"tag":"ellipse","cx":"45","cy":"39","rx":"21","ry":"3.4","fill":"#6b4a33"},{"tag":"path","fill":"none","stroke":"#eef5e6","stroke-width":"2.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M29 64c2-7 9-9 15-7 4 1 7 4 9 7-3 4-6 6-10 7-6 1-12-1-14-7zM53 64l7-5v10zM33 58l1-6 5 4"},{"tag":"path","fill":"none","stroke":"#eef5e6","stroke-width":"2.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M27 66l-4 1M27 63l-4-1"},{"tag":"circle","cx":"35","cy":"63","r":"1.5","fill":"#eef5e6"}],"01":[{"tag":"path","d":"M34 88h28l-5-7H39z","fill":"#a9603d"},{"tag":"path","d":"M45 68h6v15h-6z","fill":"#a9603d"},{"tag":"ellipse","cx":"48","cy":"40","rx":"24","ry":"31","fill":"#c8744a"},{"tag":"ellipse","cx":"48","cy":"40","rx":"18.500","ry":"25","fill":"#b9d5d6"},{"tag":"path","d":"M36 51l19-29M42 57l19-29","stroke":"#eef6f3","stroke-width":"3.500","stroke-linecap":"round"}],"02":[{"tag":"path","d":"M14 40l68-6 4 48-68 6z","fill":"#f3ead6"},{"tag":"path","d":"M14 40l37 25 31-31","fill":"#e2d3b4"},{"tag":"path","d":"M14 40l37 25 31-31","fill":"none","stroke":"#c9b48d","stroke-width":"2"},{"tag":"path","d":"M51 72c-8-5-10-9-8-13 2-3 6-3 8 1 2-4 6-5 8-2 3 4 0 9-8 14z","fill":"#c8563f"}],"03":[{"tag":"path","d":"M47 60C46 44 47 32 50 18","stroke":"#38775a","stroke-width":"3","fill":"none"},{"tag":"path","d":"M50 22c-3-10 4-16 11-17 1 10-3 16-11 17zM48 38c-13 1-20-6-22-15 12-1 20 4 22 15zM48 48c2-13 11-18 23-17 0 11-9 18-23 17zM47 58c-9 1-17-3-20-11 10-2 17 2 20 11z","fill":"#4f9a72"},{"tag":"path","d":"M28 58h40l-5 30H33z","fill":"#c8744a"},{"tag":"path","d":"M25 56h46v8H25z","fill":"#a9603d"}],"04":[{"tag":"path","d":"M34 26c0-20 28-20 28 0","fill":"none","stroke":"#3c4c4a","stroke-width":"3"},{"tag":"path","d":"M34 26h28l6 9H28z","fill":"#3c4c4a"},{"tag":"path","d":"M31 35h34v43H31z","fill":"#f2c873"},{"tag":"path","d":"M48 72c-8 0-10-7-6-13 3-4 5-6 5-12 7 5 14 13 11 20-2 4-6 5-10 5z","fill":"#e8823c"},{"tag":"path","d":"M48 71c-4 0-5-4-2-7l2-4c3 3 6 11 0 11z","fill":"#fff0c2"},{"tag":"path","d":"M31 35v43M65 35v43","stroke":"#3c4c4a","stroke-width":"4"},{"tag":"path","d":"M26 78h44v10H26z","fill":"#3c4c4a"}],"05":[{"tag":"path","d":"M8 58c4-14 16-18 25-13 7 4 8 13 14 22l-6 3c-2 11-10 17-19 17-13 0-18-13-14-29z","fill":"#5f8ea3"},{"tag":"path","d":"M12 68c8 2 16-1 21-9 2 13-5 22-14 22-4 0-7-6-7-13z","fill":"#44707f"},{"tag":"path","d":"M8 56l-6 3 6 3z","fill":"#dca94b"},{"tag":"circle","cx":"16","cy":"54","r":"2","fill":"#20302e"},{"tag":"path","d":"M88 52c-4-14-16-18-25-13-8 5-8 15-15 26l7 3c2 12 10 19 19 19 14 0 18-17 14-35z","fill":"#c8744a"},{"tag":"path","d":"M84 65c-8 2-17-1-22-9-1 14 5 24 14 24 5 0 8-7 8-15z","fill":"#a9603d"},{"tag":"path","d":"M88 50l6 3-6 3z","fill":"#dca94b"},{"tag":"circle","cx":"80","cy":"48","r":"2","fill":"#20302e"},{"tag":"path","d":"M22 86v3M74 86v3","stroke":"#dca94b","stroke-width":"3"}],"06":[{"tag":"path","d":"M48 22l26 40H22z","fill":"#f3ead6"},{"tag":"path","d":"M48 22v40h26z","fill":"#d9c9a8"},{"tag":"path","d":"M6 60l24 28h36l24-28-24 10H30z","fill":"#fbf5e6"},{"tag":"path","d":"M48 70h18l24-10-24 28H48z","fill":"#e2d3b4"}],"07":[{"tag":"path","d":"M64 6l7 4-20 38-6-3z","fill":"#a9603d"},{"tag":"path","d":"M26 34h44c6 5 8 10 8 18v24c0 8-4 12-12 12H30c-8 0-12-4-12-12V52c0-8 2-13 8-18z","fill":"#dca94b"},{"tag":"path","d":"M26 34h44c4 3 6 7 7 11H19c1-4 3-8 7-11z","fill":"#f4e2b0"},{"tag":"path","d":"M28 24h40v11H28z","fill":"#c8744a"},{"tag":"path","d":"M30 55h36v20H30z","fill":"#f3ead6"},{"tag":"path","d":"M39 65c3-5 9-5 11 0 2-4 7-4 8 0-1 5-6 5-8 1-2 4-8 4-11-1z","fill":"#a9603d"}],"08":[{"tag":"path","d":"M49 60c0-12-2-20-1-28","stroke":"#38775a","stroke-width":"3","fill":"none"},{"tag":"path","d":"M50 56c2-13 9-18 17-20 0 11-6 18-17 20z","fill":"#4f9a72"},{"tag":"path","d":"M34 12l7 6 7-11 7 11 8-6c2 13-3 23-15 23S32 25 34 12z","fill":"#d4654c"},{"tag":"path","d":"M48 7l7 11c0 8-2 13-7 17-5-4-7-9-7-17z","fill":"#e98a6c"},{"tag":"path","d":"M41 50h15v8c10 5 12 12 12 18 0 8-5 12-12 12H41c-7 0-12-4-12-12 0-6 2-13 12-18z","fill":"#8fb8c0"},{"tag":"path","d":"M58 60c7 5 10 10 10 16 0 8-5 12-12 12h-6c10-5 12-16 8-28z","fill":"#5f8ea3","opacity":".7"}],"09":[{"tag":"path","d":"M28 12l38-4a6 6 0 0 1 7 5l7 66a6 6 0 0 1-5 7l-38 4a6 6 0 0 1-7-5l-7-66a6 6 0 0 1 5-7z","fill":"#20302e"},{"tag":"path","d":"M29 19l37-4 7 61-37 4z","fill":"#cfe0dd"},{"tag":"path","d":"M33 28l19-2 1 10-13 1-5 5-1-5z","fill":"#5f8ea3"},{"tag":"path","d":"M50 43l19-2 1 10-1 5-5-4-13 1z","fill":"#dca94b"},{"tag":"path","d":"M38 61l15-2 1 9-15 2z","fill":"#5f8ea3"}]}

/* Bộ vẽ: hàm thuần theo thời gian t (giây trong bản một mạch). Không trạng thái, không ngẫu nhiên thật. */
const W = 1920, H = 1080, TAU = Math.PI * 2
const C = { skin: '#f1bd97', skinD: '#dd9d78', hair: '#2b2428', mustard: '#dca94b', mustardD: '#bd8a34', glaze: '#4f9a72', glazeD: '#38775a', clay: '#c8744a', clayD: '#a9603d', cream: '#f3ead6', creamD: '#dccfae', blue: '#5f8ea3', blueD: '#44707f', sky: '#a9cdd1', red: '#c8563f', rose: '#e39a86', ink: '#22302e', night: '#14252b', wine: '#452923', wood: '#8a5237', woodD: '#6b3d2a', white: '#fbf6ea' }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const mix = (a, b, p) => a + (b - a) * p
const seg = (t, a, b) => clamp((t - a) / (b - a))
const io = p => p * p * (3 - 2 * p), out = p => 1 - (1 - p) ** 4, inn = p => p ** 3
const back = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2
const pop = (t, at, d = .5) => back(seg(t, at, at + d))
const kf = (t, keys, ease = io) => { let i = keys.findIndex(k => k[0] > t); if (i < 0) return keys.at(-1)[1]; if (!i) return keys[0][1]; const [a, u] = keys[i - 1], [b, v] = keys[i]; return mix(u, v, ease((t - a) / (b - a))) }
const rnd = n => { const s = Math.sin(n * 127.1 + 11.3) * 43758.5453; return s - Math.floor(s) }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const tint = (a, b, p) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(mix(v, y[i], clamp(p))).toString(16).padStart(2, '0')).join('') }

/* ---- hình cơ bản ---- */
const at = (c, x, y, s, fn, rot = 0) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (Array.isArray(s)) c.scale(...s); else if (s !== 1) c.scale(s, s); fn(c); c.restore() }
const fill = (c, col) => { c.fillStyle = col; c.fill() }
const rect = (c, x, y, w, h, col, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(c, col) }
const ell = (c, x, y, rx, ry, col, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); fill(c, col) }
const path = (c, d, col, stroke, lw = 3) => { const p = new Path2D(d); if (col) { c.fillStyle = col; c.fill(p) } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(p) } }
const line = (c, pts, col, lw) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke() }
const alpha = (c, a, fn) => { if (a <= .003) return; c.save(); c.globalAlpha *= clamp(a); fn(c); c.restore() }
const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r), k = hex(col); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) }
const vgrad = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g }
const shadow = (c, x, y, w, a = .18) => alpha(c, a, () => ell(c, x, y, w, w * .13, '#0c1715'))

/* ---- món đồ của web (khung 96x96, đáy ở y=90) ---- */
function thing(c, id, x, y, s = 1, rot = 0) {
  at(c, x, y, s, () => {
    c.translate(-48, -89)
    for (const o of THINGS[id]) {
      c.save(); c.globalAlpha *= +(o.opacity ?? 1)
      const p = new Path2D()
      if (o.tag === 'path') p.addPath(new Path2D(o.d)); else p.ellipse(+o.cx, +o.cy, +(o.r ?? o.rx), +(o.r ?? o.ry), 0, 0, TAU)
      if (o.fill !== 'none') { c.fillStyle = o.fill ?? '#000'; c.fill(p) }
      if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = +(o['stroke-width'] ?? 1); c.lineCap = o['stroke-linecap'] ?? 'butt'; c.lineJoin = 'round'; c.stroke(p) }
      c.restore()
    }
  }, rot)
}
/* Con vật trên cốc: mèo hay cá? tail và blink cho nó sống dậy. */
function creature(c, x, y, s, { tail = 0, blink = 0, col = '#eef5e6', lw = 2.2 } = {}) {
  at(c, x, y, s, () => {
    c.translate(-45, -63)
    path(c, 'M29 64c2-7 9-9 15-7 4 1 7 4 9 7-3 4-6 6-10 7-6 1-12-1-14-7zM33 58l1-6 5 4M27 66l-4 1M27 63l-4-1', null, col, lw)
    at(c, 53, 64, 1, () => path(c, 'M0 0l7-5v10z', null, col, lw), tail)
    if (blink > .5) line(c, [[33.5, 63], [36.5, 63]], col, 1.4); else ell(c, 35, 63, 1.5, 1.5, col)
  })
}
function cup(c, x, y, s, o = {}) {
  at(c, x, y, s, () => {
    c.translate(-45, -88)
    path(c, 'M68 47h6a11 11 0 0 1 0 22h-8', null, C.glazeD, 6)
    path(c, 'M20 38h50v30a20 20 0 0 1-20 20H40a20 20 0 0 1-20-20z', C.glaze)
    path(c, 'M58 38h12v30a20 20 0 0 1-20 20h-6c10-2 14-10 14-20z', 'rgba(56,119,90,.55)')
    path(c, 'M24 44c0 9-1 18 2 27', null, 'rgba(255,255,255,.28)', 2.5)
    ell(c, 45, 38, 25, 5, '#cfe5d2'); ell(c, 45, 39, 21, 3.4, o.empty ? '#2f654c' : '#6b4a33')
    creature(c, 45, 63, 1, o)
  }, o.rot || 0)
}
function steam(c, x, y, s, t, a = 1) {
  for (let i = 0; i < 14; i++) {
    const life = (t * .13 + i / 14) % 1, r = (10 + life * 30) * s
    glow(c, x + Math.sin(life * 5 + t * .5 + (i % 2) * 2.4) * (6 + life * 26) * s, y - life * 190 * s, r, '#ffffff', Math.sin(life * Math.PI) * .17 * a)
  }
}

/* ---- người ----
   Gốc toạ độ: chân (đứng) hoặc hông (sit). Cao khoảng 420 đơn vị. hands: đích của hai bàn tay so với giữa vai. */
const lerp2 = (a, b, p) => [mix(a[0], b[0], p), mix(a[1], b[1], p)]
const laNam = o => o.hair === 'short' || o.hair === 'bald'
const so = o => Math.floor(Math.abs(o.seed ?? 0)) // chọn kiểu tóc, áo, giày theo người
const DAM = '#2a1a1c', SANG = '#fff1dc'
function bend2(a, b, l1, l2, bend, out = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - .5), th = Math.atan2(dy, dx)
  const k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * (bend ?? 1)
  const el = q => [a[0] + Math.cos(th + q) * l1, a[1] + Math.sin(th + q) * l1], score = p => p[1] + p[0] * out * .5
  return [!out ? el(k) : score(el(k)) > score(el(-k)) ? el(k) : el(-k), [a[0] + Math.cos(th) * d, a[1] + Math.sin(th) * d]]
}
/* một ống liền: to ở gốc, thon về cuối, khuỷu tròn. w = [gốc, khuỷu, cuối] */
function tube(c, a, e, h, w, col) {
  const p1 = lerp2(a, e, .6), p2 = lerp2(e, h, .4), P = [a, lerp2(a, p1, .5)], L = [], R = []
  for (let i = 0; i <= 8; i++) { const q = i / 8; P.push(lerp2(lerp2(p1, e, q), lerp2(e, p2, q), q)) }
  P.push(lerp2(p2, h, .5), h)
  P.forEach((p, i) => { const u = P[Math.max(0, i - 1)], v = P[Math.min(P.length - 1, i + 1)], n = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, s = i / (P.length - 1), r = (s < .5 ? mix(w[0], w[1], s * 2) : mix(w[1], w[2], s * 2 - 1)) / 2, x = -(v[1] - u[1]) / n * r, y = (v[0] - u[0]) / n * r; L.push([p[0] + x, p[1] + y]); R.push([p[0] - x, p[1] - y]) })
  c.beginPath(); c.moveTo(...L[0]); for (const p of L) c.lineTo(...p); for (const p of R.reverse()) c.lineTo(...p); c.closePath(); fill(c, col); ell(c, a[0], a[1], w[0] / 2, w[0] / 2, col); ell(c, ...P[6], w[1] / 2 - .5, w[1] / 2 - .5, col) // khuỷu gập sát vẫn tròn
}
function limb(c, a, b, l1, l2, bend, w, col, colEnd = col, out = 0) { // chân tay của mèo và các hình đơn giản
  const [e, h] = bend2(a, b, l1, l2, bend, out); line(c, [a, e], col, w * 1.07); line(c, [e, h], col, w * .86)
  if (colEnd !== col) line(c, [lerp2(e, h, .55), h], colEnd, w * .8)
  return h
}
/* bàn tay: xa dọc theo cẳng tay. kieu: xoè | nam | chi */
function hand(c, x, y, ang, i, skin, kieu = 'xoe') {
  const s = Math.sin(ang), side = Math.abs(s) > .5 ? (i ? -1 : 1) * Math.sign(s) : Math.sign(Math.cos(ang)) || 1, d = tint(skin, '#a5583f', .42)
  at(c, x, y, [1, side], () => {
    if (kieu === 'nam') { rect(c, -10, -10, 23, 20, skin, 10); line(c, [[-3, -8], [7, -6.5]], skin, 7); alpha(c, .6, () => line(c, [[0, -3.500], [8, -2.500]], d, 1.1)); return }
    if (kieu === 'chi') { line(c, [[6, -5], [29, -5]], skin, 6.4); path(c, 'M-11 -7C-3 -10 9 -11 14 -6C17 0 16 8 9 9.5C2 11 -5 9 -11 7z', skin); line(c, [[2, -3], [11, -1]], d, 1.1); return }
    path(c, 'M-11 -7C-6 -9 0 -10 3 -10C6 -15 12 -17 13.5 -14C14.5 -11.5 11.500 -9 10.500 -8C18 -8.500 24 -4 24 1C24 7 17 10 9 10C2 10.500 -5 9 -11 7z', skin)
    alpha(c, .5, () => { line(c, [[16, -1], [22, -.5]], d, 1); line(c, [[16, 3.500], [21.500, 4]], d, 1) })
  }, ang)
}
/* bàn tay nắm vật, đặt đè lên vật: r là nửa bề rộng */
const nam = (c, x, y, r, i, skin = C.skin) => r > 1 && at(c, x, y, r / 12.5, () => hand(c, -2, 0, 0, i, skin, 'nam'), i ? Math.PI : 0)
/* cánh tay áo dài, có cổ tay áo và bàn tay */
function sleeve(c, a, b, l, bend, out, i, col, skin, o) {
  const [l1, l2] = Array.isArray(l) ? l : [l, l], [e, h] = bend2(a, b, l1, l2, bend, out), ang = Math.atan2(h[1] - e[1], h[0] - e[0]), u = [Math.cos(ang), Math.sin(ang)], m = laNam(o), w = m ? [29, 24, 19] : [25, 20.5, 16.5]
  const w0 = [h[0] - u[0] * 13, h[1] - u[1] * 13]
  line(c, [lerp2(e, h, .5), [h[0] - u[0] * 4, h[1] - u[1] * 4]], skin, m ? 14 : 11.5)
  if (!o.giau) hand(c, h[0], h[1], ang, i, skin, o.kieu)
  if (i === (o.near ?? 1)) alpha(c, .13, () => tube(c, [a[0] - 1, a[1] + 3], [e[0] - 1, e[1] + 4], [w0[0] - 1, w0[1] + 4], w, DAM))
  tube(c, a, e, w0, w, col)
  const v = [-u[1], u[0]], r = w[2] / 2 + .6, k = [w0[0] - u[0] * 7, w0[1] - u[1] * 7]
  line(c, [[k[0] + v[0] * (r - 3), k[1] + v[1] * (r - 3)], [k[0] - v[0] * (r - 3), k[1] - v[1] * (r - 3)]], tint(col, DAM, .13), 6.5)
  alpha(c, .16, () => { const g = lerp2(a, e, .82), j = lerp2(e, h, .16), z = [e[0] + (e[0] - (a[0] + h[0]) / 2) * -.12, e[1] + (e[1] - (a[1] + h[1]) / 2) * -.12]; c.beginPath(); c.moveTo(...g); c.quadraticCurveTo(...z, ...j); c.strokeStyle = DAM; c.lineWidth = 2; c.stroke() })
  return h
}
function face(c, o, t) {
  const f = o.turn ?? 0, m = laNam(o), dx = f * 14, dark = '#33211f', skin = o.skin ?? C.skin, skinD = o.skinD ?? C.skinD, be = (o.big ?? 1) > 1.1
  const [gx, gy] = o.gaze ?? [f * 2, 0], b = o.brow ?? 0, sd = o.seed ?? 0, lip = m ? '#a2594a' : '#c05a52'
  const auto = ((t + sd * 1.7) % 3.9) < .13, eyes = auto && (o.eyes ?? 'open') === 'open' ? 'closed' : o.eyes ?? 'open'
  const rx = (m ? 6.9 : 7.7) * (be ? 1.12 : 1), ry = (m ? 7.9 : 9.2) * (be ? 1.1 : 1), brow = tint(o.hairCol ?? C.hair, '#6b4636', .25)
  for (const s of [-1, 1]) {
    const w = 1 - Math.max(0, s * f) * .22, ex = dx + s * 17.6 * (1 - Math.abs(f) * .08), ey = 5
    glow(c, clamp(dx + s * 23, -26, 26), 19, 12.5, '#ec7f68', .5 * Math.min(1.7, o.blush ?? 1))
    if (eyes === 'open') at(c, ex + gx * .35, ey + gy * .3, [w, 1], () => {
      c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.clip(); c.fillStyle = '#fffaf3'; c.fillRect(-10, -12, 20, 24)
      const ix = clamp(gx * .55, -3, 3), iy = clamp(gy * .5, -2.4, 2.4) + .4
      ell(c, ix, iy, rx * .84, ry * .9, '#3a231e'); ell(c, ix, iy + ry * .36, rx * .56, ry * .42, '#94603f'); ell(c, ix, iy, rx * .4, ry * .46, '#1d1112')
      alpha(c, .22, () => { c.fillStyle = '#5a2f28'; c.fillRect(-10, -12, 20, 12 - ry * .52) }); c.restore()
      ell(c, ix + 2.4, iy - ry * .36, 2.3, 2.7, '#fff'); ell(c, ix - 2.2, iy + ry * .4, 1.2, 1.3, 'rgba(255,255,255,.75)')
      path(c, `M${-rx - .8} ${-ry * .2}C${-rx * .8} ${-ry * 1.12} ${rx * .8} ${-ry * 1.12} ${rx + .8} ${-ry * .2}C${rx * .75} ${-ry * .82} ${-rx * .75} ${-ry * .82} ${-rx - .8} ${-ry * .2}z`, dark, dark, m ? .9 : 1.5)
      if (!m) { line(c, [[s * rx * .86, -ry * .42], [s * (rx + 3.4), -ry * .7]], dark, 1.7); line(c, [[s * rx * .62, -ry * .72], [s * (rx + 1.2), -ry * 1.08]], dark, 1.3) }
      alpha(c, .55, () => path(c, `M${-rx * .75} ${-ry - 2.2}Q0 ${-ry - 5} ${rx * .85} ${-ry - 1.6}`, null, skinD, 1.5))
    })
    if (eyes === 'happy') { path(c, `M${ex - 8.5} 8Q${ex} -5 ${ex + 8.5} 8`, null, dark, 3.4); if (!m) line(c, [[ex + s * 8, 6], [ex + s * 12, 3]], dark, 2) }
    if (eyes === 'closed') { path(c, `M${ex - 8.5} 4Q${ex} 11.5 ${ex + 8.5} 4`, null, dark, 3); if (!m) for (const [q, l] of [[7.6, 4.4], [3.6, 4.4]]) line(c, [[ex + s * q, q > 5 ? 5.4 : 7.4], [ex + s * (q + 2.6), (q > 5 ? 5.4 : 7.4) + l]], dark, 1.5) }
    const by = m ? -11 : -13.5, h = m ? 2.3 : 1.55, i0 = ex - s * 7.5, i1 = ex + s * 10, y0 = by + b * 3.4, y1 = by - b * 3.2 + 1.5
    path(c, `M${i0} ${y0 - h}Q${(i0 + i1) / 2} ${(y0 + y1) / 2 - 4.4 - h} ${i1} ${y1}Q${(i0 + i1) / 2} ${(y0 + y1) / 2 - 3.6 + h} ${i0} ${y0 + h}z`, brow, brow, .8)
  }
  const nx = dx + f * 4.5; path(c, `M${nx - 3.4} 17.5Q${nx + (f < 0 ? -1 : 1)} 21 ${nx + 3.4} 17.2`, null, skinD, 2.1); alpha(c, .4, () => ell(c, nx + .4, 12.6, 1.7, 2.6, SANG))
  const M = o.mouth ?? 'smile', my = 29
  if (M === 'smile') { path(c, `M${dx - 10} ${my - 1.6}Q${dx} ${my + 7.6} ${dx + 10} ${my - 1.6}`, null, lip, 2.7); for (const s of [-1, 1]) line(c, [[dx + s * 10, my - 1.8], [dx + s * 11.8, my - 3]], lip, 1.8) }
  if (M === 'small') path(c, `M${dx - 5.5} ${my}Q${dx} ${my + 2.6} ${dx + 5.5} ${my}`, null, lip, 2.7)
  if (M === 'flat') path(c, `M${dx - 7} ${my + .8}Q${dx} ${my - .4} ${dx + 7} ${my + 1.2}`, null, lip, 2.7)
  if (M === 'sad') path(c, `M${dx - 8} ${my + 4}Q${dx} ${my - 4} ${dx + 8} ${my + 4}`, null, lip, 2.7)
  if (['smile', 'small', 'flat', 'sad'].includes(M)) alpha(c, .5, () => path(c, `M${dx - 3.4} ${my + 7.4}Q${dx} ${my + 9} ${dx + 3.4} ${my + 7.4}`, null, skinD, 1.8))
  if (M === 'o') { ell(c, dx, my + 1.5, 5, 6.2, lip); ell(c, dx, my + 1.7, 3.4, 4.5, '#7c2c2b') }
  if (M === 'laugh') { const p = `M${dx - 13.5} ${my - 5}Q${dx} ${my - 1.5} ${dx + 13.5} ${my - 5}C${dx + 12} ${my + 12} ${dx - 12} ${my + 12} ${dx - 13.5} ${my - 5}z`; path(c, p, '#7f2b2c'); c.save(); c.clip(new Path2D(p)); ell(c, dx, my + 9.5, 8.5, 6, '#e8857a'); path(c, `M${dx - 14} ${my - 6}H${dx + 14}V${my - 1.6}Q${dx} ${my + 1.6} ${dx - 14} ${my - 1.6}z`, '#fffaf2'); c.restore(); path(c, p, null, lip, 1.6) }
  if (M === 'talk') { const h = 2.2 + 5 * Math.abs(Math.sin(t * 9 + sd)); ell(c, dx, my + 1, 7.6, h + 1.2, lip); ell(c, dx, my + 1.2, 6, h, '#7c2c2b'); if (h > 4) { alpha(c, .95, () => rect(c, dx - 4, my + 1.2 - h, 8, 2, '#fffaf2', 1)); ell(c, dx, my + h - .4, 3.6, 1.8, '#e8857a') } }
  if (o.glasses) { for (const s of [-1, 1]) { const ex = dx + s * 17.6; alpha(c, .13, () => ell(c, ex, 5.5, 14, 13, '#fff')); c.beginPath(); c.roundRect(ex - 14, -7.5, 28, 26, 12); c.strokeStyle = '#3b3032'; c.lineWidth = 2.3; c.stroke(); line(c, [[ex + s * 14, 2], [s * 41, 0]], '#3b3032', 2) } path(c, `M${dx - 4} 4Q${dx} 1.5 ${dx + 4} 4`, null, '#3b3032', 2.3) }
}
/* mái tóc: [đường viền, các sợi]; d là độ lệch khi quay mặt */
const MAI = {
  nu: [
    d => [`M-46 14C-58 -78 58 -78 46 14C45 -6 38 -24 ${15 + d} -41C${7 + d} -22 -20 -12 -36 -9C-42 -4 -45 4 -46 14z`, `M${13 + d} -44C2 -28 -18 -19 -33 -15M${17 + d} -44C30 -32 38 -20 42 -6M${9 + d} -50C-6 -40 -26 -30 -40 -16`],
    d => [`M-46 14C-58 -78 58 -78 46 14C45 0 41 -9 ${35 + d * .5} -13C22 -18 8 -28 ${1 + d} -45C-6 -28 -20 -18 ${-35 + d * .5} -13C-41 -9 -45 0 -46 14z`, `M${3 + d} -47C10 -32 24 -23 38 -17M${-1 + d} -47C-8 -32 -22 -23 -38 -17M${4 + d} -54C18 -44 32 -34 42 -14M${-2 + d} -54C-16 -44 -32 -34 -42 -14`],
    d => [`M-46 14C-58 -78 58 -78 46 14C45 0 43 -8 40 -13Q34 -12 ${29 + d * .6} -20Q23 -12 ${17 + d * .6} -20Q10 -12 ${3 + d * .6} -21Q-5 -12 ${-11 + d * .6} -20Q-18 -12 ${-25 + d * .6} -19Q-33 -11 -40 -13C-43 -8 -45 0 -46 14z`, `M${28 + d * .6} -20Q26 -34 18 -48M${16 + d * .6} -20Q15 -36 10 -50M${3 + d * .6} -21V-50M${-11 + d * .6} -20Q-11 -36 -6 -50M${-25 + d * .6} -19Q-24 -34 -16 -48`],
  ],
  nam: [
    d => [`M-44 6C-55 -42 -42 -70 -8 -69C30 -80 58 -48 44 6C42 -8 40 -18 ${35 + d} -25C24 -20 2 -24 ${-15 + d} -38C-20 -26 -32 -20 -39 -14C-42 -8 -43 0 -44 6z`, `M${-14 + d} -41C0 -28 20 -24 34 -28M${-8 + d} -50C8 -38 26 -34 39 -26M-18 -46C-24 -34 -34 -28 -41 -20`],
    d => [`M-44 6C-56 -46 -36 -72 0 -70C36 -72 56 -46 44 6C43 -6 42 -14 39 -19Q33 -17 ${28 + d} -27Q20 -13 ${8 + d} -25Q-2 -12 ${-12 + d} -26Q-20 -13 ${-30 + d} -23Q-36 -15 -40 -15C-42 -8 -43 0 -44 6z`, `M${27 + d} -28Q24 -44 12 -56M${8 + d} -26Q6 -42 0 -56M${-12 + d} -27Q-12 -42 -10 -56M${-29 + d} -24Q-28 -40 -20 -52`],
    d => [`M-43 4C-53 -34 -46 -58 -28 -64C-10 -84 38 -84 46 -56C54 -36 47 -14 43 4C42 -12 40 -24 ${33 + d} -34C12 -30 -12 -32 ${-29 + d} -31C-37 -22 -41 -10 -43 4z`, `M${-26 + d} -34C-20 -56 4 -72 30 -70M${-10 + d} -34C-2 -52 18 -62 40 -58M${10 + d} -33C16 -44 30 -50 44 -46`],
    d => [`M-44 6C-57 -44 -40 -71 0 -69C40 -71 57 -44 44 6C43 -6 41 -14 ${36 + d * .5} -17C24 -20 10 -30 ${5 + d} -44C-4 -30 -22 -20 ${-34 + d * .5} -17C-41 -14 -43 -6 -44 6z`, `M${7 + d} -46C14 -34 26 -26 39 -22M${3 + d} -46C-6 -34 -22 -26 -38 -22M${8 + d} -55C22 -46 34 -38 43 -20`],
  ],
}
function head(c, o, t, back = false) {
  const h = o.hair ?? 'bob', k = o.hairCol ?? C.hair, f = o.turn ?? 0, d = f * 8, skin = o.skin ?? C.skin, skinD = o.skinD ?? C.skinD, m = laNam(o), sd = o.seed ?? 0, be = (o.big ?? 1) > 1.1
  const sway = o.sway ?? Math.sin(t * 1.3 + sd) * 1.5, kd = tint(k, '#120a0c', .4), kl = tint(k, '#d9a06a', .3), toc = vgrad(c, -72, 40, tint(k, '#c98a5a', .13), k, tint(k, '#120a0c', .2))
  const soi = (p, w = 1.8, a = .5) => alpha(c, a, () => path(c, p, null, kd, w)), bong = (p, w = 3, a = .5) => alpha(c, a, () => path(c, p, null, kl, w))
  if (h === 'long' && back) {
    const s = sway; path(c, `M-49 -12C-58 -66 58 -66 49 -12C56 30 ${54 + s} 70 ${50 + s * 2} 104C${48 + s * 3} 122 ${38 + s * 3} 132 ${28 + s * 3} 134C${24 + s * 3} 126 ${16 + s * 3} 132 ${8 + s * 3} 138C${2 + s * 3} 130 ${-8 + s * 3} 134 ${-16 + s * 3} 138C${-24 + s * 3} 128 ${-34 + s * 3} 134 ${-42 + s * 3} 124C${-54 + s * 2} 96 -56 34 -49 -12z`, vgrad(c, -40, 138, k, tint(k, '#120a0c', .28), k))
    soi(`M-40 30C-44 66 ${-42 + s * 2} 96 ${-34 + s * 3} 124M40 30C46 66 ${44 + s * 2} 96 ${34 + s * 3} 124M-20 60C-22 90 ${-18 + s * 3} 112 ${-14 + s * 3} 130M20 60C24 90 ${20 + s * 3} 112 ${14 + s * 3} 130`); bong(`M-47 40C-49 66 ${-48 + s} 84 ${-44 + s * 2} 100`)
  }
  if (back) return
  if (h === 'bob') { path(c, `M${-49 - d * .4} -10C-60 -70 60 -70 ${49 - d * .4} -10C${59 + sway} 22 ${57 + sway} 44 ${47 + sway} 55C${38 + sway} 58 ${31 + sway} 54 ${26 + sway} 47L${-26 + sway} 47C${-31 + sway} 54 ${-38 + sway} 58 ${-47 + sway} 55C${-57 + sway} 44 ${-59 + sway} 22 ${-49 - d * .4} -10z`, toc) }
  if (h === 'long') ell(c, 0, -10, 49, 51, toc)
  if (h === 'bun') { const bx = -f * 16; ell(c, bx, -68, 23, 20, toc); soi(`M${bx - 15} -66Q${bx} -84 ${bx + 14} -70M${bx - 10} -58Q${bx + 4} -74 ${bx + 16} -60`); bong(`M${bx - 13} -74Q${bx - 4} -84 ${bx + 7} -82`); ell(c, 0, -10, 48, 50, toc) }
  if (h === 'lowbun') { ell(c, -f * 34 - 4, 40, 23, 19, toc); ell(c, 0, -8, 49, 50, toc) }
  if (h === 'pig') { for (const s of [-1, 1]) { at(c, s * 50 - d, -8, [s, 1], () => { path(c, `M0 -8C24 -16 32 14 ${20 + sway * s} 42C14 34 4 30 -2 10z`, toc); soi('M6 -2C16 6 20 20 18 34') }); ell(c, s * 48 - d, -10, 7, 7, C.red) } ell(c, 0, -10, 49, 49, toc) }
  if (h === 'pony') { const g = -f * 60 - 34 * (1 - Math.min(1, Math.abs(f) * 1.6)); path(c, `M${g * .3} -58C${g * 1.6} -84 ${g * 2.1 + sway * 3} -10 ${g * 1.6 + sway * 4} 58C${g * 1.5 + sway * 3} 44 ${g * 1.3} 40 ${g * 1.2} 48C${g * 1.05} 20 ${g} 0 ${g * .5} -20z`, toc); soi(`M${g * .8} -56C${g * 1.5} -40 ${g * 1.6 + sway * 2} 0 ${g * 1.5 + sway * 3} 38`); ell(c, 0, -10, 49, 50, toc); ell(c, g * .75, -52, 8, 8, C.red) }
  if (m && h !== 'bald') ell(c, -d * .5, -15, 47, 45, toc)
  if (!['bob', 'long'].includes(h)) for (const s of [-1, 1]) if (s * f > -.6) { ell(c, s * 41 - d, 9, 8, 11, skin); alpha(c, .55, () => path(c, `M${s * 43 - d} 3Q${s * 38 - d} 8 ${s * 42 - d} 14`, null, skinD, 2)); if (!m && !be) ell(c, s * 42 - d, 21, 2.6, 2.6, '#f0c869') }
  const cam = be ? 27 : m ? 20 + so(o) % 3 * 2.4 : 13 + so(o) % 3 * 2.2, cy = be ? 45 : m ? 49 : 50, da = `M-41 -8C-41 -58 41 -58 41 -8C41 16 ${cam + 17} 36 ${cam} ${cy - 3.5}Q0 ${cy + 4} ${-cam} ${cy - 3.5}C${-cam - 17} 36 -41 16 -41 -8z`
  const g = c.createLinearGradient(-40, -20, 44, 30); g.addColorStop(0, tint(skin, SANG, .22)); g.addColorStop(.55, skin); g.addColorStop(1, tint(skin, skinD, .5)); path(c, da, g)
  if (h === 'bald') { bong('M-22 -42Q-6 -52 12 -48', 5, .3); return o.rear || face(c, o, t) }
  const [mai, sois] = (m ? MAI.nam : MAI.nu)[be && !m ? 2 : so(o) % (m ? 4 : 3)](d)
  c.save(); c.clip(new Path2D(da)); c.translate(1, 6); alpha(c, .5, () => path(c, mai, skinD)); c.restore()
  path(c, mai, toc); soi(sois)
  bong(m ? 'M-26 -52Q-8 -64 16 -61' : `M-34 -29C-27 -41 -14 -48 0 -49`, 4.6, o.band ? 0 : .42); bong(m ? 'M24 -57Q32 -53 37 -45' : 'M24 -44Q33 -38 38 -28', 3.4, o.band ? 0 : .32)
  if (h === 'long' || h === 'bob') for (const s of [-1, 1]) { const y = h === 'bob' ? 50 : 66, w = sway; path(c, `M${s * 45} -6C${s * 51} 14 ${s * 50 + w} 34 ${s * 44 + w * 1.5} ${y}C${s * 40 + w} ${y - 14} ${s * 39} 22 ${s * 38 - d * .3} 0z`, toc); soi(`M${s * 45} 8C${s * 47} 22 ${s * 46 + w} 34 ${s * 43 + w} ${y - 10}`) }
  if (o.band) { path(c, 'M-47 -14C-43 -62 43 -62 47 -14', null, o.band, 7.5); alpha(c, .35, () => path(c, 'M-39 -31C-30 -43 -12 -49 6 -50', null, '#fff', 2.2)) }
  if (o.rear) { if (h === 'bob') path(c, 'M-49 -10C-60 -70 60 -70 49 -10C59 22 57 44 47 55Q0 62 -47 55C-57 44 -59 22 -49 -10z', toc); else { ell(c, 0, -10, 49, 49, toc); path(c, 'M-34 20Q0 54 34 20z', toc) } soi('M-26 -40Q-34 0 -24 36M0 -46V40M26 -40Q34 0 24 36'); bong('M-32 -34Q-22 -52 0 -54', 5, .4); return }
  face(c, o, t)
  if (o.phones) { path(c, 'M-50 2C-56 -78 56 -78 50 2', null, C.ink, 8); for (const s of [-1, 1]) if (s * f > -.6) rect(c, s * 48 - 12 - d * .6, -14, 24, 40, C.red, 11) }
}
/* áo: tron | len (gân dệt) | soc | khoac | somi | hoodie; vẽ trong khuôn thân áo */
const AO = { nam: ['len', 'somi', 'khoac', 'hoodie', 'soc'], nu: ['khoac', 'len', 'soc', 'tron', 'len'] }
function outfit(c, o, kieu, top, y, hy) {
  const d = tint(top, DAM, .2), l = tint(top, '#ffffff', .5)
  if (kieu === 'soc') for (let q = y + 38; q < hy; q += 25) path(c, `M-60 ${q - 3}Q0 ${q + 9} 60 ${q - 3}`, null, l, 6)
  if (kieu === 'len') { alpha(c, .5, () => { for (let q = -36; q <= 36; q += 9) line(c, [[q, hy - 6], [q, hy + 18]], d, 1.8); path(c, `M-56 ${hy - 9}Q0 ${hy} 56 ${hy - 9}`, null, d, 2) }); alpha(c, .28, () => { for (const q of [-19, 0, 19]) for (let z = y + 34; z < hy - 22; z += 15) path(c, `M${q - 4} ${z}l4 6l4 -6`, null, d, 2.2) }) }
  if (kieu === 'khoac') { path(c, `M-15 ${y - 12}L-9 ${hy + 24}H9L15 ${y - 12}z`, o.collar && o.collar !== top ? o.collar : '#fbf3e4'); for (const s of [-1, 1]) path(c, `M${s * 16} ${y - 12}Q${s * 14} ${y + 50} ${s * 9} ${hy + 24}`, null, d, 3.4); for (let q = y + 58; q < hy; q += 27) ell(c, -14.5, q, 2.8, 2.8, l) }
  if (kieu === 'somi') { line(c, [[0, y], [0, hy + 20]], d, 2); for (let q = y + 30; q < hy; q += 23) ell(c, 4, q, 2.1, 2.1, l); path(c, `M17 ${y + 42}h17v14q-8.500 7 -17 0z`, null, d, 2) }
  if (kieu === 'hoodie') { path(c, `M-25 ${hy - 40}H25L31 ${hy - 4}H-31z`, tint(top, DAM, .1), d, 2); for (const s of [-1, 1]) { line(c, [[s * 8, y + 13], [s * 9, y + 44]], l, 2.6); ell(c, s * 9, y + 46, 2.4, 3.4, l) } }
}
function person(c, o, t) {
  const { x, y, s = 1, sit = false, lean = 0, tilt = 0 } = o, big = (o.big ?? 1) * ((o.big ?? 1) > 1.1 ? 1 : .93), top = o.top ?? C.mustard, bot = o.bottom ?? C.blueD, br = Math.sin(t * 1.7 + (o.seed ?? 0)) * 1.6, m = laNam(o), be = (o.big ?? 1) > 1.1
  const hipY = sit ? 0 : -168 + (o.bob ?? 0), shY = hipY - 134 + br, skin = o.skin ?? C.skin, skinD = o.skinD ?? C.skinD, sw = be ? 42 : m ? 49 : 41, ew = be ? 38 : m ? 41 : 32, hw = be ? 40 : m ? 41 : 39
  at(c, x, y, Array.isArray(s) ? s : [s * (o.flip ? -1 : 1), s], () => {
    const feet = o.feet ?? [[-19, 0], [19, 0]], k = o.turn ? Math.sign(o.turn) : 0, chan = o.dress ? o.legs ?? skin : bot
    if (!sit) feet.forEach((f, i) => {
      const r = o.feet ? 80 : 78.3, [e, h] = bend2([i ? 18 : -18, hipY - 4], [f[0], f[1] - 12], r, r, (o.knee ?? -1) * Math.sign(o.turn || .001)), col = i ? chan : tint(chan, DAM, .1)
      const g = o.dress ? h : lerp2(e, h, .9); if (!o.dress) line(c, [lerp2(e, h, .7), h], skin, 12)
      at(c, h[0] + k * 8 + (k ? 0 : (i ? 4 : -4)), h[1] + 6, [k < 0 ? -1 : k ? 1 : i ? 1 : -1, 1], () => { const giay = o.shoes ?? ['#5a3a30', '#f4efe4', '#3b4450', '#8c4f3c'][so(o) % 4]; path(c, k ? 'M-17 8C-20 -8 -10 -15 0 -12C9 -6 24 -5 26 8z' : 'M-15 8C-17 -7 -10 -14 0 -13C10 -12 18 -4 19 8z', giay); rect(c, k ? -18 : -16, 5, k ? 45 : 36, 6, giay === '#f4efe4' ? '#cdbfa9' : '#f1e7d6', 3); if (!o.dress) alpha(c, .6, () => line(c, [[0, -7], [8, -3]], '#fff', 1.6)) })
      tube(c, [i ? 18 : -18, hipY - 4], e, g, o.dress ? [27, 20, 13] : m ? [38, 28, 23] : [36, 25, 19], col)
      if (!o.dress) alpha(c, .2, () => { path(c, `M${e[0] - 9} ${e[1] - 3}q8 5 16 0`, null, DAM, 1.8); line(c, [[g[0] - 9, g[1] - 5], [g[0] + 9, g[1] - 5]], DAM, 1.6) })
    })
    c.save(); c.translate(0, hipY); c.rotate(lean); c.translate(0, -hipY)
    const hands = o.hands ?? [[-48, 150], [48, 150]], sx = sw - (m ? 14 : 12), sh = [[-sx, shY + 17], [sx, shY + 17]]
    const arm = i => { const hd = Math.hypot(hands[i][0] - sh[i][0], hands[i][1] - 17), di = o.feet && o.elbow, rc = o.cam === i ? [60, 73] : o.reach ?? (di ? hd / 2 + 3 : hd > 128 && !o.elbow ? hd / 2 + 1.5 : hands[i][1] > 30 ? clamp(hd / 2 + 8, 34, 72) : sit ? clamp(hd / 2 + 14, 44, 72) : 72); return sleeve(c, sh[i], [hands[i][0], shY + hands[i][1]], rc, di && k ? k : o.elbow?.[i], o.elbow ? 0 : i ? 1 : -1, i, i ^ (o.near ?? 1) ? tint(top, DAM, .12) : top, skin, o) }
    if (o.hair === 'long') at(c, 0, shY - 56, big, () => head(c, o, t, true), tilt)
    const far = (o.near ?? 1) ? 0 : 1, kieu = o.rear ? 'tron' : o.ao ?? (o.dress && (o.dress > 80 || top === bot) ? 'tron' : AO[m ? 'nam' : 'nu'][so(o) % 5])
    if (kieu === 'hoodie') path(c, `M-34 ${shY + 8}C-40 ${shY - 26} 40 ${shY - 26} 34 ${shY + 8}z`, tint(top, DAM, .24))
    if (!o.front) arm(far)
    if (o.dress) { const D = o.dress, H = hipY + (o.hem ?? 88), w = Math.sin(t * 1.4 + (o.seed ?? 0)) * 2.5; path(c, `M${-ew + 1} ${hipY - 32}H${ew - 1}C${ew + 14} ${hipY - 8} ${D * .9} ${hipY + 26} ${D + w} ${H}Q${D * .5 + w} ${H + 14} ${w} ${H + 8}Q${-D * .5 + w} ${H + 15} ${-D + w} ${H}C${-D * .9} ${hipY + 26} ${-ew - 14} ${hipY - 8} ${-ew + 1} ${hipY - 32}z`, vgrad(c, hipY - 30, H + 10, bot, tint(bot, DAM, .12))); alpha(c, .22, () => path(c, `M-16 ${hipY}Q${-D * .5} ${hipY + 44} ${-D * .52 + w} ${H + 8}M4 ${hipY + 4}Q6 ${hipY + 50} ${2 + w} ${H + 6}M20 ${hipY}Q${D * .5} ${hipY + 44} ${D * .52 + w} ${H + 8}`, null, DAM, 2.4)) }
    path(c, `M${m ? -13 : -10} ${shY - 34}V${shY - 8}Q0 ${shY + 18} ${m ? 13 : 10} ${shY - 8}V${shY - 34}z`, vgrad(c, shY - 30, shY + 6, skinD, skin))
    const lung = hipY - 46, than = `M-15 ${shY - 11}C-30 ${shY - 6} ${-sw + 3} ${shY - 4} ${-sw} ${shY + 20}C${-sw + 1} ${shY + 50} ${-ew} ${lung - 24} ${-ew} ${lung}C${-ew} ${lung + 20} ${-hw} ${hipY - 14} ${-hw} ${hipY + 6}Q0 ${hipY + 17} ${hw} ${hipY + 6}C${hw} ${hipY - 14} ${ew} ${lung + 20} ${ew} ${lung}C${ew} ${lung - 24} ${sw - 1} ${shY + 50} ${sw} ${shY + 20}C${sw - 3} ${shY - 4} 30 ${shY - 6} 15 ${shY - 11}Q0 ${shY + 13} -15 ${shY - 11}z`
    path(c, than, top); c.save(); c.clip(new Path2D(than)); outfit(c, o, kieu, top, shY, hipY)
    const g = c.createLinearGradient(-sw, 0, sw, 0); g.addColorStop(0, 'rgba(255,244,222,.2)'); g.addColorStop(.35, 'rgba(255,244,222,0)'); g.addColorStop(.62, 'rgba(42,20,24,0)'); g.addColorStop(1, 'rgba(42,20,24,.24)'); c.fillStyle = g; c.fillRect(-60, shY - 14, 120, 170)
    alpha(c, .2, () => path(c, `M${-ew + 2} ${lung + 4}q12 9 22 6M${ew - 2} ${lung - 4}q-12 11 -24 7M${ew - 3} ${lung + 12}q-10 6 -17 4`, null, DAM, 2.2)); c.restore()
    if (o.chest) o.chest(c, shY, hipY)
    if (!o.rear) { const cc = o.collar ?? tint(top, '#ffffff', .24); if (o.collar || kieu === 'somi') for (const q of [-1, 1]) path(c, `M${q * 14} ${shY - 14}Q${q * 10} ${shY - 2} 0 ${shY + 5}L${q * 10} ${shY + 18}L${q * 23} ${shY - 5}z`, cc, tint(cc, DAM, .16), 1.2); else path(c, `M-16 ${shY - 12}Q0 ${shY + 13} 16 ${shY - 12}`, null, kieu === 'khoac' ? '#efe3cd' : cc, 5.5) }
    at(c, 0, shY - 56, big, () => { c.translate(0, big > 1 ? 6 : 0); head(c, o, t) }, tilt)
    if (o.scarf) o.scarf(c, shY)
    if (o.front) arm(far)
    const h = arm(1 - far)
    if (o.hold) o.hold(c, h, shY)
    c.restore()
  })
}
const walk = (ph, st = 44) => ({ feet: [[Math.sin(ph) * st, -Math.max(0, Math.cos(ph)) * 22], [-Math.sin(ph) * st, -Math.max(0, -Math.cos(ph)) * 22]], bob: -Math.abs(Math.cos(ph)) * 6, hands: [[-Math.sin(ph) * 30 - 32, 136], [Math.sin(ph) * 30 + 32, 136]], elbow: [1, 1] })
const NHI = { hair: 'bob', band: C.cream, top: C.mustard, bottom: '#3f6470', dress: 60, legs: C.skin, seed: 1, shoes: C.clayD }
const ANH = { hair: 'short', top: C.blue, bottom: '#3a3f4c', seed: 5, glasses: true, collar: C.cream, shoes: '#2f2a2c' }

/* ---- bong bóng ý nghĩ ---- */
function bubble(c, x, y, r, p, fn, { tail = [-.9, 1.25], col = C.white } = {}) {
  if (p <= 0) return
  alpha(c, Math.min(1, p * 2), () => {
    for (const [k, q] of [[1, .13], [1.32, .075]]) ell(c, x + tail[0] * r * k, y + tail[1] * r * k * .92, r * q * p, r * q * p, col)
    at(c, x, y, p, () => {
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ell(c, Math.cos(a) * r * .72, Math.sin(a) * r * .58, r * .42, r * .42, col) }
      ell(c, 0, 0, r * .95, r * .8, col)
      if (fn) fn(c)
    })
  })
}
const speech = (c, x, y, w, h, p, col = C.white, tail = 1) => { if (p > 0) at(c, x, y, p, () => { path(c, `M${tail * w * .12} ${h * .3}L${tail * w * .3} ${h * .86}L${tail * w * .38} ${h * .3}z`, col); rect(c, -w / 2, -h / 2, w, h, col, h * .42) }) }

/* ---- hồ ngoài cửa sổ: đúng shader của web ---- */
const lake = (() => {
  const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true }), pr = gl.createProgram()
  for (const [k, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s) }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, 1280, 720)
  const u = Object.fromEntries(['R', 'T', 'V', 'W'].map(n => [n, gl.getUniformLocation(pr, n)]))
  return (t, w) => { const s = w.reduce((p, q) => p + q, 0); gl.uniform2f(u.R, 1280, 720); gl.uniform1f(u.T, t + 40); gl.uniform1f(u.V, .3); gl.uniform4f(u.W, ...w.map(v => v / s)); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv }
})()
let NGAY = null // giờ của bối cảnh vừa vẽ, để chỉnh màu cảnh dựng tay
const DAY = { morning: [1, 0, 0, 0], noon: [0, 1, 0, 0], evening: [0, 0, 1, 0], night: [0, 0, 0, 1] }
const blend = (a, b, p) => DAY[a].map((v, i) => mix(v, DAY[b][i], io(clamp(p))))
const byDay = (w, m, n, e, d) => { const k = [m, n, e, d].map(hex); return '#' + [0, 1, 2].map(i => Math.round(k.reduce((s, q, j) => s + q[i] * w[j], 0)).toString(16).padStart(2, '0')).join('') }

const archPath = (c, x, y, w, h) => { const r = Math.min(h * .36, w / 2); c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + r); c.ellipse(x + w / 2, y + r, w / 2, r, 0, Math.PI, TAU); c.lineTo(x + w, y + h); c.closePath() }
function windowArch(c, x, y, w, h, t, day, f = 1) {
  NGAY = day
  const wood = byDay(day, '#f4f1e4', '#f7f7f1', '#7a4530', '#2b444a'), b = 16 * f
  c.save(); archPath(c, x - b, y - b, w + 2 * b, h + b); fill(c, wood); archPath(c, x, y, w, h); c.clip()
  const v = Math.max(w / 1280, h / 720), iw = 1280 * v, ih = 720 * v
  c.drawImage(lake(t, day), x + (w - iw) / 2, y + (h - ih) / 2, iw, ih)
  rect(c, x, y + h * .31, w, 11 * f, wood); rect(c, x + w / 2 - 5.5 * f, y, 11 * f, h * .31, wood)
  c.strokeStyle = 'rgba(10,20,22,.28)'; c.lineWidth = 16 * f; archPath(c, x, y, w, h); c.stroke(); c.restore()
}
/* Phòng của Nhi: một phòng duy nhất, mọi cảnh trong nhà đều ở đây. */
/* chỗ các hình và bong bóng của cảnh sẽ chiếm: tranh treo tường nằm dưới thì ẩn cả cảnh */
let VAT = []
const trong = (x0, y0, x1, y1) => !VAT.some(b => b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0)
function room(c, t, day, { wx = 620, wy = 90, ww = 760, wh = 560, lamp = 0 } = {}) {
  const wall = byDay(day, '#cddbce', '#c4dbe1', '#6a4037', '#1b3138'), low = byDay(day, '#b4c7b8', '#a7c5cd', '#4b2b26', '#13242a')
  c.fillStyle = vgrad(c, 0, H, wall, tint(wall, low, .7)); c.fillRect(0, 0, W, H)
  glow(c, wx + ww / 2, wy + wh * .55, 900, byDay(day, '#fff6d6', '#ffffff', '#e08a55', '#3f6d76'), .42)
  // kệ sách và tranh
  if (trong(96, 215, 476, 344)) { rect(c, 96, 330, 380, 14, byDay(day, '#a97a55', '#a97a55', '#8a4f37', '#3c4a48'), 4)
  ;['#c8563f', '#44707f', '#dca94b', '#4f9a72', '#f3ead6', '#a9603d', '#5f8ea3'].forEach((k, i) => rect(c, 120 + i * 27, 330 - 78 - rnd(i + 3) * 34, 22, 78 + rnd(i + 3) * 34, tint(k, wall, .18 + day[3] * .45), 3))
  alpha(c, 1 - day[3] * .5, () => thing(c, '03', 408, 331, 1.25)) }
  if (trong(1555, 130, 1765, 380)) at(c, 1660, 260, 1, () => { rect(c, -105, -130, 210, 250, byDay(day, '#f7f2e4', '#f7f2e4', '#8a4f37', '#33474a'), 6); rect(c, -86, -111, 172, 212, byDay(day, '#e9c9a4', '#f0d9b5', '#a8603f', '#22383d'), 3); ell(c, 24, -34, 34, 34, tint(C.clay, wall, day[3] * .6)); path(c, 'M-86 60Q-30 6 20 48T86 34V101H-86z', tint(C.glazeD, wall, .15 + day[3] * .5)) })
  windowArch(c, wx, wy, ww, wh, t, day)
  rect(c, wx - 60, wy + wh, ww + 120, 24, byDay(day, '#f4f1e4', '#f7f7f1', '#7a4530', '#2b444a'), 5)
  alpha(c, .16, () => rect(c, wx - 50, wy + wh + 24, ww + 100, 16, '#0c1715', 4))
  if (lamp) { line(c, [[1500, 0], [1500, 250]], byDay(day, '#5c5148', '#5c5148', '#2b1815', '#0c181b'), 4); path(c, 'M1430 330Q1438 252 1500 248Q1562 252 1570 330z', C.clay); ell(c, 1500, 332, 26, 12, '#ffe6a6'); glow(c, 1500, 350, 560, '#ffcf7d', .5 * lamp) }
}
const TABLE = 770
function table(c, day, y = TABLE) {
  const k = byDay(day, '#b98158', '#bd875d', '#7c452f', '#3d3a36')
  rect(c, -20, y, W + 40, 26, tint(k, '#ffffff', .16)); c.fillStyle = vgrad(c, y + 22, H, k, tint(k, '#1a0f0c', .42)); c.fillRect(0, y + 22, W, H)
  for (let i = 0; i < 4; i++) alpha(c, .1, () => line(c, [[0, y + 78 + i * 62], [W, y + 70 + i * 66]], '#2a120a', 3))
}
/* Phố chiều: nhà ống chạy song song nhiều lớp. scroll tính bằng px của lớp gần. */
function street(c, t, scroll, day, ground = 812) {
  NGAY = day
  const top = byDay(day, '#94bfc1', '#7ab8d4', '#4b426a', '#0b171d'), low = byDay(day, '#f5e8c7', '#d8eef2', '#f59a62', '#21343c')
  c.fillStyle = vgrad(c, 0, ground, top, low); c.fillRect(0, 0, W, H)
  if (day[2] > .1) alpha(c, day[2], () => { glow(c, 1380, 560, 620, '#ffc27a', .6); ell(c, 1380, 560, 74, 74, '#ffd08a') })
  for (const [k, sp, hh, w0, mixK] of [[1, .22, 250, 150, .62], [2, .55, 400, 210, .28]]) {
    const off = scroll * sp, first = Math.floor(off / w0)
    for (let i = first; i < first + W / w0 + 2; i++) {
      const r = n => rnd(i * 7.3 + k * 91 + n), x = i * w0 - off, h = hh * (.72 + r(1) * .5), y = ground - h
      const base = [C.clay, C.creamD, C.blue, C.mustard, C.rose, C.glaze][Math.floor(r(2) * 6)], col = tint(base, byDay(day, '#dfe6cf', '#cfe6ea', '#7b3d44', '#13242b'), mixK + day[3] * .25 + day[2] * .22)
      rect(c, x + 2, y, w0 - 4, h + 10, col); rect(c, x - 3, y - 10, w0 + 6, 14, tint(col, '#2a1a1a', .25), 3)
      if (r(5) > .55) path(c, `M${x} ${y - 8}L${x + w0 / 2} ${y - 60}L${x + w0} ${y - 8}z`, tint(C.clayD, col, .35))
      for (let f = 0; y + 34 + f * 92 < ground - 90; f++) for (let q = 0; q < 2; q++) {
        const lit = rnd(i * 31 + f * 7 + q * 3 + k) < .22 + day[2] * .3 + day[3] * .3, wx = x + w0 * (.17 + q * .4), wy = y + 34 + f * 92
        archPath(c, wx, wy, w0 * .26, 50); fill(c, lit ? tint('#ffd98f', col, .12) : tint(col, '#1b2a30', .45))
      }
      if (k === 2) { rect(c, x + w0 * .32, ground - 84, w0 * .36, 90, tint(col, '#241614', .5), [18, 18, 0, 0]); path(c, `M${x + 12} ${ground - 98}H${x + w0 - 12}L${x + w0 + 4} ${ground - 72}H${x - 4}z`, tint([C.red, C.glaze, C.cream][i % 3 < 0 ? 0 : i % 3], col, .15)) }
    }
  }
  const pave = byDay(day, '#b9b49e', '#c9c5b2', '#5b333a', '#1a2c33')
  c.fillStyle = vgrad(c, ground, H, pave, tint(pave, '#120d10', .5)); c.fillRect(0, ground, W, H)
  rect(c, 0, ground, W, 10, tint(pave, '#ffffff', .2))
  for (let i = Math.floor(scroll / 620); i < Math.floor(scroll / 620) + 5; i++) {
    const x = i * 620 - scroll + 160
    if (i % 2) { line(c, [[x, ground + 6], [x, ground - 380], [x + 70, ground - 410]], byDay(day, '#5a6a66', '#5a6a66', '#2f1d28', '#0a1418'), 9); ell(c, x + 82, ground - 402, 24, 11, '#ffe1a0'); glow(c, x + 82, ground - 390, 230, '#ffcf85', .15 + day[2] * .35 + day[3] * .4) }
    else tree(c, x, ground + 6, 1, t, byDay(day, '#5c8f6c', '#4f9a72', '#4a2c3f', '#17342f'), i)
  }
}
function tree(c, x, y, s, t, col, seed = 0) {
  at(c, x, y, s, () => {
    path(c, 'M-14 0C-8 -90 -12 -160 -4 -230H12C10 -160 12 -90 20 0z', tint('#6b4a3a', col, .4)); line(c, [[2, -170], [58, -240]], tint('#6b4a3a', col, .4), 11)
    for (const [a, b, r] of [[-62, -270, 72], [62, -286, 76], [0, -340, 92], [-20, -250, 62], [40, -230, 54]]) ell(c, a + Math.sin(t * .8 + a + seed) * 4, b + Math.cos(t * .7 + b) * 2, r, r * .84, tint(col, '#ffffff', b < -320 ? .08 : 0))
  })
}
const grain = (() => { const g = document.createElement('canvas'); g.width = g.height = 256; const x = g.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = 128 + (rnd(i * .731) - .5) * 70; d.data.set([v, v, v, 255], i * 4) } x.putImageData(d, 0, 0); return g })()
function paper(c) { // giấy tĩnh: có chất tay mà không làm nặng file
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .1; c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, W, H); c.restore()
  // thu nhỏ hai bậc rồi phóng lại là một lớp nhòe rẻ (Safari không có ctx.filter)
  const [b1, b2] = paper.b ??= [[240, 135], [60, 34]].map(([w, h]) => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q.getContext('2d') })
  b1.drawImage(c.canvas, 0, 0, 240, 135); b2.drawImage(b1.canvas, 0, 0, 60, 34); b1.drawImage(b2.canvas, 0, 0, 240, 135)
  c.save(); c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .28; c.drawImage(b1.canvas, 0, 0, W, H); c.globalCompositeOperation = 'screen'; c.globalAlpha = .05; c.drawImage(b1.canvas, 0, 0, W, H); c.restore()
  const g = c.createRadialGradient(W / 2, H * .46, H * .62, W / 2, H * .5, W * .7); g.addColorStop(0, 'rgba(10,8,12,0)'); g.addColorStop(1, 'rgba(10,8,12,.17)'); c.fillStyle = g; c.fillRect(0, 0, W, H)
}

/* Các cảnh cho 0:00–2:30 của bản một mạch. Mỗi hàm nhận (c, t) với t là giây trong audio. */
const cam = (c, x, y, z) => { x = clamp(x, W / 2 / z, W - W / 2 / z); y = clamp(y, H / 2 / z, H - H / 2 / z); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-x, -y) }
const reach = (o, wx, wy) => { const s = o.s ?? 1; return [(wx - o.x) / s * (o.flip ? -1 : 1), (wy - o.y) / s - ((o.sit ? 0 : -168) - 134)] }
const lakeFull = (c, t, day) => c.drawImage(lake(t, NGAY = day), 0, 0, W, H)
const fish = (c, x, y, s, t, dir = 1) => at(c, x, y, [s * dir, s], () => { const w = Math.sin(t * 9) * .25; at(c, -46, 0, 1, () => path(c, 'M4 0L-34 -26Q-24 0 -34 26z', C.clayD), w); path(c, 'M-48 0Q-6 -42 48 -4Q54 0 48 4Q-6 42 -48 0z', '#e8913c'); path(c, 'M-10 -24Q6 -44 20 -20z', C.clayD); path(c, 'M12 -20Q2 0 12 20', null, '#c96f24', 4); ell(c, 30, -6, 5, 5, C.ink); ell(c, 31.500, -7.500, 1.600, 1.600, '#fff'); path(c, 'M44 6q-6 5 -11 3', null, C.ink, 2.500) })
const cat = (c, x, y, s, t, look = 0, paw = 0) => at(c, x, y, s, () => {
  path(c, `M34 48C70 44 ${76 + Math.sin(t * 2.4) * 8} 6 ${58 + Math.sin(t * 2.4) * 10} -12`, null, C.glazeD, 13)
  path(c, 'M-36 58C-44 10 -30 -14 0 -14S44 10 36 58z', C.glaze); path(c, 'M-34 -28L-32 -66L-10 -50H10L32 -66L34 -28C38 0 18 14 0 14S-38 0 -34 -28z', C.glaze)
  for (const q of [-1, 1]) { ell(c, q * 14 + look * 3, -24, 5, 7, C.ink); ell(c, q * 14 + look * 3 + 1.500, -27, 1.700, 2, '#fff'); line(c, [[q * 20, -8], [q * 46, -12]], '#e9f4e4', 2); line(c, [[q * 20, -4], [q * 44, 0]], '#e9f4e4', 2) }
  path(c, 'M-4 -12H4L0 -7z', C.rose); path(c, 'M0 -7q-5 7 -9 2M0 -7q5 7 9 2', null, C.ink, 2.200)
  limb(c, [22, 18], [22 + paw * 52, 46 - paw * 74], 34, 34, 1, 15, C.glazeD)
})
const ICON = {
  talk: c => { speech(c, -26, -16, 74, 40, 1, C.glaze, -1); speech(c, 30, 20, 66, 36, 1, C.mustard, 1); for (const i of [-1, 0, 1]) ell(c, -26 + i * 15, -16, 4, 4, C.white) },
  tent: c => { path(c, 'M-70 40Q0 26 70 40V52H-70z', '#e9cf9a'); path(c, 'M-52 40L-6 -40L40 40z', C.red); path(c, 'M-20 40L-6 -8L10 40z', C.wine); path(c, 'M46 40C44 10 48 -8 52 -22M52 -22q-24 -4 -30 10M52 -22q20 -6 26 12M52 -22q-4 -18 -22 -16', null, C.glazeD, 6) },
  hill: c => { ell(c, 34, -34, 15, 15, '#f2c06a'); path(c, 'M-74 42L-22 -40L14 14L34 -12L74 42z', C.blueD); path(c, 'M-22 -40L-38 -14L-24 -20L-12 -10L-6 -16z', C.white) },
  noodle: (c, t) => { path(c, 'M-54 -4H54C52 34 30 46 0 46S-52 34 -54 -4z', C.blue); path(c, 'M-44 -6q10 -18 22 -4t22 0t22 0t20 2z', C.cream); line(c, [[12, -8], [58, -50]], C.clayD, 6); line(c, [[2, -8], [44, -54]], C.clayD, 6); path(c, 'M-24 -24q-8 -12 0 -22t0 -20', null, '#d9d3c2', 5) },
  duck: (c, t) => { ell(c, 4, 22, 44, 26, '#f0c04e'); path(c, 'M40 14L66 -2L52 32z', '#f0c04e'); ell(c, -26, -14, 23, 23, '#f0c04e'); path(c, 'M-46 -14L-70 -6L-46 -2z', '#e07b3a'); ell(c, -30, -19, 3.600, 3.600, C.ink); path(c, 'M8 16q18 12 30 0', null, '#d29f2e', 5); at(c, -24, -36, 1, () => { rect(c, -30, -3, 60, 8, C.wine, 4); rect(c, -18, -34, 36, 34, C.wine, 4); rect(c, -18, -12, 36, 8, C.red) }, Math.sin((t || 0) * 5) * .07) },
  sock: c => { path(c, 'M-22 -46H12V4C12 14 40 14 46 28C48 44 36 48 24 48H-4C-20 48 -26 36 -24 20z', C.rose); path(c, 'M-22 -46H12V-30H-22z', C.white); path(c, 'M-23 -14H12M-23 2H12', null, C.red, 6); path(c, 'M46 -34q2 -18 -12 -18t-14 12M34 -34v8', null, C.ink, 5) },
  cloud: c => { for (const [x, y, r] of [[-30, 6, 28], [4, -10, 34], [38, 8, 26], [6, 16, 30]]) ell(c, x, y, r, r * .8, '#bcd3da'); path(c, 'M-52 -8Q-76 -14 -74 -36M-42 -16Q-40 -40 -56 -46', null, '#8fb0ba', 6); ell(c, -48, 6, 3.500, 3.500, C.ink); line(c, [[-20, 34], [-20, 50]], '#bcd3da', 10); line(c, [[30, 32], [30, 50]], '#bcd3da', 10) },
}
const KINDS = Object.keys(ICON)
const spark = (c, x, y, s, p, col = '#fff3c9') => { if (p > 0 && p < 1) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, r0 = s * (.5 + p * .5), r1 = s * (.7 + p * .9); alpha(c, 1 - p, () => line(c, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], col, 6)) } }
const phones = (c, y = 0) => { path(c, `M-52 ${y}C-56 -78 56 -78 52 ${y}`, null, C.ink, 9); for (const s of [-1, 1]) rect(c, s * 52 - 13, y - 16, 26, 44, C.clay, 12) }

/* 1 · chiếc cốc trên bậu cửa */
function sillCup(c, t) {
  const z = kf(t, [[0, 1], [2.6, 1.06], [5.2, 2.05], [6.3, 2.12]]), q = io(seg(t, 2.6, 5.2))
  cam(c, mix(960, 905, q), mix(540, 655, q), z)
  lakeFull(c, t, DAY.morning)
  rect(c, 1395, -20, 30, 860, '#f4f1e4'); rect(c, -10, 120, W + 20, 26, '#f4f1e4')
  alpha(c, .12, () => rect(c, 1425, -20, 14, 860, '#0c1715'))
  c.fillStyle = vgrad(c, 800, H, '#fbf8ec', '#d9d6c4'); c.fillRect(-20, 800, W + 40, 320); alpha(c, .13, () => rect(c, -20, 862, W + 40, 10, '#0c1715'))
  shadow(c, 905, 838, 170); steam(c, 905, 560, 1.7, t)
  cup(c, 905, 838, 5.4, { tail: Math.sin(t * 7) * .32 * seg(t, 3.4, 3.9), blink: +(Math.abs(t - 4.5) < .1 || Math.abs(t - 4.85) < .1) })
  shadow(c, 1240, 834, 90); thing(c, '03', 1240, 838, 3.3); thing(c, '12', 440, 838, 3.1)
}
/* 2 · phiên chợ đồ cũ */
function market(c, t) {
  cam(c, kf(t, [[6, 930], [8, 985], [11.4, 975]]), 540, kf(t, [[6, 1.03], [8.4, 1.12], [11.4, 1.16]]))
  street(c, t, 340, blend('noon', 'evening', .55))
  for (let i = 0; i < 3; i++) alpha(c, .55, () => person(c, { x: 260 + i * 640 + (t - 6) * (i % 2 ? -42 : 36), y: 850, s: 1.02, turn: i % 2 ? -.9 : .9, hair: ['short', 'bun', 'pony'][i], top: ['#7c5a5e', '#8a6a55', '#5e6a72'][i], bottom: '#4a3f4a', seed: i, blush: 0, ...walk(t * 5 + i * 2, 36) }, t))
  const got = io(seg(t, 8.3, 9.2)), cx = mix(1052, 1120, got), cy = mix(716, 560, got)
  const n = { ...NHI, x: 960, y: 1010, s: 1.62, turn: kf(t, [[6, -.7], [7, -.6], [7.6, .35], [9.2, .15]]), tilt: kf(t, [[7.4, 0], [7.9, .1], [9.4, .06], [10, -.08]]), lean: kf(t, [[7.4, 0], [8.3, .09], [9.2, 0]]), eyes: t > 9.5 && t < 10.7 ? 'happy' : 'open', mouth: t > 9.4 ? 'laugh' : t > 7.7 ? 'o' : 'small', gaze: t > 7.6 ? [3, 4 - got * 2] : [-3, 3] }
  n.hands = [reach(n, mix(850, 860, got), mix(740, 760, got)), reach(n, kf(t, [[7.7, 1080], [8.3, 1080], [9.2, 1142]]), kf(t, [[7.7, 800], [8.3, 690], [9.2, 568]]))]
  person(c, n, t)
  if (t > 8.3) { cup(c, cx, cy + 40, 2.3, { rot: Math.sin(t * 2.5) * .05, tail: Math.sin(t * 8) * .3 * seg(t, 9.5, 10) }); const h = n.hands[1]; nam(c, n.x + h[0] * 1.62 + 6, cy + 8, 20, 0) }
  spark(c, 1120, 530, 120, seg(t, 9.35, 10.1))
  c.fillStyle = vgrad(c, 718, H, '#a9603d', '#4b2a22'); c.fillRect(-40, 718, W + 80, 420); rect(c, -40, 706, W + 80, 20, '#cf9266')
  for (const [id, x, s] of [['10', 210, 2.2], ['01', 400, 2.5], ['12', 600, 2.1], ['08', 770, 2], ['04', 1250, 2.4], ['07', 1440, 2.1], ['05', 1640, 2.1], ['02', 1820, 1.9]]) thing(c, id, x, 716, s)
  if (t <= 8.3) { cup(c, 1052, 716, 2.3); glow(c, 1052, 670, 190, '#fff1b8', .5 * Math.sin(seg(t, 7.2, 8.4) * Math.PI)) }
  for (let i = 0; i < 9; i++) { path(c, `M${-60 + i * 230} -20h230v120q-115 80 -230 0z`, i % 2 ? C.cream : C.red); }
  c.beginPath(); c.moveTo(-40, 190); c.quadraticCurveTo(960, 300, W + 40, 190); c.strokeStyle = '#3a2726'; c.lineWidth = 4; c.stroke()
  for (let i = 0; i < 13; i++) { const p = i / 12, x = -40 + p * (W + 80), y = 190 + 4 * p * (1 - p) * 55 + 14; ell(c, x, y, 9, 12, '#ffe6a8'); glow(c, x, y, 70, '#ffd27d', .3 + .08 * Math.sin(t * 2 + i)) }
}
/* 3–6 · người mới quen, con cá, con mèo, và một chút thích */
function visit(c, t) {
  const day = blend('noon', 'evening', seg(t, 22, 26.6) * .75)
  const z = kf(t, [[11, 1], [13.4, 1.05], [18.45, 1.08], [18.75, 1.62], [20.1, 1.68], [20.5, 1.02], [23.6, 1.02], [26.7, 1.3]]), cx = kf(t, [[11, 960], [18.45, 985], [18.75, 640], [20.1, 640], [20.5, 960], [23.6, 960], [26.7, 950]]), cy = kf(t, [[11, 540], [18.45, 530], [18.75, 585], [20.1, 585], [20.5, 540], [23.6, 540], [26.7, 600]])
  cam(c, cx, cy, z); room(c, t, day, { wx: 560, ww: 800, wy: 70, wh: 540 })
  const lau = t > 18.65 && t < 21.2, shy = seg(t, 24, 25), jig = lau ? Math.sin(t * 26) * 3 : 0
  const held = io(seg(t, 12.3, 13.3)) * (1 - io(seg(t, 24.4, 25.2))), kx = mix(1010, 1112, held), ky = mix(792, 640, held)
  const n = { ...NHI, sit: true, x: 600, y: 915 + jig, s: 1.9, turn: kf(t, [[11, .5], [18.5, .55], [18.8, .1], [20, .15], [20.6, .5], [24.4, .5], [24.9, -.35], [25.8, -.3], [26.2, .4]]), tilt: kf(t, [[14, 0], [15, .06], [18.6, .05], [18.8, -.16], [20, -.12], [20.7, .05], [24.5, .05], [25, -.09], [26.2, .08]]), lean: kf(t, [[18.6, 0], [18.8, -.06], [20.2, -.04], [20.8, .03], [25.5, .03], [26.5, .1]]), eyes: lau ? 'happy' : shy > .5 && t < 25.7 ? 'closed' : 'open', mouth: lau ? 'laugh' : t > 20.8 && t < 23.4 ? 'talk' : 'smile', blush: 1 + shy * 1.1 }
  n.hands = lau && t < 20.3 ? [[-30, 116], reach(n, 660, 655 + jig)] : [reach(n, 640, 812), reach(n, 800, 812)]
  const a = { ...ANH, sit: true, x: 1310, y: 915, s: 1.98, turn: kf(t, [[11, -.55], [13.2, -.4], [15, -.25], [18.6, -.6]]), tilt: kf(t, [[13.4, 0], [14.2, -.16], [15.2, .12], [16.3, .02], [18.8, .1], [20.5, .04]]), gaze: t > 12 && t < 16.3 ? [-3, 4] : undefined, mouth: t > 16.4 && t < 18.5 ? 'talk' : t > 13.4 && t < 16.4 ? 'small' : t > 19 ? 'laugh' : 'smile', brow: t > 13.4 && t < 16.2 ? -.7 : 0, eyes: t > 23.3 && t < 24.4 ? 'happy' : 'open' }
  a.hands = [reach(a, mix(1100, kx + 58, Math.max(seg(t, 11.6, 12.3), held)), mix(800, ky - 34, Math.max(seg(t, 11.6, 12.3), held))), reach(a, mix(1420, kx + 92, held), mix(796, ky + 6, held))]; a.near = 0
  for (const x of [600, 1310]) { rect(c, x - 100, 640, 200, 330, tint(C.woodD, '#1a0f0c', .1 + day[2] * .2), 34); rect(c, x - 78, 662, 156, 300, tint(C.wood, '#1a0f0c', .1 + day[2] * .2), 24) }
  person(c, n, t); person(c, a, t); table(c, day)
  const bloom = back(seg(t, 24.2, 25.6))
  at(c, 955, 800, 1.5, () => { path(c, 'M-26 -46H26L20 0H-20z', C.clay); rect(c, -30, -52, 60, 13, C.clayD, 3); path(c, `M0 -52C-4 ${-74 - bloom * 14} 4 ${-90 - bloom * 26} 0 ${-100 - bloom * 34}`, null, C.glazeD, 5); path(c, 'M0 -70q-30 -4 -34 -26q28 -2 34 26M0 -62q26 -2 32 -22q-26 -4 -32 22', C.glaze); at(c, 0, -102 - bloom * 34, .35 + bloom * .75, () => { for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + .2; ell(c, Math.cos(q) * 17 * bloom, Math.sin(q) * 17 * bloom, 13, 11, C.rose, q) } ell(c, 0, 0, 9, 9, C.mustard) }) })
  if (held < 1) shadow(c, kx, ky + 4, 60 * (1 - held))
  cup(c, kx, ky, 2.5, { rot: held * kf(t, [[13.3, 0], [14.2, -.18], [15.2, .16], [16.2, 0]]), tail: Math.sin(t * 9) * .35 * seg(t, 16, 16.4) })
  if (held > .1) a.hands.forEach((h, i) => nam(c, a.x + h[0] * a.s, a.y - 134 * a.s + h[1] * a.s, 24, i))
  thing(c, '10', 1500, 800, 1.6); steam(c, 1500, 690, .7, t, .8)
  const fb = pop(t, 16.45) * (1 - io(seg(t, 23.3, 23.6))), hop = seg(t, 21.9, 22.9)
  const cb = pop(t, 20.75) * (1 - io(seg(t, 23.4, 23.7)))
  const inShot = t < 18.55 || t > 20.4
  if (inShot) {
    bubble(c, 1330, 215, 150, fb, () => { if (hop <= 0) { fish(c, Math.sin(t * 1.6) * 24, Math.sin(t * 3) * 8, 1.35, t, Math.cos(t * 1.6) > 0 ? 1 : -1) } for (let i = 0; i < 4; i++) { const l = (t * .5 + i / 4) % 1; alpha(c, 1 - l, () => { c.beginPath(); c.arc(-60 + i * 36, 60 - l * 110, 5 + i, 0, TAU); c.strokeStyle = C.blue; c.lineWidth = 3; c.stroke() }) } })
    bubble(c, 575, 215, 155, cb, () => cat(c, 0, 24, 1.35, t, hop > 0 ? 1.5 : .3, seg(t, 22.5, 22.9) * (1 - seg(t, 23, 23.3))), { tail: [.45, 1.3] })
    if (hop > 0 && t < 23.6) { const p = io(hop); at(c, mix(1330, 672, p), 215 - Math.sin(p * Math.PI) * 120 + p * 30, 1 - seg(t, 23.3, 23.6), () => fish(c, 0, 0, 1.2, t, -1), -Math.cos(p * Math.PI) * .7) }
  }
}
/* 7–8 · đường về, những chuyện muốn kể */
function wayHome(c, t) {
  const up = io(seg(t, 37.6, 40.6)), day = blend('evening', 'night', seg(t, 33, 41) * .62)
  c.fillStyle = byDay(day, '#94bfc1', '#7ab8d4', '#4b426a', '#0b171d'); c.fillRect(0, 0, W, H)
  if (up > 0) for (let i = 0; i < 40; i++) alpha(c, up * (.35 + .5 * Math.abs(Math.sin(t + i))), () => ell(c, rnd(i) * W, rnd(i + 50) * 700, 2.6, 2.6, '#fff6d8'))
  c.save(); c.translate(0, up * 430); street(c, t, (t - 26) * 235, day)
  const n = { ...NHI, x: 640, y: 832, s: 1.38, turn: .85, tilt: kf(t, [[27, 0], [30, -.08], [34, -.04], [38, -.2]]), eyes: t > 34.4 && t < 36 ? 'happy' : 'open', gaze: [3, -3], mouth: t > 34.4 && t < 37 ? 'laugh' : 'smile', ...walk((t - 26) * 5.2) }
  n.behind = null; n.chest = (k, sy, hy) => { path(k, `M-30 ${sy}L34 ${hy - 6}`, null, C.clayD, 8); rect(k, 14, hy - 22, 54, 50, C.clay, 9) }
  shadow(c, 640, 842, 96, .28); person(c, n, t); c.restore()
  const list = [['talk', 27.3], ['noodle', 28.9], ['tent', 30.7], ['hill', 32.2], ['duck', 34], ['sock', 35.3], ['cloud', 36.5]]
  list.forEach(([k, a], i) => { const l = t - a; if (l < 0) return; const p = 1 - Math.exp(-l * 1.3); bubble(c, mix(770, 1060 + (i % 3) * 300, p) + Math.sin(l * .9 + i) * 10, mix(320, i % 3 === 1 ? 170 : 330, p), 112, pop(t, a, .6) * (1 - io(seg(l, 3.9, 4.3))), k2 => dan(k2, k, t), { tail: l < 1.4 ? [-.9, 1.1] : [-.2, 1.3] }) })
  if (up > 0) for (let i = 0; i < 12; i++) { const a = 38 + i * .17, l = t - a; if (l > 0) bubble(c, [900, 1290, 1610, 1790, 1090, 1450, 330, 1700, 1190, 140, 1530, 1000][i], 900 - l * (150 + rnd(i) * 60), 62 + rnd(i + 3) * 34, pop(t, a, .5), k => at(k, 0, 0, .62, q => ICON[KINDS[i % 7]](q, t)), { tail: [Math.sin(i) * .3, 1.35] }) }
}
/* 9 · điện thoại buổi tối */
function phoneNight(c, t) {
  const day = blend('evening', 'night', .8); cam(c, 960, 540, kf(t, [[41, 1.06], [46.1, 1.14]])); VAT = [[0, 0, W, H]]; room(c, t, day, { lamp: 1, wx: 420, ww: 720, wy: 70, wh: 540 }); VAT = []
  const n = { ...NHI, top: '#c98a7a', sit: true, x: 980, y: 930, s: 2.05, turn: -.12, tilt: .07 + Math.sin(t * 1.1) * .02, gaze: [-1, 5], mouth: t > 43.6 ? 'laugh' : 'smile', eyes: t > 44.2 && t < 45.4 ? 'happy' : 'open' }
  n.hands = [reach(n, 925 + Math.sin(t * 14) * 3, 742), reach(n, 1010, 748)]; n.elbow = [1, -1]
  person(c, n, t); glow(c, 968, 680, 230, '#cfeaf2', .16); table(c, day)
  thing(c, '09', 968, 792, 1.55, -.12); n.hands.forEach((h, i) => nam(c, n.x + h[0] * n.s, n.y - 134 * n.s + h[1] * n.s + 4, 24, i))
  cup(c, 1290, 802, 2.3); steam(c, 1290, 690, .8, t)
  ;['duck', 'tent', 'sock', 'noodle', 'cloud', 'talk'].forEach((k, i) => { const a = 41.6 + i * .62, l = t - a; if (l < 0) return; const p = out(seg(l, 0, .7)), sd = i % 2 ? 1 : -1; bubble(c, mix(968, 960 + sd * (330 + (i >> 1) * 150), p), mix(690, 470 - (i >> 1) * 125, p) + Math.sin(t * 1.4 + i) * 7, 92, pop(t, a, .5), q => at(q, 0, 0, .85, z => dan(z, k, t)), { tail: [-sd * .8, 1.2] }) })
}
/* 10 · hai người trên cầu gỗ */
function dock(c, t) {
  const day = blend('noon', 'evening', seg(t, 46.4, 52.6)); cam(c, 960, 540, kf(t, [[46, 1.12], [53.8, 1]])); lakeFull(c, t, day)
  const j = seg(t, 49.2, 50.5), wood = byDay(day, '#b98a63', '#b98a63', '#6a3a30', '#22302f')
  if (j > 0 && j < 1) at(c, mix(1120, 1370, j), 800 - Math.sin(j * Math.PI) * 210, 1, () => fish(c, 0, 0, 1.1, t), mix(-.9, .9, j))
  for (const [x, a] of [[1120, 49.2], [1370, 50.5]]) { const q = seg(t, a, a + 1.1); if (q > 0 && q < 1) alpha(c, 1 - q, () => { c.beginPath(); c.ellipse(x, 812, 30 + q * 120, 7 + q * 18, 0, 0, TAU); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); for (let i = -2; i < 3; i++) ell(c, x + i * 26 * (1 + q), 800 - Math.sin(q * Math.PI) * (70 - Math.abs(i) * 14), 6, 8, '#fff') }) }
  path(c, 'M250 1100L560 806H960L1010 1100z', wood); for (let i = 0; i < 6; i++) alpha(c, .22, () => line(c, [[548 - i * i * 11, 822 + i * i * 9 + i * 12], [963 + i * i * 2, 822 + i * i * 9 + i * 12]], '#1c1012', 4))
  for (const x of [590, 930]) rect(c, x - 11, 760, 22, 190, tint(wood, '#1c1012', .3), 5)
  const lean = kf(t, [[50.6, 0], [52.2, .1]]), dim = k => tint(k, '#3a1c22', day[2] * .35)
  person(c, { ...NHI, rear: true, sit: true, x: 690, y: 838, s: 1.28, lean, tilt: lean, top: dim(C.mustard), hands: t > 49.5 && t < 51 ? [[-60, 146], reach({ x: 690, y: 838, s: 1.28, sit: true }, 850, 640)] : [[-60, 146], [56, 146]] }, t)
  person(c, { ...ANH, rear: true, sit: true, x: 838, y: 838, s: 1.36, lean: -lean * .5, tilt: -lean * .7, top: dim(C.blue), hands: [[-56, 146], [62, 146]] }, t)
  cup(c, 584, 846, 1.05)
}
/* 11 · một câu hỏi */
function ask(c, t) {
  const day = blend('evening', 'night', .15); cam(c, 960, 560, kf(t, [[53.4, 1.2], [56.4, 1.36]])); room(c, t, day, { wx: 560, ww: 800, wy: 70, wh: 540 })
  const n = { ...NHI, sit: true, x: 960, y: 925, s: 2.1, turn: kf(t, [[53.5, .4], [54.5, 0]]), gaze: t > 54.4 ? [0, 0] : [3, 3], tilt: kf(t, [[54, 0], [55.4, .09]]), mouth: 'small', eyes: 'open' }
  n.hands = [reach(n, 905, 770), reach(n, 1030, 770)]; person(c, n, t); table(c, day); steam(c, 965, 690, .9, t); cup(c, 965, 810, 2.7); n.hands.forEach((h, i) => nam(c, n.x + h[0] * n.s, n.y - 134 * n.s + h[1] * n.s, 25, i))
}
/* 12 · khi người ấy rời đi */
function leaving(c, t) {
  const day = blend('evening', 'night', seg(t, 57, 60)); cam(c, kf(t, [[56, 960], [59, 900], [62.6, 880]]), 540, kf(t, [[56, 1], [62.6, 1.1]])); room(c, t, day, { wx: 560, ww: 800, wy: 70, wh: 540, lamp: 0 })
  const go = seg(t, 57.3, 60), a = { ...ANH, x: 1310 + inn(go) * 200 + go * 640, y: 1200, s: 1.98, turn: .8, mouth: 'flat', gaze: [2, 3], ...walk(go * 13, 40) }
  for (const x of [600, 1310]) { const k = .1 + day[2] * .2 + day[3] * .5; rect(c, x - 100, 640, 200, 330, tint(C.woodD, '#0c1518', k), 34); rect(c, x - 78, 662, 156, 300, tint(C.wood, '#0c1518', k), 24) }
  if (t < 57.3) { const s = { ...ANH, sit: true, x: 1310, y: 915, s: 1.98, turn: -.3, mouth: 'flat', gaze: [-1, 4] }; s.hands = [reach(s, 1180, 796), reach(s, 1420, 796)]; person(c, s, t) }
  else { const rise = io(seg(t, 57.3, 57.9)); a.y = mix(1230, 1190, rise); alpha(c, 1 - seg(t, 59.2, 59.9), () => person(c, a, t)) }
  const n = { ...NHI, sit: true, x: 600, y: 915, s: 1.9, turn: kf(t, [[57.2, .4], [58.6, .75], [60.2, .7], [61.4, .15]]), tilt: kf(t, [[59, 0], [60.4, .1], [62, .04]]), gaze: t > 60.8 ? [1, 5] : [3, 0], mouth: t > 61.6 ? 'small' : 'flat', brow: -.8, blush: .5 }
  n.hands = [reach(n, 640, 812), reach(n, 760, 812)]; person(c, n, t); table(c, day)
  alpha(c, day[3] * .32, () => { c.fillStyle = '#081216'; c.fillRect(-200, -200, 2400, 1500) })
  // những gì còn lại lần lượt sáng lên
  const on = a => io(seg(t, a, a + .7))
  glow(c, 900, 740, 260, '#ffd58c', .5 * on(59.9)); glow(c, 220, 290, 260, '#ffd58c', .42 * on(60.5)); glow(c, 408, 270, 200, '#ffd58c', .42 * on(61)); glow(c, 1660, 250, 270, '#ffd58c', .42 * on(61.5))
  cup(c, 900, 802, 2.5); steam(c, 900, 680, .8, t, on(59.9)); rect(c, 1150, 744, 52, 58, 'rgba(190,220,224,.45)', 8)
}
/* 13 · chiếc cốc, lớp vẽ */
function hug(c, t) {
  const day = blend('morning', 'noon', .3); cam(c, 960, 520, kf(t, [[62.4, 1.12], [64.9, 1.24]])); room(c, t, day, { wx: 560, ww: 800, wy: 60, wh: 560 })
  const n = { ...NHI, sit: true, x: 960, y: 960, s: 2.35, turn: -.1, tilt: kf(t, [[62.6, 0], [64, -.1]]), eyes: t > 63.3 ? 'closed' : 'open', gaze: [0, 5], mouth: 'smile', blush: 1.3 }
  n.hands = [reach(n, 900, 705), reach(n, 1016, 705)]; n.reach = 33; person(c, n, t); table(c, day, 830); steam(c, 960, 640, .9, t); cup(c, 960, 752, 2.5); for (const i of [0, 1]) nam(c, 960 + (i ? 62 : -62), 712, 28, i)
}
function painting(c, t) {
  const day = DAY.noon; cam(c, 1000, 540, kf(t, [[64.6, 1.04], [67.2, 1.1]])); room(c, t, day, { wx: 120, ww: 560, wy: 80, wh: 540 })
  c.fillStyle = vgrad(c, 850, H, '#c9a47c', '#8b6146'); c.fillRect(-100, 850, 2200, 400)
  line(c, [[1330, 300], [1230, 900]], C.wood, 16); line(c, [[1330, 300], [1470, 900]], C.wood, 16); at(c, 1345, 500, 1, () => { rect(c, -205, -215, 410, 380, '#fffdf4', 5); alpha(c, .12, () => rect(c, -205, 158, 410, 8, '#000')); const p = seg(t, 64.8, 66.7); c.save(); c.beginPath(); c.rect(-205, -215, 410 * (p * 1.05), 380); c.clip(); ell(c, 0, -20, 165, 130, '#dbe9d8'); creature(c, 0, -20, 6, { col: C.glazeD, lw: 2.6 }); c.restore() }, -.03); rect(c, 1130, 664, 430, 18, C.woodD, 4)
  const p = seg(t, 64.8, 66.7), bx = mix(1160, 1470, p) - 20, by = 480 + Math.sin(t * 11) * 58
  const n = { ...NHI, x: 930, y: 930, s: 1.6, turn: .62, tilt: Math.sin(t * 2) * .04 + .03, lean: .05, gaze: [3, 1], mouth: t > 66 ? 'laugh' : 'smile', bottom: '#3f6470', chest: (k, sy, hy) => { path(k, `M-32 ${sy + 46}H32L38 ${hy + 60}H-38z`, C.cream); ell(k, -8, hy - 10, 8, 6, C.clay); ell(k, 14, hy + 20, 7, 7, C.blue) } }
  n.reach = 92; n.hands = [reach(n, 850, 700), reach(n, bx - 66, by + 40)]; shadow(c, 930, 936, 120); person(c, n, t); line(c, [[bx - 74, by + 52], [bx, by]], C.woodD, 8); ell(c, bx + 2, by - 2, 8, 8, C.glazeD)
  at(c, 846, 706, 1, () => { ell(c, 0, 0, 62, 40, '#b07a50', .2); [C.red, C.mustard, C.glaze, C.blue].forEach((k, i) => ell(c, -34 + i * 22, -10 + (i % 2) * 14, 9, 8, k)) })
}
/* 14 · bạn cũ gọi */
function call(c, t) {
  const day = blend('evening', 'evening', 0); cam(c, 930, 540, kf(t, [[67, 1.02], [70.8, 1.12]])); VAT = [[1500, 0, W, H]]; room(c, t, day, { lamp: .7, wx: 420, ww: 720, wy: 70, wh: 540 }); VAT = []
  const up = io(seg(t, 68, 68.8)), n = { ...NHI, sit: true, x: 820, y: 920, s: 2, turn: kf(t, [[67.2, .1], [67.7, .6], [69, .25]]), gaze: t < 68.6 ? [3, 5] : undefined, tilt: kf(t, [[68, 0], [68.9, .12]]), mouth: t > 68.9 ? (t % 1.4 < .7 ? 'laugh' : 'talk') : t > 67.6 ? 'o' : 'small', eyes: t > 69.2 ? 'happy' : 'open' }
  const px = mix(1090, 914, up), py = mix(792, 630, up); n.hands = [reach(n, 720, 794), reach(n, t < 68 ? mix(960, 1080, seg(t, 67.6, 68)) : px, t < 68 ? 790 : py - 30)]
  person(c, n, t); table(c, day); const ring = t < 68 ? Math.sin(t * 60) * 5 : 0
  thing(c, '09', px + ring, py + 8, mix(1.5, 1.15, up), mix(-.05, -.25, up)); if (up > .3) nam(c, n.x + n.hands[1][0] * 2, n.y - 268 + n.hands[1][1] * 2, 25, 0)
  if (t < 68.1) for (let i = 0; i < 3; i++) { const l = (t * 1.6 + i / 3) % 1; alpha(c, 1 - l, () => { c.beginPath(); c.arc(1090, 720, 90 + l * 80, -2.1, -1.04); c.strokeStyle = '#ffe1a6'; c.lineWidth = 7; c.stroke() }) }
  bubble(c, 1330, 300, 190, pop(t, 68.7), k => { k.save(); k.beginPath(); k.ellipse(0, 0, 165, 140, 0, 0, TAU); k.clip(); person(k, { sit: true, x: 0, y: 208, s: 1.22, hair: 'bun', top: C.glaze, seed: 9, turn: -.3, mouth: t % 1.4 < .7 ? 'talk' : 'laugh', eyes: 'happy', hands: [[-60, 150], [52, -30]] }, t); k.restore() }, { tail: [-1.15, .8] })
}
/* 15 · những ô cửa sáng đèn */
function windows(c, t) {
  const z = kf(t, [[70.6, 3.1], [73.4, 1.04], [74.6, 1]], out); cam(c, mix(960, 733, (z - 1) / 2.1), mix(540, 330, (z - 1) / 2.1), z)
  const wall = '#4b3340'; c.fillStyle = vgrad(c, 0, H, wall, '#2a2030'); c.fillRect(-900, -600, 3800, 2400)
  const women = [['pony', C.glaze, 'smile'], ['bob', C.mustard, 'smile'], ['lowbun', C.rose, 'small', '#b9b4b0'], ['long', C.blue, 'small'], ['bun', C.clay, 'smile'], ['long', C.cream, 'flat'], ['bob', C.blueD, 'smile'], ['pony', C.red, 'small']]
  women.forEach(([hair, top, mouth, hc], i) => {
    const x = 190 + (i % 4) * 400 - (i % 4 > 1 ? 0 : 0), y = 110 + (i >> 2) * 410, on = io(seg(t, 71 + i * .22, 71.6 + i * .22)); const lit = i === 1 ? 1 : on
    c.save(); archPath(c, x - 14, y - 14, 328, 330); fill(c, '#6d4a4f'); archPath(c, x, y, 300, 302); c.clip(); c.fillStyle = tint('#2b2b3a', ['#f0c581', '#f3cf90', '#e8b57d', '#efc48c'][i % 4], lit); c.fillRect(x, y, 300, 320)
    alpha(c, .15 + lit * .85, () => { rect(c, x + (i % 2 ? 214 : 20), y + 90, 58, 90, tint('#c98f5e', '#f0c581', .3), 5); person(c, { sit: true, x: x + 150, y: y + 326, s: 1.12, hair, hairCol: hc, top, mouth, seed: i * 2.3, turn: Math.sin(t * .6 + i * 2) * .35, tilt: Math.sin(t * .8 + i) * .05, hands: [[-60, 150], [60, 150]] }, t) })
    c.restore(); rect(c, x - 30, y + 300, 360, 20, '#7d565a', 4); if (i % 3 === 0) thing(c, ['03', '08', '04'][i / 3 | 0], x + 40, y + 301, .95); if (i === 1) cup(c, x + 244, y + 301, .95)
    glow(c, x + 150, y + 170, 260, '#ffcb7a', .14 * lit)
  })
}
/* 16 · cô bé giữa những lời dặn */
function littleGirl(c, t) {
  const g = seg(t, 74.4, 80.1); cam(c, 960, 560, mix(1.12, 1, io(g)))
  c.fillStyle = vgrad(c, 0, H, '#d8a27c', '#f0d2a6'); c.fillRect(-200, -200, 2400, 1500); c.fillStyle = vgrad(c, 800, H, '#b97b58', '#7c4a3a'); c.fillRect(-200, 800, 2400, 500)
  const big = (x, col, leg, sk) => { if (sk) path(c, `M${x - 130} -60H${x + 130}L${x + 190} 420H${x - 190}z`, col); else rect(c, x - 135, -60, 270, 330, col); for (const q of [-1, 1]) { rect(c, x + q * 66 - 42, sk ? 400 : 230, 84, sk ? 420 : 590, leg, 20); ell(c, x + q * 74, 822, 84, 30, '#3b2723') } }
  big(300, C.blueD, C.skinD, true); big(1630, '#5a4a52', '#5a4a52', false); alpha(c, .9, () => big(1250, C.clayD, C.skinD, true))
  const n = { x: 800, y: 836, s: .98, big: 1.22, hair: 'pig', top: C.mustard, bottom: C.mustardD, dress: 62, hem: 66, seed: 3, turn: kf(t, [[75, -.5], [76.2, -.5], [76.6, .6], [78, .6], [78.4, -.2]]), tilt: kf(t, [[75, -.12], [76.2, -.12], [76.7, .12], [78, .12], [78.6, 0]]), gaze: [t < 76.4 ? -3 : t < 78.2 ? 3 : 0, -5], mouth: t > 77.8 ? 'flat' : 'small', brow: -.7 * seg(t, 76, 78), hands: [[-12, 134], [12, 134]], shoes: C.red, bob: seg(t, 77.4, 79) * 12 }
  shadow(c, 800, 842, 90, .25); person(c, n, t)
  ;[[330, 250, 300, 74.9, C.white, 1], [1330, 190, 330, 75.7, '#ffe9c4', -1], [620, 120, 280, 76.5, '#f8d9c6', 1], [1080, 330, 290, 77.3, C.white, -1], [420, 440, 260, 78, '#ffe9c4', 1], [1210, 480, 280, 78.6, '#f8d9c6', -1]].forEach(([x, y, w, a, col, d]) => { const p = pop(t, a, .45); at(c, x + Math.sin(t * 1.3 + x) * 5, y - (1 - p) * 60, 1, () => { speech(c, 0, 0, w, 116, p, col, d); if (p > 0) at(c, 0, 0, p, () => { for (const r of [-1, 1]) path(c, `M${-w * .34} ${r * 18}q16 -14 32 0t32 0t32 0t32 0${r < 0 ? 't32 0' : ''}`, null, C.clayD, 7) }) }) })
}
/* 17 · đi qua từng khung cửa, mỗi tuổi thêm một chiếc hộp */
const DOORS = [81.75, 84.15, 86.1, 88.95]
function doors(c, t) {
  const V = 640, sx = 900, walls = ['#e9c39a', '#a9c9bd', '#e3a58d', '#9fbccb', '#cbb1a2'], lows = ['#cf9f74', '#83a99b', '#c07f69', '#7698aa', '#a58877']
  const age = DOORS.filter(d => t >= d).length, edge = i => i < 0 ? -9999 : i > 3 ? 9999 : sx + (DOORS[i] - t) * V
  for (let i = 0; i < 5; i++) { const x0 = Math.max(-20, edge(i - 1)), x1 = Math.min(W + 20, edge(i)); if (x1 <= x0) continue; c.fillStyle = vgrad(c, 0, 830, walls[i], tint(walls[i], lows[i], .5)); c.fillRect(x0, 0, x1 - x0, 830); c.fillStyle = vgrad(c, 830, H, lows[i], tint(lows[i], '#22141a', .5)); c.fillRect(x0, 830, x1 - x0, 260)
    c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, H); c.clip(); const px = edge(i) - 520; ([() => { rect(c, px - 90, 230, 220, 150, '#5b7a68', 6); path(c, `M${px - 60} 330q20 -40 40 0t40 0t40 0`, null, C.cream, 6) }, () => thing(c, '01', px, 480, 3), () => thing(c, '02', px, 420, 2.6), () => { rect(c, px - 90, 190, 180, 230, C.wood, 6); rect(c, px - 72, 208, 144, 194, C.cream); path(c, `M${px} 345C${px - 56} 312 ${px - 40} 262 ${px} 288C${px + 40} 262 ${px + 56} 312 ${px} 345z`, C.red) }, () => { for (let q = 0; q < 4; q++) { line(c, [[px + 200 + q * 60, 60], [px + 200 + q * 60, 200 + (q % 2) * 50]], C.cream, 4); thing(c, ['05', '06', '00', '05'][q], px + 200 + q * 60, 290 + (q % 2) * 50, .9) } }][i])(); c.restore() }
  const load = age + io(seg(t, 80.4, 80.9)), ph = (t - 80) * 6.4, w = walk(ph, 38), tired = seg(t, 86, 91)
  const base = { x: sx, y: 850, turn: .75, seed: 2, gaze: [3, 0] }
  const who = [
    { s: .98, big: 1.2, hair: 'pig', top: C.mustard, bottom: C.mustardD, dress: 60, hem: 62, legs: C.skin, shoes: C.red, mouth: 'smile' },
    { s: 1.2, hair: 'pony', top: C.white, bottom: C.white, dress: 48, hem: 128, legs: '#efe6d3', shoes: '#5a3a30', mouth: 'small', gaze: [2, 5] },
    { s: 1.34, hair: 'long', top: C.red, bottom: C.red, dress: 64, hem: 92, legs: C.skin, mouth: 'smile', blush: 1.6 },
    { s: 1.36, hair: 'lowbun', top: C.cream, bottom: C.cream, dress: 74, hem: 140, legs: C.skinD, mouth: 'small', shoes: C.clay },
    { s: 1.36, hair: 'lowbun', top: C.blueD, bottom: '#39505a', dress: 62, hem: 104, legs: C.skin, mouth: 'flat', brow: -.9, blush: .5 }][age]
  const n = { ...base, ...w, ...who, lean: .03 - tired * .1, tilt: tired * .06 }
  const hx = sx + 114 * who.s, hy = 850 - 196 * who.s + w.bob; n.hands = [reach(n, hx - 30, hy), reach(n, hx + 6, hy + 6)]; n.elbow = undefined
  shadow(c, sx, 858, 120, .25); person(c, n, t)
  const wob = Math.sin(t * 6.4) * (.012 + tired * .035); at(c, hx + 6, hy + 12, who.s * .92, () => { for (let i = 0; i < Math.ceil(load); i++) { const p = i < Math.floor(load) ? 1 : load % 1, bw = 132 - (i % 2) * 18; at(c, wob * i * 70, -i * 72 - (1 - p) * 260, 1, () => alpha(c, p, () => { const k = ['#c8744a', '#5f8ea3', '#dca94b', '#4f9a72', '#a9603d'][i]; rect(c, -bw / 2, -70, bw, 70, k, 6); rect(c, -bw / 2, -70, bw, 18, tint(k, '#ffffff', .2), 6); rect(c, -9, -70, 18, 70, tint(k, '#ffffff', .42)) }), wob * i) } })
  nam(c, hx + 4, hy + 10, 17, 0)
  if (age === 4) at(c, sx - 34, 850 - 250 * 1.36 + w.bob, 1, () => { path(c, 'M-34 -30Q-60 20 -20 48Q30 56 40 14Q30 -30 -34 -30z', C.rose); ell(c, -8, -30, 30, 29, C.skin); path(c, 'M-34 -40Q-10 -70 18 -42Q-6 -50 -34 -40z', C.hair); path(c, 'M-20 -28q5 4 10 0M0 -28q5 4 10 0', null, C.ink, 2.6) }, .1)
  DOORS.forEach((d, i) => { const x = edge(i); if (x < -260 || x > W + 260) return; const k = tint(walls[i + 1], '#3a2320', .55); rect(c, x - 118, -20, 236, 880, k); rect(c, x - 118, -20, 22, 880, tint(k, '#ffffff', .18)); rect(c, x + 92, -20, 26, 880, tint(k, '#000000', .22)); rect(c, x - 140, 842, 280, 34, tint(k, '#000000', .2), 5) })
}
/* 18 · chiếc khăn */
function scarf(c, t) {
  const day = DAY.evening; cam(c, 960, 540, kf(t, [[92.6, 1.06], [95.8, 1.16]])); room(c, t, day, { lamp: .8, wx: 560, ww: 800, wy: 70, wh: 540 }); const p = io(seg(t, 93, 94.4))
  const g = { sit: true, x: 1180, y: 915, s: 1.82, hair: 'lowbun', hairCol: '#c9c3bd', skin: '#e8b08a', top: C.glazeD, seed: 6, turn: -.6, tilt: -.06, mouth: 'smile', eyes: t > 94.2 ? 'happy' : 'open', reach: 84, near: 0 }
  g.hands = [reach(g, mix(1080, 905, p), mix(760, 672, p)), reach(g, mix(1120, 985, p), mix(790, 690, p))]
  const n = { ...NHI, sit: true, x: 860, y: 925, s: 1.95, turn: kf(t, [[93, .1], [94, .5]]), tilt: kf(t, [[93.6, 0], [94.8, .13]]), eyes: t > 94.3 ? 'closed' : 'open', mouth: t > 94 ? 'smile' : 'small', scarf: (k, sy) => alpha(k, seg(p, .3, .7), () => { path(k, `M-40 ${sy - 14}Q0 ${sy + 12} 40 ${sy - 14}Q52 ${sy + 8} 36 ${sy + 18}Q0 ${sy + 36} -36 ${sy + 18}Q-52 ${sy + 8} -40 ${sy - 14}z`, C.red); path(k, `M-30 ${sy + 16}L${-40} ${sy + 88}L-14 ${sy + 90}L-8 ${sy + 22}z`, tint(C.red, '#000000', .1)) }) }
  n.hands = [reach(n, 800, 794), reach(n, 920, 794)]; person(c, n, t); if (p < .5) path(c, `M${mix(1090, 910, p)} ${mix(740, 660, p)}q40 40 90 10l10 60q-60 30 -110 -10z`, C.red); person(c, g, t); table(c, day); cup(c, 700, 802, 2.2); steam(c, 700, 690, .8, t)
  glow(c, 960, 560, 520, '#ffc98a', .22 * p)
}
/* 19–20 · đổi màu theo ánh nhìn, rồi một bong bóng trống */
function watched(c, t) {
  const off = io(seg(t, 101.5, 102.8)), stage = '#33283a'; cam(c, 960, 540, kf(t, [[95.6, 1], [101, 1.1], [103, 1.02], [105.4, 1.06]]))
  c.fillStyle = vgrad(c, 0, H, '#46354a', stage); c.fillRect(-200, -200, 2400, 1500); glow(c, 960, 600, 760, '#c98f78', .32); ell(c, 960, 846, 420, 62, '#574359')
  const others = [[250, C.red, 'bun', .8], [600, C.blue, 'short', .5], [1330, C.glaze, 'lowbun', -.5], [1680, C.clay, 'short', -.8]]
  const beat = clamp((t - 96.3) / 1.3, -1, 3.999), k = Math.max(0, Math.floor(beat)), order = [0, 2, 1, 3]
  others.forEach(([x, col, hair, turn], i) => alpha(c, 1 - off, () => { const n = order.indexOf(i), act = io(seg(beat, n - .1, n + .15) * (n > 2 ? 1 : 1 - seg(beat, n + .9, n + 1.15))), on = act > .5; person(c, { sit: true, x: x + (x < 960 ? -1 : 1) * off * 260, y: 1130, s: 3.05, hair, top: tint(col, stage, mix(.45, .1, act)), skin: tint(C.skin, stage, mix(.38, .06, act)), skinD: tint(C.skinD, stage, mix(.38, .06, act)), hairCol: tint('#3a2c34', stage, .25), turn, gaze: [turn * 4, 3], mouth: on ? 'talk' : 'flat', brow: act * .8, seed: i * 3, blush: .3, tilt: act * turn * .08 }, t) }))
  const from = k ? others[order[k - 1]][1] : C.mustard, to = others[order[k]][1], cur = tint(from, to, seg(beat - k, .25, .7)), col = tint(t < 96.3 ? C.mustard : cur, C.mustard, seg(t, 103.6, 104.8)), side = others[order[k]][0] < 960 ? -1 : 1
  const alone = t > 101.6, n = { ...NHI, x: 960, y: 850, s: 1.3, top: col, bottom: tint(col, '#1c1420', .4), turn: alone ? kf(t, [[101.6, .5], [102.6, 0], [104.4, .45]]) : kf(beat, [[-.2, 0], [.1, -.75], [.9, -.75], [1.15, .75], [1.9, .75], [2.15, -.75], [2.9, -.75], [3.15, .75]]), gaze: alone ? (t > 104 ? [3, -3] : [0, 4]) : [kf(beat, [[.9, -4], [1.15, 4], [1.9, 4], [2.15, -4], [2.9, -4], [3.15, 4]]), -2], tilt: alone ? kf(t, [[102, 0], [103, .08], [104.6, -.06]]) : side * .05, mouth: t > 104.6 ? 'smile' : alone ? 'small' : 'flat', brow: alone ? -.3 : -1, hands: alone ? [[-58, 148], [kf(t, [[104.1, 58], [104.8, 96]]), kf(t, [[104.1, 148], [104.8, 24]])]] : [[-10, 132], [10, 132]], blush: alone ? 1 : .5 }
  shadow(c, 960, 858, 110, .35); person(c, n, t)
  const p = pop(t, 102.5, .6), full = io(seg(t, 104.4, 105.5)); bubble(c, 1290, 330, 205, p, q => { alpha(q, .9 * (1 - full), () => { for (const i of [-1, 0, 1]) ell(q, i * 46, 0, 10, 10, tint(C.creamD, C.clayD, .3 + .3 * Math.sin(t * 4 - i))) }); alpha(q, full, () => { q.save(); archPath(q, -135, -120, 270, 230); q.clip(); q.drawImage(lake(t, DAY.morning), -205, -120, 410, 231); q.restore() }) }, { tail: [-1.02, .42] })
}
/* 21–22 · chào mừng, và một chỗ ngồi */
function host(c, t) {
  const day = blend('morning', 'noon', seg(t, 109, 113) * .4); cam(c, 960, kf(t, [[110.2, 355], [112.2, 560]]), kf(t, [[105.7, 1.86], [110.2, 1.7], [112.2, 1.02], [115.6, 1.1]])); room(c, t, day, { wx: 500, ww: 920, wy: 60, wh: 590 }); table(c, day)
  const mx = 960; c.save(); c.translate(0, (1 - out(seg(t, 110.9, 112.2))) * 620); line(c, [[mx + 210, 800], [mx + 170, 560], [mx + 60, 520]], C.ink, 13); rect(c, mx + 150, 790, 120, 16, C.ink, 8)
  at(c, mx + 6, 540, 1.25, () => { rect(c, -48, -86, 96, 150, '#3c4c4a', 46); rect(c, -48, -26, 96, 15, C.mustard); for (let i = 0; i < 4; i++) line(c, [[-32, -66 + i * 13], [32, -66 + i * 13]], '#6d807c', 4) }, -.14)
  const v = .5 + .5 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) alpha(c, (.85 - i * .24) * v, () => { c.beginPath(); c.arc(mx, 540, 135 + i * 46 + v * 14, s > 0 ? -.5 : Math.PI - .5, s > 0 ? .5 : Math.PI + .5); c.strokeStyle = C.white; c.lineWidth = 9; c.lineCap = 'round'; c.stroke() }); c.restore()
  cup(c, 620, 806, 2.8); steam(c, 620, 670, 1, t); at(c, 1400, 796, 1.5, () => phones(c, -30)); at(c, 1590, 806, 1.5, () => { path(c, 'M-34 -52H34V-14Q34 0 16 0H-16Q-34 0 -34 -14z', C.clay); path(c, 'M34 -42h8a12 12 0 0 1 0 24h-8', null, C.clayD, 6); ell(c, 0, -52, 34, 7, '#e9c6a8') }); steam(c, 1590, 710, .8, t)
}
/* 23 · những người phụ nữ, và con đường tự vẽ */
function pathWalk(c, t) {
  const sc = (t - 115) * 110, draw = seg(t, 120, 122.3); c.fillStyle = vgrad(c, 0, 820, '#9cc9cf', '#fbe7bd'); c.fillRect(0, 0, W, H); glow(c, 1500, 300, 560, '#fff0bd', .75); ell(c, 1500, 300, 62, 62, '#fff3cc')
  for (const [y, a, col, sp, k] of [[520, 90, '#a9cbbb', .15, .0021], [610, 80, '#7fb298', .35, .003], [700, 60, '#5c9a78', .7, .0036]]) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 24) c.lineTo(x, y + Math.sin((x + sc * sp) * k + y) * a + Math.sin((x + sc * sp) * k * 2.3) * a * .3); c.lineTo(W, H); fill(c, col) }
  for (let i = 0; i < 5; i++) { const x = ((i * 470 - sc * .7) % 2350 + 2350) % 2350 - 200; tree(c, x, 730, .62, t, '#3f7f60', i) }
  const gy = x => 806 - Math.sin(clamp((x - 200) / 1700) * 1.4) * 22; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 30) c.lineTo(x, gy(x)); c.lineTo(W, H); c.fillStyle = vgrad(c, 780, H, '#4f9a72', '#24503f'); c.fill()
  c.beginPath(); c.moveTo(-10, 846); for (let x = 0; x <= 1380; x += 30) c.lineTo(x, gy(x) + 34); c.strokeStyle = '#ecd3a0'; c.lineWidth = 46; c.lineCap = 'round'; c.stroke()
  if (draw > 0) { c.beginPath(); for (let i = 0; i <= 40 * draw; i++) { const p = i / 40; c.lineTo(1380 + p * 520, gy(1380) + 34 - Math.sin(p * 1.5) * p * 360) } c.strokeStyle = '#fff4cf'; c.lineWidth = 30; c.stroke(); c.setLineDash([2, 44]); c.strokeStyle = C.clay; c.lineWidth = 9; c.stroke(); c.setLineDash([]) }
  const go = t < 120 ? 0 : 0, crew = [[250, 1.12, { hair: 'lowbun', hairCol: '#c9c3bd', top: C.glazeD, bottom: '#54463f', dress: 60, hem: 118 }], [470, 1.2, { hair: 'bun', top: C.rose, bottom: '#6c4b58' }], [690, .84, { hair: 'pig', top: C.white, bottom: C.red, dress: 58, hem: 66, big: 1.2 }], [900, 1.22, { hair: 'long', top: C.blue, bottom: C.blueD, dress: 62, hem: 110 }], [1130, 1.24, { ...NHI }]]
  crew.forEach(([x, s, o], i) => { const stop = i === 4 ? seg(t, 119.7, 120.1) : seg(t, 120, 120.5), w = walk((t - 115) * 5.4 + i * 1.7, 40 * (1 - stop)), lead = i === 4, X = x + (lead ? 60 * io(seg(t, 119, 120.2)) : 0), n = { x: X, y: gy(X) + 32, s, turn: .8, seed: i, mouth: i % 2 ? 'laugh' : 'smile', gaze: [3, lead && stop ? -4 : 0], ...o, ...w }; if (lead && stop > 0) { const p = draw; n.hands = [w.hands[0], reach(n, X + 120 * stop, gy(X) - 210 - Math.sin(p * 1.5) * p * 60)]; n.near = 1; n.hold = (k, h) => { line(k, [[h[0] - 10, h[1] + 14], [h[0] + 32, h[1] - 30]], C.mustard, 10); line(k, [[h[0] + 26, h[1] - 24], [h[0] + 36, h[1] - 34]], C.ink, 8) } } shadow(c, X, gy(X) + 38, 80, .2); person(c, n, t) })
}
/* 24 · nấu ăn, đi bộ, nghỉ ngơi */
function threeWays(c, t) {
  c.fillStyle = vgrad(c, 0, H, '#cddbce', '#a9bfae'); c.fillRect(0, 0, W, H); glow(c, 960, 400, 900, '#fffbe2', .5)
  const phonesOn = o => ({ ...o, phones: true })
  const pane = (i, a, fn, bg) => { const p = back(seg(t, a, a + .55)); if (p <= 0) return; const x = 130 + i * 575, y = 110; at(c, x + 255, y + 640, [mix(.8, 1, p), p], () => { c.translate(-255, -640); archPath(c, -16, -16, 542, 660); fill(c, C.white); c.save(); archPath(c, 0, 0, 510, 640); c.clip(); c.fillStyle = bg; c.fillRect(0, 0, 510, 640); fn(); c.restore(); rect(c, -40, 636, 590, 24, C.white, 5) }) }
  pane(0, 122.6, () => { rect(c, 40, 170, 430, 12, C.wood, 3); thing(c, '07', 110, 171, 1); thing(c, '10', 230, 171, 1); thing(c, '08', 390, 171, 1); const n = phonesOn({ sit: true, x: 235, y: 545, s: 1.42, hair: 'bun', top: C.clay, seed: 4, turn: .3, gaze: [2, 5], tilt: Math.sin(t * 4) * .05 }); n.hands = [reach(n, 170, 505), reach(n, 330 + Math.cos(t * 5) * 22, 448 + Math.sin(t * 5) * 8)]; person(c, n, t); line(c, [[330 + Math.cos(t * 5) * 22, 452], [344 + Math.cos(t * 5) * 10, 530]], C.woodD, 9); rect(c, 0, 545, 510, 110, C.blueD); path(c, 'M262 478H424V530Q424 556 396 556H290Q262 556 262 530z', '#3c4c4a'); steam(c, 344, 480, 1, t, 1.3) }, '#f1cf9d')
  pane(1, 124.3, () => { ell(c, 390, 150, 40, 40, '#fff2c4'); tree(c, 90 - ((t - 124) * 90) % 40, 560, .95, t, C.glaze, 2); tree(c, 480 - (t - 124) * 60, 550, .7, t, C.glazeD, 5); rect(c, 0, 552, 510, 100, '#d9b98a'); person(c, phonesOn({ ...NHI, x: 255, y: 592, s: 1.02, turn: .8, ...walk(t * 5.6, 40) }), t) }, '#9fcbd3')
  pane(2, 125.4, () => { windowArch(c, 270, 70, 200, 250, t, DAY.night, .6); path(c, 'M60 640V400Q60 330 130 330H250Q300 330 300 400V640z', C.glazeD); const n = phonesOn({ sit: true, x: 200, y: 560, s: 1.35, hair: 'long', top: C.rose, seed: 8, turn: .15, tilt: .17, eyes: 'closed', mouth: 'smile' }); n.hands = [reach(n, 170, 530), reach(n, 250, 530)]; person(c, n, t); path(c, 'M60 520Q200 470 380 540L400 650H60z', C.mustard); rect(c, 30, 470, 60, 180, tint(C.glazeD, '#000000', .15), 26); cup(c, 440, 640, 1.2) }, '#54414f')
}
/* 25 · cơn mưa */
const rain = (c, t) => { cam(c, mix(960, 1150, io(seg(t, 126.8, 131))), mix(540, 620, io(seg(t, 126.8, 131))), kf(t, [[126.8, 1.02], [131, 1.3]])); lakeFull(c, t, DAY.night) }
/* 26 · dừng lại bất cứ lúc nào */
function pause(c, t) {
  const day = blend('night', 'morning', seg(t, 131.2, 133.6)), p = io(seg(t, 130.9, 131.7)), d = io(seg(t, 131.7, 132.5)); cam(c, 960, 550, kf(t, [[130.3, 1.1], [133.6, 1.18]])); room(c, t, day, { wx: 560, ww: 800, wy: 70, wh: 540 })
  const n = { ...NHI, sit: true, x: 960, y: 925, s: 2.05, turn: kf(t, [[131.6, 0], [132.3, .4], [133, 0]]), eyes: t < 131 || (t > 132.5 && t < 133.1) ? 'closed' : 'open', gaze: d > 0 && d < 1 ? [3, 5] : [0, 0], mouth: t > 132.6 ? 'smile' : 'flat', tilt: kf(t, [[130.6, .08], [131.4, 0]]) }
  const hx = mix(960, 1290, d), hy = mix(mix(545, 470, p), 762, d) - Math.sin(d * Math.PI) * 60
  n.hands = d < 1 ? [reach(n, d > 0 ? mix(860, 800, d) : hx - 112, d > 0 ? mix(560, 794, d) : hy + 40), reach(n, hx + (d > 0 ? mix(112, -20, d) : 112), hy + (d > 0 ? mix(40, 0, d) : 40))] : [reach(n, mix(800, 900, seg(t, 132.5, 133)), 790), reach(n, mix(1270, 1030, io(seg(t, 132.5, 133.1))), 790)]
  person(c, n, t); table(c, day); at(c, hx, hy + (d >= 1 ? 26 : 26 * d), 2.05, () => phones(c, 8), d * .1); cup(c, 660, 804, 2.4); steam(c, 660, 690, .8, t)
  if (d < 1) n.hands.forEach((h, i) => nam(c, n.x + h[0] * n.s, n.y - 134 * n.s + h[1] * n.s, 25, i))
}
/* 27 · nhân vật hư cấu: sách dựng hình */
const cutout = (() => { const m = {}; return (c, key, x, y, s, rot, fn) => { if (!m[key]) { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = 460; a.height = b.height = 720; const p = a.getContext('2d'); p.translate(230, 690); fn(p); const q = b.getContext('2d'); for (let i = 0; i < 20; i++) q.drawImage(a, Math.cos(i / 20 * TAU) * 11, Math.sin(i / 20 * TAU) * 11); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fffdf5'; q.fillRect(0, 0, 460, 720); q.globalCompositeOperation = 'source-over'; q.drawImage(a, 0, 0); m[key] = b } at(c, x, y, s, () => c.drawImage(m[key], -230, -690), rot) } })()
function book(c, t) {
  const day = blend('morning', 'noon', .5); cam(c, 960, 560, kf(t, [[133.4, 1.02], [138.4, 1.1]])); room(c, t, day, { wx: 460, ww: 1000, wy: 50, wh: 560 }); table(c, day, 740)
  const o = io(seg(t, 133.5, 134.2)); alpha(c, .25, () => ell(c, 960, 860, 700, 46, '#1c0f0c')); path(c, 'M300 850L420 716Q700 690 960 730Q1220 690 1500 716L1620 850Q1240 812 960 856Q680 812 300 850z', C.clayD); path(c, `M330 836L440 712Q700 ${mix(720, 684, o)} 960 726Q1220 ${mix(720, 684, o)} 1480 712L1590 836Q1240 798 960 842Q680 798 330 836z`, '#fbf5e2'); path(c, 'M960 726V842', null, '#d8cba6', 5); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) alpha(c, .5, () => line(c, [[960 + q * (90 + i * 6), 752 + i * 19], [960 + q * (430 + i * 26), 738 + i * 21]], '#d8cba6', 4))
  const cast = [['g', 520, { hair: 'lowbun', hairCol: '#c9c3bd', top: C.glazeD, bottom: '#54463f', dress: 60, hem: 118, turn: .3 }, 134.7], ['l', 745, { hair: 'long', top: C.red, bottom: C.red, dress: 64, hem: 100, turn: .3 }, 134.4], ['n', 960, { ...NHI, hands: [[-60, 150], [112, -44]], mouth: 'laugh' }, 133.95], ['a', 1180, { ...ANH, turn: -.25 }, 134.25], ['b', 1400, { hair: 'bun', top: C.mustardD, bottom: C.blueD, turn: -.3 }, 134.6]]
  for (const [k, x, op, a] of cast) { const p = back(seg(t, a, a + .6)); if (p <= 0) continue; const y = 796 - Math.abs(x - 960) * .05; path(c, `M${x - 46} ${y + 4}L${x} ${y - 60 * p}L${x + 46} ${y + 4}z`, '#e6d9b6'); cutout(c, k, x, y, [1.02, 1.02 * p], Math.sin(t * 1.4 + x) * .018, q => person(q, { x: 0, y: 0, s: 1.2, seed: .4, ...op }, .5)) }
}
/* 28 · gỡ rối */
function threads(c, t) {
  c.fillStyle = vgrad(c, 0, H, '#3c5f69', '#223d46'); c.fillRect(0, 0, W, H); glow(c, 960, 420, 800, '#8fc0c4', .35); const p = io(seg(t, 138.9, 141.7))
  person(c, { ...NHI, sit: true, x: 420, y: 1010, s: 2.5, turn: .7, gaze: [4, -3 * (1 - p)], mouth: p > .6 ? 'smile' : 'small', tilt: -.05 * (1 - p) }, t); person(c, { sit: true, x: 1500, y: 1010, s: 2.5, hair: 'long', top: C.clay, seed: 7, turn: -.7, gaze: [-4, -3 * (1 - p)], mouth: p > .6 ? 'smile' : 'flat', tilt: .05 * (1 - p) }, t)
  for (const [k, col, w] of [[0, C.mustard, 11], [1, C.rose, 11]]) { const pts = []; for (let i = 0; i <= 260; i++) { const u = i / 260, a = u * TAU * 5 + k * 1.9 + t * .15, kx = 960 + Math.sin(a * 1.3 + k) * 230 + Math.cos(a * 2.1) * 70, ky = 330 + Math.cos(a * 1.7 + k * 2) * 150 + Math.sin(a * 2.7) * 40, end = Math.min(1, Math.min(u, 1 - u) * 7), sx = mix(560, 1360, u), sy = 330 + Math.sin(u * TAU * 1.5 + k * Math.PI + t * .8) * 74 * Math.sin(u * Math.PI); pts.push([mix(mix(sx, kx, io(end)), sx, p), mix(mix(470, ky, io(end)), mix(sy, 470, 1 - io(end)), p)]) } line(c, pts, tint(col, '#10222a', .25), w + 5); line(c, pts, col, w) }
}
/* 29 · có người lắng nghe, rồi trở lại bậu cửa */
function help(c, t) {
  const day = DAY.morning; cam(c, 960, 550, kf(t, [[141.9, 1.02], [146.9, 1.14]])); room(c, t, day, { wx: 620, ww: 680, wy: 80, wh: 520 }); const p = io(seg(t, 143.6, 144.8))
  for (const x of [600, 1310]) { rect(c, x - 100, 640, 200, 330, C.glazeD, 40) }
  const d = { sit: true, x: 1310, y: 915, s: 1.9, hair: 'bun', top: '#f8f6ee', seed: 4, turn: -.5, mouth: t > 144.4 ? 'talk' : 'smile', tilt: kf(t, [[142, 0], [143, .07], [145, .02]]), near: 0, collar: C.blue, chest: (k, sy, hy) => { path(k, `M-14 ${sy + 2}L0 ${sy + 40}L14 ${sy + 2}z`, C.blue); path(k, `M0 ${sy + 40}V${hy}`, null, '#d5d2c6', 3); rect(k, 14, sy + 62, 24, 26, '#e6e3d8', 3) } }
  const n = { sit: true, x: 600, y: 915, s: 1.9, hair: 'long', top: C.blue, seed: 2, turn: .5, mouth: t > 145.2 ? 'smile' : 'small', brow: -.6 * (1 - p), gaze: p < 1 ? [2, 4] : [3, 0], tilt: kf(t, [[142, .1], [145.4, 0]]) }
  d.reach = 100; const kx = mix(1120, 850, p); d.hands = [reach(d, t < 145 ? kx + 60 : mix(910, 1150, io(seg(t, 145, 145.8))), 786), reach(d, 1420, 794)]; n.hands = [reach(n, 640, 794), reach(n, mix(730, 800, seg(t, 144.6, 145.2)), 790)]; person(c, n, t); person(c, d, t); table(c, day); thing(c, '08', 1000, 798, 1.35); steam(c, kx, 700, .8, t); at(c, kx, 806, 1.45, () => { path(c, 'M-34 -52H34V-14Q34 0 16 0H-16Q-34 0 -34 -14z', C.mustard); ell(c, 0, -52, 34, 7, C.cream) }); const h = d.hands[0], z = 1 - seg(t, 145.1, 145.5); nam(c, d.x + h[0] * d.s, d.y - 134 * d.s + h[1] * d.s, 24 * z, 0)
}
function closing(c, t) {
  const q = io(seg(t, 148, 150.75)); cam(c, mix(960, 1020, q), mix(540, 610, q), mix(1, 1.5, q)); lakeFull(c, t, DAY.morning)
  rect(c, 1395, -20, 30, 860, '#f4f1e4'); rect(c, -10, 120, W + 20, 26, '#f4f1e4'); c.fillStyle = vgrad(c, 800, H, '#fbf8ec', '#d9d6c4'); c.fillRect(-20, 800, W + 40, 320); alpha(c, .13, () => rect(c, -20, 862, W + 40, 10, '#0c1715'))
  shadow(c, 1130, 838, 130); steam(c, 1130, 640, 1.3, t); cup(c, 1130, 838, 3.8, { blink: +(Math.abs(t - 147.7) < .12), tail: Math.sin(t * 7) * .3 * seg(t, 147.2, 147.6) }); thing(c, '03', 1600, 838, 3.1)
}

/* ---- ráp cảnh: [bắt đầu, hàm, cách vào, thời lượng, tâm] ---- */
const SHOTS = [
  [0, sillCup], [6.0, market, 'arch', .7, 905, 600], [11.25, visit, 'push', .6], [26.6, wayHome, 'push', .6], [41.25, phoneNight, 'arch', .7, 1150, 700], [46.0, dock, 'arch', .8, 780, 330],
  [53.7, ask, 'cut'], [56.35, leaving, 'cut'], [62.45, hug, 'arch', .8, 900, 700], [64.75, painting, 'push', .5], [67.05, call, 'push', .5], [70.7, windows, 'cut'], [74.4, littleGirl, 'arch', .7, 1500, 260],
  [79.95, doors, 'push', .5], [92.65, scarf, 'arch', .7, 900, 560], [95.7, watched, 'cut'], [105.7, host, 'arch', 1, 1290, 330], [115.4, pathWalk, 'arch', .8, 960, 340],
  [122.5, threeWays, 'push', .5], [127.0, rain, 'arch', .7, 1650, 300], [130.4, pause, 'cut'], [133.45, book, 'push', .5], [138.25, threads, 'arch', .7, 960, 420], [142.0, help, 'push', .5], [146.7, closing, 'arch', .8, 960, 340],
]
const layer = (c, fn, t) => { c.save(); fn(c, t); c.restore() }
function draw(c, t) {
  const k = c.canvas.width / W; c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H)
  let i = SHOTS.length - 1; while (SHOTS[i][0] > t) i--
  const [a, fn, how, d, x, y] = SHOTS[i], prev = SHOTS[i - 1]?.[1], p = prev && how && how !== 'cut' ? seg(t, a, a + d) : 1
  if (p >= 1) layer(c, fn, t)
  else if (how === 'fade') { layer(c, prev, t); const b = draw.buf ??= document.createElement('canvas').getContext('2d'); if (b.canvas.width !== c.canvas.width) { b.canvas.width = c.canvas.width; b.canvas.height = c.canvas.height } b.setTransform(k, 0, 0, k, 0, 0); layer(b, fn, t); alpha(c, io(p), () => c.drawImage(b.canvas, 0, 0, W, H)) }
  else if (how === 'push') { const q = io(p); c.save(); c.translate(-q * W, 0); layer(c, prev, t); c.restore(); c.save(); c.beginPath(); c.rect((1 - q) * W, 0, W, H); c.clip(); c.translate((1 - q) * W, 0); layer(c, fn, t); c.restore() }
  else { // khung cửa vòm mở ra cảnh mới
    const q = io(p) ** 1.6, h = mix(10, 2500, q), w = mix(12, 3100, q), cx = mix(x, 960, io(p)), top = mix(y - 5, -700, q)
    layer(c, prev, t); c.save(); archPath(c, cx - w / 2 - 16, top - 16, w + 32, h + 32); fill(c, '#f4f1e4'); archPath(c, cx - w / 2, top, w, h); c.clip(); layer(c, fn, t); c.restore()
  }
  paper(c)
}

/* Đồ vật vẽ tay trong khung ±50, dùng trong bong bóng, thẻ, và cầm trên tay. */
const P = path, INK = C.ink
const HEART = 'M0 42C-62 2 -48 -44 -21 -42C-8 -41 0 -30 0 -22C0 -30 8 -41 21 -42C48 -44 62 2 0 42z'
const mini = (c, x, y, s, top, hair = C.hair, skin = C.skin) => at(c, x, y, s, () => { P(c, 'M-26 44C-26 14 -14 6 0 6S26 14 26 44z', top); ell(c, 0, -14, 18, 19, skin); P(c, 'M-19 -12C-22 -40 22 -40 19 -12C10 -22 -8 -24 -19 -12z', hair) })
Object.assign(ICON, {
  heart: (c, t = 0) => at(c, 0, 0, 1 + Math.sin(t * 3) * .03, () => { P(c, HEART, C.red); P(c, 'M-32 -20Q-30 -32 -20 -32', null, '#f0a08c', 6) }),
  halfheart: c => { P(c, HEART, null, C.red, 5); c.save(); c.beginPath(); c.rect(-60, 0, 120, 60); c.clip(); P(c, HEART, C.red); c.restore() },
  broken: c => { for (const s of [-1, 1]) { c.save(); c.translate(s * 7, 0); c.rotate(s * .1); c.beginPath(); c.moveTo(0, -60); [[8, -20], [-8, -4], [7, 12], [0, 60]].forEach(p => c.lineTo(...p)); c.lineTo(s * 80, 60); c.lineTo(s * 80, -60); c.closePath(); c.clip(); P(c, HEART, s < 0 ? C.red : '#a8483a'); c.restore() } },
  phone: c => { rect(c, -25, -46, 50, 92, INK, 10); rect(c, -20, -38, 40, 72, C.sky, 4); speech(c, -3, -18, 26, 14, 1, C.white, -1); speech(c, 4, 8, 24, 14, 1, C.mustard, 1) },
  phoneoff: c => { rect(c, -25, -46, 50, 92, INK, 10); rect(c, -20, -38, 40, 72, '#33474d', 4) },
  may: c => { for (const [x, y, r] of [[-30, 6, 28], [4, -10, 34], [38, 8, 26], [6, 16, 30]]) ell(c, x, y, r, r * .8, '#bcd3da') },
  box: c => { rect(c, -50, -52, 100, 84, C.wood, 6); rect(c, -9, -52, 18, 84, C.mustardD) },
  letter: c => { rect(c, -46, -30, 92, 62, C.cream, 6); P(c, 'M-46 -26L0 10L46 -26', null, C.creamD, 5); at(c, 0, 6, .4, () => P(c, HEART, C.red)) },
  mail: c => { rect(c, -46, -30, 92, 62, C.cream, 6); P(c, 'M-46 -26L0 10L46 -26', null, '#bda97c', 5) },
  clock: (c, t = 0) => { ell(c, 0, 0, 46, 46, C.clay); ell(c, 0, 0, 38, 38, C.white); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, [[Math.cos(a) * 31, Math.sin(a) * 31], [Math.cos(a) * 35, Math.sin(a) * 35]], INK, 3) } const a = t * .9; line(c, [[0, 0], [Math.cos(a) * 27, Math.sin(a) * 27]], INK, 4); line(c, [[0, 0], [Math.cos(a / 12 - 1) * 18, Math.sin(a / 12 - 1) * 18]], INK, 6); ell(c, 0, 0, 5, 5, C.red) },
  coin: c => { for (const [x, y] of [[-20, 28], [20, 28], [0, 12], [0, -4], [0, -20]]) { ell(c, x, y + 6, 28, 11, C.mustardD); ell(c, x, y, 28, 11, '#eec56a') } },
  money: c => { rect(c, -48, -26, 96, 54, '#6fa583', 6); rect(c, -40, -18, 80, 38, '#8dbf9c', 4); ell(c, 0, 1, 15, 15, '#5b9170') },
  house: c => { rect(c, -34, -8, 68, 50, C.cream, 3); P(c, 'M-48 -4L0 -46L48 -4z', C.clay); rect(c, -10, 12, 20, 30, C.wood, 3); rect(c, 14, 4, 14, 14, C.sky, 2); rect(c, -28, 4, 14, 14, '#ffd98f', 2) },
  ring: c => { ell(c, 0, 14, 30, 30, C.mustard); ell(c, 0, 14, 21, 21, C.cream); P(c, 'M-16 -26L-8 -40H8L16 -26L0 -10z', '#bfe4ea'); P(c, 'M-16 -26H16', null, '#8fc3cd', 3) },
  book: c => { P(c, 'M0 -26C-14 -38 -36 -38 -50 -32V32C-36 26 -14 26 0 38z', C.white); P(c, 'M0 -26C14 -38 36 -38 50 -32V32C36 26 14 26 0 38z', C.cream); P(c, 'M0 -26V38', null, C.creamD, 4); for (const y of [-16, -2, 12]) { line(c, [[-40, y], [-10, y + 4]], '#c9bb95', 3); line(c, [[40, y], [10, y + 4]], '#c9bb95', 3) } },
  palette: c => { P(c, 'M-46 4C-46 -32 -10 -44 14 -38C44 -30 52 0 40 14C30 26 16 8 6 20C-2 32 6 40 -8 40C-30 40 -46 26 -46 4z', '#d9a873'); for (const [x, y, k] of [[-26, -6, C.red], [-12, -24, C.mustard], [12, -24, C.glaze], [30, -8, C.blue]]) ell(c, x, y, 8, 8, k) },
  car: c => { P(c, 'M-48 18V0L-34 -4L-22 -26H18L34 -4L48 2V18z', C.red); P(c, 'M-26 -4L-17 -20H-2V-4zM4 -4V-20H15L26 -4z', C.sky); for (const x of [-27, 27]) { ell(c, x, 20, 12, 12, INK); ell(c, x, 20, 5, 5, C.creamD) } },
  plane: c => { at(c, 0, 0, 1, () => { P(c, 'M14 -6L-10 -46H-23L-12 -6zM14 6L-10 46H-23L-12 6zM-30 -5L-40 -23H-49L-44 -5zM-30 5L-40 23H-49L-44 5z', C.blue, C.blue, 3); P(c, 'M-46 -7H36C47 -7 52 -3 52 0S47 7 36 7H-46Q-52 0 -46 -7z', C.white, C.blue, 3.5); for (const x of [-18, -5, 8, 21]) ell(c, x, 0, 3, 3, C.blue) }, -.38) },
  sun: (c, t = 0) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .15; line(c, [[Math.cos(a) * 34, Math.sin(a) * 34], [Math.cos(a) * 46, Math.sin(a) * 46]], C.mustard, 6) } ell(c, 0, 0, 26, 26, '#f3c667') },
  moon: c => { P(c, 'M12 -42A42 42 0 1 0 40 22A34 34 0 1 1 12 -42z', '#f3dfa2') },
  rain: (c, t = 0) => { for (let i = 0; i < 5; i++) { const y = ((t * 40 + i * 17) % 34); line(c, [[-28 + i * 14, 14 + y], [-31 + i * 14, 24 + y]], C.blue, 4) } for (const [x, y, r] of [[-24, 0, 20], [4, -14, 26], [28, 0, 19], [0, 4, 24]]) ell(c, x, y, r, r * .8, '#a9bfc6') },
  key: c => { ell(c, -24, 0, 20, 20, C.mustard); ell(c, -24, 0, 9, 9, C.cream); P(c, 'M-6 0H44M28 0V16M42 0V18', null, C.mustard, 9) },
  lock: c => { P(c, 'M-20 -4V-20A20 20 0 0 1 20 -20V-4', null, '#8c9a9b', 9); rect(c, -32, -6, 64, 48, C.mustard, 8); ell(c, 0, 14, 7, 7, INK); rect(c, -3, 14, 6, 16, INK, 2) },
  scale: c => { rect(c, -4, -36, 8, 72, C.woodD, 3); rect(c, -24, 34, 48, 8, C.woodD, 4); line(c, [[-38, -26], [38, -26]], C.woodD, 6); for (const s of [-1, 1]) { line(c, [[s * 38 - 14, 4], [s * 38, -26], [s * 38 + 14, 4]], '#a98a6a', 2.5); P(c, `M${s * 38 - 18} 4H${s * 38 + 18}Q${s * 38} 24 ${s * 38 - 18} 4z`, C.mustard) } },
  mirror: c => { ell(c, 0, -14, 32, 36, C.clay); ell(c, 0, -14, 25, 29, '#cfe6e8'); P(c, 'M-10 -30L-16 -14', null, '#fff', 5); rect(c, -6, 20, 12, 28, C.clay, 5) },
  gift: c => { rect(c, -38, -14, 76, 56, C.red, 4); rect(c, -44, -24, 88, 18, '#d9705a', 4); rect(c, -7, -24, 14, 66, C.cream); P(c, 'M0 -24C-34 -28 -26 -54 0 -26C26 -54 34 -28 0 -24z', null, C.cream, 7) },
  flower: c => { P(c, 'M-22 46L-34 -4H34L22 46z', C.cream); for (const [x, y, k] of [[-24, -14, C.red], [0, -28, C.rose], [24, -14, C.mustard], [-12, -2, C.rose], [13, 0, C.red]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ell(c, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, 7, k) } ell(c, x, y, 5, 5, '#fbe7ae') } P(c, 'M-34 -4Q0 14 34 -4L22 46H-22z', '#e9dcbc') },
  milk: c => { rect(c, -18, -14, 36, 58, C.white, 10); rect(c, -18, 10, 36, 34, '#f4e6cf', 10); rect(c, -20, -22, 40, 12, C.blue, 4); P(c, 'M-10 -22Q-8 -46 0 -46T10 -22z', C.rose); for (const y of [4, 16, 28]) line(c, [[4, y], [14, y]], C.blue, 3) },
  bowl: (c, t = 0) => { P(c, 'M-46 -2H46C44 30 26 40 0 40S-44 30 -46 -2z', C.blue); ell(c, 0, -2, 46, 10, C.cream); ell(c, -10, -6, 14, 7, '#8fb98a'); ell(c, 14, -5, 12, 6, C.clay); for (const x of [-12, 8]) P(c, `M${x} -18q-7 -8 0 -16t0 -14`, null, 'rgba(160,170,165,.7)', 4) },
  pot: c => { rect(c, -38, -12, 76, 48, C.clay, 10); rect(c, -44, -20, 88, 12, C.clayD, 6); ell(c, 0, -26, 9, 6, C.clayD); for (const s of [-1, 1]) rect(c, s * 46 - 8, 2, 16, 10, C.clayD, 5) },
  laptop: c => { rect(c, -36, -34, 72, 50, INK, 6); rect(c, -30, -28, 60, 38, C.sky, 3); line(c, [[-20, -14], [6, -14]], C.white, 5); line(c, [[-20, -2], [16, -2]], C.white, 5); P(c, 'M-46 18H46L52 32H-52z', '#8c9a9b') },
  medal: c => { P(c, 'M-22 -46L-4 -4H8L-6 -46zM22 -46L4 -4H-8L6 -46z', C.blue); ell(c, 0, 18, 26, 26, C.mustard); ell(c, 0, 18, 18, 18, '#f2d183'); star(c, 0, 18, 12, C.mustardD) },
  star: c => star(c, 0, 0, 44, C.mustard),
  q: c => { P(c, 'M-20 -22C-18 -50 24 -48 22 -18C20 0 0 -2 0 16', null, '#d8973a', 13); ell(c, 0, 38, 8, 8, '#d8973a') },
  bang: c => { P(c, 'M0 -40V12', null, C.red, 14); ell(c, 0, 36, 8.5, 8.5, C.red) },
  check: c => { ell(c, 0, 0, 44, 44, C.glaze); P(c, 'M-20 2L-5 17L22 -14', null, C.white, 11) },
  no: c => { ell(c, 0, 0, 44, 44, C.red); P(c, 'M-16 -16L16 16M16 -16L-16 16', null, C.white, 11) },
  stop: c => { P(c, 'M-18 -44H18L44 -18V18L18 44H-18L-44 18V-18z', C.red); rect(c, -24, -6, 48, 12, C.white, 4) },
  shield: c => { P(c, 'M0 -46C16 -34 30 -32 40 -32C42 8 26 34 0 46C-26 34 -42 8 -40 -32C-30 -32 -16 -34 0 -46z', C.glazeD); P(c, 'M0 -34C12 -26 22 -24 30 -23C30 6 20 24 0 34z', C.glaze); },
  medic: c => { rect(c, -42, -32, 84, 68, C.white, 10); rect(c, -16, -44, 32, 14, C.creamD, 6); rect(c, -7, -20, 14, 44, C.red, 2); rect(c, -22, -5, 44, 14, C.red, 2) },
  calendar: c => { rect(c, -40, -34, 80, 74, C.white, 6); rect(c, -40, -34, 80, 20, C.red, 6); for (let i = 0; i < 12; i++) rect(c, -32 + (i % 4) * 17, -6 + Math.floor(i / 4) * 15, 11, 9, i === 6 ? C.mustard : '#d9d2bd', 2); for (const x of [-20, 20]) rect(c, x - 3, -42, 6, 16, INK, 3) },
  globe: c => { ell(c, 0, 0, 44, 44, '#86bccb'); P(c, 'M-34 -24C-20 -40 0 -36 2 -22C4 -8 -16 -8 -18 6C-20 20 -34 10 -42 6C-44 -8 -40 -18 -34 -24zM10 -4C24 -12 40 -6 42 4C40 22 26 38 16 36C8 28 14 16 8 10z', C.glaze) },
  photo: c => { rect(c, -40, -44, 80, 90, C.white, 3); rect(c, -33, -37, 66, 60, '#a9cdd1'); ell(c, 14, -20, 9, 9, '#f6d98c'); P(c, 'M-33 23V4Q-14 -12 4 6T33 0V23z', C.glaze) },
  duo: c => { rect(c, -44, -44, 88, 90, C.white, 3); c.save(); c.beginPath(); c.rect(-37, -37, 74, 62); c.clip(); rect(c, -37, -37, 74, 62, '#f3cf9b'); mini(c, -16, 4, .8, C.mustard); mini(c, 16, 0, .84, C.blue); c.restore() },
  mask: c => { P(c, 'M-40 -30Q0 -46 40 -30C44 14 22 42 0 42S-44 14 -40 -30z', C.cream); P(c, 'M-26 -8q9 -10 18 0M8 -8q9 -10 18 0', null, INK, 5); P(c, 'M-18 12Q0 32 18 12z', C.red) },
  maskSad: c => { P(c, 'M-40 -30Q0 -46 40 -30C44 14 22 42 0 42S-44 14 -40 -30z', C.sky); P(c, 'M-26 -12q9 8 18 0M8 -12q9 8 18 0', null, INK, 5); P(c, 'M-15 24Q0 8 15 24', null, C.blueD, 6) },
  puzzle: c => { P(c, 'M-36 -30H-10C-16 -48 16 -48 10 -30H36V-6C52 -12 52 18 36 12V38H-36V12C-20 18 -20 -12 -36 -6z', C.glaze) },
  sprout: (c, t = 0) => { P(c, 'M-28 12H28L20 44H-20z', C.clay); rect(c, -32, 6, 64, 12, C.clayD, 4); P(c, 'M0 8C0 -8 0 -16 0 -24', null, C.glazeD, 6); P(c, 'M0 -12C-30 -8 -38 -26 -36 -38C-16 -40 0 -30 0 -12zM0 -20C24 -16 36 -30 34 -46C14 -46 0 -36 0 -20z', C.glaze) },
  door: c => { rect(c, -30, -46, 60, 92, C.woodD, 4); rect(c, -23, -39, 46, 85, C.clay, 3); ell(c, 14, 6, 4.5, 4.5, C.mustard) },
  umbrella: c => { P(c, 'M0 -40V32Q0 44 12 42', null, C.woodD, 6); P(c, 'M-48 0C-46 -56 46 -56 48 0Q36 -12 24 0Q12 -12 0 0Q-12 -12 -24 0Q-36 -12 -48 0z', C.red); P(c, 'M-24 0C-22 -40 -8 -44 0 -44C8 -44 22 -40 24 0Q12 -12 0 0Q-12 -12 -24 0z', C.cream) },
  sign: c => { rect(c, -4, -44, 8, 90, C.woodD, 2); P(c, 'M-8 -36H34L48 -24L34 -12H-8z', C.mustard); P(c, 'M8 -4H-34L-48 8L-34 20H8z', C.glaze) },
  suitcase: c => { P(c, 'M-14 -24V-38H14V-24', null, C.woodD, 7); rect(c, -42, -24, 84, 62, C.clay, 8); rect(c, -28, -24, 8, 62, C.clayD); rect(c, 20, -24, 8, 62, C.clayD) },
  dish: c => { ell(c, 0, 6, 46, 30, '#dfe7e4'); ell(c, 0, 4, 40, 25, C.white); ell(c, 0, 5, 26, 15, '#e6ecea') },
  train: c => { rect(c, -44, -30, 88, 54, C.glazeD, 14); for (const x of [-32, -8, 16]) rect(c, x, -18, 18, 18, '#ffe1a0', 3); rect(c, -44, 6, 88, 7, C.mustard); for (const x of [-26, 0, 26]) ell(c, x, 28, 8, 8, INK) },
  ball: (c, t = 0) => { ell(c, 0, 0, 38, 38, C.white); P(c, 'M0 -14L14 -4L9 12H-9L-14 -4z', INK); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; line(c, [[Math.cos(a) * 14, Math.sin(a) * 14], [Math.cos(a) * 34, Math.sin(a) * 34]], INK, 3.5) } },
  shoe: c => { P(c, 'M-44 -20C-30 -14 -20 -26 -10 -28L18 -2C34 2 48 6 48 24H-44z', C.red); rect(c, -46, 22, 96, 11, C.white, 5); for (const x of [-4, 6]) line(c, [[x, -16], [x + 8, -22]], C.white, 4) },
  music: (c, t = 0) => { P(c, 'M-20 26V-30L28 -40V16', null, C.blueD, 7); ell(c, -29, 27, 12, 9, C.blueD, -.3); ell(c, 19, 17, 12, 9, C.blueD, -.3) },
  chat: c => ICON.talk(c),
  dots: (c, t = 0) => { for (const i of [-1, 0, 1]) ell(c, i * 26, Math.sin(t * 5 - i) * 5, 9, 9, C.blueD) },
  eye: (c, t = 0) => { P(c, 'M-48 0Q0 -44 48 0Q0 44 -48 0z', C.white, INK, 4); ell(c, Math.sin(t) * 10, 0, 17, 17, C.blueD); ell(c, Math.sin(t) * 10, 0, 8, 8, INK) },
  compass: (c, t = 0) => { ell(c, 0, 0, 45, 45, C.mustardD); ell(c, 0, 0, 37, 37, C.cream); at(c, 0, 0, 1, () => { P(c, 'M0 -30L9 0H-9z', C.red); P(c, 'M0 30L9 0H-9z', C.blueD) }, .5 + Math.sin(t * 1.6) * .25) },
  invite: c => { rect(c, -34, -44, 68, 88, C.white, 4); rect(c, -27, -37, 54, 74, '#f6e3dc', 3); at(c, 0, -8, .42, () => P(c, HEART, C.red)); line(c, [[-16, 20], [16, 20]], C.mustard, 4); line(c, [[-10, 28], [10, 28]], C.mustard, 3) },
  cake: (c, t = 0) => { rect(c, -40, 4, 80, 36, C.rose, 6); rect(c, -28, -22, 56, 28, C.cream, 6); P(c, 'M-40 14q10 12 20 0t20 0t20 0t20 0V4H-40z', C.white); rect(c, -3, -40, 6, 18, C.blue); ell(c, 0, -45 + Math.sin(t * 9), 4.5, 7, '#ffc65c') },
  basket: c => { P(c, 'M-30 -6C-26 -50 26 -50 30 -6', null, C.woodD, 7); for (const [x, k] of [[-20, C.glaze], [2, C.red], [22, C.mustard]]) ell(c, x, -10, 15, 15, k); P(c, 'M-42 -6H42L32 40H-32z', '#c68f5a'); for (const y of [8, 22]) line(c, [[-36, y], [36, y]], '#a3703f', 4) },
  baby: c => { P(c, 'M-34 6C-34 -14 34 -14 34 6C36 40 14 46 0 46S-36 40 -34 6z', '#f3cf8a'); ell(c, 0, -16, 26, 25, C.skin); P(c, 'M-6 -40q8 -8 10 2', null, C.hair, 4); P(c, 'M-14 -14q5 4 10 0M4 -14q5 4 10 0', null, INK, 3); P(c, 'M-5 -3q5 4 10 0', null, '#8c3f35', 3); ell(c, -17, -6, 5, 3.5, '#eb9d84'); ell(c, 17, -6, 5, 3.5, '#eb9d84') },
  bed: c => { rect(c, -48, -30, 10, 70, C.woodD, 4); rect(c, 38, -4, 10, 44, C.woodD, 4); rect(c, -40, 4, 80, 24, C.cream, 4); rect(c, -36, -10, 26, 16, C.white, 6); rect(c, -10, -6, 50, 32, C.blue, 8) },
  fish: (c, t = 0) => fish(c, 0, 0, .8, t), cat: (c, t = 0) => cat(c, -6, 8, .72, t),
  cup: (c, t = 0) => cup(c, -2, 42, 1.35, { tail: Math.sin(t * 5) * .2 }),
  tree: (c, t = 0) => tree(c, 0, 46, .23, t, C.glaze),
  glass: c => { P(c, 'M-24 -36H24L18 40H-18z', 'rgba(205,230,234,.9)'); P(c, 'M-21 -10H21L18 40H-18z', '#8dc0cf') },
  sand: (c, t = 0) => { const p = (t * .12) % 1; rect(c, -34, -46, 68, 9, C.woodD, 3); rect(c, -34, 37, 68, 9, C.woodD, 3); P(c, 'M-26 -37H26C26 -12 4 -8 4 0S26 12 26 37H-26C-26 12 -4 8 -4 0S-26 -12 -26 -37z', '#dcecee'); P(c, `M${-20 + p * 12} ${-26 + p * 14}H${20 - p * 12}L0 -3z`, C.mustard); P(c, `M-24 36Q0 ${26 - p * 26} 24 36z`, C.mustard); line(c, [[0, -4], [0, 32]], C.mustard, 3) },
  paper: c => { P(c, 'M-32 -44H18L34 -28V44H-32z', C.white); P(c, 'M18 -44V-28H34', '#d9d2bd'); for (const y of [-18, -4, 10, 24]) line(c, [[-20, y], [22, y]], '#b9b29c', 4) },
  cert: c => { rect(c, -48, -34, 96, 66, C.cream, 4); rect(c, -42, -28, 84, 54, C.white, 3); for (const y of [-14, -2]) line(c, [[-28, y], [28, y]], '#b9b29c', 4); ell(c, 24, 18, 11, 11, C.red); P(c, 'M18 26L14 46L24 38L34 46L30 26z', C.red) },
  bag: c => { P(c, 'M-18 -16C-18 -48 18 -48 18 -16', null, C.woodD, 6); P(c, 'M-34 -18H34L42 42H-42z', C.mustard); rect(c, -8, -4, 16, 10, C.mustardD, 3) },
  bell: (c, t = 0) => at(c, 0, -34, 1, () => { P(c, 'M-34 58C-24 48 -26 16 -20 6C-14 -8 14 -8 20 6C26 16 24 48 34 58z', C.mustard); ell(c, 0, 64, 8, 8, C.mustardD) }, Math.sin(t * 9) * .14),
  idcard: c => { rect(c, -46, -30, 92, 62, C.sky, 7); rect(c, -38, -18, 28, 34, C.white, 3); mini(c, -24, 1, .5, C.clay); for (const y of [-10, 2, 14]) line(c, [[2, y], [34, y]], C.blueD, 4) },
  tube: c => at(c, 0, 0, 1, () => { rect(c, -13, -44, 26, 86, '#e2f0f1', 13); rect(c, -13, 0, 26, 42, C.rose, 13); rect(c, -17, -48, 34, 9, C.blueD, 3) }, .3),
  pills: c => { rect(c, -44, -28, 88, 58, '#cfd8d8', 8); for (let i = 0; i < 8; i++) ell(c, -30 + (i % 4) * 20, -12 + Math.floor(i / 4) * 26, 7.5, 7.5, i === 5 ? '#aebcbc' : C.white) },
  syringe: c => at(c, 0, 0, 1, () => { rect(c, -11, -26, 22, 48, '#e2f0f1', 4); rect(c, -11, -4, 22, 26, C.glaze, 4); line(c, [[0, 22], [0, 46]], '#8c9a9b', 3); line(c, [[0, -26], [0, -44]], '#8c9a9b', 6); line(c, [[-12, -45], [12, -45]], '#8c9a9b', 6) }, .7),
  fence: c => { for (let i = -2; i <= 2; i++) P(c, `M${i * 20 - 7} 40V-20L${i * 20} -32L${i * 20 + 7} -20V40z`, C.white); for (const y of [-6, 20]) rect(c, -50, y, 100, 7, C.creamD, 2) },
  tv: (c, t = 0) => { rect(c, -48, -34, 96, 60, INK, 6); rect(c, -42, -28, 84, 48, '#7fb3bd', 3); P(c, 'M-10 -14L14 -2L-10 10z', C.white); rect(c, -20, 28, 40, 8, INK, 3) },
  leaf: c => { P(c, 'M-34 34C-44 -14 -6 -44 40 -40C44 6 10 42 -34 34z', C.glaze); P(c, 'M-34 34C-14 10 8 -10 26 -26', null, C.glazeD, 5) },
  man: c => mini(c, 0, 0, 1.05, C.blue), woman: c => { ell(c, 0, -10, 25, 27, C.hair); mini(c, 0, 0, 1.05, C.mustard) },
  people: c => { mini(c, -26, -6, .75, C.glaze); mini(c, 26, -6, .75, C.clay); mini(c, 0, 4, .95, C.blue) },
  couple: c => { mini(c, -19, 4, .9, C.mustard); mini(c, 19, 0, .95, C.blue); at(c, 0, -40, .2, () => P(c, HEART, C.red)) },
  family: c => { mini(c, -26, -4, .85, C.mustard); mini(c, 26, -8, .9, C.blue); mini(c, 0, 20, .6, C.red) },
  hand: c => { // bốn ngón khép đầu tròn và ngón cái, viền một lượt rồi tô đè
    const F = [[-17, -30], [-5.5, -42], [6, -40], [17.5, -29]]
    for (const [k, w] of [[C.skinD, 6], [C.skin, 0]]) { for (const [x, y] of F) line(c, [[x, 10], [x, y]], k, 11 + w); line(c, [[-14, 28], [-31, 3]], k, 13 + w); rect(c, -22.5 - w / 2, -2 - w / 2, 45 + w, 44 + w, k, 19 + w / 2) }
    for (const [x, y] of [[-11.2, -22], [.3, -30], [11.8, -21]]) line(c, [[x, y], [x, 6]], C.skinD, 2)
    P(c, 'M-12 14Q-2 22 -4 34', null, C.skinD, 2.400) },
  tele: c => { P(c, 'M-40 -26C-44 -44 -22 -44 -18 -34L-12 -18C-10 -10 -20 -6 -18 0C-10 14 0 22 8 24C14 26 16 14 24 16L40 24C48 28 44 46 28 46C-8 46 -38 10 -40 -26z', C.glazeD) },
  broom: c => at(c, 0, 0, 1, () => { rect(c, -4, -50, 8, 62, C.wood, 3); P(c, 'M-18 10H18L28 48H-28z', C.mustard); rect(c, -18, 6, 36, 10, C.red, 3) }, .25),
  shirt: c => P(c, 'M-20 -38Q0 -24 20 -38L48 -18L36 4L26 -2V42H-26V-2L-36 4L-48 -18z', C.blue),
  toy: c => { ell(c, -18, -28, 11, 11, C.wood); ell(c, 18, -28, 11, 11, C.wood); ell(c, 0, 22, 26, 24, C.wood); ell(c, 0, -12, 25, 23, '#a86b4b'); ell(c, 0, -4, 11, 9, C.cream); ell(c, 0, -8, 4, 3, INK); for (const s of [-1, 1]) { ell(c, s * 10, -17, 3, 4, INK); ell(c, s * 25, 16, 10, 12, C.wood) } },
  bill: c => { P(c, 'M-28 -44H28V40L18 32L9 40L0 32L-9 40L-18 32L-28 40z', C.white); for (const y of [-28, -14, 0]) { line(c, [[-18, y], [2, y]], '#b9b29c', 4); line(c, [[12, y], [18, y]], C.red, 4) } rect(c, -18, 12, 36, 8, C.mustard, 2) },
  bolt: c => P(c, 'M8 -48L-28 8H-4L-10 48L28 -10H4z', C.mustard),
  spiral: (c, t = 0) => { c.beginPath(); for (let i = 0; i < 90; i++) { const a = i * .22 + t, r = i * .5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.strokeStyle = C.wine; c.lineWidth = 5; c.lineCap = 'round'; c.stroke() },
  bridge: c => { P(c, 'M-50 20Q0 -24 50 20', null, C.wood, 9); for (const x of [-30, -10, 10, 30]) line(c, [[x, 8 - (900 - x * x) / 90], [x, -14 - (900 - x * x) / 90]], C.woodD, 5); P(c, 'M-50 0Q0 -44 50 0', null, C.woodD, 5); P(c, 'M-50 40q12 -10 25 0t25 0t25 0t25 0', null, C.blue, 6) },
  tag: c => { at(c, 0, 0, 1, () => { P(c, 'M-20 -40H20L34 -22V42H-34V-22z', C.cream); ell(c, 0, -24, 6, 6, C.woodD); line(c, [[-18, 6], [18, 6]], C.red, 6); line(c, [[-18, 22], [10, 22]], C.red, 6) }, .12) },
  crown: c => { P(c, 'M-42 30L-48 -24L-22 0L0 -38L22 0L48 -24L42 30z', C.mustard); rect(c, -42, 24, 84, 12, C.mustardD, 3) },
  knot: c => { P(c, 'M-48 0C-20 -40 20 40 48 0', null, C.red, 10); P(c, 'M-48 6C-10 40 10 -40 48 6', null, C.mustard, 10) },
  handsh: c => { at(c, -20, 4, 1, () => rect(c, -34, -13, 56, 26, C.mustard, 8), .3); at(c, 20, 4, 1, () => rect(c, -22, -13, 56, 26, C.blue, 8), -.3)
    for (const [k, w] of [[C.skinD, 5], [C.skin, 0]]) { line(c, [[-8, 9], [8, 11]], k, 22 + w); for (const [x, y] of [[-10, 20], [-1, 23], [8, 23]]) line(c, [[x, y - 8], [x + 4, y]], k, 8 + w / 2); line(c, [[-6, 4], [10, -3]], k, 9 + w) } },
  meal: c => { ell(c, 0, 8, 48, 32, C.white); ell(c, 0, 6, 38, 23, '#ecefe6'); ell(c, -12, 2, 18, 12, C.white); ell(c, 14, 0, 14, 9, C.glaze); ell(c, 8, 14, 13, 7, C.clay) },
  coffee: c => { rect(c, -28, -14, 48, 46, '#7fb0ba', [4, 4, 16, 16]); P(c, 'M20 -4h8a10 10 0 0 1 0 22h-8', null, '#7fb0ba', 7); ell(c, -4, -14, 24, 6, '#6b4a33'); for (const x of [-12, 4]) P(c, `M${x} -24q-6 -7 0 -13t0 -11`, null, 'rgba(150,160,155,.7)', 4) },
})
function star(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } c.closePath(); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = col; c.lineWidth = r * .16; c.fill(); c.stroke() }

/* Bối cảnh. Mỗi bối cảnh: (c, t, d) với d là trọng số [sáng, trưa, chiều, đêm]. Sàn cho người đứng ở khoảng y = 965. */
const DAYS = { m: DAY.morning, n: DAY.noon, e: DAY.evening, k: DAY.night, mn: blend('morning', 'noon', .5), ne: blend('noon', 'evening', .5), ek: blend('evening', 'night', .5) }
const beam = (c, x, y, w, h, t, d) => { const a = d[0] * .2 + d[1] * .17 + d[2] * .26; if (a < .03) return; const col = byDay(d, '#fff3c9', '#ffffff', '#ffb870', '#9cc4c6'); alpha(c, a, () => { const g = c.createLinearGradient(x, y, x + w * .9, H), k = hex(col); g.addColorStop(0, `rgba(${k},.75)`); g.addColorStop(1, `rgba(${k},0)`); path(c, `M${x + 20} ${y + h * .3}L${x + w - 10} ${y + h * .12}L${x + w * 2.3} ${H}H${x + w * .8}z`, g) }); for (let i = 0; i < 16; i++) { const u = (rnd(i + 8) + t * .012 * (1 + rnd(i))) % 1; alpha(c, a * 2.4 * Math.sin(u * Math.PI), () => ell(c, x + w * (.3 + rnd(i + 31) * 1.3) + Math.sin(t * .4 + i) * 20, mix(H * .86, y + h * .3, u), 3, 3, col)) } }
function shell(c, d, wall, low, floor, y = 830) { // tường + sàn gỗ
  const w = byDay(d, ...wall), l = byDay(d, ...low), f = byDay(d, ...floor)
  c.fillStyle = vgrad(c, 0, y, w, tint(w, l, .8)); c.fillRect(0, 0, W, H)
  c.fillStyle = vgrad(c, y, H, f, tint(f, '#1a0f0c', .4)); c.fillRect(0, y, W, H - y)
  rect(c, 0, y - 16, W, 18, tint(w, '#ffffff', .35 - d[3] * .28))
  for (let i = 0; i < 4; i++) alpha(c, .09, () => line(c, [[0, y + 44 + i * 52], [W, y + 44 + i * 52]], '#2a120a', 3))
}
const FLOOR = ['#c39468', '#c8996c', '#8b5138', '#3a3d3a']
const lampGlow = (c, x, y, r, d, a = .5) => glow(c, x, y, r, '#ffcf7d', a * (.12 + d[2] * .7 + d[3]))
function pendant(c, x, y, d, col = C.clay) { line(c, [[x, 0], [x, y]], byDay(d, '#5c5148', '#5c5148', '#2b1815', '#0c181b'), 4); path(c, `M${x - 60} ${y + 70}Q${x - 52} ${y + 2} ${x} ${y}Q${x + 52} ${y + 2} ${x + 60} ${y + 70}z`, col); ell(c, x, y + 72, 23, 10, '#ffe6a6'); lampGlow(c, x, y + 90, 420, d) }
const frame = (c, x, y, s, d, icon, t) => trong(x - 62 * s, y - 62 * s, x + 62 * s, y + 62 * s) && at(c, x, y, s, () => { rect(c, -62, -62, 124, 124, byDay(d, '#f7f2e4', '#f7f2e4', '#a56a4c', '#33474a'), 5); rect(c, -50, -50, 100, 100, byDay(d, '#f0d9b5', '#f0d9b5', '#c98a5e', '#2a4248'), 2); alpha(c, 1 - d[3] * .45, () => at(c, 0, 0, .8, () => ICON[icon](c, 0))) })
function plant(c, x, y, s, d, t) { at(c, x, y, s, () => { const g = byDay(d, C.glaze, C.glaze, '#3f6b4c', '#234a41'); for (const [a, l] of [[-1.05, 120], [-.55, 165], [-.1, 185], [.4, 170], [.95, 130]]) at(c, 0, -60, 1, () => path(c, `M0 0C-26 ${-l * .5} -18 ${-l * .85} 0 ${-l}C18 ${-l * .85} 26 ${-l * .5} 0 0z`, tint(g, '#ffffff', a > 0 ? .08 : 0)), a * .75 + Math.sin(t * .9 + a) * .02); path(c, 'M-38 -70H38L28 0H-28z', byDay(d, C.clay, C.clay, C.clayD, '#4c4038')) }) }
function curtain(c, x, w, h, col) { for (let i = 0; i < 4; i++) { const q = x + i * w / 4; path(c, `M${q} 0h${w / 4 + 1}v${h}q${-w / 8} 22 ${-w / 4 - 1} 0z`, tint(col, '#1a0f0c', i % 2 ? .16 : 0)) } }
const SET = {
  room: (c, t, d) => room(c, t, d, { wx: 620, ww: 680, wy: 80, wh: 520, lamp: d[3] * .9 + d[2] * .4 }),
  wide: (c, t, d) => room(c, t, d, { wx: 480, ww: 960, wy: 60, wh: 550 }),
  den(c, t, d) {
    shell(c, d, ['#e6d6bd', '#e9dcc4', '#7a4a3c', '#22393f'], ['#d8c3a3', '#dcc9a8', '#58322b', '#172b31'], FLOOR)
    windowArch(c, 170, 130, 420, 440, t, d, .9); beam(c, 170, 130, 420, 440, t, d); rect(c, 130, 570, 500, 20, byDay(d, '#f4f1e4', '#f7f7f1', '#7a4530', '#2b444a'), 4)
    frame(c, 960, 250, 1.25, d, 'hill', t); frame(c, 1170, 220, .9, d, 'leaf', t); frame(c, 1180, 350, .7, d, 'sun', t)
    plant(c, 150, 846, 1.5, d, t)
    line(c, [[1700, 840], [1700, 380]], byDay(d, '#6b5a4a', '#6b5a4a', '#3a211b', '#101e21'), 10); path(c, 'M1610 400L1650 280H1750L1790 400z', '#f0d9a6'); lampGlow(c, 1700, 420, 620, d, .7); ell(c, 1700, 846, 62, 12, '#4b3a30')
    ell(c, 960, 955, 640, 78, byDay(d, '#b9775a', '#bd7c5e', '#6b3730', '#2b3f42')); ell(c, 960, 955, 580, 64, byDay(d, '#cf9271', '#d29876', '#7d443a', '#33494b'))
  },
  kitchen(c, t, d) {
    shell(c, d, ['#dfe6d6', '#e2ecea', '#7c5143', '#203a40'], ['#ccd6c4', '#cfdedd', '#5c372e', '#172b31'], FLOOR)
    alpha(c, .28, () => { for (let y = 380; y < 620; y += 48) for (let x = (y / 48 % 2) * 40 - 40; x < W; x += 80) rect(c, x + 2, y + 2, 76, 44, byDay(d, '#ffffff', '#ffffff', '#a9705a', '#3f6169'), 4) })
    windowArch(c, 1210, 120, 400, 330, t, d, .8)
    const ke = trong(180, 135, 880, 252); if (ke) rect(c, 180, 236, 700, 16, byDay(d, '#a97a55', '#a97a55', '#8a4f37', '#3c4a48'), 4); if (ke) for (const [i, k] of ['pot', 'coffee', 'glass', 'bowl', 'sprout', 'cup'].entries()) alpha(c, 1 - d[3] * .4, () => at(c, 250 + i * 112, 190, .95, () => ICON[k](c, t)))
    const w = byDay(d, '#8fb0a0', '#96bab2', '#5a3b35', '#29454a')
    rect(c, -20, 640, W + 40, 200, w); for (let i = 0; i < 7; i++) { rect(c, 20 + i * 275, 676, 250, 140, tint(w, '#ffffff', .12), 6); rect(c, 120 + i * 275, 694, 50, 9, C.mustardD, 4) }
    rect(c, -20, 612, W + 40, 32, byDay(d, '#f3e6cd', '#f5ead6', '#a87256', '#48605f'), 4)
    rect(c, 860, 596, 260, 18, '#3b3f42', 5); at(c, 990, 556, 1.35, () => ICON.pot(c, t)); steam(c, 990, 500, .9, t, .9); lampGlow(c, 960, 300, 700, d, .35)
  },
  bed(c, t, d) {
    shell(c, d, ['#d9dccf', '#dfe3da', '#6d443d', '#1c3239'], ['#c5cabb', '#ccd3c7', '#4e2f2b', '#14262c'], FLOOR, 860)
    windowArch(c, 1290, 120, 430, 450, t, d, .9); curtain(c, 1190, 110, 640, byDay(d, C.rose, C.rose, C.clayD, '#38484f')); curtain(c, 1712, 110, 640, byDay(d, C.rose, C.rose, C.clayD, '#38484f'))
    frame(c, 380, 230, 1.1, d, 'moon', t); frame(c, 640, 200, .8, d, 'sprout', t)
  },
  office(c, t, d) {
    shell(c, d, ['#d3dfdf', '#d9e6e8', '#6b4a48', '#1f363d'], ['#bfcfcf', '#c6d6d8', '#4c3232', '#16292f'], ['#a9a79a', '#b0aea2', '#5f4540', '#2a383b'], 840)
    for (const x of [140, 560]) { const s = byDay(d, '#a9d4dc', '#9fd3e4', '#f0a06a', '#16303a'); rect(c, x, 130, 360, 380, '#f1f1ea', 6); rect(c, x + 14, 144, 332, 352, s); for (let i = 0; i < 6; i++) { const h = 90 + rnd(i + x) * 170; rect(c, x + 20 + i * 54, 496 - h, 46, h, tint(s, '#23424c', .35)); for (let q = 0; q < h / 34 - 1; q++) rect(c, x + 30 + i * 54, 506 - h + q * 34, 9, 12, d[2] + d[3] > .5 && rnd(i * 9 + q + x) > .4 ? '#ffd98f' : tint(s, '#ffffff', .3)) } for (let i = 0; i < 4; i++) rect(c, x + 14, 146 + i * 20, 332, 10, 'rgba(255,255,255,.7)') }
    rect(c, 1120, 170, 520, 300, C.white, 8); for (const [i, w] of [150, 110, 135].entries()) rect(c, 1455, 262 + i * 46, w, 12, '#dfe3dc', 6); plant(c, 1780, 850, 1.7, d, t); lampGlow(c, 960, 200, 800, d, .35)
  },
  cafe(c, t, d) {
    shell(c, d, ['#e9cfae', '#ecd5b6', '#7a4436', '#26383a'], ['#dcb98f', '#dfbf98', '#5a2f28', '#1a2a2d'], FLOOR)
    rect(c, 0, 560, W, 262, byDay(d, '#5d8a75', '#649580', '#3b4a3f', '#1c3533')); rect(c, 0, 552, W, 14, C.creamD)
    windowArch(c, 1080, 90, 640, 420, t, d); rect(c, 200, 150, 480, 300, '#2f4a45', 10); rect(c, 216, 166, 448, 268, '#3a5a53', 6); for (const [i, k] of ['coffee', 'cake', 'glass'].entries()) { alpha(c, .92, () => at(c, 290 + i * 145, 270, .85, () => ICON[k](c, t))); line(c, [[250 + i * 145, 350], [325 + i * 145, 350]], C.cream, 5); line(c, [[262 + i * 145, 374], [312 + i * 145, 374]], C.cream, 4) }
    for (const x of [440, 900, 1400]) pendant(c, x, 60 + (x % 3) * 20, d)
  },
  stall(c, t, d) {
    shell(c, d, ['#f0d3a0', '#f3d9aa', '#8a4a34', '#3a2a28'], ['#e6bd7f', '#e9c58c', '#643127', '#251b1b'], ['#b9a68c', '#c0ad93', '#6b4238', '#33302e'])
    rect(c, 1180, 380, 640, 250, byDay(d, '#c8744a', '#cd7a50', '#8f4b34', '#6a3b2c'), 6); rect(c, 1150, 360, 700, 30, C.woodD, 5); at(c, 1330, 300, 1.5, () => ICON.pot(c, t)); steam(c, 1330, 240, 1.3, t); for (const i of [0, 1, 2]) at(c, 1500 + i * 110, 322, .8, () => ICON.bowl(c, t))
    for (const [i, k] of ['noodle', 'bowl', 'glass'].entries()) { rect(c, 170 + i * 210, 200, 180, 220, C.cream, 8); at(c, 260 + i * 210, 290, .95, () => ICON[k](c, t)); line(c, [[220 + i * 210, 380], [300 + i * 210, 380]], C.red, 6) }
    for (let i = 0; i < 9; i++) path(c, `M${-60 + i * 230} -20h230v100q-115 70 -230 0z`, i % 2 ? C.cream : C.red)
    for (const x of [380, 860, 1340, 1720]) { line(c, [[x, 90], [x, 140]], C.wine, 4); ell(c, x, 176, 34, 40, C.red); rect(c, x - 14, 136, 28, 9, C.mustard, 3); rect(c, x - 14, 208, 28, 9, C.mustard, 3); lampGlow(c, x, 180, 300, d, .55) }
  },
  clinic(c, t, d) {
    shell(c, d, ['#dcebe4', '#e2f0ec', '#8a6a5e', '#27454a'], ['#c8ddd4', '#cfe4de', '#6b4b43', '#1c343a'], ['#b5c1b8', '#bcc9c0', '#6d5048', '#2c4144'])
    windowArch(c, 180, 110, 420, 400, t, d, .8); beam(c, 180, 110, 420, 400, t, d); const bang = trong(760, 150, 990, 470), tim = trong(1130, 180, 1380, 440); if (bang) rect(c, 760, 150, 230, 320, C.white, 8); if (bang) for (let i = 0; i < 5; i++) for (let j = 0; j <= i; j++) rect(c, 875 - i * 18 + j * 36 - 11 + i * 1.5, 185 + i * 54, 24 - i * 4, 24 - i * 4, '#53686a', 3)
    if (tim) rect(c, 1130, 180, 250, 260, '#cfe3e6', 8); if (tim) at(c, 1255, 310, 1.6, () => ICON.heart(c, t)); rect(c, 1500, 330, 300, 500, C.white, 10); rect(c, 1518, 350, 264, 150, '#dbeaea', 5); for (const i of [0, 1, 2]) at(c, 1570 + i * 80, 440, .7, () => ICON[['tube', 'pills', 'medic'][i]](c, t)); for (const y of [540, 630, 720]) { rect(c, 1518, y - 20, 264, 74, '#eef4ef', 5); rect(c, 1630, y + 10, 44, 9, '#9fb4b4', 4) } plant(c, 1420, 846, 1.1, d, t)
  },
  street: (c, t, d) => street(c, t, 340, d), walk: (c, t, d, s) => street(c, t, (t - s.a) * 105 + s.a % 900, d),
  park(c, t, d) {
    c.fillStyle = vgrad(c, 0, 760, byDay(d, '#8fc4c0', '#7fc0d2', '#5c4a72', '#0c1a21'), byDay(d, '#f3ecc9', '#dff0ea', '#f5a56a', '#23404a')); c.fillRect(0, 0, W, H)
    const sx = 1480, sy = kf(0, [[0, 0]]) + (d[2] > .4 ? 520 : 250); glow(c, sx, sy, 560, d[3] > .5 ? '#a9c8cf' : '#ffe9a8', .55); ell(c, sx, sy, 62, 62, d[3] > .5 ? '#eef0dc' : '#fff1c4')
    for (const [k, y, h] of [[.55, 560, 120], [.3, 650, 90], [0, 760, 46]]) { const g = byDay(d, '#4f9a72', '#58a578', '#5b4a4c', '#1b3d38'); c.beginPath(); c.moveTo(-10, H); for (let x = -10; x <= W + 20; x += 40) c.lineTo(x, y - Math.sin(x * .0034 + k * 9) * h * .6 - Math.sin(x * .0071 + k * 4) * h * .3); c.lineTo(W + 20, H); c.closePath(); fill(c, tint(g, byDay(d, '#e3ecc9', '#d8efe3', '#e99a6e', '#2c4d55'), k)) }
    for (const [x, s] of [[130, 1.05], [420, .7], [1700, 1.15], [1240, .6]]) tree(c, x, 800, s, t, byDay(d, '#4b8f69', '#4f9a72', '#55383f', '#17342f'), x)
    path(c, 'M-20 905Q960 850 1940 905V1010Q960 955 -20 1010z', byDay(d, '#ead9ae', '#efe0b8', '#b97a5a', '#39504f'))
  },
  lake: (c, t, d) => lakeFull(c, t, d),
  dock(c, t, d) { lakeFull(c, t, d); const k = byDay(d, '#a9744e', '#b17c54', '#6d3f2f', '#33393a'); path(c, 'M560 1090L820 770H1100L1360 1090z', k); for (let i = 0; i < 6; i++) alpha(c, .35, () => line(c, [[812 - i * 48, 780 + i * 58], [1108 + i * 48, 780 + i * 58]], '#2a120a', 4)); for (const x of [810, 1110]) rect(c, x - 11, 700, 22, 120, tint(k, '#2a120a', .35), 5) },
  sill(c, t, d) { lakeFull(c, t, d); const w = byDay(d, '#f4f1e4', '#f7f7f1', '#7a4530', '#2b444a'); rect(c, 1395, -20, 30, 860, w); rect(c, -10, 120, W + 20, 26, w); c.fillStyle = vgrad(c, 800, H, tint(w, '#ffffff', .2), tint(w, '#1a0f0c', .22)); c.fillRect(-20, 800, W + 40, 320); alpha(c, .13, () => rect(c, -20, 862, W + 40, 10, '#0c1715')) },
  rainwin(c, t, d) {
    lakeFull(c, t, d); alpha(c, .34, () => rect(c, 0, 0, W, H, '#0d1c22'))
    for (let i = 0; i < 70; i++) { const x = rnd(i) * W, sp = .02 + rnd(i + 90) * .07, y = ((t * sp + rnd(i + 40)) % 1.1) * 860 - 30, r = 3 + rnd(i + 7) * 5; alpha(c, .5, () => { line(c, [[x, y - 26 - r * 8], [x + 1, y]], 'rgba(200,225,230,.35)', r * .5); ell(c, x, y, r, r * 1.35, '#cfe3e8') }) }
    const w = '#263e45'; rect(c, 940, -20, 34, 860, w); rect(c, -10, 330, W + 20, 28, w); c.fillStyle = vgrad(c, 830, H, '#355059', '#1b3038'); c.fillRect(-20, 830, W + 40, 300)
  },
  stage(c, t, d) {
    c.fillStyle = vgrad(c, 0, H, '#3a2226', '#23161a'); c.fillRect(0, 0, W, H); rect(c, 0, 850, W, 230, '#7d4b36'); for (let i = 0; i < 4; i++) alpha(c, .16, () => line(c, [[0, 890 + i * 48], [W, 890 + i * 48]], '#2a120a', 4))
    alpha(c, .2, () => path(c, 'M900 -20H1020L1460 930H460z', '#ffe9b0')); ell(c, 960, 930, 520, 66, 'rgba(255,231,170,.28)'); curtain(c, -20, 330, 880, C.red); curtain(c, W - 310, 330, 880, C.red); for (let i = 0; i < 8; i++) path(c, `M${-10 + i * 245} -20h245v110q-122 76 -245 0z`, i % 2 ? '#b04a37' : C.red)
  },
  village(c, t, d) {
    c.fillStyle = vgrad(c, 0, 800, byDay(d, '#9fcdca', '#8cc8d8', '#6b4d6b', '#0f1e26'), byDay(d, '#f6ecc6', '#e5f2e8', '#f7ab6d', '#27434b')); c.fillRect(0, 0, W, H)
    if (d[3] < .5) { glow(c, 1500, 300, 500, '#ffe9a8', .5); ell(c, 1500, d[2] > .4 ? 430 : 230, 56, 56, '#fff1c4') }
    for (const [x, s] of [[90, 1.4], [1730, 1.5], [1560, 1.05]]) tree(c, x, 800, s, t, byDay(d, '#5a9b66', '#5fa86c', '#5b4045', '#1a3a33'), x)
    const w = byDay(d, '#f0dcae', '#f4e3ba', '#c07f58', '#4b5650'); rect(c, 420, 470, 900, 350, w); path(c, 'M350 486L520 280H1220L1390 486z', byDay(d, '#b85c3f', '#c06446', '#7c3a30', '#3a2f30')); for (let i = 0; i < 12; i++) alpha(c, .16, () => line(c, [[390 + i * 84, 484], [545 + i * 59, 284]], '#2a120a', 5))
    for (const x of [430, 700, 1010, 1290]) rect(c, x - 11, 480, 22, 340, byDay(d, '#8a5237', '#8a5237', '#5b3027', '#2c2a2a')); rect(c, 770, 560, 180, 262, '#5b3427', 4); for (const x of [540, 1090]) { rect(c, x, 570, 130, 130, d[2] + d[3] > .5 ? '#ffd98f' : '#5b3427', 4); for (const i of [1, 2, 3]) rect(c, x + i * 32, 570, 6, 130, C.woodD) }
    c.fillStyle = vgrad(c, 815, H, byDay(d, '#d5b183', '#dab98b', '#8f5a46', '#39453f'), '#5e4233'); c.fillRect(0, 815, W, 270); for (const x of [1440, 1530]) { path(c, `M${x - 46} 700h92q18 70 -14 130h-64q-32 -60 -14 -130z`, '#8d5a3c'); ell(c, x, 700, 46, 11, '#5d3a28') }
  },
  hall(c, t, d) {
    shell(c, d, ['#f1dcd0', '#f3e2d6', '#84504a', '#33363e'], ['#e6c3b2', '#e9ccbc', '#60363a', '#22282f'], ['#d9b48e', '#ddb994', '#8f5a46', '#4a4642'])
    c.beginPath(); c.arc(960, 560, 330, Math.PI, TAU); c.lineTo(1290, 830); c.moveTo(630, 830); c.lineTo(630, 560); c.strokeStyle = C.cream; c.lineWidth = 24; c.stroke(); for (let i = 0; i < 23; i++) { const a = Math.PI * (1 + i / 22); for (const q of [0, 1]) ell(c, 960 + Math.cos(a) * (330 + q * 18), 560 + Math.sin(a) * (330 + q * 18), 24 - q * 6, 24 - q * 6, [C.red, C.rose, C.cream, C.glaze][(i + q) % 4]) }
    for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(-20, 60 + j * 40); c.quadraticCurveTo(960, 230 + j * 60, W + 20, 60 + j * 40); c.strokeStyle = '#6b4a3a'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 17; i++) { const p = i / 16, y = 60 + j * 40 + 4 * p * (1 - p) * (85 + j * 10); ell(c, p * W, y + 12, 8, 11, '#ffe6a8'); glow(c, p * W, y + 12, 54, '#ffd27d', .35 + .1 * Math.sin(t * 2 + i)) } }
  },
  station(c, t, d) {
    shell(c, d, ['#cfe0e2', '#d6e8ec', '#7a5552', '#1d343b'], ['#bcd0d3', '#c4d8dd', '#583a3a', '#152930'], ['#aab4b0', '#b3bdb9', '#66504a', '#2c3c3f'])
    c.save(); c.beginPath(); c.rect(120, 110, 1680, 500); c.clip(); c.fillStyle = vgrad(c, 110, 610, byDay(d, '#93c7d2', '#83c4dc', '#6a4a6c', '#0d1c24'), byDay(d, '#f2ead0', '#e2f1f1', '#f4a066', '#284650')); c.fillRect(120, 110, 1680, 500); for (let i = 0; i < 5; i++) alpha(c, .5, () => ell(c, ((i * 430 + t * 9) % 2100) - 60, 220 + (i % 3) * 70, 130, 26, '#ffffff')); at(c, ((t * 46) % 2600) - 200, 330 - ((t * 46) % 2600) * .05, 2.2, () => ICON.plane(c)); rect(c, 120, 560, 1680, 60, byDay(d, '#7fa58e', '#86ae96', '#5b4446', '#1c3a38')); c.restore()
    for (let i = 0; i <= 4; i++) rect(c, 112 + i * 420, 100, 16, 520, '#eef2ee'); rect(c, 104, 96, 1712, 18, '#eef2ee'); rect(c, 104, 608, 1712, 18, '#eef2ee')
  },
  class(c, t, d) { shell(c, d, ['#ead9b7', '#eedfc0', '#80503f', '#26393c'], ['#dcc49a', '#e0caa2', '#5f382f', '#1a2b2e'], FLOOR); rect(c, 480, 130, 960, 420, C.woodD, 8); rect(c, 500, 150, 920, 380, '#2f5a4c', 4); rect(c, 480, 548, 960, 16, C.wood, 3); windowArch(c, 90, 140, 290, 360, t, d, .8); frame(c, 1640, 270, 1.3, d, 'globe', t) },
  block(c, t, d) { // khu nhà nhiều ô cửa
    c.fillStyle = vgrad(c, 0, H, byDay(d, '#9ccbd0', '#8fcadb', '#5a4569', '#0b171d'), byDay(d, '#efe6c8', '#dcecec', '#ea915f', '#1f3a43')); c.fillRect(0, 0, W, H)
    const w = byDay(d, '#dfc79c', '#e4cfa7', '#8a5347', '#22393f'); rect(c, 160, 60, 1600, 1100, w, 8); for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { const x = 250 + q * 245, y = 120 + r * 240, lit = rnd(r * 9 + q * 3 + 2) > .42; rect(c, x - 9, y - 9, 178, 168, tint(w, '#ffffff', .3), 5); rect(c, x, y, 160, 150, lit ? '#ffd98f' : byDay(d, '#7fa3a8', '#8db6bf', '#5b3f4c', '#142a31'), 3); if (lit) { const k = Math.floor(rnd(r * 5 + q) * 4); alpha(c, .5, () => { if (k === 0) { ell(c, x + 80, y + 78, 21, 23, C.wine); rect(c, x + 50, y + 100, 60, 50, C.wine, [22, 22, 0, 0]) } else if (k === 1) thing(c, '03', x + 110, y + 150, .8); else if (k === 2) { line(c, [[x + 80, y], [x + 80, y + 34]], C.wine, 3); path(c, `M${x + 56} ${y + 58}L${x + 68} ${y + 32}h24l12 26z`, C.wine) } else rect(c, x + 100, y, 60, 150, C.clay) }) } rect(c, x + 77, y, 6, 150, tint(w, '#ffffff', .3)) }
  },
  sea(c, t, d) {
    c.fillStyle = vgrad(c, 0, 620, byDay(d, '#8fc7cf', '#7fc4d8', '#5e4a72', '#0d1c24'), byDay(d, '#f6edcf', '#e6f3ee', '#f7a869', '#2b4c57')); c.fillRect(0, 0, W, H); const sy = d[2] > .4 ? 560 : 240; glow(c, 1360, sy, 520, d[3] > .5 ? '#a9c8cf' : '#ffe2a0', .55); ell(c, 1360, sy, 64, 64, d[3] > .5 ? '#eef0dc' : '#fff0c4')
    for (let i = 0; i < 6; i++) { const y = 600 + i * 78, k = tint(byDay(d, '#5fa3ae', '#4f9db4', '#6b4a60', '#1d3f4a'), '#0f2a35', i * .11); c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 40; x += 24) c.lineTo(x, y + Math.sin(x * .008 + t * (.7 + i * .1) + i * 1.7) * (8 + i * 3)); c.lineTo(W + 40, H + 20); c.closePath(); fill(c, k) }
  },
}
/* Cảnh ý niệm (thẻ, biểu tượng, cân...) không đứng trên nền trơn mà ở ngoài trời, mỗi tông một nơi, mỗi cảnh một dáng đồi.
   sky: trên→chân trời; hills: xa→gần; orb: mặt trời/trăng; bay: thứ trôi trong không khí. */
const VOID = {
  cream: { sky: ['#a9d2cf', '#f3e3b8', '#fbeed0'], hills: ['#d9d3a4', '#b3c394', '#86ab7d', '#5f9270'], orb: '#fff6da', aura: '#ffeebb', mist: '#fbf0d2', bay: '#fffbe9' },
  sand: { sky: ['#e8b98a', '#f5d6a0', '#fdeabf'], hills: ['#e0b98a', '#cf9d70', '#b27d58', '#8f6249'], orb: '#fff3cf', aura: '#ffe0a0', mist: '#fbe2b4', bay: '#fff4d2' },
  rose: { sky: ['#b9a0b8', '#eeb8a6', '#fbdcc0'], hills: ['#d9a3a4', '#bf8390', '#94677e', '#6b5069'], orb: '#fff0dc', aura: '#ffd3ae', mist: '#f8d2bf', bay: '#fff0e4' },
  dusk: { sky: ['#40355c', '#a3566a', '#f29a62'], hills: ['#9c5463', '#73405a', '#4f2f49', '#352338'], orb: '#ffe0a3', aura: '#ff9f5a', mist: '#d97a62', bay: '#ffd79a' },
  clay: { sky: ['#8a4a5c', '#df7f5c', '#f9bd7c'], hills: ['#bd6a55', '#96504a', '#6e3c3f', '#4c2c33'], orb: '#ffe9ba', aura: '#ffb870', mist: '#eb9a6c', bay: '#ffe0ae' },
  green: { sky: ['#79b9ad', '#b9dcbd', '#eaf2cd'], hills: ['#a3cba4', '#74ad85', '#4c8d6c', '#357257'], orb: '#fbfbdf', aura: '#eef5bd', mist: '#dcedc8', bay: '#f6fbd8' },
  sky: { sky: ['#6fb3cc', '#a9d8df', '#e9f3e4'], hills: ['#a9ced0', '#7fb3b4', '#5a9793', '#417a75'], orb: '#fffbe6', aura: '#fff4cb', mist: '#e2f0ea', bay: '#ffffff' },
  teal: { sky: ['#173845', '#2f6470', '#7faaa3'], hills: ['#4f8285', '#35656d', '#224a54', '#16353f'], orb: '#eef3df', aura: '#bfe0d6', mist: '#7fa9a5', bay: '#dff2e4', stars: 34 },
  night: { sky: ['#0a1822', '#173543', '#3c6670'], hills: ['#2b505c', '#1e3d49', '#142d38', '#0d2029'], orb: '#f1efd6', aura: '#9cc4c6', mist: '#3f6a74', bay: '#ffe1a0', stars: 90 },
}
const ridge = (c, y, h, q, col, low) => { // một dãy đồi, chân tan vào sương
  c.beginPath(); c.moveTo(-60, H + 60); for (let x = -60; x <= W + 60; x += 40) c.lineTo(x, y - Math.sin(x * .0031 + q) * h * .55 - Math.sin(x * .0067 + q * 2.3) * h * .32 - Math.sin(x * .017 + q * 5) * h * .06)
  c.lineTo(W + 60, H + 60); c.closePath(); c.fillStyle = vgrad(c, y - h, y + 230, col, low); c.fill()
}
const ridgeY = (x, y, h, q) => y - Math.sin(x * .0031 + q) * h * .55 - Math.sin(x * .0067 + q * 2.3) * h * .32 - Math.sin(x * .017 + q * 5) * h * .06
const puff = (c, x, y, s, col, a) => alpha(c, a, () => at(c, x, y, s, () => { c.beginPath(); for (const [u, v, r] of [[-120, 6, 34], [-70, -14, 52], [-6, -34, 70], [66, -16, 54], [122, 6, 34]]) { c.moveTo(u + r, v); c.arc(u, v, r, 0, TAU) } c.roundRect(-150, 0, 300, 40, 20); fill(c, col) }))
const pine = (c, x, y, h, col) => { c.beginPath(); for (let i = 0; i < 4; i++) { const u = y - h + i * h * .22, w = h * (.11 + i * .065); c.moveTo(x, u); c.lineTo(x + w, u + h * .34); c.lineTo(x - w, u + h * .34); c.closePath() } c.rect(x - h * .025, y - h * .1, h * .05, h * .16); fill(c, col) }
for (const [n, v] of Object.entries(VOID)) SET[n] = (c, t, d, s) => {
  const z = Math.floor(s?.a ?? 0) % 997, r = i => rnd(z * 1.37 + i), ox = r(1) < .5 ? 130 + r(1) * 360 : 1610 + (r(1) - .5) * 360, oy = v.stars ? 170 + r(2) * 90 : 420 - r(2) * 130, dark = !!v.stars || n === 'dusk'
  const g = c.createLinearGradient(0, 0, 0, 760); v.sky.forEach((k, i) => g.addColorStop([0, .55, 1][i], k)); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120)
  for (let i = 0; i < (v.stars ?? 0); i++) alpha(c, .25 + .5 * Math.abs(Math.sin(t * .7 + i)), () => ell(c, rnd(i + 400) * W, rnd(i + 700) ** 1.4 * 520, 1.3 + rnd(i) * 1.8, 1.3 + rnd(i) * 1.8, '#f5f2dc'))
  glow(c, ox, oy, 760, v.aura, .62); ell(c, ox, oy, v.stars ? 46 : 66, v.stars ? 46 : 66, v.orb)
  for (let i = 0; i < 4; i++) puff(c, ((r(i + 10) * 2400 + t * (4 + i * 2)) % 2400) - 240, 120 + r(i + 20) * 330, .8 + r(i + 30) * .9, tint(v.sky[2], '#ffffff', dark ? 0 : .5), dark ? .13 : .5)
  const L = [[610, 150], [690, 110], [780, 74], [862, 26]]
  L.forEach(([y, h], i) => {
    const q = r(40 + i) * 6 + i, col = v.hills[i]; ridge(c, y, h, q, col, i < 3 ? tint(col, v.mist, .55) : tint(col, '#0c1715', .32))
    if (i === 1 || i === 2) for (let k = 0; k < (i === 1 ? 16 : 9); k++) { const x = (r(k * 3 + i * 60) * .5 + Math.floor(r(k + 90) * 4) / 4) * 1500 + 60; if (i === 2 && x > 560 && x < 1360) continue; pine(c, x, ridgeY(x, y, h, q) + 8, (i === 1 ? 44 : 96) * (.7 + r(k + 120) * .7), tint(v.hills[i + 1], v.mist, i === 1 ? .16 : .04)) }
    if (i === 1 && r(5) > .45) { const x = 240 + r(6) * 1400, b = ridgeY(x, y, h, q) + 6, k = v.hills[2]; at(c, x, b, 1, () => { rect(c, -26, -34, 52, 40, tint(k, '#fff3d6', dark ? .16 : .6)); path(c, 'M-36 -32L0 -62L36 -32z', tint(C.clayD, k, .3)); rect(c, -8, -22, 15, 15, '#ffd98f'); glow(c, 0, -14, 70, '#ffcf7d', dark ? .5 : .15) }) }
    if (i < 3) glow(c, 960 + Math.sin(t * .05 + i) * 200, y + 90, 900, v.mist, .22)
  })
  const near = v.hills[3] // cỏ hoa trên đồi gần, thưa dần vào giữa để nhường chỗ cho người
  for (let i = 0; i < 46; i++) { const x = r(i + 200) * W, y = 905 + r(i + 260) * 170, w = Math.sin(t * 1.1 + x * .01) * 4, k = 12 + r(i + 300) * 16; line(c, [[x, y], [x + w - 6, y - k]], tint(near, v.mist, .26), 3); line(c, [[x + 5, y], [x + 7 + w, y - k * 1.3]], tint(near, v.mist, .18), 3); if (i % 4 === 0) ell(c, x + 7 + w, y - k * 1.3 - 4, 5.5, 5.5, dark ? tint(C.rose, near, .45) : [C.white, C.rose, C.mustard][i % 3]) }
  for (let i = 0; i < 20; i++) { const x = (r(i + 330) * 2000 + Math.sin(t * .3 + i) * 60 + t * 6) % 2000 - 40, y = 250 + r(i + 360) * 640 + Math.sin(t * .5 + i * 2) * 26, a = .3 + .4 * Math.sin(t * 1.1 + i * 1.9); if (a > 0) { if (dark) glow(c, x, y, 22, v.bay, a * .7); alpha(c, a, () => ell(c, x, y, 3.2, 3.2, v.bay)) } }
}

/* Ngôn ngữ dựng cảnh.
   S(giây, 'bối-cảnh:buổi', cách-vào, [vật...], tuỳ chọn). Mọi mốc đều là giây trong bản một mạch.
   A(tên, x, 'tư-thế cảm-xúc hướng', [giây, 'đổi thành'], ..., {y, s}) là một người. */
const POSE = { down: [-48, 150, 48, 150], phone: [-30, 104, 30, 62], ear: [-58, 148, 56, -44], cup: [-14, 74, 26, 70], open: [-112, 78, 112, 78], shrug: [-104, 56, 104, 56], up: [-92, -92, 92, -92], wave: [-60, 150, 104, -64], chin: [34, 92, 7, 9], cross: [34, 78, -34, 86], chest: [-14, 62, 14, 58], hips: [-10, 116, 10, 116], point: [-60, 150, 128, 34], offer: [-56, 140, 122, 72], give: [40, 84, 118, 70], halt: [-60, 150, 118, 2], cover: [-20, -36, 20, -36], self: [33, 60, -33, 68], write: [-44, 100, 44, 100], carry: [-34, 82, 34, 82], cradle: [30, 78, -26, 84], reach: [-60, 150, 138, 92], scratch: [-60, 150, 44, -88], ears: [-54, -52, 54, -52], lap: [-22, 128, 22, 128], hug: [96, 44, 120, 84], pocket: [-46, 122, 46, 122], cook: [-50, 110, 92, 84] }
const TWO = new Set(['book', 'gift', 'flower', 'baby', 'pot', 'suitcase0', 'laptop', 'cake', 'paper', 'photo', 'duo', 'letter', 'box', 'palette', 'invite', 'cert', 'basket', 'bowl', 'pack', 'toy', 'meal'])
const M = (mouth, eyes = 'open', brow = 0, x = {}) => ({ mouth, eyes, brow, blush: 1, tears: 0, gy: 0, ...x })
const MOOD = { smile: M('smile'), happy: M('laugh', 'happy'), laugh: M('laugh'), soft: M('smile', 'closed'), sad: M('sad', 'open', -.9, { gy: 3 }), worry: M('small', 'open', -.9), flat: M('flat'), angry: M('flat', 'open', 1.2), shout: M('talk', 'open', 1.3), shy: M('smile', 'closed', -.3, { blush: 2 }), cry: M('sad', 'closed', -1.1, { tears: 1 }), tired: M('flat', 'closed', -.5), sleep: M('small', 'closed'), wow: M('o', 'open', -.3), talk: M('talk'), asks: M('talk', 'open', -.7), think: M('small', 'open', -.2, { gy: -5 }), wry: M('smile', 'open', -.9), calm: M('small') }
const LOOK = { '>': { turn: .55 }, '>>': { turn: .95 }, '<': { turn: -.55 }, '<<': { turn: -.95 }, '0': { turn: 0 }, lookup: { gy: -6 }, lookdown: { gy: 5, tilt: .07 }, bow: { tilt: .17, gy: 5 }, tiltl: { tilt: -.12 }, tiltr: { tilt: .12 }, even: { tilt: 0, lean: 0 }, leanr: { lean: .12 }, leanl: { lean: -.12 } }
const STANCE = { st: { y: 965, s: 1.55 }, tb: { y: 962, s: 2.3, sit: 1 }, seat: { y: 806, s: 1.5, sit: 1, legs2: 1 }, mid: { y: 1100, s: 2.45, sit: 1 }, cu: { y: 1290, s: 3.1, sit: 1 }, far: { y: 905, s: 1.02 }, back: { y: 965, s: 1.55, rear: 1 } }
const dk = '#6b4a35', gray = '#c9c3bd'
const CAST = {
  nhi: NHI, anh: ANH,
  co: { hair: 'long', top: C.clay, bottom: C.wine, seed: 2 }, co2: { hair: 'bun', top: C.rose, bottom: '#5d4350', seed: 3 }, co3: { hair: 'pony', top: '#6fa9a5', bottom: '#39504f', dress: 58, legs: C.skin, seed: 4 }, co4: { hair: 'bob', hairCol: dk, top: C.blue, bottom: '#3a4550', seed: 6 }, co5: { hair: 'long', hairCol: dk, top: C.cream, bottom: C.blueD, dress: 60, hem: 104, legs: C.skin, seed: 8, collar: C.white },
  ban: { hair: 'short', top: C.glaze, bottom: '#3a3f4c', seed: 7 }, nam: { hair: 'short', hairCol: dk, top: C.mustard, bottom: '#44505a', seed: 9 }, nam2: { hair: 'short', top: C.clay, bottom: '#3d3a45', seed: 10, glasses: true }, nam3: { hair: 'short', top: C.cream, bottom: C.blueD, seed: 11, collar: C.white },
  vy: { hair: 'long', top: C.red, bottom: C.red, dress: 62, hem: 100, legs: C.skin, seed: 12 }, gioi: { hair: 'short', top: '#4b5a68', bottom: '#2f3540', seed: 13, collar: C.white }, hu: { hair: 'short', top: C.wine, bottom: '#2f3540', seed: 14, collar: C.red },
  lan: { hair: 'pony', top: C.rose, bottom: C.blueD, seed: 15 }, duy: { hair: 'short', top: C.glazeD, bottom: '#4a4038', seed: 16 },
  thu: { hair: 'bun', top: C.blueD, bottom: '#2f3a44', dress: 50, legs: C.skin, seed: 17, collar: C.white }, khai: { hair: 'short', hairCol: dk, top: C.mustardD, bottom: '#3b434f', seed: 18 },
  ngoc: { hair: 'bob', band: C.red, top: '#7fb3a6', bottom: '#39504f', dress: 60, legs: C.skin, seed: 19 }, phong: { hair: 'short', top: '#8c5a44', bottom: '#33404c', seed: 20 },
  my: { hair: 'long', hairCol: '#4a2f2a', top: C.rose, bottom: '#7a4c4c', dress: 62, hem: 110, legs: C.skin, seed: 21 }, an: { hair: 'long', hairCol: '#3b2a28', top: C.mustardD, bottom: '#54463f', seed: 22 },
  mai: { hair: 'long', top: C.cream, bottom: C.glazeD, dress: 60, legs: C.skin, seed: 23, collar: C.white }, son: { hair: 'short', top: C.clay, bottom: '#3b434f', seed: 24 }, bama: { hair: 'bun', hairCol: '#8f8883', top: C.wine, bottom: '#3b2c30', seed: 25, k: .95 },
  nha: { hair: 'bun', hairCol: '#3b2a28', top: C.sky, bottom: '#54606a', seed: 26 }, vu: { hair: 'short', top: C.glaze, bottom: '#454049', seed: 27 },
  le: { hair: 'pony', top: C.red, bottom: '#39404c', seed: 28 }, nhan: { hair: 'short', top: C.glazeD, bottom: '#3a3f4c', glasses: true, seed: 29 },
  trang: { hair: 'bob', hairCol: dk, top: C.clay, bottom: '#4a4f5a', dress: 58, legs: C.skin, seed: 30 }, me: { hair: 'bun', hairCol: '#5a4d4b', top: C.blueD, bottom: '#3f3638', seed: 31, k: .97 }, bo: { hair: 'short', hairCol: '#8f8883', top: '#6d7a68', bottom: '#3f3a38', seed: 32 },
  ly: { hair: 'long', top: C.glazeD, bottom: '#59453c', dress: 62, hem: 108, legs: C.skin, seed: 33 }, ba: { hair: 'bun', hairCol: gray, top: C.mustard, bottom: '#54463f', dress: 60, hem: 118, legs: C.skin, seed: 34, k: .9 },
  bacsi: { hair: 'bun', top: '#f8f6ee', bottom: C.blueD, collar: C.blue, seed: 35 }, bacsi2: { hair: 'short', top: '#f8f6ee', bottom: C.blueD, collar: C.glaze, glasses: true, seed: 36 },
  be: { hair: 'pig', top: C.white, bottom: C.red, dress: 58, hem: 70, legs: C.skin, big: 1.24, k: .64, seed: 37 }, cu: { hair: 'short', top: C.mustard, bottom: C.blueD, big: 1.24, k: .62, seed: 38 }, codau: { hair: 'bun', top: C.white, bottom: C.white, dress: 92, hem: 158, legs: C.skin, seed: 39, collar: C.white, band: C.rose }, chure: { hair: 'short', top: '#3b4a58', bottom: '#2f3540', collar: C.white, seed: 40 },
}
const LERP = ['turn', 'tilt', 'lean', 'brow', 'gx', 'gy', 'blush', 'tears', 'h0', 'h1', 'h2', 'h3']
function tokens(prev, str) {
  const s = { ...prev }
  let cam = null // đồ vật ghi bằng +x trong cùng chuỗi thì đổi dáng tay không làm rơi
  for (const k of str.split(/\s+/).filter(Boolean)) {
    if (POSE[k]) { s.pose = k; s.hold = k === 'phone' || k === 'ear' ? 'phone' : k === 'cup' ? 'cup' : cam }
    else if (MOOD[k]) Object.assign(s, MOOD[k]); else if (LOOK[k]) Object.assign(s, LOOK[k]); else if (STANCE[k]) s.st = k
    else if (k[0] === '+') s.hold = cam = k.slice(1) || null; else throw Error('không hiểu: ' + k + ' trong "' + str + '"')
  }
  const p = POSE[s.pose === 'down' && s.st !== 'tb' && TWO.has(s.hold) ? 'carry' : !s.hold && s.st !== 'tb' && (s.pose === 'write' || s.pose === 'carry') ? 'hips' : !s.hold && s.st === 'tb' && s.pose === 'write' ? 'lap' : s.pose], flip = s.turn < 0, tb = s.st === 'tb', f = v => tb && v > 30 ? 30 + (v - 30) * (v > 110 ? .5 : .24) : v
  Object.assign(s, flip ? { h0: -p[2], h1: f(p[3]), h2: -p[0], h3: f(p[1]) } : { h0: p[0], h1: f(p[1]), h2: p[2], h3: f(p[3]) }); s.flip = flip
  return s
}
const xat = (x, t) => typeof x === 'number' ? x : kf(t, x, p => p)
/* hiện dần cả người như một hình, không lộ các mảng chồng nhau */
const group = (c, a, fn) => { if (a <= 0) return; if (a >= 1) return fn(c); const b = group.buf ??= document.createElement('canvas').getContext('2d'), k = c.canvas; if (b.canvas.width !== k.width || b.canvas.height !== k.height) { b.canvas.width = k.width; b.canvas.height = k.height } b.resetTransform(); b.clearRect(0, 0, k.width, k.height); b.setTransform(c.getTransform()); fn(b); c.save(); c.resetTransform(); c.globalAlpha *= a; c.drawImage(b.canvas, 0, 0); c.restore() }
const NGUOI = new WeakSet() // các vật là người: cảnh không có ai thì biểu tượng to và sáng hơn
function A(name, x, base, ...rest) {
  const opt = rest.length && !Array.isArray(rest.at(-1)) ? rest.pop() : {}, who = CAST[name]; if (!who) throw Error('không có ' + name)
  const st = [[-1e9, tokens({ turn: 0, tilt: 0, lean: 0, gx: 0, pose: 'down', st: 'st', hold: null, ...MOOD.smile }, base)]]
  for (const [t, str] of rest) st.push([t, tokens(st.at(-1)[1], str)])
  const sc = STANCE[st[0][1].st], k = who.k ?? 1, s = (opt.s ?? sc.s) * k, y0 = opt.y ?? (sc.sit && !sc.legs2 ? sc.y - (1 - k) * 150 * sc.s : sc.y)
  ve.p = q => ({ X: xat(x, q), Y: xat(y0, q), s, sit: !!sc.sit })
  return NGUOI.add(ve) && ve
  function ve(c, t, sc0 = { d: DAYS.m }) {
    let i = st.length - 1; while (st[i][0] > t) i--
    const b = st[i][1], a = st[Math.max(0, i - 1)][1], p = io(seg(t, st[i][0], st[i][0] + .55)), v = {}, X = xat(x, t), Y = xat(y0, t), dx = xat(x, t + .05) - xat(x, t - .05)
    for (const q of LERP) v[q] = mix(a[q], b[q], p)
    const d = p > .35 ? b : a, o = { ...who, x: X, y: Y, s, turn: v.turn, tilt: v.tilt + Math.sin(t * .9 + who.seed) * .012, lean: v.lean, brow: v.brow, gaze: [v.turn * 5 + v.gx, v.gy], blush: v.blush, mouth: d.mouth, eyes: d.eyes, hands: [[v.h0, v.h1], [v.h2, v.h3]], near: d.flip ? 0 : 1, rear: sc.rear, sit: !!sc.sit, front: ['cover', 'ears', 'chest', 'self', 'cross', 'cradle', 'chin'].includes(d.pose), ...opt.look }
    if (!sc.sit && !opt.still && Math.abs(dx) > .15) { const g = walk(X / (34 * s) + (who.seed || 0)); o.feet = g.feet; o.bob = g.bob; if (Math.abs(o.turn) < .3) o.turn = Math.sign(dx) * .8; if (d.pose === 'down') { o.hands = g.hands; o.elbow = g.elbow } }
    if (o.sit) { const L = (x, y, sx) => Math.hypot(x - sx, y - 16); o.reach = clamp(Math.max(L(v.h0, v.h1, -41), L(v.h2, v.h3, 41)) / 2 + 5, 46, 72) }
    o.kieu = d.pose === 'point' ? 'chi' : d.hold || ['hips', 'cross', 'self', 'write', 'pocket', 'chin', 'cup', 'phone', 'ear'].includes(d.pose) ? 'nam' : 'xoe'; o.giau = d.hold && TWO.has(d.hold); o.cam = d.pose === 'chin' ? d.flip ? 0 : 1 : null
    o.lean += Math.sin(t * .8 + who.seed) * .013; o.hands = o.hands.map(([hx, hy], j) => [hx, hy + Math.sin(t * 1.7 + who.seed + j) * 1.8])
    if (o.eyes === 'open' && (t + who.seed * 1.37) % 3.9 < .13) o.eyes = 'closed'
    if (d.pose === 'down' && d.mouth === 'talk') o.hands[d.flip ? 0 : 1] = [(d.flip ? -1 : 1) * (82 + Math.sin(t * 2.3) * 8), (sc.st === 'tb' ? 70 : 96) + Math.sin(t * 3.1) * 14]
    if (sc.legs2 && who.dress) { o.dress = 0; if (who.dress > 80 || who.top === who.bottom) o.ao = 'tron' }
    if (d.hold) o.hold = (c, h, sh) => {
      if (d.hold === 'phone') return at(c, h[0] + (d.pose === 'ear' ? -2 : 0), h[1] - (d.pose === 'ear' ? 4 : 10), 1, () => { rect(c, -11, -21, 22, 42, INK, 5); if (d.pose !== 'ear') rect(c, -8, -17, 16, 32, '#bfe2ea', 2); hand(c, -2, 13, 0, 1, who.skin ?? C.skin, 'nam') }, d.pose === 'ear' ? .15 : -.12)
      if (d.hold === 'cup') return at(c, (v.h0 + v.h2) / 2, h[1] + 24, .92, () => cup(c, 0, 0, 1))
      const two = TWO.has(d.hold), mx = two ? (v.h0 + v.h2) / 2 : h[0], my = two ? sh + (v.h1 + v.h3) / 2 - 14 : h[1] - 14
      at(c, mx, my, d.hold === 'baby' ? 1.2 : two ? .98 : .72, () => ICON[d.hold](c, t)); if (two) for (const q of [-1, 1]) hand(c, mx + q * 43, my + 20, q > 0 ? Math.PI : 0, q > 0 ? 1 : 0, who.skin ?? C.skin, 'nam')
    }
    if (!opt.noshadow && !sc.sit && (!opt.a || kf(t, opt.a) > .5)) shadow(c, X, Y + 4, 78 * s)
    group(c, opt.a ? kf(t, opt.a) : 1, g => sang(g, X, Y, s, sc0.d, c => {
      person(c, o, t)
      if (sc.legs2) at(c, X, Y, s, () => { const LV = clamp((who.hem ?? 88) * .72, 60, 84), sk = who.dress ? who.legs ?? C.skin : who.bottom ?? C.blueD; for (const q of [-1, 1]) { const g = ['#5a3a30', '#f4efe4', '#3b4450', '#8c4f3c'][(who.seed ?? 0) % 4]; if (!who.dress) line(c, [[q * 24, 96], [q * 24, 116]], who.skin ?? C.skin, 12); path(c, `M${q * 25 - 14} 130C${q * 25 - 16} 112 ${q * 25 + 16} 112 ${q * 25 + 14} 130z`, who.shoes ?? g); rect(c, q * 25 - 15, 127, 30, 6, '#f1e7d6', 3); tube(c, [q * 25, 36], [q * 25, 70], [q * 24, 108], who.dress ? [25, 21, 13] : [38, 30, 22], tint(sk, '#2a1a1c', .12)) } path(c, who.dress ? `M-41 -12Q0 4 41 -12C50 6 55 26 54 ${LV}Q0 ${LV + 12} -54 ${LV}z` : 'M-41 -12Q0 4 41 -12C46 10 47 34 43 54Q0 62 -43 54z', who.bottom ?? C.blueD); line(c, [[0, 14], [0, 46]], 'rgba(20,10,12,.16)', 4); if (v.h1 > 105) for (const [hx, hy] of [[v.h0, v.h1], [v.h2, v.h3]]) if (Math.abs(hx) < 60) hand(c, hx, hy - 134, Math.PI / 2 + Math.sign(hx) * .35, hx > 0 ? 1 : 0, who.skin ?? C.skin) })
      if (v.tears > .3) at(c, X, Y, s, () => { const hy = (sc.sit ? 0 : -168) - 190; for (const q of [-1, 1]) { const f = (t * .55 + (q > 0 ? .5 : 0)) % 1; alpha(c, Math.sin(f * Math.PI) * v.tears, () => ell(c, v.turn * 15 + q * 21, hy + 14 + f * 34, 4.5, 6.5, '#a9dbe6')) } })
    }))
  }
}
/* ---- vật và ý nghĩ ---- */
const showP = (t, a, b) => pop(t, a ?? -9, .5) * (1 - io(seg(t, (b ?? 1e9) - .35, b ?? 1e9)))
/* biểu tượng kiểu nhãn dán: viền kem, bóng đổ, sáng trên tối dưới. Hình đứng yên vẽ một lần rồi dùng lại, hình động vẽ mỗi khung. */
const DAN = new Map(), NHAP = [0, 0, 0].map(() => document.createElement('canvas'))
function dan(c, k, t) {
  const m = c.getTransform(), z = Math.min(4, 2 ** (Math.ceil(Math.log2(Math.hypot(m.a, m.b) || 1) * 3) / 3)), dong = /^\(c, *t\b/.test(ICON[k]), khoa = k + ' ' + z
  let o = !dong && DAN.get(khoa)
  if (!o) {
    const W = Math.ceil(220 * z), [A, B, C2] = NHAP; o = dong ? C2 : document.createElement('canvas'); A.width = A.height = B.width = B.height = o.width = o.height = W
    const a = A.getContext('2d'); a.setTransform(z, 0, 0, z, W / 2, W / 2); ICON[k](a, t)
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; const g = a.createLinearGradient(0, W / 2 - 55 * z, 0, W / 2 + 55 * z); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,20,20,.22)'); a.fillStyle = g; a.fillRect(0, 0, W, W)
    const b = B.getContext('2d'); for (let i = 0; i < 16; i++) b.drawImage(A, Math.cos(i / 16 * TAU) * 6.5 * z, Math.sin(i / 16 * TAU) * 6.5 * z)
    b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fffaf0'; b.fillRect(0, 0, W, W)
    const x = o.getContext('2d'); x.shadowColor = 'rgba(40,16,24,.42)'; x.shadowBlur = 14 * z; x.shadowOffsetY = 7 * z; x.drawImage(B, 0, 0); x.shadowColor = 'transparent'; x.drawImage(A, 0, 0)
    if (!dong) { DAN.set(khoa, o); if (DAN.size > 32) DAN.delete(DAN.keys().next().value) }
  }
  c.drawImage(o, -110, -110, 220, 220)
}
const ic = (c, k, t) => { if (typeof k === 'function') k(c, t); else if (ICON[k]) dan(c, k, t); else throw Error('không có đồ ' + k) }
const pick = (k, t) => { if (!Array.isArray(k)) return [k, -9]; let i = k.length - 1; while (i && k[i][0] > t) i--; return [k[i][1], k[i][0]] }
/* đồ màu nhạt chìm trên bong bóng trắng: lót nền xanh */
const NHAT = new Set(['bill', 'paper', 'letter', 'mail', 'cert', 'fence', 'mask', 'maskSad', 'dish', 'meal', 'tag', 'medic', 'book', 'plane'])
/* vùng mà một vật chiếm trên màn hình, để nền biết mà tránh */
const chiem = (f, x, y, rx, ry = rx) => { const X = [x].flat(2).length > 1 ? x.map(q => q[1]) : [x], Y = Array.isArray(y) ? y.map(q => q[1]) : [y]; f.o = [[Math.min(...X) - rx, Math.min(...Y) - ry, Math.max(...X) + rx, Math.max(...Y) + ry]]; return f }
const nen = (set, items, c, t, d, s) => { VAT = items.flatMap(f => f.o ?? []); SET[set](c, t, d, s); VAT = [] }
const I = (k, x, y, s, a, b, o = {}) => Object.assign(chiem((c, t, sc) => { const p = showP(t, a, b); if (p <= 0) return; const X = xat(x, t), Y = xat(y, t), z = typeof s === 'number' ? s : kf(t, s), to = sc?.vang && z >= 1 && z < 2.6 ? 1.2 : 1; if (sc?.vang && !o.card) glow(c, X, Y, 135 * z * p, sc.d[3] > .5 || ['night', 'teal', 'dusk', 'rainwin'].includes(sc.n) ? '#cfe6dc' : '#ffffff', sc.d[3] > .5 || ['night', 'teal', 'dusk', 'rainwin'].includes(sc.n) ? .3 : .6); if (o.shadow) shadow(c, X, Y + 48 * s, 46 * s); if ((sc?.n === 'walk' || sc?.n === 'street') && !o.still && Y >= 280 && Y < 640) ell(c, X, Y, 78 * p * (typeof s === 'number' ? s : kf(t, s)), 78 * p * (typeof s === 'number' ? s : kf(t, s)), NHAT.has(k) ? '#a9cfd3' : 'rgba(251,246,234,.92)'); at(c, X, Y + (o.still ? 0 : Math.sin(t * 1.4 + X * .01) * 5), p * z * to, () => { if (o.card) rect(c, -62, -62, 124, 124, o.card === 1 ? C.white : o.card, 18); ic(c, k, t) }, (o.rot ?? 0) + (o.still ? 0 : Math.sin(t * 1.1 + X) * .03)) }, x, y, 60 * (typeof s === 'number' ? s : Math.max(...s.map(q => q[1])))), typeof x === 'number' && typeof y === 'number' && typeof s === 'number' ? { i: { x, y, s, a, b, co: o.card || o.still || y > 620 || s < 1.2 } } : {})
const T = (k, x, y, r, a, b, tail) => chiem((c, t) => { const [n, at0] = pick(k, t); bubble(c, x, y + Math.sin(t * 1.1 + x) * 4, r, showP(t, a, b), c => { if (NHAT.has(n)) ell(c, 0, 0, r * .74, r * .74, '#a9cfd3'); at(c, 0, 0, r / 76 * pop(t, at0, .4), () => ic(c, n, t)) }, tail != null ? { tail: [tail, 1.25] } : {}) }, x, y, r * 1.2)
const Q = (k, x, y, a, b, tail = 1, o = {}) => chiem((c, t) => { const p = showP(t, a, b), [n, at0] = pick(k, t); speech(c, x, y, o.w ?? 210, o.h ?? 130, p, o.col ?? C.white, tail); if (p > 0) at(c, x, y, p * (o.s ?? .95) * pop(t, at0, .4), () => ic(c, n, t)) }, x, y, (o.w ?? 210) / 2 + 6, (o.h ?? 130) / 2 + 14)
const th = (id, x, y, s, a, b) => (c, t) => { const p = showP(t, a, b); if (p > 0) { shadow(c, x, y, 34 * s); thing(c, id, x, y, s * p) } }
const PHU = f => (...a) => Object.assign(f(...a), { phu: 1 }) // đồ lót dưới chân, không cản việc chọn góc
const TB = PHU((y = 770) => (c, t, s) => table(c, s.d, y))
const sofa = PHU((x = 960, w = 640, col = C.glazeD) => (c, t, s) => { const k = tint(col, '#13242a', s.d[3] * .45); shadow(c, x, 905, w * .6); rect(c, x - w / 2 - 20, 590, w + 40, 270, tint(k, '#0c1715', .12), 50); rect(c, x - w / 2, 750, w, 130, k, 26); line(c, [[x, 622], [x, 744]], tint(k, '#0c1715', .2), 5); for (const q of [-1, 1]) { rect(c, x + q * (w / 2 + 6) - 42, 690, 84, 200, tint(k, '#ffffff', .08), 36); rect(c, x + q * (w / 2 - 20) - 10, 884, 20, 24, C.woodD, 4) } })
const bench = PHU((x = 960, w = 560) => (c, t, s) => { const k = byDay(s.d, '#a06a48', '#a87150', '#5f362b', '#333c3b'); shadow(c, x, 948, w * .55); for (const y of [650, 700]) rect(c, x - w / 2, y, w, 32, k, 8); rect(c, x - w / 2 - 14, 800, w + 28, 32, tint(k, '#ffffff', .12), 8); for (const q of [-1, 1]) { rect(c, x + q * (w / 2 - 50) - 9, 640, 18, 170, tint(k, '#120d10', .4)); rect(c, x + q * (w / 2 - 50) - 9, 830, 18, 116, tint(k, '#120d10', .4)) } })
const chair = PHU((x, col = C.clay) => (c, t, s) => { const k = tint(col, '#13242a', s.d[3] * .4); shadow(c, x, 950, 130); rect(c, x - 82, 600, 164, 220, k, 40); rect(c, x - 90, 796, 180, 40, tint(k, '#ffffff', .1), 12); for (const q of [-1, 1]) rect(c, x + q * 74 - 7, 830, 14, 118, C.woodD, 4) })
const round = PHU((x, w = 420, y = 800) => (c, t, s) => { const k = byDay(s.d, '#b98158', '#bd875d', '#7c452f', '#4a4540'); shadow(c, x, 968, w * .5); rect(c, x - 13, y, 26, 160, C.woodD); ell(c, x, 962, w * .2, 13, C.woodD); ell(c, x, y + 10, w / 2, 30, tint(k, '#120d10', .3)); ell(c, x, y, w / 2, 30, tint(k, '#ffffff', .14)) })
const desk = PHU((x, w = 620, y = 790) => (c, t, s) => { const k = byDay(s.d, '#c39468', '#c8996c', '#8b5138', '#55534c'); shadow(c, x, 985, w * .5); for (const q of [-1, 1]) rect(c, x + q * (w / 2 - 36) - 12, y, 24, 190, tint(k, '#120d10', .4), 4); rect(c, x - w / 2, y, w, 30, tint(k, '#ffffff', .12), 6); rect(c, x - w / 2 + 14, y + 30, w - 28, 74, k, 4) })
/* giường nhìn chính diện: ai = [[tên, x, 'cảm-xúc hướng', [giây, '...']]] */
const bedI = (x, w, who, col = C.blue) => { const ppl = who.map(([n, px, base, ...r]) => { const st = [[-1e9, tokens({ turn: 0, tilt: 0, lean: 0, gx: 0, pose: 'down', st: 'st', ...MOOD.smile }, base)]]; for (const [t, q] of r) st.push([t, tokens(st.at(-1)[1], q)]); return [CAST[n], px, st] }); return (c, t, s) => {
  const n = s.d[3], wood = tint('#8a5237', '#13242a', n * .5); rect(c, x - w / 2 - 34, 470, w + 68, 420, wood, [70, 70, 0, 0]); rect(c, x - w / 2 - 8, 500, w + 16, 380, tint(wood, '#ffffff', .1), [54, 54, 0, 0]); rect(c, x - w / 2, 690, w, 260, tint('#f3ead6', '#21424c', n * .5), 20)
  for (const [, px] of ppl) rect(c, px - 135, 590, 270, 150, tint('#fbf6ea', '#4c707a', n * .45), 46)
  for (const [w0, px, st] of ppl) { let i = st.length - 1; while (st[i][0] > t) i--; const b = st[i][1], a = st[Math.max(0, i - 1)][1], p = io(seg(t, st[i][0], st[i][0] + .5)), o = { ...w0, turn: mix(a.turn, b.turn, p), brow: b.brow, mouth: b.mouth, eyes: b.eyes, blush: b.blush, gaze: [mix(a.turn, b.turn, p) * 5, b.gy], sway: 0 }; at(c, px, 672, 1.75, () => { if (o.hair === 'long') head(c, o, t, true); head(c, o, t) }, mix(a.tilt, b.tilt, p)); if (b.tears) alpha(c, .8, () => ell(c, px + 40, 700 + ((t * 24) % 40), 7, 10, '#a9dbe6')) }
  const br = Math.sin(t * 1.3) * 5, k = tint(col, '#13242a', n * .4); path(c, `M${x - w / 2 - 14} ${790 + br}Q${x - w / 4} ${742 + br} ${x} ${776 + br}Q${x + w / 4} ${742 + br} ${x + w / 2 + 14} ${790 + br}V1090H${x - w / 2 - 14}z`, k); path(c, `M${x - w / 2 - 14} ${790 + br}Q${x - w / 4} ${742 + br} ${x} ${776 + br}Q${x + w / 4} ${742 + br} ${x + w / 2 + 14} ${790 + br}v44Q${x + w / 4} ${786 + br} ${x} ${820 + br}Q${x - w / 4} ${786 + br} ${x - w / 2 - 14} ${834 + br}z`, tint('#fbf6ea', '#4c707a', n * .45)) } }
/* hàng thẻ xuất hiện theo lời: kiểu card | tag | photo | bare */
const cards = (list, { y = 420, s = 1.6, x0 = 960, gap, kind = 'card', out } = {}) => chiem((c, t) => { const n = list.length, g = gap ?? Math.min(330, 1560 / n); if (kind === 'photo' || kind === 'tag') { c.beginPath(); c.moveTo(-20, y - 190 * s / 1.6); c.quadraticCurveTo(960, y - 90 * s / 1.6, W + 20, y - 190 * s / 1.6); c.strokeStyle = '#6b4a3a'; c.lineWidth = 5; c.stroke() } list.forEach(([a, k, col], i) => { const p = showP(t, a, out); if (p <= 0) return; const x = x0 + (i - (n - 1) / 2) * g, sag = kind === 'photo' || kind === 'tag' ? -(((x - 960) / 960) ** 2) * 60 : 0; at(c, x, y + sag + (kind === 'bare' || kind === 'card' ? Math.sin(t * 1.2 + i) * 6 : 0), s * p, () => { if (kind !== 'bare') { alpha(c, .16, () => rect(c, -64, -58, 134, 136, '#0c1715', 16)); rect(c, -66, -66, 132, 132, col ?? C.white, kind === 'photo' ? 4 : 18) } if (kind === 'photo' || kind === 'tag') rect(c, -9, -82, 18, 34, C.clay, 3); at(c, 0, 0, .92, () => ic(c, k, t)) }, kind === 'photo' || kind === 'tag' ? Math.sin(t * 1.1 + i * 1.3) * .035 : (i % 2 ? .02 : -.02)) }) }, x0, y, (list.length - 1) / 2 * (gap ?? Math.min(330, 1560 / list.length)) + 70 * s, 85 * s)
/* màn hình điện thoại cỡ lớn: [[giây, 0|1, 'vạch' hoặc đồ vật, rộng]] */
const chatI = (x, y, s, msgs, { typing = [] } = {}) => (c, t) => at(c, x, y + Math.sin(t * .8) * 5, s, () => {
  alpha(c, .22, () => rect(c, -172, -322, 360, 680, '#0c1715', 52)); rect(c, -180, -340, 360, 680, INK, 50); rect(c, -164, -324, 328, 648, '#e9efe6', 38); rect(c, -164, -324, 328, 74, C.glazeD, [38, 38, 0, 0]); ell(c, -118, -287, 22, 22, C.mustard); mini(c, -118, -287, .42, C.blue); rect(c, -82, -297, 110, 13, C.cream, 6); rect(c, -40, -318, 80, 10, INK, 5)
  c.save(); c.beginPath(); c.rect(-164, -250, 328, 560); c.clip(); const H0 = 96, vis = msgs.filter(m => t >= m[0]), off = Math.max(0, vis.reduce((q, m) => q + H0 * io(seg(t, m[0], m[0] + .4)), 0) - 470)
  msgs.forEach(([a, me, k, w = 190], i) => { const p = pop(t, a, .4); if (p <= 0) return; const yy = -196 + i * H0 - off, X = me ? 146 - w / 2 : -146 + w / 2; at(c, X + (me ? w / 2 : -w / 2), yy, p, () => { const q = me ? -w / 2 : w / 2; rect(c, q - w / 2, -36, w, 72, me ? C.glaze : C.white, 26); if (k === '-') { line(c, [[q - w / 2 + 26, -10], [q + w / 2 - 26, -10]], me ? '#d5ebdb' : '#c4ccc4', 8); line(c, [[q - w / 2 + 26, 12], [q + w / 2 - 60, 12]], me ? '#d5ebdb' : '#c4ccc4', 8) } else at(c, q, 0, .6, () => ic(c, k, t)) }) })
  for (const [a, b, me] of typing) { const p = showP(t, a, b); if (p > 0) at(c, me ? 86 : -86, 250, p, () => { rect(c, -60, -32, 120, 64, me ? C.glaze : C.white, 30); at(c, 0, 0, .75, () => ICON.dots(c, t)) }) } c.restore(); rect(c, -44, 306, 88, 7, '#9aa79f', 4)
})
/* cân thăng bằng: nghiêng theo keyframe, đồ hai bên rơi vào theo lời */
const balance = (x, y, s, tilt, L, R) => (c, t) => at(c, x, y, s, () => { const a = kf(t, tilt, back) + Math.sin(t * 1.3) * .012; shadow(c, 0, 330, 190); path(c, 'M-120 330Q-110 290 -30 286V-190H30V286Q110 290 120 330z', C.woodD); ell(c, 0, -200, 30, 30, C.mustard); at(c, 0, -170, 1, () => rect(c, -360, -11, 720, 22, C.wood, 11), a); for (const q of [-1, 1]) { const ex = Math.cos(a) * 345 * q, ey = -170 + Math.sin(a) * 345 * q; line(c, [[ex - 110, ey + 230], [ex, ey], [ex + 110, ey + 230]], '#a98a6a', 5); (q < 0 ? L : R).forEach(([at0, k, dx = 0, sc = 1.35], i) => { const p = seg(t, at0, at0 + .5); if (p > 0) at(c, ex + dx, ey + 182 - (1 - out(p)) * 260, sc * Math.min(1, p * 3), () => ic(c, k, t)) }); path(c, `M${ex - 140} ${ey + 228}H${ex + 140}Q${ex} ${ey + 330} ${ex - 140} ${ey + 228}z`, C.mustard) } })
/* con thuyền nhỏ, ai ngồi trên */
const boat = (x, y, s, col, who = [], o = {}) => (c, t) => { const X = xat(x, t), b = Math.sin(t * 1.2 + (o.ph ?? 0)) * 8, Y = xat(y, t) + b; at(c, X, Y, s, () => { c.save(); c.beginPath(); c.rect(-600, -900, 1200, 930); c.clip(); who.forEach(([n, px, mood, ...r]) => A(n, px, 'mid ' + mood, ...r, { y: 10, s: 1.15, ...o.act })(c, t)); c.restore(); if (o.sail) { line(c, [[0, 0], [0, -360]], C.woodD, 12); path(c, 'M10 -350Q190 -240 170 -70H10z', o.sail); path(c, 'M-10 -330Q-120 -220 -110 -70H-10z', tint(o.sail, '#ffffff', .3)) } path(c, 'M-240 -36H240Q200 80 110 80H-110Q-200 80 -240 -36z', col); rect(c, -250, -48, 500, 22, tint(col, '#ffffff', .25), 10) }, Math.sin(t * .9 + (o.ph ?? 0)) * .025) }
const rope = (pts, col = C.mustard, w = 9) => (c, t) => { const [a, b, sag] = typeof pts === 'function' ? pts(t) : pts; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag + Math.sin(t * 1.5) * 6, ...b); c.strokeStyle = tint(col, '#10222a', .35); c.lineWidth = w + 5; c.lineCap = 'round'; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke() }
/* lối rẽ */
const fork = (p0 = -9) => (c, t) => { const p = io(seg(t, p0, p0 + 1.6)); for (const q of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 30 * p; i++) { const u = i / 30; c.lineTo(960 + q * u ** 1.7 * 760, 1080 - u * 330) } c.strokeStyle = 'rgba(243,226,184,.92)'; c.lineWidth = 120; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke() } path(c, 'M890 1100V1010H1030V1100z', 'rgba(243,226,184,.92)') }
/* cây lớn dần theo thời gian */
const grow = (x, y, s, keys) => (c, t) => { const g = kf(t, keys); at(c, x, y, s, () => { shadow(c, 0, 4, 120); path(c, 'M-90 -110H90L66 0H-66z', C.clay); rect(c, -102, -128, 204, 34, C.clayD, 8); const h = 40 + g * 300, sw = Math.sin(t * .8) * 6; path(c, `M0 -120Q${sw} ${-120 - h * .5} ${sw} ${-120 - h}`, null, C.glazeD, 8 + g * 8); for (let i = 0; i < 9; i++) { const u = (i + 1) / 9, z = clamp((g * 9 - i) * .9); if (z > 0) at(c, sw * u, -120 - h * u, z * (1.15 - u * .4), () => path(c, 'M0 0C34 -34 74 -30 92 -8C64 16 26 18 0 0z', i % 3 ? C.glaze : '#6fb184'), (i % 2 ? Math.PI + .35 : -.35) + sw * .004) } if (g > .85) for (const [a, b] of [[-50, -300], [46, -350], [6, -440]]) at(c, a, b, (g - .85) * 6, () => { for (let i = 0; i < 5; i++) ell(c, Math.cos(i * 1.257) * 15, Math.sin(i * 1.257) * 15, 13, 13, C.rose); ell(c, 0, 0, 9, 9, '#fbe7ae') }) }) }
const wall = (x, y0, w, h, a, b, col = C.clay) => (c, t) => { const n = Math.ceil(h / 46), p = kf(t, [[a, 0], [b, 1]]); for (let r = 0; r < n * p; r++) for (let q = 0; q < Math.ceil(w / 92); q++) { const f = clamp(n * p - r); alpha(c, f, () => rect(c, x - w / 2 + q * 92 + (r % 2 ? 4 : 0), y0 - (r + 1) * 46 - (1 - f) * 40, 86, 40, tint(col, '#2a1a1a', rnd(r * 7 + q) * .22), 5)) } }
const F = f => (c, t, s) => f(c, t, s)
const fadeIn = (a, b, item) => Object.assign((c, t, s) => alpha(c, Math.min(seg(t, a, a + .6), 1 - seg(t, b - .6, b)), c => item(c, t, s)), { o: item.o })
const dim = PHU((a, b, v = .5, col = '#0d1a1d') => (c, t) => alpha(c, v * io(seg(t, a, a + 1)) * (1 - io(seg(t, b - 1, b))), () => rect(c, -200, -200, W + 400, H + 400, col)))
const sparkI = PHU((x, y, s, a, col) => (c, t) => spark(c, x, y, s, seg(t, a, a + .8), col))
const rainI = PHU((n = 90, a = .5) => (c, t) => { for (let i = 0; i < n; i++) { const x = rnd(i) * 2100 - 60, y = ((t * (1.1 + rnd(i + 5) * .5) + rnd(i + 50)) % 1) * 1200 - 60; alpha(c, a, () => line(c, [[x, y], [x - 7, y + 40]], '#cfe3e8', 3)) } })
const petals = PHU((n = 26) => (c, t) => { for (let i = 0; i < n; i++) { const u = (t * (.05 + rnd(i) * .05) + rnd(i + 20)) % 1; at(c, rnd(i + 3) * W + Math.sin(t + i) * 50, u * 1100 - 20, 1, () => ell(c, 0, 0, 11, 6, [C.rose, C.red, C.cream][i % 3]), t * .8 + i) } })
/* chia đôi màn hình: hai nơi, một câu chuyện */
const half = (side, set, items) => { const [n, dn = 'm'] = set.split(':'); return (c, t, s) => { c.save(); c.beginPath(); if (side < 0) { c.moveTo(-10, -10); c.lineTo(1010, -10); c.lineTo(910, 1090); c.lineTo(-10, 1090) } else { c.moveTo(1010, -10); c.lineTo(1930, -10); c.lineTo(1930, 1090); c.lineTo(910, 1090) } c.closePath(); c.clip(); c.translate(side * 480, 0); const s2 = { ...s, d: DAYS[dn] }; c.save(); nen(n, items, c, t, s2.d, s2); c.restore(); for (const f of items) { c.save(); f(c, t, s2); c.restore() } c.restore(); if (side > 0) line(c, [[1010, -10], [910, 1090]], C.cream, 14) } }

const S = (a, set, how, items, o = {}) => {
  const [n, dn = 'm'] = set.split(':'), i = SHOTS.length, s = { a, n, d: DAYS[dn], vang: (VOID[n] || ['lake', 'rainwin', 'sill', 'sea'].includes(n)) && !items.some(f => NGUOI.has(f)) }, dir = i % 2 ? 1 : -1; if (!SET[n] || !DAYS[dn]) throw Error('bối cảnh? ' + set)
  if (SHOTS.at(-1)?.[0] >= a) throw Error('sai thứ tự ở ' + a)
  const [h, ...xy] = how.split('@'), [ax, ay] = (xy[0] ?? '960,520').split(',').map(Number)
  const nguoi = items.some(f => f.p), mon = items.filter(f => f.i)
  const day = mon.map(f => f.o[0]), ngang = day.length && Math.max(...day.map(b => b[3])) - Math.min(...day.map(b => b[3])) < 190
  const bay = !nguoi && (VOID[n] || n === 'lake') && mon.length === items.length && mon.length <= 4 && ngang // chỉ có vài món trên nền trống → đặt lên bậu gỗ
  SHOTS.push([a, (c, t) => {
    const e = SHOTS[i + 1]?.[0] ?? SHOTS.end ?? 4606.4, u = clamp((t - a) / (e - a)), m0 = c.getTransform()
    if (o.to) s.d = DAYS[dn].map((v, j) => mix(v, DAYS[o.to[2]][j], io(seg(t, o.to[0], o.to[1]))))
    const k = o.cam, f0 = !k && khung(items, t, i)
    let z = 1.03
    if (k) { z = kf(t, k.map(q => [q[0], q[3]])); cam(c, kf(t, k.map(q => [q[0], q[1]])), kf(t, k.map(q => [q[0], q[2]])), z) }
    else if (f0) { z = Math.min(f0.z, n === 'stage' ? 1.16 : 9) * mix(.965, 1.035, io(u)); cam(c, f0.x + dir * mix(-18, 18, u), f0.y, z) }
    else { z = mix(1.03, 1.1, dir > 0 ? u : 1 - u); cam(c, 960 + dir * mix(-24, 24, u), 540, z) }
    if (z > 1.17) { // cảnh gần: nền nhoè nhẹ cho người nổi lên
      const m = c.getTransform(), q = z > 1.4 ? .46 : .62, w = Math.ceil(c.canvas.width * q), H2 = Math.ceil(c.canvas.height * q), b = buf('nen', w, H2)
      b.setTransform(m.a * q, 0, 0, m.d * q, (m.e - m0.e) * q, (m.f - m0.f) * q); nen(n, items, b, t, s.d, s)
      c.save(); c.setTransform(m0); c.imageSmoothingQuality = 'high'; const w2 = Math.ceil(w / 2), h2 = Math.ceil(H2 / 2), b2 = buf('nen2', w2, h2); b2.imageSmoothingQuality = 'high'; b2.drawImage(b.canvas, 0, 0, w, H2, 0, 0, w2, h2); c.drawImage(b2.canvas, 0, 0, w2, h2, 0, 0, W, H); c.restore()
    } else { c.save(); nen(n, items, c, t, s.d, s); c.restore() }
    if (bay) tinhVat(c, s.d)
    for (const f of items) {
      c.save()
      if (bay && f.i) { const { x, y, s: q, a: t0, b: t1 } = f.i, p = showP(t, t0, t1); if (p > 0) shadow(c, x, 803, 52 * q * p, .3); c.translate(0, 798 - (y + 46 * q)) }
      else if (nguoi && f.i && !f.i.co && !((n === 'walk' || n === 'street') && f.i.y >= 280 && f.i.y < 640)) { const { x, y, s: q, a: t0, b: t1 } = f.i, r = Math.min(64 * q, 92), che = items.some(g => { if (!g.p) return false; const h = g.p(t); return Math.hypot(h.X - x, h.Y - (h.sit ? 190 : 358) * h.s - y) < r + 62 * h.s }) || items.some(g => g !== f && g.i && Math.hypot(g.i.x - x, g.i.y - y) < r + Math.min(64 * g.i.s, 92)); if (!che) bubble(c, x, y, r, showP(t, t0, t1), () => {}, { tail: [x > 960 ? -.9 : .9, 1.25], col: '#fbf6ea' }) }
      f(c, t, s); c.restore()
    }
    c.setTransform(m0); mauNen(c, s.d, t)
  }, h === 'cut' ? 'cut' : 'fade', h === 'cut' ? 0 : .7, ax, ay])
}
/* nhiều khung cạnh nhau, mỗi khung một cảnh nhỏ có tâm x = 960 */
const cho = (set, a, w, h, z, items) => { // bối cảnh mờ của ô chưa tới lượt: vẽ một lần rồi dùng lại
  const key = set + a; if (cho.key?.[key]) return cho.key[key]
  if (Object.keys(cho.key ??= {}).length > 7) cho.key = {}
  const q = document.createElement('canvas'), b = q.getContext('2d'), [m, dn = 'm'] = set.split(':'), d = DAYS[dn]; q.width = Math.ceil(w); q.height = Math.ceil(h)
  b.save(); b.translate(w / 2 - 960 * z, h - 1040 * z); b.scale(z, z); nen(m, items, b, a, d, { a, d }); b.restore(); rect(b, 0, 0, w, h, 'rgba(251,246,234,.5)'); return cho.key[key] = q
}
const panels = (list, { y = 80, h = 800, gap = 28, z = .86, x0 = 80, w0 = 1760 } = {}) => Object.assign((c, t, s) => { const n = list.length, w = (w0 - gap * (n - 1)) / n; list.forEach(([a, set, items], i) => { const p = out(seg(t, a, a + .7)), X = x0 + i * (w + gap); if (p < 1) { c.save(); c.beginPath(); c.roundRect(X, y, w, h, 30); c.clip(); c.drawImage(cho(set, a, w, h, z, items), X, y, w, h); c.restore() } if (p <= 0) return; const Y = y + (1 - p) * 1000 * (i % 2 ? -1 : 1), [m, dn = 'm'] = set.split(':'), s2 = { a, d: DAYS[dn] }; c.save(); alpha(c, .2, () => rect(c, X + 8, Y + 12, w, h, '#0c1715', 34)); rect(c, X - 9, Y - 9, w + 18, h + 18, '#fbf6ea', 38); c.beginPath(); c.roundRect(X, Y, w, h, 30); c.clip(); c.translate(X + w / 2 - 960 * z, Y + h - 1040 * z); c.scale(z, z); c.save(); nen(m, items, c, t, s2.d, s2); c.restore(); for (const f of items) { c.save(); f(c, t, s2); c.restore() } c.restore() }) }, { nhieuO: 1 })
const balanceMini = (x, y) => (c, t) => at(c, x, y, 1.9, () => ICON.scale(c, t))
const guong = (x, y, s, who, moods, extra) => (c, t, sc) => { shadow(c, x, 968, 200 * s); rect(c, x - 215 * s, y - 330 * s, 430 * s, 800 * s, byDay(sc.d, '#a9744e', '#b17c54', '#6d3f2f', '#33393a'), 215 * s); c.save(); c.beginPath(); c.roundRect(x - 190 * s, y - 305 * s, 380 * s, 750 * s, 190 * s); c.clip(); c.fillStyle = vgrad(c, y - 300 * s, y + 450 * s, '#dcebea', '#a9c6ca'); c.fillRect(x - 300, y - 400, 600, 1100); A(who, x, 'mid 0 ' + moods[0], ...moods.slice(1), { y: y + 480 * s, s: 1.9 * s })(c, t); if (extra) extra(c, t); alpha(c, .25, () => P(c, `M${x - 150 * s} ${y + 60 * s}L${x - 20 * s} ${y - 290 * s}h${50 * s}L${x - 120 * s} ${y + 160 * s}z`, '#ffffff')); c.restore() }
const vong = (a, r) => F((c, t) => { c.lineWidth = 16; c.lineCap = 'round'; for (const q of [0, 1]) { const o = t * .8 + q * Math.PI; c.strokeStyle = q ? C.blue : C.mustard; c.beginPath(); c.arc(960, 430, r, o, o + 2.3); c.stroke(); at(c, 960 + Math.cos(o + 2.4) * r, 430 + Math.sin(o + 2.4) * r, 1, () => P(c, 'M-26 -22L24 0L-26 22z', q ? C.blue : C.mustard), o + 2.5 + Math.PI / 2) } })
/* phim của từng tập: web tự vẽ, mỗi tập một file trong tap/ */
const TAP = {}, MO_DAU = [...SHOTS] // 2 phút 30 đầu của bản một mạch, nằm sẵn trong shots.js
const phim = (id, end, dung) => { TAP[id] = [end, dung] }
const chieu = id => { SHOTS.length = 0; [SHOTS.end] = TAP[id]; TAP[id][1]() }

/* Nâng cấp hình: góc máy, độ sâu, ánh sáng, tĩnh vật. Dùng chung cho mọi phim. */
const bufs = {}
const buf = (id, w, h) => { const b = bufs[id] ??= document.createElement('canvas').getContext('2d'), k = b.canvas; if (k.width < w || k.height < h) { k.width = Math.max(w, k.width); k.height = Math.max(h, k.height) } b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, k.width, k.height); return b }
/* đèn chính từ trái trên: sáng ấm một bên, tối lạnh bên kia, viền sáng mảnh ở mép */
function sang(c, X, Y, s, d, fn) {
  const m = c.getTransform(), K = c.canvas
  const P = [[-230, -500], [230, -500], [-230, 200], [230, 200]].map(([u, v]) => m.transformPoint({ x: X + u * s, y: Y + v * s })), px = P.map(q => q.x), py = P.map(q => q.y)
  const x0 = Math.max(0, Math.floor(Math.min(...px))), y0 = Math.max(0, Math.floor(Math.min(...py)))
  const w = Math.min(K.width, Math.ceil(Math.max(...px))) - x0, h = Math.min(K.height, Math.ceil(Math.max(...py))) - y0
  if (w <= 0 || h <= 0) return
  const b = buf('nguoi', w, h); b.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); fn(b)
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-atop'
  const ti = Math.hypot(m.a, m.b), cx = m.transformPoint({ x: X, y: Y }).x - x0, r = 95 * s * ti, g = b.createLinearGradient(cx - r, 0, cx + r, h * .12)
  const am = byDay(d, '#ffe2b8', '#fff0d0', '#ffb866', '#8fc4dd'), toi = byDay(d, '#4a3560', '#38405c', '#3a1c4a', '#08142c')
  const rgba = (k, a) => `rgba(${hex(k)},${a})`
  g.addColorStop(0, rgba(am, .06 + d[2] * .12 + d[3] * .08)); g.addColorStop(.42, rgba(am, 0)); g.addColorStop(.58, rgba(toi, 0)); g.addColorStop(1, rgba(toi, .15 + d[3] * .14))
  b.fillStyle = g; b.fillRect(0, 0, w, h)
  const v = buf('vien', w, h), o = Math.max(2, 4.5 * s * ti)
  v.drawImage(b.canvas, 0, 0, w, h, 0, 0, w, h); v.globalCompositeOperation = 'destination-out'; v.drawImage(b.canvas, 0, 0, w, h, o, o * .7, w, h)
  v.globalCompositeOperation = 'source-in'; v.fillStyle = byDay(d, '#fff4dc', '#fffaf0', '#ffd08a', '#b9e2f2'); v.fillRect(0, 0, w, h)
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(b.canvas, 0, 0, w, h, x0, y0, w, h); c.globalAlpha *= .22 + d[2] * .55 + d[3] * .5; c.drawImage(v.canvas, 0, 0, w, h, x0, y0, w, h); c.restore()
}
/* cỡ cảnh theo chỗ người và vật đứng: rộng, trung, cận luân phiên */
function khung(items, q, i) {
  const ppl = items.filter(f => f.p)
  if (!ppl.length || !items.every(f => f.p || f.o || f.phu)) return null // có giường, thuyền… thì giữ góc rộng kẻo cắt mất
  const kieu = [1, 2, 0][i % 3], B = items.flatMap(f => f.o ?? [])
  for (const f of ppl) { let { X, Y, s, sit } = f.p(q); X = clamp(X, 140, W - 140); const top = Y - (sit ? 275 : 440) * s; B.push([X - 105 * s, top, X + 105 * s, kieu === 0 ? Y + (sit ? 130 * s : 10) : kieu === 1 ? Y - (sit ? -60 : 110) * s : top + 270 * s]) }
  const x0 = Math.min(...B.map(b => b[0])), y0 = Math.min(...B.map(b => b[1])), x1 = Math.max(...B.map(b => b[2])), y1 = Math.max(...B.map(b => b[3]))
  const z = clamp(Math.min(W / ((x1 - x0) * 1.16), H / ((y1 - y0) * 1.2)), 1.03, [1.12, 1.45, 1.65][kieu])
  return { z, x: (x0 + x1) / 2, y: Math.min((y0 + y1) / 2, y0 + .37 * H / z) } // đỉnh đầu cách mép trên ít nhất 13%
}
function mauNen(c, d, t) { // chỉnh màu: soft-light giữ độ đậm (nắng ấm góc trên, bóng mát góc dưới), viền tối nhẹ, bụi sáng lúc chiều tối
  c.save()
  c.globalCompositeOperation = 'soft-light'
  const am = hex(byDay(d, '#ffc27a', '#ffd9a0', '#ff8a2a', '#4f8fc0')), toi = hex(byDay(d, '#4a4aa0', '#3f5f8a', '#5a1f6e', '#10205a'))
  const g = c.createLinearGradient(0, 0, W * .8, H); g.addColorStop(0, `rgba(${am},.6)`); g.addColorStop(.55, `rgba(${am},0)`); g.addColorStop(1, `rgba(${toi},.6)`); c.fillStyle = g; c.fillRect(0, 0, W, H)
  c.globalCompositeOperation = 'source-over'
  const v = c.createRadialGradient(960, 500, 620, 960, 540, 1250); v.addColorStop(0, 'rgba(20,12,24,0)'); v.addColorStop(1, 'rgba(20,12,24,.32)'); c.fillStyle = v; c.fillRect(0, 0, W, H)
  c.globalCompositeOperation = 'screen'
  const toiTroi = d[2] + d[3], bui = byDay(d, '#ffe6b8', '#fff6da', '#ffc070', '#a8d8ee')
  if (toiTroi > .2) for (let i = 0; i < 11; i++) { const u = (t * (.008 + rnd(i + 90) * .012) + rnd(i + 7)) % 1; glow(c, rnd(i + 31) * W + Math.sin(t * .25 + i) * 60, H * (1.05 - u * 1.15), 5 + rnd(i + 55) ** 3 * 34, bui, .26 * toiTroi * Math.sin(u * Math.PI)) }
  c.restore()
}
function tinhVat(c, d) { // bậu gỗ đặt đồ, có đèn ấm
  const k = byDay(d, '#a9744e', '#b17c54', '#77432f', '#33393f')
  glow(c, 960, 700, 760, '#ffcf7d', .22 + d[2] * .2 + d[3] * .25)
  c.fillStyle = vgrad(c, 790, H, tint(k, '#fff3df', .14), tint(k, '#140c0a', .55)); c.fillRect(-200, 800, W + 400, H)
  rect(c, -200, 792, W + 400, 14, tint(k, '#fff3df', .35))
  for (const y of [870, 960]) line(c, [[-200, y], [W + 200, y]], 'rgba(30,16,10,.16)', 3)
}
/* 2 phút 30 đầu của bản một mạch dựng tay, giữ góc máy riêng: chỉ thêm ánh sáng người và chỉnh màu */
let dungTay = false
const nguoiGoc = person
person = (c, o, t) => dungTay ? sang(c, o.x, o.y, Math.abs([o.s ?? 1].flat().at(-1)), NGAY ?? DAY.morning, b => nguoiGoc(b, o, t)) : nguoiGoc(c, o, t)
for (const canh of MO_DAU) { const ve = canh[1]; canh[1] = (c, t) => { const m0 = c.getTransform(); NGAY = null; dungTay = true; ve(c, t); dungTay = false; c.save(); c.setTransform(m0); mauNen(c, NGAY ?? DAY.morning, t); c.restore() } }
