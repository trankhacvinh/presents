// Khung cảnh ngoài cửa sổ: một mặt hồ duy nhất, bốn thời điểm trong ngày (sáng, trưa, chiều tối, đêm mưa).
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

const VERTEX = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'
export const THEMES = ['morning', 'noon', 'evening', 'night']

// Trả về { setTheme, frame }. Nếu máy không có WebGL, nền gradient CSS của khung cửa vẫn hiện.
export function createScene(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl) { canvas.hidden = true; return { setTheme() {}, frame() {} } }
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.hidden = true; return { setTheme() {}, frame() {} } }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'a')
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0)
  const at = Object.fromEntries(['R', 'T', 'V', 'W'].map(n => [n, gl.getUniformLocation(program, n)]))
  canvas.addEventListener('webglcontextlost', () => { canvas.hidden = true })

  let weights = null, target = [0, 0, 0, 1]
  return {
    setTheme(name) { target = THEMES.map(t => +(t === name)); weights ??= [...target] },
    // Chuyển cảnh mất khoảng 3 giây, như thời gian trôi nhanh.
    frame(seconds, dt, voice, still) {
      const scale = Math.min(devicePixelRatio || 1, 1.5) * (canvas.clientWidth > 1100 ? 0.7 : 1)
      const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale)
      if (!w || !h) return
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
      const step = still ? 1 : dt / 3
      weights = weights.map((v, i) => v + Math.max(-step, Math.min(step, target[i] - v)))
      const sum = weights.reduce((a, b) => a + b, 0) || 1
      gl.uniform2f(at.R, w, h); gl.uniform1f(at.T, seconds); gl.uniform1f(at.V, voice)
      gl.uniform4f(at.W, ...weights.map(v => v / sum))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
