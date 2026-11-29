const RTL_STYLE = `
  @font-face {
    font-family: "NLM Sahel Persian";
    src: local("Sahel");
    font-style: normal;
    font-weight: 400;
    unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF;
  }

  body, html {
    direction: rtl !important;
    text-align: right !important;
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

const PERSIAN_FONT_FAMILY = '"NLM Sahel Persian"';
const styledElements = new WeakSet();

function applyPersianFont(doc) {
  try {
    if (!doc || !doc.defaultView) return;
    for (const element of doc.querySelectorAll("*")) {
      if (styledElements.has(element)) continue;
      styledElements.add(element);
      const currentFamily = doc.defaultView.getComputedStyle(element).fontFamily;
      if (currentFamily.startsWith(PERSIAN_FONT_FAMILY)) continue;
      element.style.setProperty(
        "font-family",
        `${PERSIAN_FONT_FAMILY}, ${currentFamily || "sans-serif"}`,
        "important",
      );
    }
  } catch (e) {}
}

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
    applyPersianFont(doc);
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
