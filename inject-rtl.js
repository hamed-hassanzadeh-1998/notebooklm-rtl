(() => {
  "use strict";

  const ARABIC_SCRIPT = /\p{Script=Arabic}/u;
  const BLOCK_TAGS = new Set([
    "P",
    "LI",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "BLOCKQUOTE",
    "DD",
    "DT",
    "FIGCAPTION",
  ]);
  const INLINE_TAGS = new Set([
    "A",
    "B",
    "DEL",
    "EM",
    "I",
    "INS",
    "MARK",
    "Q",
    "S",
    "SMALL",
    "SPAN",
    "STRONG",
    "SUB",
    "SUP",
    "U",
  ]);
  const EXCLUDED_TAGS = new Set([
    "BUTTON",
    "CODE",
    "FOOTER",
    "HEADER",
    "IFRAME",
    "INPUT",
    "KBD",
    "LABEL",
    "MATH",
    "NAV",
    "PRE",
    "SAMP",
    "SCRIPT",
    "SELECT",
    "STYLE",
    "SVG",
    "TEXTAREA",
  ]);
  const EXCLUDED_ROLES = new Set([
    "button",
    "img",
    "math",
    "menu",
    "menubar",
    "menuitem",
    "navigation",
    "tab",
    "tablist",
    "toolbar",
    "textbox",
  ]);
  const STRUCTURAL_ROLES = new Set(["grid", "tree", "treegrid"]);
  const EXCLUDED_SELECTOR = [
    "button",
    "code",
    "input",
    "kbd",
    "label",
    "math",
    "pre",
    "samp",
    "script",
    "select",
    "style",
    "svg",
    "textarea",
    "iframe",
    "nav",
    "header",
    "footer",
    '[aria-hidden="true"]',
    "[contenteditable]",
    '[role="button"]',
    '[role="img"]',
    '[role="grid"]',
    '[role="math"]',
    '[role="menu"]',
    '[role="menubar"]',
    '[role="menuitem"]',
    '[role="navigation"]',
    '[role="tab"]',
    '[role="tablist"]',
    '[role="toolbar"]',
    '[role="tree"]',
    '[role="treegrid"]',
    '[role="textbox"]',
    ".cm-editor",
    ".CodeMirror",
    ".katex",
    ".MathJax",
    ".monaco-editor",
  ].join(",");
  const ORIGINAL_FONT_PROPERTY = "--nlm-rtl-original-font";

  const processedTargets = new WeakMap();
  const scannedText = new WeakMap();

  function hasArabicScript(text) {
    return ARABIC_SCRIPT.test(text);
  }

  function isExcluded(element) {
    if (EXCLUDED_TAGS.has(element.tagName)) return true;
    if (
      element.hasAttribute("aria-hidden") &&
      element.getAttribute("aria-hidden") === "true"
    ) {
      return true;
    }
    if (element.isContentEditable) return true;

    const roles = (element.getAttribute("role") || "").split(/\s+/);
    if (roles.some((role) => EXCLUDED_ROLES.has(role))) return true;

    return (
      element.matches(
        ".cm-editor, .CodeMirror, .katex, .MathJax, .monaco-editor",
      ) || false
    );
  }

  function hasExcludedDescendant(element) {
    return element.querySelector(EXCLUDED_SELECTOR) !== null;
  }

  function restoreTarget(element) {
    const original = processedTargets.get(element);
    if (!original) return;

    element.removeAttribute("data-nlm-rtl-text");
    if (original.hadDir) {
      element.setAttribute("dir", original.dir);
    } else {
      element.removeAttribute("dir");
    }

    if (original.fontProperty) {
      element.style.setProperty(
        ORIGINAL_FONT_PROPERTY,
        original.fontProperty,
        original.fontPropertyPriority,
      );
    } else {
      element.style.removeProperty(ORIGINAL_FONT_PROPERTY);
    }
    processedTargets.delete(element);
  }

  function restoreLocalizedAncestors(element) {
    while (element && element !== document.documentElement) {
      restoreTarget(element);
      element = element.parentElement;
    }
  }

  function restoreLocalizedPath(start, boundary) {
    while (start && start !== boundary) {
      restoreTarget(start);
      start = start.parentElement;
    }
    restoreLocalizedAncestors(boundary);
  }

  function restoreLocalizedSubtree(root) {
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const stack = [root];
    while (stack.length) {
      const element = stack.pop();
      restoreTarget(element);
      for (const child of element.children) {
        stack.push(child);
      }
    }
  }

  function collectTextTarget(textNode, blockCandidates, inlineCandidates) {
    let inlineTarget = null;
    let blockTarget = null;
    let element = textNode.parentElement;

    while (element && element !== document.documentElement) {
      if (isExcluded(element)) {
        restoreLocalizedPath(textNode.parentElement, element);
        return;
      }
      const roles = (element.getAttribute("role") || "").split(/\s+/);
      const hasStructuralRole = roles.some((role) =>
        STRUCTURAL_ROLES.has(role),
      );

      if (!inlineTarget && INLINE_TAGS.has(element.tagName)) {
        inlineTarget = element;
      }

      const isLeafTextDiv =
        element.tagName === "DIV" &&
        element.childElementCount === 0 &&
        !hasStructuralRole;
      if (
        !blockTarget &&
        ((BLOCK_TAGS.has(element.tagName) && !hasStructuralRole) ||
          isLeafTextDiv)
      ) {
        blockTarget = element;
      }

      element = element.parentElement;
    }

    if (blockTarget) {
      let fallbacks = blockCandidates.get(blockTarget);
      if (!fallbacks) {
        fallbacks = new Set();
        blockCandidates.set(blockTarget, fallbacks);
      }
      if (inlineTarget) {
        fallbacks.add(inlineTarget);
        inlineCandidates.add(inlineTarget);
      }
      return;
    }

    if (inlineTarget) inlineCandidates.add(inlineTarget);
  }

  function inspectTextNode(textNode, blockCandidates, inlineCandidates) {
    const data = textNode.data;
    const parent = textNode.parentElement;
    const previousScan = scannedText.get(textNode);

    if (
      previousScan &&
      previousScan.data === data &&
      previousScan.parent === parent
    ) {
      if (previousScan.hasArabic) {
        collectTextTarget(textNode, blockCandidates, inlineCandidates);
      }
      return;
    }

    const hasArabic = hasArabicScript(data);
    scannedText.set(textNode, { data, parent, hasArabic });
    if (hasArabic) {
      collectTextTarget(textNode, blockCandidates, inlineCandidates);
    }
  }

  function inspectAddedNode(node, blockCandidates, inlineCandidates) {
    const stack = [node];
    while (stack.length) {
      const candidate = stack.pop();
      if (candidate.nodeType === Node.TEXT_NODE) {
        inspectTextNode(candidate, blockCandidates, inlineCandidates);
      } else if (candidate.nodeType === Node.ELEMENT_NODE) {
        if (isExcluded(candidate)) {
          restoreLocalizedAncestors(candidate);
          restoreLocalizedSubtree(candidate);
          continue;
        }
        for (const child of candidate.childNodes) {
          stack.push(child);
        }
      } else if (candidate.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
        for (const child of candidate.childNodes) {
          stack.push(child);
        }
      }
    }
  }

  function canLocalize(element, computedStyle) {
    return (
      !/^(inline-)?(flex|grid)$/.test(computedStyle.display) &&
      !/^(none|contents|table|inline-table|table-row|table-cell)$/.test(
        computedStyle.display,
      )
    );
  }

  function stageTarget(element, kind, stagedTargets) {
    if (processedTargets.has(element)) return true;
    if (isExcluded(element) || hasExcludedDescendant(element)) return false;

    const computedStyle = window.getComputedStyle(element);
    if (!canLocalize(element, computedStyle)) return false;
    stagedTargets.push({
      element,
      kind,
      originalFont: computedStyle.fontFamily,
    });
    return true;
  }

  function applyTargets(blockCandidates, inlineCandidates) {
    const stagedTargets = [];
    const fallbackTargets = new Set(inlineCandidates);

    for (const [block, fallbacks] of blockCandidates) {
      if (processedTargets.has(block)) continue;
      if (!stageTarget(block, "block", stagedTargets)) {
        for (const fallback of fallbacks) {
          fallbackTargets.add(fallback);
        }
      }
    }

    for (const inline of fallbackTargets) {
      stageTarget(inline, "inline", stagedTargets);
    }

    // Computed styles are collected before any writes to avoid forced recalculation.
    for (const { element, kind, originalFont } of stagedTargets) {
      processedTargets.set(element, {
        hadDir: element.hasAttribute("dir"),
        dir: element.getAttribute("dir"),
        fontProperty: element.style.getPropertyValue(ORIGINAL_FONT_PROPERTY),
        fontPropertyPriority: element.style.getPropertyPriority(
          ORIGINAL_FONT_PROPERTY,
        ),
      });
      element.style.setProperty(ORIGINAL_FONT_PROPERTY, originalFont);
      element.setAttribute("data-nlm-rtl-text", kind);
      element.setAttribute("dir", "auto");
    }
  }

  function processMutations(records) {
    const blockCandidates = new Map();
    const inlineCandidates = new Set();

    for (const record of records) {
      if (record.type === "characterData") {
        inspectTextNode(record.target, blockCandidates, inlineCandidates);
        continue;
      }
      for (const node of record.addedNodes) {
        inspectAddedNode(node, blockCandidates, inlineCandidates);
      }
    }

    applyTargets(blockCandidates, inlineCandidates);
  }

  const observer = new MutationObserver(processMutations);
  observer.observe(document, {
    childList: true,
    characterData: true,
    subtree: true,
  });

  function scanInitialDocument() {
    const root = document.body || document.documentElement;
    if (!root) return;

    const blockCandidates = new Map();
    const inlineCandidates = new Set();
    for (const child of root.childNodes) {
      inspectAddedNode(child, blockCandidates, inlineCandidates);
    }
    applyTargets(blockCandidates, inlineCandidates);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scanInitialDocument, {
      once: true,
    });
  } else {
    queueMicrotask(scanInitialDocument);
  }
})();
