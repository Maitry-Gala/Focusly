const host = document.createElement("div");
host.style.cssText = "all:initial;position:fixed;top:4px;left:16px;width:min(360px,calc(100vw - 32px));z-index:2147483647;pointer-events:none";

const duration = 3300;
const shadow = host.attachShadow({ mode: "closed" });
shadow.innerHTML = `
  <style>
    .scene { position:relative; overflow:hidden; height:96px; isolation:isolate;
      border:1px solid #625b83; border-radius:17px; color:#202235;
      background:radial-gradient(ellipse at 86% 84%,#414a61,transparent 46%),linear-gradient(155deg,#211e37,#393450);
      box-shadow:0 6px 24px #15102240; }
    .sky { position:absolute; inset:0; background:
      radial-gradient(circle at 60% 18%,#e7cba9 1px,transparent 2px),
      radial-gradient(circle at 78% 32%,#bbbbca 1px,transparent 2px),
      radial-gradient(circle at 92% 14%,#bbbbca 1px,transparent 2px); }
    .roof { position:absolute; inset:auto 0 18px; height:26px; background:#242439;
      clip-path:polygon(0 65%,12% 65%,12% 35%,25% 35%,25% 70%,42% 70%,42% 0,50% 0,50% 45%,64% 45%,64% 68%,82% 68%,82% 25%,100% 25%,100% 100%,0 100%); }
    .floor { position:absolute; inset:auto 0 0; height:15px; border-top:3px solid #9991a2;
      background:repeating-linear-gradient(105deg,#302d41 0 36px,#484356 37px 38px); }
    .bubble { position:absolute; top:7px; right:14px; padding:5px 11px; background:#fff1d7;
      border-radius:9px 9px 9px 2px; font:700 15px/1.3 system-ui,sans-serif; }
    .bubble::after { content:""; position:absolute; bottom:-6px; left:10px;
      border-top:7px solid #fff1d7; border-right:7px solid transparent; }
    .tab { position:absolute; bottom:18px; left:6px; display:flex; align-items:center; gap:8px;
      padding:6px 8px; border-radius:9px 9px 0 0; background:#e7dff3;
      color:#30243b; font:600 12px/18px system-ui; }
    .close { display:grid; place-items:center; width:18px; height:18px; border-radius:50%;
      font:17px/1 system-ui; animation:press ${duration}ms linear both; }
    @keyframes press { 0%,93% { background:transparent } 96%,100% { background:#c2afcc; transform:scale(.85) } }
    .walker { position:absolute; bottom:18px; left:90px; right:24px; height:40px;
      animation:walk ${duration}ms linear both; }
    .arm { position:absolute; top:17px; left:13px; width:14px; height:5px;
      background:linear-gradient(90deg,#ee9765 55%,#ffd3a7 55%); transform-origin:left;
      animation:reach ${duration}ms linear both; }
    @keyframes reach { 0%,86% { transform:rotate(72deg) } 94%,100% { transform:scaleX(1.45) } }
    .walker::before { content:""; position:absolute; bottom:0; width:25px; height:4px; background:#151426; border-radius:50%; }
    .sprite { position:absolute; bottom:4px; left:2px; width:24px; height:33px;
      transform:scaleX(-1); }
    .head { position:absolute; top:0; left:5px; width:15px; height:13px;
      background:linear-gradient(#42304a 0 4px,#d98d72 4px 6px,#ffd3a7 6px);
      box-shadow:-3px 2px #42304a; }
    .head::after { content:""; position:absolute; right:1px; top:7px; width:2px; height:3px; background:#382c40; }
    .coat { position:absolute; top:13px; left:4px; width:15px; height:13px;
      background:linear-gradient(90deg,#ae563e 0 4px,#ee9765 4px 11px,#ffc18a 11px);
      box-shadow:-4px 2px #865a73; }
    .foot { position:absolute; top:26px; left:6px; width:5px; height:7px;
      background:#8998af; border-bottom:3px solid #f1d6ab; transform-origin:50% 0;
      animation:step 297ms 528ms ease-in-out 8 alternate; }
    .far { left:13px; background:#64718b; animation-direction:alternate-reverse; }
    @keyframes step { from { transform:rotate(-28deg) } to { transform:rotate(28deg) } }

    @keyframes walk { 0%,16% { transform:translateX(100%) } 88%,100% { transform:translateX(0) } }
    @media(prefers-reduced-motion:reduce) { .walker,.arm,.close,.foot { animation:none } }  </style>
  <div class="scene">
    <div aria-hidden="true">
      <div class="sky"></div><div class="roof"></div><div class="floor"></div><div class="tab">Instagram<span class="close">&times;</span></div>
      <div class="walker"><div class="sprite">
        <i class="foot far"></i><i class="foot"></i><i class="coat"></i><i class="head"></i><i class="arm"></i>
      </div></div>
    </div>
    <span class="bubble" role="status">Not again.</span>
  </div>
`;
let timer;
let run = 0;

function reset() {
  run++;
  clearTimeout(timer);
  host.remove();
}

async function closeTab(currentRun, retry = true) {
  if (currentRun !== run || document.hidden) return;
  try {
    const result = await chrome.runtime.sendMessage({ type: "close-instagram-tab" });
    if (result?.retry && retry && currentRun === run) {
      timer = setTimeout(() => closeTab(currentRun, false), 350);
      return;
    }
  } catch {
    // The tab or the extension context may already have closed.
  }
  if (currentRun === run) reset();
}

function start() {
  if (document.hidden || host.isConnected) return;
  const currentRun = ++run;
  document.documentElement.append(host);
  timer = setTimeout(() => closeTab(currentRun), duration);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) reset();
  else start();
});
window.addEventListener("pagehide", reset);
window.addEventListener("pageshow", start);
start();
