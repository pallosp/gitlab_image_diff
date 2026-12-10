/**
 * GitLab image diff bookmarklet
 *
 * Highlights pixel-level differences in GitLab MR image diffs.
 *
 * Processes the image diffs already on the page, then watches the DOM to catch
 * the ones GitLab renders later. For each image diff it:
 *   - expands the file if it is collapsed
 *   - switches the viewer to 2-up mode
 *   - adds a pixel diff panel: the new image in greyscale, with |new − old|
 *     colour-dodged over it — grey = unchanged, colour = changed
 *
 * Pure CSS compositing, so no canvas or CORS is needed.
 * Install: see README.md.
 */

(function () {
  const PANEL_ATTR = "data-gl-diff-panel";

  function el(tag, css, props) {
    const e = document.createElement(tag);
    e.style.cssText = css;
    return Object.assign(e, props);
  }

  // Clicks each matching visible element at most once.
  // GitLab's rapid diffs header renders both "Show file contents" and "Hide file
  // contents" buttons and hides the inactive one with CSS; both call the same
  // toggle handler. Clicking the hidden one collapses an expanded file, and
  // clicking on every DOM mutation toggles the files forever.
  // Clicking only once also keeps files the user collapses afterwards collapsed.
  const clicked = new WeakSet();
  function clickVisibleOnce(selector) {
    document.querySelectorAll(selector).forEach((e) => {
      if (clicked.has(e) || !e.getClientRects().length) return;
      clicked.add(e);
      e.click();
    });
  }

  function processViewers() {
    // Expand files collapsed by the title-bar chevron
    clickVisibleOnce('button[aria-label="Show file contents"]');

    // Expand files hidden by the "large file" warning
    clickVisibleOnce('[data-testid="expand-button"]');

    // Switch any viewer not in 2-up mode
    document.querySelectorAll(".view-modes-menu li").forEach((li) => {
      if (li.textContent.trim() === "2-up" && !li.classList.contains("active"))
        li.click();
    });

    document.querySelectorAll(".diff-viewer .image").forEach((viewer) => {
      if (viewer.querySelector(`[${PANEL_ATTR}]`)) return;
      const oldImg = viewer.querySelector(".frame.deleted img");
      const newImg = viewer.querySelector(".frame.added img");
      if (oldImg && newImg) injectDiffPanel(viewer, oldImg.src, newImg.src);
    });
  }

  // Debounced, because GitLab renders diff files lazily and re-renders them
  let debTimer;
  new MutationObserver(() => {
    clearTimeout(debTimer);
    debTimer = setTimeout(processViewers, 200);
  }).observe(document.body, { childList: true, subtree: true });

  processViewers();

  function injectDiffPanel(viewer, oldSrc, newSrc) {
    const panel = el(
      "div",
      "padding:10px 12px 14px;background:#0d0d0d;border-top:3px solid #fc6d26;",
    );
    panel.setAttribute(PANEL_ATTR, "");

    const label = el(
      "div",
      "color:#fc6d26;font:700 11px/2.2 monospace;letter-spacing:.05em;margin-bottom:4px;",
      { textContent: "▶ Pixel diff — grey = unchanged · colour = changed" },
    );

    // Layer 1: the new image in low-contrast greyscale, as context.
    // Layer 2: diffGroup, colour-dodged over layer 1. Its filter makes it an
    //   isolated compositing group, so the difference blend computes
    //   |new − old| per pixel inside it before brightness(10) saturate(4)
    //   amplifies the result. color-dodge(grey, 0) leaves unchanged pixels grey;
    //   any difference pushes the grey sharply towards bright colour.
    const stack = el("div", "position:relative;line-height:0;");
    const baseImg = el("img", "display:block;filter:grayscale(1) contrast(0.3);", {
      src: newSrc,
    });
    const diffGroup = el(
      "div",
      "position:absolute;inset:0;filter:brightness(10) saturate(4);mix-blend-mode:color-dodge;",
    );
    const oldImg = el("img", "display:block;", { src: oldSrc });
    const newImg = el(
      "img",
      "position:absolute;top:0;left:0;mix-blend-mode:difference;",
      { src: newSrc },
    );

    diffGroup.append(oldImg, newImg);
    stack.append(baseImg, diffGroup);
    panel.append(label, stack);
    viewer.appendChild(panel);

    // The images may differ in size. Size the stack to the larger one, capped at
    // the panel width, and give each image its share of that width, so both are
    // scaled alike and stay aligned at the top-left corner.
    Promise.all([oldImg.decode(), newImg.decode()]).then(() => {
      const w = Math.max(oldImg.naturalWidth, newImg.naturalWidth);
      const h = Math.max(oldImg.naturalHeight, newImg.naturalHeight);
      const widthPct = (img) => (img.naturalWidth / w) * 100 + "%";
      stack.style.width = `min(100%, ${w}px)`;
      stack.style.aspectRatio = `${w} / ${h}`;
      oldImg.style.width = widthPct(oldImg);
      newImg.style.width = baseImg.style.width = widthPct(newImg);
    }, () => {});
  }
})();
