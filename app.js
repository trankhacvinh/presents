import { createScene } from './scene.js'

const $ = id => document.getElementById(id)
const { series, summary, settings, chapters } = window.PODCAST_CONFIG
const root = document.documentElement, audio = $('audio'), live = $('live')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const pad = n => String(n).padStart(2, '0')
const clock = s => (s = Math.floor(s), s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`)
const minutes = s => `${Math.round(s / 60)} phút`
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }
const symbol = id => { const t = document.createElement('template'); t.innerHTML = `<svg aria-hidden="true"><use href="#${id}"/></svg>`; return t.content.firstChild }

/* ---------- Danh sách bài ---------- */
const all = { id: 'all', title: summary.title, sub: 'Nghe một mạch', art: null, ...pickTrack(summary) }
const episodes = chapters.flatMap(c => c.episodes.map(e => ({
  id: e.id, title: e.title, sub: `Chương ${+c.number}: ${c.title}`, art: pad(+c.number), chapter: c, ...pickTrack(e),
})))
const byId = new Map([all, ...episodes].map(t => [t.id, t]))
function pickTrack({ audio, duration, description, film }) { return { src: audio, duration, description, film } }

/* ---------- Ghi nhớ trên máy người nghe ---------- */
const KEY = 'hoc-cach-yeu'
const memory = { last: 'all', pos: {}, done: {}, rate: 1, theme: settings.defaultTheme, ambient: settings.ambient.default, ambientVolume: settings.ambient.volume, words: true }
try { Object.assign(memory, JSON.parse(localStorage.getItem(KEY))) } catch { /* dữ liệu hỏng hoặc bị chặn: bắt đầu lại */ }
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)) } catch { /* chế độ riêng tư: vẫn nghe được, chỉ không nhớ */ } }

/* ---------- Phát ---------- */
// Nghỉ giữa hai tập là một file im lặng thật: khóa màn hình điện thoại thì hẹn giờ dễ bị hệ thống dừng.
const REST = 'audio/nghi.mp3'
let resting = false
let current = null, pendingSeek = null, pulse = null, sections = [], captions = [], lastSave = 0

function savePosition() {
  // Khi file chưa nạp xong, currentTime là 0: không được ghi đè vị trí cũ.
  if (!current || pendingSeek !== null) return
  if (audio.currentTime > 2) memory.pos[current.id] = Math.floor(audio.currentTime)
  remember(); lastSave = performance.now(); showHeard(current)
}
const now = () => pendingSeek ?? audio.currentTime

function load(track, play, at = memory.pos[track.id] ?? 0, rest = false) {
  if (track !== current) {
    savePosition()
    current = track; memory.last = track.id; pulse = null; captions = []
    pendingSeek = at
    resting = rest
    audio.src = rest ? REST : track.src; audio.playbackRate = audio.defaultPlaybackRate = memory.rate
    getData(`data/pulse/${track.id}.bin`, r => r.arrayBuffer()).then(b => { if (b && current === track) pulse = new Uint8Array(b) })
    if (track === all || track.film) words(track)
    showTrack()
  } else seek(at)
  remember()
  if (play) start()
}
const getData = (url, read) => fetch(url).then(r => r.ok ? read(r) : null).catch(() => null)
function start() {
  $('status').textContent = ''
  if (audio.error) { const at = now(); pendingSeek = at; audio.load() }
  audio.play().catch(e => { if (e.name === 'NotAllowedError') $('status').textContent = 'Bấm phát để bắt đầu' })
  startAmbient()
}
function endRest(play = true) { resting = false; audio.src = current.src; if (play) start() }
const toggle = () => audio.paused ? start() : audio.pause()
function seek(t) {
  t = Math.max(0, Math.min(t, current.duration - 1))
  if (resting) { pendingSeek = t; endRest(!audio.paused) }
  else if (audio.readyState) audio.currentTime = t; else pendingSeek = t
  paintTime()
}
function neighbour(step) { const i = episodes.indexOf(current); return i < 0 ? undefined : episodes[i + step] }

audio.addEventListener('loadedmetadata', () => {
  if (pendingSeek === null || resting) return
  audio.currentTime = Math.min(pendingSeek, audio.duration - 1); pendingSeek = null; paintTime()
})
audio.addEventListener('timeupdate', () => { paintTime(); if (performance.now() - lastSave > 4000) savePosition() })
audio.addEventListener('play', showPlaying)
// Thống kê Umami: mỗi tập đếm một lượt nghe mỗi lần mở trang, rồi 4 phút báo một lần để mục người đang truy cập còn thấy người đang nghe.
// Dựa vào timeupdate vì điện thoại khoá màn hình thì hẹn giờ có thể ngủ, còn tiếng vẫn chạy.
const heard = new Set()
let beat = 0
audio.addEventListener('timeupdate', () => {
  if (audio.paused || resting || (heard.has(current.id) && Date.now() - beat < 240000)) return
  window.umami?.track(heard.has(current.id) ? 'dang-nghe' : 'nghe', { tap: current.id })
  heard.add(current.id); beat = Date.now()
})
audio.addEventListener('pause', () => { if (!audio.error) $('status').textContent = ''; savePosition(); showPlaying() })
audio.addEventListener('waiting', () => { $('status').textContent = 'Đang tải…' })
audio.addEventListener('playing', () => { $('status').textContent = resting ? 'Nghỉ một chút…' : '' })
audio.addEventListener('error', () => { if (resting) return endRest(); $('status').textContent = 'Không tải được. Kiểm tra mạng rồi bấm phát lại.'; showPlaying() })
audio.addEventListener('ended', () => {
  if (resting) return endRest()
  memory.done[current.id] = 1; delete memory.pos[current.id]
  const finished = current, next = neighbour(1)
  pendingSeek = 0 // chặn savePosition ghi lại vị trí cuối bài
  showHeard(finished); remember()
  if (next && settings.autoplayNext) load(next, true, undefined, true)
  else { audio.currentTime = 0; pendingSeek = null; paintTime() }
})
addEventListener('pagehide', savePosition)
document.addEventListener('visibilitychange', () => { if (document.hidden) savePosition() })

/* ---------- Vẽ danh sách ---------- */
const rows = new Map()
function row(track, title, detail, time, onclick) {
  const b = el('button', { className: 'row', onclick }, el('i', { className: 'dot' }, symbol('i-play'), symbol('i-pause')), el('span', {}, el('b', { textContent: title }), ...(detail ? [el('small', { textContent: detail })] : [])), el('time', { textContent: time }))
  if (track) rows.set(track.id, b)
  return el('li', {}, b)
}
const goAll = el('button', { className: 'go', onclick: () => resume(all) })
const goEpisode = el('button', { className: 'go', onclick: () => resume(lastEpisode()) })
const lastEpisode = () => byId.get(memory.lastEpisode) ?? episodes[0]
const resume = track => track === current ? toggle() : load(track, true)
const sectionList = el('ol', { className: 'list' })
$('pane-all').append(el('h2', { className: 'lead', textContent: summary.title }), el('p', { textContent: summary.description }), goAll, sectionList)
$('sub-all').textContent = minutes(all.duration)
$('sub-ep').textContent = `${episodes.length} tập, ${Math.floor(episodes.reduce((s, e) => s + e.duration, 0) / 3600)} giờ`

$('pane-ep').append(goEpisode, el('div', { className: 'list' }, ...chapters.map(c => {
  const list = episodes.filter(e => e.chapter === c)
  const head = el('summary', {}, symbol(`o-${pad(+c.number)}`), el('div', { textContent: c.title }), el('span', { textContent: list.length > 1 ? `${list.length} tập` : minutes(list[0].duration) }), symbol('i-down'))
  const d = el('details', { name: 'chapter' }, head, el('p', { className: 'about', textContent: c.description }),
    el('ol', {}, ...list.map(e => row(e, e.title, e.description, minutes(e.duration), () => resume(e)))))
  d.dataset.chapter = c.id
  return d
})))

function showHeard(track) {
  const heard = memory.done[track.id] ? 1 : (memory.pos[track.id] ?? 0) / track.duration
  rows.get(track.id)?.style.setProperty('--heard', heard.toFixed(3))
}
function goLabel(track, name) {
  if (track === current && !audio.paused) return 'Tạm dừng'
  const at = track === current ? now() : memory.pos[track.id]
  return at > 2 ? `Nghe tiếp ${name}từ ${clock(at)}` : `Nghe ${name || 'từ đầu'}`.trim()
}
function showLabels() {
  goAll.textContent = goLabel(all, '')
  goEpisode.textContent = goLabel(lastEpisode(), `“${lastEpisode().title}” `)
}
function showTab(which) {
  for (const id of ['all', 'ep']) {
    $(`tab-${id}`).setAttribute('aria-selected', id === which); $(`tab-${id}`).tabIndex = id === which ? 0 : -1
    $(`pane-${id}`).hidden = id !== which
  }
}
for (const [id, other] of [['all', 'ep'], ['ep', 'all']]) {
  $(`tab-${id}`).onclick = () => showTab(id)
  $(`tab-${id}`).onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { showTab(other); $(`tab-${other}`).focus() } }
}

function showTrack() {
  if (current !== all) memory.lastEpisode = current.id
  $('now-title').textContent = current.title; $('now-sub').textContent = current.sub
  $('seek').max = current.duration; $('t-end').textContent = clock(current.duration)
  $('prev').disabled = !neighbour(-1); $('next').disabled = !neighbour(1)
  for (const [id, b] of rows) id === current.id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')
  if (current.chapter) document.querySelector(`[data-chapter="${current.chapter.id}"]`).open = true
  // Tập 00 có chính chiếc cốc, nên bên cạnh nó không cần thêm món nào.
  const art = current.art === '00' ? null : current.art
  $('guest').classList.add('away')
  if (art) setTimeout(() => { $('guest').firstElementChild.setAttribute('href', `#o-${art}`); $('guest').classList.remove('away') }, 320)
  $('film').hidden = !current.film
  $('words').hidden = current !== all && !current.film
  setFilm(film && !!current.film)
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: current.title, artist: series.title, album: current.sub })
  $('caption').textContent = ''; shownCaption = -1; shownSection = -1
  paintTime(); showPlaying()
}
function showPlaying() {
  const on = !audio.paused
  root.classList.toggle('playing', on)
  $('play').firstElementChild.firstElementChild.setAttribute('href', on ? '#i-pause' : '#i-play')
  $('play').setAttribute('aria-label', on ? 'Tạm dừng' : 'Phát')
  document.title = on ? `${current.title} | ${series.title}` : `${series.title} | Podcast`
  showLabels(); wake()
}

/* ---------- Thời gian, lời, phần ---------- */
let shownCaption = -1, shownSection = -1
const lastBefore = (list, t) => { let lo = 0, hi = list.length; while (lo < hi) { const m = (lo + hi) >> 1; list[m][0] <= t ? lo = m + 1 : hi = m } return lo - 1 }
function paintTime() {
  const t = now()
  if (!dragging) $('seek').value = t
  $('seek').setAttribute('aria-valuetext', `${clock(t)} trên ${clock(current.duration)}`)
  $('t-now').textContent = clock(t)
  const s = lastBefore(sections, t)
  if (current === all && s !== shownSection) {
    shownSection = s
    ;[...sectionList.children].forEach((li, i) => i === s ? li.firstChild.setAttribute('aria-current', 'true') : li.firstChild.removeAttribute('aria-current'))
    $('now-sub').textContent = sections[s]?.[1] ?? all.sub
  }
  const c = memory.words ? lastBefore(captions, t) : -1
  if (c !== shownCaption) {
    shownCaption = c; $('caption').classList.add('out')
    setTimeout(() => { if (shownCaption === c) { $('caption').textContent = captions[c]?.[1] ?? ''; $('caption').classList.remove('out') } }, 180)
  }
}
// Lời chạy: bản một mạch nằm trong all.json, tập lẻ nằm trong data/words/<id>.json.
const outline = getData('data/all.json', r => r.json())
async function words(track) {
  const list = track === all ? (await outline)?.captions : await getData(`data/words/${track.id}.json`, r => r.json())
  if (list && current === track) { captions = list; shownCaption = -1; paintTime() }
}
outline.then(d => {
  if (!d) return
  sections = d.sections
  sectionList.append(...sections.map(([t, title]) => row(null, title, '', clock(t), () => load(all, true, t))))
  shownSection = -1; paintTime()
})

/* ---------- Khung cảnh và âm nền ---------- */
const scene = createScene($('scene'))
let theme
function themeNow() {
  if (memory.theme !== 'auto') return memory.theme
  const h = new Date().getHours(), t = settings.themeHours
  return h >= t.night || h < t.morning ? 'night' : h >= t.evening ? 'evening' : h >= t.noon ? 'noon' : 'morning'
}
function applyTheme() {
  const next = themeNow()
  if (next === theme) return
  theme = root.dataset.theme = next; scene.setTheme(next)
  document.querySelector('[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--wall').trim()
  inks = null
  startAmbient()
}
setInterval(applyTheme, 60_000)

// Âm nền dùng Web Audio: lặp không hở, và iOS không cho chỉnh audio.volume.
let ctx, gain, source, playingAmbient = null
const buffers = new Map()
async function startAmbient() {
  const id = memory.ambient === 'follow' ? settings.ambient.followTheme[theme] : memory.ambient
  const track = audio.paused ? null : settings.ambient.tracks.find(t => t.id === id)
  if (!track && !ctx) return
  if (!ctx) { ctx = new AudioContext(); gain = ctx.createGain(); gain.connect(ctx.destination) }
  if (track) ctx.resume()
  if ((track?.id ?? null) === playingAmbient) return
  playingAmbient = track?.id ?? null
  if (source) { const [s, g] = source; g.gain.setTargetAtTime(0, ctx.currentTime, .5); s.stop(ctx.currentTime + 2.5); source = null }
  if (!track) return
  if (!buffers.has(track.id)) {
    const bytes = await getData(track.audio, r => r.arrayBuffer())
    if (!bytes) { playingAmbient = null; return }
    buffers.set(track.id, await ctx.decodeAudioData(bytes))
  }
  if (playingAmbient !== track.id || source) return
  const s = ctx.createBufferSource(), g = ctx.createGain()
  s.buffer = buffers.get(track.id); s.loop = true
  g.gain.value = 0; g.gain.setTargetAtTime(track.gain ?? 1, ctx.currentTime, 1.2)
  gain.gain.value = memory.ambientVolume
  s.connect(g).connect(gain); s.start(); source = [s, g]
}
audio.addEventListener('pause', startAmbient); audio.addEventListener('play', startAmbient)

$('ambient').append(...settings.ambient.tracks.map(t => el('option', { value: t.id, textContent: t.title })))
$('theme').value = memory.theme; $('ambient').value = memory.ambient; $('ambient-vol').value = memory.ambientVolume; $('rate').value = memory.rate
$('ambient-vol-wrap').hidden = memory.ambient === 'off'
$('theme').onchange = e => { memory.theme = e.target.value; remember(); applyTheme() }
$('ambient').onchange = e => { memory.ambient = e.target.value; $('ambient-vol-wrap').hidden = memory.ambient === 'off'; remember(); startAmbient() }
$('ambient-vol').oninput = e => { memory.ambientVolume = +e.target.value; if (gain) gain.gain.value = memory.ambientVolume; remember() }

/* ---------- Nút ---------- */
let dragging = false
$('play').onclick = toggle
$('back').onclick = () => seek(now() - 15); $('fwd').onclick = () => seek(now() + 30)
$('prev').onclick = () => load(neighbour(-1), !audio.paused); $('next').onclick = () => load(neighbour(1), !audio.paused)
$('seek').oninput = e => { dragging = true; $('t-now').textContent = clock(e.target.value) }
$('seek').onchange = e => { dragging = false; seek(+e.target.value) }
$('rate').onchange = e => { memory.rate = audio.playbackRate = audio.defaultPlaybackRate = +e.target.value; remember() }
const press = (id, on) => $(id).setAttribute('aria-pressed', on)
$('words').onclick = () => { memory.words = !memory.words; press('words', memory.words); remember(); shownCaption = -2; paintTime() }
const morph = change => document.startViewTransition && !calm.matches ? document.startViewTransition(change) : change()
function setWide(on) { root.classList.toggle('wide', on); const name = on ? 'Thu nhỏ' : 'Toàn cảnh'; $('wide').ariaLabel = name; $('wide').lastElementChild.textContent = name; inks = null; wake() }
$('wide').onclick = () => morph(() => { const on = !root.classList.contains('wide'); setWide(on); if (!on) setFilm(false) })
addEventListener('keydown', e => {
  wake()
  if (e.key === 'Escape' && root.classList.contains('wide')) return $('wide').click()
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, select, button, summary')) return
  if (e.key === ' ') { e.preventDefault(); toggle() }
  if (e.key === 'ArrowLeft') seek(now() - 15)
  if (e.key === 'ArrowRight') seek(now() + 30)
})
let idleTimer
function wake() { root.classList.remove('idle'); clearTimeout(idleTimer); idleTimer = setTimeout(() => { if (!audio.paused && !document.querySelector('.player :focus-visible')) root.classList.add('idle') }, 3200) }
for (const type of ['pointermove', 'pointerdown', 'focusin']) addEventListener(type, wake)

if ('mediaSession' in navigator) for (const [name, act] of [['play', start], ['pause', () => audio.pause()], ['seekbackward', () => seek(now() - 15)], ['seekforward', () => seek(now() + 30)],
  ['previoustrack', () => neighbour(-1) && load(neighbour(-1), true)], ['nexttrack', () => neighbour(1) && load(neighbour(1), true)], ['seekto', e => seek(e.seekTime)]])
  try { navigator.mediaSession.setActionHandler(name, act) } catch { /* trình duyệt không hỗ trợ thao tác này */ }

/* ---------- Phim: bộ vẽ film/kit.js vẽ thẳng cảnh ở giây đang nghe ----------
   config.js: "film" là file cảnh của bản một mạch hoặc của từng tập, dựng từ video-src/. */
let film = false
function setFilm(on) {
  film = on; press('film', on); opening = null
  $('watch').hidden = on || !current.film
  if (!on) live.hidden = true
}
$('film').onclick = () => morph(() => { setFilm(!film); if (film) setWide(true); paintFilm() })
// e.detail là 0 khi bấm bằng bàn phím: chuyển tiêu điểm theo nút vừa hiện.
$('watch').onclick = e => { morph(() => { setFilm(true); setWide(true); paintFilm(); if (!e.detail) $('close').focus() }); if (audio.paused) start() }
$('close').onclick = e => morph(() => { setWide(false); setFilm(false); if (!e.detail) $('watch').focus() })
let reel = null, opening = null, drawn = -1, cap = matchMedia('(pointer: coarse)').matches ? 1920 : 2560, lag = .03, painted = 0
const script = src => new Promise((ok, no) => document.head.append(el('script', { src, onload: ok, onerror: no })))
async function openFilm(track) {
  if (opening === track.id) return
  opening = track.id
  try {
    if (typeof chieu === 'undefined') await script('film/kit.js')
    if (!TAP[track.id]) await script(track.film)
    if (current === track) { chieu(track.id); reel = track.id; drawn = -1 }
  } catch { /* không tải được phim: khung cảnh vẫn ở đó, tiếng không bị ngắt */ }
}
function paintFilm() {
  if (!film || document.hidden) return
  if (reel !== current.id) { live.hidden = true; return openFilm(current) }
  const t = now(), box = live.parentNode, w = Math.min(cap, Math.ceil(Math.max(box.clientWidth, root.classList.contains('wide') && innerHeight > innerWidth ? 0 : box.clientHeight * 16 / 9) * Math.min(devicePixelRatio || 1, 3) / 32) * 32)
  if (live.width !== w) { live.width = w; live.height = w * 9 / 16; drawn = -1 }
  if (t !== drawn) {
    // Máy yếu không kịp vẽ thì giảm độ nét, giữ cho hình chạy đều.
    const ms = performance.now(); if (ms - painted < 400) lag += ((ms - painted) / 1000 - lag) * .04
    painted = ms; if (lag > .06 && cap > 640) { cap = Math.max(640, w * .75); lag = .03 }
    draw(live.getContext('2d'), t); drawn = t
  }
  live.hidden = false
}

/* ---------- Hoạt cảnh theo giọng đọc ---------- */
let voice = 0, inks = null
const breath = $('breath'), line = breath.getContext('2d'), steam = $('steam'), mist = steam.getContext('2d')
function levelAt(t) { if (!pulse) return 0; const x = t * 8, i = Math.floor(x); return ((pulse[i] ?? 0) * (1 - x + i) + (pulse[i + 1] ?? 0) * (x - i)) / 255 }

// Đường tiến độ là một sợi hơi thở: gợn theo giọng đọc quanh vị trí đang nghe.
function drawBreath(s) {
  const r = Math.min(devicePixelRatio || 1, 2), w = breath.clientWidth, h = breath.clientHeight
  if (breath.width !== Math.round(w * r) || breath.height !== Math.round(h * r)) { breath.width = Math.round(w * r); breath.height = Math.round(h * r) }
  if (!inks) { const c = getComputedStyle(root); inks = ['--lamp', '--ink'].map(n => c.getPropertyValue(n)) }
  line.setTransform(r, 0, 0, r, 0, 0); line.clearRect(0, 0, w, h)
  const m = h / 2, x = 8 + (w - 16) * Math.min(1, (dragging ? +$('seek').value : now()) / current.duration)
  line.lineCap = 'round'; line.strokeStyle = inks[1]; line.globalAlpha = .28; line.lineWidth = 2
  const ripple = (i, k, speed, lift) => m + Math.sin(i * k - s * speed) * (.62 + .38 * Math.sin(i * .009 + s * .4 + 1)) * Math.exp(-(((x - i) / 230) ** 2)) * Math.min(1, Math.abs(x - i) / 26) * voice * lift * (m - 3)
  line.beginPath(); line.moveTo(x, m)
  for (let i = x + 3; i <= w - 8; i += 3) line.lineTo(i, ripple(i, .021, 1.5, 1))
  line.stroke()
  if (current === all) { line.globalAlpha = .5; line.fillStyle = inks[1]; for (const [t] of sections.slice(1)) { line.beginPath(); line.arc(8 + (w - 16) * t / current.duration, m + 9, 1.6, 0, 7); line.fill() } }
  line.strokeStyle = inks[0]
  for (const [alpha, width, k, speed, lift] of [[.35, 2, .034, 2.1, .8], [1, 2.6, .021, 1.5, 1]]) {
    line.globalAlpha = alpha; line.lineWidth = width; line.beginPath()
    for (let i = 8; i <= x; i += 3) line.lineTo(i, ripple(i, k, speed, lift))
    line.lineTo(x, m); line.stroke()
  }
  line.globalAlpha = 1; line.fillStyle = inks[0]; line.beginPath(); line.arc(x, m, 5.5 + voice * 2.5, 0, 7); line.fill()
}
// Khói từ chiếc cốc: bốc cao hơn khi giọng đọc mạnh lên.
function drawSteam(s) {
  mist.clearRect(0, 0, 220, 260)
  for (let i = 0; i < 16; i++) {
    const life = (s * .11 + i / 16) % 1, y = 250 - life * (150 + voice * 90)
    const x = 104 + Math.sin(life * 5 + s * .5 + (i % 2) * 2.4) * (8 + life * 30), size = 12 + life * 34
    const g = mist.createRadialGradient(x, y, 0, x, y, size), a = Math.sin(life * Math.PI) * (.13 + voice * .17)
    g.addColorStop(0, `rgb(255 255 255 / ${a})`); g.addColorStop(1, 'rgb(255 255 255 / 0)')
    mist.fillStyle = g; mist.fillRect(x - size, y - size, size * 2, size * 2)
  }
}
let last = 0
function frame(ms) {
  requestAnimationFrame(frame)
  if (ms - last < 32) return // 30 hình/giây là đủ êm và đỡ tốn pin
  const dt = Math.min(.1, (ms - last) / 1000), s = ms / 1000; last = ms
  const target = audio.paused ? 0 : levelAt(now())
  voice += (target - voice) * Math.min(1, dt * (target > voice ? 9 : 3.5))
  if (calm.matches) voice = 0
  drawBreath(calm.matches ? 0 : s)
  paintFilm()
  if (live.hidden) scene.frame(calm.matches ? 40 : s, dt, voice, calm.matches)
  if (!root.classList.contains('wide')) drawSteam(calm.matches ? 4 : s)
}

/* ---------- Mở cửa ---------- */
press('words', memory.words)
applyTheme()
for (const t of episodes) showHeard(t)
load(byId.get(memory.last) ?? all, false)
showTab(current === all ? 'all' : 'ep')
requestAnimationFrame(frame)
