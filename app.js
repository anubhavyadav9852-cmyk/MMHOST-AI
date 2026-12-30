const $ = id => document.getElementById(id);
const store = {
  get(k){ try { return localStorage.getItem(k) || ""; } catch { return ""; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch {} }
};
const history = [];
let model = "";

function add(text, me, link){
  const d = document.createElement("div");
  d.className = "msg" + (me ? " me" : "");
  d.textContent = text;
  if (link) {
    const a = document.createElement("a");
    a.href = link; a.target = "_blank"; a.rel = "noopener"; a.textContent = "↗ Open in panel";
    d.append(document.createElement("br"), a);
  }
  $("chat").append(d); d.scrollIntoView({block:"end"});
  return d;
}

function find(q){
  const t = q.toLowerCase();
  const words = t.split(/[^\p{L}\p{M}\p{N}]+/u);
  let best = null, score = 0;
  for (const item of KB) {
    // short keywords must match a whole word, so "ip" is not found inside other words
    const s = item.keys.filter(k => k.length < 4 ? words.includes(k) : t.includes(k)).length;
    if (s > score) { best = item; score = s; }
  }
  return best;
}

function linkFor(item){
  const base = store.get("panel").replace(/\/+$/,""), id = store.get("server").trim();
  if (!item?.path || !/^https?:\/\//i.test(base)) return "";
  if (item.path.includes("{id}") && !id) return base;
  return base + item.path.replace("{id}", encodeURIComponent(id));
}

async function api(path, key, body){
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/" + path, {
    method: body ? "POST" : "GET",
    headers: {"x-goog-api-key": key, "Content-Type": "application/json"},
    body: body ? JSON.stringify(body) : undefined
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || r.status);
  return j;
}

async function askAI(key){
  if (!model) {
    // model names change, so pick one from the list
    const list = (await api("models?pageSize=200", key)).models
      .filter(m => m.supportedGenerationMethods?.includes("generateContent"))
      .map(m => m.name)
      .filter(n => n.includes("flash") && !/image|tts|audio|live|preview|exp/.test(n));
    model = list.find(n => n.endsWith("flash-latest")) || list.sort().pop();
    if (!model) throw new Error("No Gemini flash model found");
  }
  const system = "You are the assistant for MMHOST (Minecraft hosting, Pterodactyl panel). Always reply in English with short, simple answers. Say clearly when you are not sure. Never ask for passwords or API keys. Info: " + JSON.stringify(KB);
  const j = await api(model + ":generateContent", key, {
    systemInstruction: {parts:[{text: system}]},
    contents: history.slice(-9)
  });
  const out = j.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
  if (!out) throw new Error("Empty reply");
  return out;
}

let busy = false;
async function ask(q){
  if (busy) return;
  show(true);
  busy = true;
  add(q, true);
  history.push({role:"user", parts:[{text:q}]});
  const item = find(q), key = store.get("key"), box = add("…");
  let answer = item ? item.text : "I don't have an answer for that yet. Ask on Discord: " + DISCORD;
  if (key) {
    try { answer = await askAI(key); }
    catch (e) { model = ""; answer += "\n\n(AI did not reply: " + e.message + ")"; }
  }
  box.remove();
  add(answer, false, linkFor(item));
  history.push({role:"model", parts:[{text:answer}]});
  busy = false;
}

$("form").onsubmit = e => {
  e.preventDefault();
  const q = $("input").value.trim();
  if (q && !busy) { $("input").value = ""; ask(q); }
};
for (const item of KB) {
  const b = document.createElement("button");
  b.textContent = item.title;
  b.onclick = () => ask(item.title);
  // the button title should also match its answer
  item.keys.push(item.title.toLowerCase());
  $("chips").append(b);
}
function show(chat){
  $("home").hidden = chat;
  for (const id of ["chat","chips","form"]) $(id).hidden = !chat;
  $("tabHome").classList.toggle("on", !chat);
  $("tabChat").classList.toggle("on", chat);
}
$("tabHome").onclick = () => show(false);
$("tabChat").onclick = () => show(true);

const icons = ["⏯️","📁","🧩","💾","🗄️","⏰","🌐","⚙️","👥","🛠️","🔒","🎨","🔗","💎"];
function renderHome(){
  const base = store.get("panel");
  $("status").textContent = base ? "Pick a task below" : "First add your panel link in ⚙️ above";
  $("openPanel").hidden = !/^https?:\/\//i.test(base);
  if (!$("openPanel").hidden) $("openPanel").href = base;
  $("tiles").replaceChildren(...KB.map((item, i) => {
    // panel tasks open the page; others answer in AI Help
    const url = linkFor(item), el = document.createElement(url ? "a" : "button");
    el.className = "tile";
    if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener"; }
    else el.onclick = () => ask(item.title);
    const icon = document.createElement("span");
    icon.textContent = icons[i] || "❓";
    el.append(icon, item.title);
    return el;
  }));
}
renderHome();

$("openSettings").onclick = () => {
  for (const k of ["panel","server","key"]) $(k).value = store.get(k);
  $("settings").returnValue = "";
  $("settings").showModal();
};
$("settings").onclose = () => {
  if ($("settings").returnValue === "save")
    for (const k of ["panel","server","key"]) store.set(k, $(k).value.trim());
  renderHome();
};
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
add("Hello! Ask me how to do anything in the panel. First add your panel link in ⚙️.");
