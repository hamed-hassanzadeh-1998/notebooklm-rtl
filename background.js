function injectRTLFunction() {
  try {
    if (document.getElementById("nlm-rtl-ext")) return;
    const style = document.createElement("style");
    style.id = "nlm-rtl-ext";
    style.textContent = `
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
    (document.head || document.documentElement).appendChild(style);
  } catch (e) {}
}

function injectIntoTab(tabId) {
  browser.scripting.executeScript({
    target: { tabId: tabId, allFrames: true },
    func: injectRTLFunction,
  }).catch(() => {});
}

browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.url && tab.url.includes("notebooklm.google.com")) {
    injectIntoTab(tabId);
  }
});

browser.webNavigation.onCompleted.addListener((details) => {
  injectIntoTab(details.tabId);
});

browser.webNavigation.onDOMContentLoaded.addListener((details) => {
  injectIntoTab(details.tabId);
});
