const $ = id => document.getElementById(id);
const COLORS = {red:"#d9483b",blue:"#3b76d9",green:"#3fae49",yellow:"#e6b822",purple:"#8a55d7",orange:"#e8792b",black:"#333333",white:"#dddddd"};
const SKIES = {day:["#87c5f5","#5fae4a"],night:["#111a3a","#2c5530"],sunset:["#f29b6b","#6b8c3e"]};
const SAMPLE = `sky day
camera orbit
actor Ravi blue -3 0
actor Sia red 3 0
Ravi walk -1 0 2
& Sia walk 1 0 2
Ravi wave 2
Ravi say 2 नमस्ते!
Sia say 2 Hello!
Ravi jump 1
& Sia jump 1
Ravi dance 3
& Sia dance 3`;
const RULES = `Commands (one per line):
sky day|night|sunset
camera orbit|front|close
actor NAME COLOR X Z   (colors: ${Object.keys(COLORS).join(", ")}; X and Z from -6 to 6)
NAME walk X Z SECONDS
NAME wave SECONDS
NAME jump SECONDS
NAME dance SECONDS
NAME punch SECONDS
NAME say SECONDS text
wait SECONDS
Lines run one after another. Start a line with "& " to run it at the same time as the line before.`;

function parse(src){
  const sc = {sky:"day", camera:"orbit", actors:{}, acts:[], length:0};
  let start = 0, end = 0;
  src.split("\n").forEach((raw, i) => {
    let line = raw.trim();
    if (!line || line.startsWith("#") || line.startsWith("```")) return;
    const together = line.startsWith("&");
    if (together) line = line.slice(1).trim();
    const w = line.split(/\s+/);
    const bad = () => { throw new Error(`लाइन ${i+1} समझ नहीं आई: ${raw}`); };
    const num = v => Number.isFinite(+v) && v !== undefined ? +v : bad();
    const secs = v => { const n = num(v); return n > 0 && n <= 60 ? n : bad(); };
    if (w[0] === "sky") { if (!Object.hasOwn(SKIES, w[1])) bad(); sc.sky = w[1]; return; }
    if (w[0] === "camera") { if (!["orbit","front","close"].includes(w[1])) bad(); sc.camera = w[1]; return; }
    if (w[0] === "actor") {
      if (!Object.hasOwn(COLORS, w[2]) || Object.keys(sc.actors).length >= 8) bad();
      sc.actors[w[1]] = {color:COLORS[w[2]], x:num(w[3]), z:num(w[4])}; return;
    }
    const a = {name:w[0], type:w[1]};
    if (w[0] === "wait") { a.type = "wait"; a.dur = secs(w[1]); }
    else {
      if (!Object.hasOwn(sc.actors, a.name)) bad();
      if (a.type === "walk") { a.x = num(w[2]); a.z = num(w[3]); a.dur = secs(w[4]); }
      else if (["wave","jump","dance","punch"].includes(a.type)) a.dur = secs(w[2]);
      else if (a.type === "say") { a.dur = secs(w[2]); a.text = w.slice(3).join(" ").slice(0,60); }
      else bad();
    }
    if (!together) start = end;
    a.start = start; end = Math.max(end, start + a.dur); sc.acts.push(a);
  });
  if (!Object.keys(sc.actors).length) throw new Error("कम से कम एक actor जोड़ो");
  if (end > 120) throw new Error("Animation 120 सेकंड से छोटा रखो");
  sc.length = end + 0.5;
  return sc;
}

const cv = $("cv"), g = cv.getContext("2d"), W = cv.width, H = cv.height;
let cam;
function view([x,y,z]){
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const rx = x*cy - z*sy, rz = x*sy + z*cy, ry = y - 1.5;
  return [rx, ry*cp + rz*sp, rz*cp - ry*sp + cam.dist];
}
const project = ([x,y,z]) => [W/2 + x*cam.f/z, H*0.55 - y*cam.f/z];
const shade = (hex,k) => "#" + [1,3,5].map(i => Math.min(255, parseInt(hex.slice(i,i+2),16)*k|0).toString(16).padStart(2,"0")).join("");

function poly(pts, color){
  g.beginPath(); pts.forEach((p,i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath();
  g.fillStyle = color; g.fill(); g.strokeStyle = color; g.stroke();
}
const FACES = [[[0,1,3,2],.7],[[4,6,7,5],.85],[[0,4,5,1],.55],[[2,3,7,6],1.15],[[0,2,6,4],.95],[[1,5,7,3],.8]];
// center, size, color; tf moves each corner into the world
function box(out, [x,y,z], [w,h,d], color, tf = p => p){
  const c = [];
  for (const i of [-1,1]) for (const j of [-1,1]) for (const k of [-1,1]) c.push(view(tf([x+i*w/2, y+j*h/2, z+k*d/2])));
  for (const [ids,k] of FACES) {
    const p = ids.map(i => c[i]);
    if (p.some(v => v[2] < 0.5)) continue;
    const s = p.map(project);
    const area = s.reduce((t,a,i) => { const b = s[(i+1)%4]; return t + a[0]*b[1] - b[0]*a[1]; }, 0);
    if (area > 0) continue;
    out.push({s, z:p.reduce((t,v) => t+v[2], 0)/4, color:shade(color,k)});
  }
}

function state(sc, name, t){
  const a = sc.actors[name];
  const s = {x:a.x, z:a.z, yaw:0, y:0, legs:0, armL:0, armR:0, lift:0, text:""};
  for (const c of sc.acts) {
    if (c.name !== name || t < c.start) continue;
    const p = Math.min(1, (t - c.start)/c.dur), on = p < 1, q = t - c.start;
    if (c.type === "walk") {
      const dx = c.x - s.x, dz = c.z - s.z;
      if (on && (dx || dz)) { s.yaw = Math.atan2(-dx,-dz); s.legs = Math.sin(q*8)*.7; s.armL = -s.legs; s.armR = s.legs; }
      s.x += dx*p; s.z += dz*p;
    }
    if (!on) continue;
    if (c.type === "wave") s.lift = 2.6 + Math.sin(q*10)*.35;
    if (c.type === "jump") s.y = Math.abs(Math.sin(p*Math.PI*Math.ceil(c.dur)))*1.2;
    if (c.type === "dance") { s.yaw = Math.sin(q*3)*.8; s.y = Math.abs(Math.sin(q*6))*.3; s.armL = Math.sin(q*6)*2; s.armR = -s.armL; }
    if (c.type === "punch") s.armR = 1.4*Math.abs(Math.sin(q*9));
    if (c.type === "say") s.text = c.text;
  }
  return s;
}

function character(out, s, color){
  const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw);
  const place = ([x,y,z]) => [s.x + x*cy + z*sy, y + s.y, s.z - x*sy + z*cy];
  // swing: around the shoulder/hip (front-back). side: lift the arm sideways
  const limb = (px,py,swing,side = 0) => ([x,y,z]) => {
    let dx = x-px, dy = y-py, dz = z;
    [dx,dy] = [dx*Math.cos(side) - dy*Math.sin(side), dx*Math.sin(side) + dy*Math.cos(side)];
    [dy,dz] = [dy*Math.cos(swing) + dz*Math.sin(swing), dz*Math.cos(swing) - dy*Math.sin(swing)];
    return place([px+dx, py+dy, dz]);
  };
  box(out,[-.2,.45,0],[.38,.9,.4],"#33415c",limb(-.2,.9,s.legs));
  box(out,[.2,.45,0],[.38,.9,.4],"#33415c",limb(.2,.9,-s.legs));
  box(out,[0,1.35,0],[.8,.9,.4],color,place);
  box(out,[-.57,1.35,0],[.3,.9,.34],color,limb(-.55,1.7,s.armL));
  box(out,[.57,1.35,0],[.3,.9,.34],color,limb(.55,1.7,s.armR,s.lift));
  box(out,[0,2.17,0],[.72,.72,.72],"#e0a878",place);
  box(out,[0,2.57,0],[.76,.12,.76],"#4a2f1d",place);
  for (const x of [-.16,.16]) box(out,[x,2.22,-.37],[.13,.1,.03],"#222222",place);
}

function draw(sc, t){
  const [sky, grass] = SKIES[sc.sky];
  cam = {yaw: sc.camera === "orbit" ? Math.sin(t*.25)*.7 : 0, pitch:.22, dist: sc.camera === "close" ? 11 : 16, f:1450};
  g.lineWidth = 1; g.fillStyle = sky; g.fillRect(0,0,W,H);
  for (let x = -8; x < 8; x++) for (let z = -8; z < 8; z++) {
    const p = [[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]].map(view);
    if (p.every(v => v[2] > .5)) poly(p.map(project), shade(grass, (x+z)&1 ? 1 : .9));
  }
  const out = [], tags = [];
  for (const [x,z] of [[-6,5],[6,6]]) {
    box(out,[x,1,z],[.6,2,.6],"#6b4a2b"); box(out,[x,2.8,z],[2,1.6,2],"#2f7d32");
  }
  for (const [name,a] of Object.entries(sc.actors)) {
    const s = state(sc, name, t);
    character(out, s, a.color);
    const head = view([s.x, s.y+3.1, s.z]);
    if (head[2] > .5) tags.push({p:project(head), text: s.text ? `${name}: ${s.text}` : name});
  }
  out.sort((a,b) => b.z - a.z).forEach(f => poly(f.s, f.color));
  g.font = "bold 30px system-ui"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const {p,text} of tags) {
    const w = Math.min(W-20, g.measureText(text).width + 24);
    const x = Math.max(w/2+10, Math.min(W-w/2-10, p[0]));
    g.fillStyle = "#000000aa"; g.fillRect(x-w/2, p[1]-24, w, 48);
    g.fillStyle = "#ffffff"; g.fillText(text, x, p[1], w-16);
  }
}

const store = {
  get(){ try { return JSON.parse(localStorage.getItem("blockmotion")) || []; } catch { return []; } },
  set(v){ try { localStorage.setItem("blockmotion", JSON.stringify(v)); } catch {} }
};
let frame = 0, recorder = null;
function stop(){ cancelAnimationFrame(frame); if (recorder?.state === "recording") recorder.stop(); }
function load(){
  try { const sc = parse($("code").value); $("err").textContent = ""; return sc; }
  catch (e) { $("err").textContent = e.message; return null; }
}
function play(done){
  const sc = load(); if (!sc) return false;
  cancelAnimationFrame(frame);
  store.set([$("code").value, ...store.get().filter(c => c !== $("code").value)].slice(0,5));
  const t0 = performance.now();
  const tick = now => {
    const t = Math.max(0, (now - t0)/1000);
    draw(sc, Math.min(t, sc.length));
    if (t < sc.length) frame = requestAnimationFrame(tick); else done?.();
  };
  frame = requestAnimationFrame(tick);
  return true;
}
function record(){
  if (!cv.captureStream || !window.MediaRecorder) { $("err").textContent = "इस browser में video save नहीं होगा, Chrome में खोलो।"; return; }
  stop();
  if (!load()) return;
  const type = ["video/mp4","video/webm"].find(t => MediaRecorder.isTypeSupported(t)) || "";
  const chunks = [], r = new MediaRecorder(cv.captureStream(30), type ? {mimeType:type} : {});
  r.ondataavailable = e => chunks.push(e.data);
  r.onstop = () => {
    $("rec").textContent = "⬇ Video save";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(chunks, {type:r.mimeType}));
    a.download = "blockmotion." + (r.mimeType.includes("mp4") ? "mp4" : "webm");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  recorder = r; r.start(); $("rec").textContent = "⏺ Recording…";
  play(() => r.stop());
}

function show(id){
  stop();
  for (const s of ["home","edit","get"]) $(s).hidden = s !== id;
  if (id === "home") {
    $("recent").replaceChildren(...store.get().map((code,i) => {
      const b = document.createElement("button"); b.className = "card";
      b.textContent = `🎬 ${i+1}. ` + code.split("\n").filter(l => l.startsWith("actor")).map(l => l.split(/\s+/)[1]).join(", ");
      b.onclick = () => open(code); return b;
    }));
    if (!store.get().length) $("recent").textContent = "अभी कुछ नहीं";
  }
}
function open(code){ $("code").value = code; show("edit"); const sc = load(); if (sc) draw(sc, 0); }
function makePrompt(){
  $("prompt").value = `Write a BlockMotion animation script for this story. Reply with only the script.\n\n${RULES}\n\nStory: ${$("story").value.trim() || "Two friends meet, wave and dance"}`;
}
$("goCode").onclick = () => open($("code").value || SAMPLE);
$("goGet").onclick = () => { show("get"); makePrompt(); };
$("story").oninput = makePrompt;
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("prompt").value); $("copy").textContent = "✓ Copy हो गया"; }
  catch { $("prompt").select(); $("copy").textContent = "नीचे से खुद copy करो"; }
};
$("play").onclick = () => { stop(); play(); };
$("rec").onclick = record;
document.querySelectorAll(".back").forEach(b => b.onclick = () => show("home"));
show("home");
