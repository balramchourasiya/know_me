/**
 * Know-Me Chatbot — Embeddable Widget
 *
 * USAGE — paste this snippet anywhere on your website (portfolio, blog, etc.):
 *
 *   <script
 *     src="https://YOUR_DEPLOYMENT_URL/embed.js"
 *     data-host="https://YOUR_DEPLOYMENT_URL"
 *     data-name="Balram"
 *     defer
 *   ></script>
 *
 * That's it — a floating chat bubble appears in the bottom-right corner.
 */
(function () {
  if (window.__knowMeChatLoaded) return;
  window.__knowMeChatLoaded = true;

  var currentScript =
    document.currentScript ||
    (function () {
      var scripts = document.getElementsByTagName("script");
      return scripts[scripts.length - 1];
    })();

  var HOST =
    (currentScript && currentScript.getAttribute("data-host")) ||
    new URL(currentScript.src).origin;
  var NAME =
    (currentScript && currentScript.getAttribute("data-name")) || "Me";

  // ---- Inject styles ----
  var style = document.createElement("style");
  style.textContent = [
    ".kmc-launcher{position:fixed;bottom:24px;right:24px;width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#1947f5,#db2777);box-shadow:0 10px 30px rgba(25,71,245,.35);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2147483646;border:none;transition:transform .2s;}",
    ".kmc-launcher:hover{transform:scale(1.08);}",
    ".kmc-launcher svg{width:28px;height:28px;color:#fff;}",
    ".kmc-frame{position:fixed;bottom:96px;right:24px;width:380px;max-width:calc(100vw - 32px);height:600px;max-height:calc(100vh - 120px);border:none;border-radius:20px;box-shadow:0 25px 60px rgba(0,0,0,.25);z-index:2147483647;background:#fff;opacity:0;transform:translateY(20px) scale(.96);pointer-events:none;transition:opacity .25s,transform .25s;}",
    ".kmc-frame.kmc-open{opacity:1;transform:translateY(0) scale(1);pointer-events:auto;}",
    "@media (max-width:480px){.kmc-frame{right:12px;bottom:84px;width:calc(100vw - 24px);height:calc(100vh - 110px);}}",
  ].join("");
  document.head.appendChild(style);

  // ---- iframe (lazy: only create after first click) ----
  var iframe = null;
  var open = false;

  function ensureFrame() {
    if (iframe) return iframe;
    iframe = document.createElement("iframe");
    iframe.src = HOST + "/?embed=1";
    iframe.title = "Chat with " + NAME;
    iframe.className = "kmc-frame";
    iframe.setAttribute(
      "allow",
      "clipboard-write; geolocation 'none'; microphone 'none'; camera 'none'",
    );
    document.body.appendChild(iframe);
    return iframe;
  }

  // ---- Launcher button ----
  var btn = document.createElement("button");
  btn.className = "kmc-launcher";
  btn.setAttribute("aria-label", "Chat with " + NAME);
  btn.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

  btn.addEventListener("click", function () {
    var frame = ensureFrame();
    open = !open;
    if (open) {
      frame.classList.add("kmc-open");
    } else {
      frame.classList.remove("kmc-open");
    }
  });

  function init() {
    document.body.appendChild(btn);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
