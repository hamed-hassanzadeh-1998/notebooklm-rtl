const RTL_STYLE = `
  body, html {
    direction: rtl !important;
    text-align: right !important;
    font-family: Tahoma, "Vazirmatn", sans-serif !important;
  }
  p, span, li, div, h1, h2, h3, h4, h5, h6,
  label, button, input, textarea {
    line-height: 1.8 !important;
  }
  code, pre {
    direction: ltr !important;
    text-align: left !important;
    font-family: monospace !important;
  }
  :not(pre) > code {
    direction: ltr !important;
    text-align: left !important;
    display: inline-block;
  }
`;

function addStyle(doc) {
  try {
    if (!doc || !doc.createElement) return;
    if (doc.getElementById("nlm-rtl")) return;
    const s = doc.createElement("style");
    s.id = "nlm-rtl";
    s.textContent = RTL_STYLE;
    const target = doc.head || doc.body || doc.documentElement;
    if (target) target.appendChild(s);
  } catch (e) {}
}

function processAllFrames(doc) {
  try {
    if (!doc) return;
    addStyle(doc);
    const iframes = doc.querySelectorAll("iframe");
    for (const iframe of iframes) {
      try {
        const d = iframe.contentDocument;
        if (d) {
          addStyle(d);
          processAllFrames(d);
        }
      } catch (e) {}
    }
  } catch (e) {}
}

addStyle(document);
processAllFrames(document);

const poll = setInterval(() => processAllFrames(document), 1000);

const obs = new MutationObserver(() => processAllFrames(document));
if (document.body) {
  obs.observe(document.body, { childList: true, subtree: true });
} else {
  document.addEventListener("DOMContentLoaded", () => {
    obs.observe(document.body, { childList: true, subtree: true });
    processAllFrames(document);
  });
}

setTimeout(() => clearInterval(poll), 30000);
