/**
 * Anti-AI Live Watermark, Extension Scanner & Screen-Capture Deterrence
 * ใช้ร่วมกันในหน้า Pre-test และ Project Assessment
 */
(function () {
  const sessionId = "S-" + Math.random().toString(36).substring(2, 7).toUpperCase();
  const SUSPICIOUS_EXT_RE = /chatgpt|openai|claude|anthropic|monica|sider|copilot|harpa|merlin|perplexity|maxai|liner|poe-ext|ai-assistant/i;

  const style = document.createElement("style");
  style.textContent = `
    body.exam-guard { user-select: none; -webkit-user-select: none; }
    body.exam-guard input,
    body.exam-guard textarea,
    body.exam-guard select { user-select: text; -webkit-user-select: text; }

    #ai-watermark {
      position: fixed;
      inset: 0;
      z-index: 9000;
      pointer-events: none;
      background-repeat: repeat;
      background-size: 380px 230px;
      transition: background-position .8s ease;
    }
    #privacy-curtain {
      position: fixed;
      inset: 0;
      z-index: 9500;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      background: rgba(15, 23, 42, .94);
      backdrop-filter: blur(16px);
      color: #fff;
      text-align: center;
    }
    #privacy-curtain.active { display: flex; }
    #privacy-curtain .curtain-box {
      max-width: 450px;
      background: rgba(30, 41, 59, .95);
      border: 1px solid rgba(255,255,255,.2);
      border-radius: 16px;
      padding: 2rem 1.5rem;
    }
    #privacy-curtain h2 { font-size: 1.2rem; margin-bottom: .5rem; }
    #privacy-curtain p  { font-size: .92rem; color: #cbd5e1; margin-bottom: 1.25rem; }
    #privacy-curtain button {
      background: #4f46e5;
      color: #fff;
      border: none;
      border-radius: 10px;
      padding: .75rem 1.5rem;
      font-size: .95rem;
      font-weight: 700;
      cursor: pointer;
    }
    #exam-toast {
      position: fixed;
      bottom: 1.25rem;
      left: 50%;
      transform: translateX(-50%) translateY(20px);
      z-index: 9600;
      background: #1e293b;
      color: #fff;
      padding: .75rem 1.25rem;
      border-radius: 10px;
      font-size: .88rem;
      font-weight: 600;
      box-shadow: 0 10px 30px rgba(0,0,0,.25);
      opacity: 0;
      pointer-events: none;
      transition: opacity .2s, transform .2s;
      max-width: min(92vw, 480px);
      text-align: center;
    }
    #exam-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    body.is-blurred main,
    body.is-blurred header { filter: blur(18px); }
    @media print {
      body > * { display: none !important; }
      body::after {
        content: "ไม่อนุญาตให้พิมพ์หรือบันทึกหน้าข้อสอบ — ห้าม AI ช่วยทำข้อสอบ";
        display: block;
        padding: 4rem 2rem;
        text-align: center;
        font-size: 1.4rem;
        font-weight: 700;
        color: #991b1b;
      }
    }
  `;
  document.head.appendChild(style);
  document.body.classList.add("exam-guard");

  const wm = document.createElement("div");
  wm.id = "ai-watermark";
  wm.setAttribute("aria-hidden", "true");

  function updateWatermark() {
    const nowStr = new Date().toLocaleTimeString("th-TH", { hour12: false });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="230">
      <g transform="rotate(-26 190 115)">
        <text x="18" y="95" fill="rgba(79,70,229,0.085)" font-family="sans-serif" font-size="20" font-weight="700">ห้าม AI ช่วยทำข้อสอบ</text>
        <text x="42" y="132" fill="rgba(220,38,38,0.065)" font-family="sans-serif" font-size="12" font-weight="600">${sessionId} · ${nowStr} · DO NOT USE AI</text>
      </g>
    </svg>`;
    wm.style.backgroundImage = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
    wm.style.backgroundPosition = `${Math.floor(Math.random() * 40)}px ${Math.floor(Math.random() * 25)}px`;
  }

  const curtain = document.createElement("div");
  curtain.id = "privacy-curtain";
  curtain.setAttribute("role", "alertdialog");
  curtain.setAttribute("aria-modal", "true");
  curtain.innerHTML = `
    <div class="curtain-box">
      <h2>🛡️ ซ่อนหน้าข้อสอบชั่วคราว</h2>
      <p id="eg-curtain-msg">ระบบป้องกันการแคปหน้าจอและคัดลอกโจทย์<br/><strong>ห้าม AI ช่วยทำข้อสอบ</strong></p>
      <button type="button" id="eg-resume-btn">กลับเข้าสู่หน้าข้อสอบ</button>
    </div>`;

  const toast = document.createElement("div");
  toast.id = "exam-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");

  document.body.prepend(toast, curtain, wm);
  updateWatermark();
  setInterval(updateWatermark, 5000);

  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function showCurtain(msg, curtainHtml) {
    if (curtainHtml) curtain.querySelector("#eg-curtain-msg").innerHTML = curtainHtml;
    document.body.classList.add("is-blurred");
    curtain.classList.add("active");
    if (msg) showToast(msg);
  }

  curtain.querySelector("#eg-resume-btn").addEventListener("click", () => {
    document.body.classList.remove("is-blurred");
    curtain.classList.remove("active");
  });

  // Live DOM Extension Scanner
  const observer = new MutationObserver((mutations) => {
    for (const mut of mutations) {
      for (const node of mut.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (["ai-watermark", "privacy-curtain", "exam-toast"].includes(node.id)) continue;
        const sig = `${node.id || ""} ${node.className || ""} ${node.tagName || ""}`;
        const hasShadow = !!node.shadowRoot;
        if (SUSPICIOUS_EXT_RE.test(sig) || (hasShadow && node.parentElement === document.body)) {
          showCurtain(
            "🚨 ตรวจพบส่วนเสริม (Extension) แทรกเข้ามาในหน้าข้อสอบ",
            "ตรวจพบส่วนเสริมเบราว์เซอร์แทรกเข้ามาในหน้าข้อสอบ<br/><strong>กรุณาปิดส่วนเสริม AI ก่อนดำเนินการต่อ</strong>"
          );
          return;
        }
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener("contextmenu", (e) => {
    if (!e.target.closest("input, textarea")) {
      e.preventDefault();
      showToast("🛡️ ไม่อนุญาตให้คลิกขวาในหน้าข้อสอบ");
    }
  });

  document.addEventListener("copy", (e) => {
    if (!e.target.closest("input, textarea")) {
      e.preventDefault();
      showToast("🛡️ ไม่อนุญาตให้คัดลอกโจทย์ข้อสอบ");
    }
  });

  document.addEventListener("paste", (e) => {
    if (e.target.matches(".open-textarea, .pitch-field input")) {
      e.preventDefault();
      showToast("⚠️ ไม่อนุญาตให้วางข้อความ กรุณาพิมพ์ด้วยตนเอง (ห้าม AI ช่วยทำข้อสอบ)");
    }
  });

  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    const isMod = e.ctrlKey || e.metaKey;
    const isScreenshotKey =
      key === "printscreen" ||
      (e.metaKey && e.shiftKey && ["3", "4", "5"].includes(key)) ||
      (e.ctrlKey && e.shiftKey && key === "s");
    const isBlocked =
      key === "f12" ||
      (isMod && e.shiftKey && ["i", "j", "c"].includes(key)) ||
      (isMod && ["u", "p", "s"].includes(key));

    if (isScreenshotKey || isBlocked) {
      e.preventDefault();
      if (key === "printscreen" && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText("ห้ามแคปหน้าจอ — ห้าม AI ช่วยทำข้อสอบ").catch(() => {});
      }
      showCurtain("🛡️ ป้องกันการแคปหน้าจอ/พิมพ์ข้อสอบ: ห้าม AI ช่วยทำข้อสอบ");
    }
  });

  window.addEventListener("blur", () => {
    setTimeout(() => {
      if (!document.hasFocus() && !document.querySelector("dialog[open]")) {
        showCurtain();
      }
    }, 80);
  });
})();
