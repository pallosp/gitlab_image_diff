# GitLab Image Diff — Bookmarklet

Highlights pixel-level differences in GitLab MR image diffs. Works on any GitLab
instance.

## Installation

Create a new bookmark in your browser with the URL below (paste it into the URL
field directly, dragging doesn't work from Markdown):

```text
javascript:(function%20()%20%7B%20const%20PANEL_ATTR%20%3D%20%22data-gl-diff-panel%22%3B%20function%20el(tag%2C%20css%2C%20props)%20%7B%20const%20e%20%3D%20document.createElement(tag)%3B%20e.style.cssText%20%3D%20css%3B%20return%20Object.assign(e%2C%20props)%3B%20%7D%20const%20clicked%20%3D%20new%20WeakSet()%3B%20function%20clickVisibleOnce(selector)%20%7B%20document.querySelectorAll(selector).forEach((e)%20%3D%3E%20%7B%20if%20(clicked.has(e)%20%7C%7C%20!e.getClientRects().length)%20return%3B%20clicked.add(e)%3B%20e.click()%3B%20%7D)%3B%20%7D%20function%20processViewers()%20%7B%20clickVisibleOnce('button%5Baria-label%3D%22Show%20file%20contents%22%5D')%3B%20clickVisibleOnce('%5Bdata-testid%3D%22expand-button%22%5D')%3B%20document.querySelectorAll(%22.view-modes-menu%20li%22).forEach((li)%20%3D%3E%20%7B%20if%20(li.textContent.trim()%20%3D%3D%3D%20%222-up%22%20%26%26%20!li.classList.contains(%22active%22))%20li.click()%3B%20%7D)%3B%20document.querySelectorAll(%22.diff-viewer%20.image%22).forEach((viewer)%20%3D%3E%20%7B%20if%20(viewer.querySelector(%60%5B%24%7BPANEL_ATTR%7D%5D%60))%20return%3B%20const%20oldImg%20%3D%20viewer.querySelector(%22.frame.deleted%20img%22)%3B%20const%20newImg%20%3D%20viewer.querySelector(%22.frame.added%20img%22)%3B%20if%20(oldImg%20%26%26%20newImg)%20injectDiffPanel(viewer%2C%20oldImg.src%2C%20newImg.src)%3B%20%7D)%3B%20%7D%20let%20debTimer%3B%20new%20MutationObserver(()%20%3D%3E%20%7B%20clearTimeout(debTimer)%3B%20debTimer%20%3D%20setTimeout(processViewers%2C%20200)%3B%20%7D).observe(document.body%2C%20%7B%20childList%3A%20true%2C%20subtree%3A%20true%20%7D)%3B%20processViewers()%3B%20function%20injectDiffPanel(viewer%2C%20oldSrc%2C%20newSrc)%20%7B%20const%20panel%20%3D%20el(%20%22div%22%2C%20%22padding%3A10px%2012px%2014px%3Bbackground%3A%230d0d0d%3Bborder-top%3A3px%20solid%20%23fc6d26%3B%22%2C%20)%3B%20panel.setAttribute(PANEL_ATTR%2C%20%22%22)%3B%20const%20label%20%3D%20el(%20%22div%22%2C%20%22color%3A%23fc6d26%3Bfont%3A700%2011px%2F2.2%20monospace%3Bletter-spacing%3A.05em%3Bmargin-bottom%3A4px%3B%22%2C%20%7B%20textContent%3A%20%22%E2%96%B6%20Pixel%20diff%20%E2%80%94%20grey%20%3D%20unchanged%20%C2%B7%20colour%20%3D%20changed%22%20%7D%2C%20)%3B%20const%20stack%20%3D%20el(%22div%22%2C%20%22position%3Arelative%3Bline-height%3A0%3B%22)%3B%20const%20baseImg%20%3D%20el(%22img%22%2C%20%22display%3Ablock%3Bfilter%3Agrayscale(1)%20contrast(0.3)%3B%22%2C%20%7B%20src%3A%20newSrc%2C%20%7D)%3B%20const%20diffGroup%20%3D%20el(%20%22div%22%2C%20%22position%3Aabsolute%3Binset%3A0%3Bfilter%3Abrightness(10)%20saturate(4)%3Bmix-blend-mode%3Acolor-dodge%3B%22%2C%20)%3B%20const%20oldImg%20%3D%20el(%22img%22%2C%20%22display%3Ablock%3B%22%2C%20%7B%20src%3A%20oldSrc%20%7D)%3B%20const%20newImg%20%3D%20el(%20%22img%22%2C%20%22position%3Aabsolute%3Btop%3A0%3Bleft%3A0%3Bmix-blend-mode%3Adifference%3B%22%2C%20%7B%20src%3A%20newSrc%20%7D%2C%20)%3B%20diffGroup.append(oldImg%2C%20newImg)%3B%20stack.append(baseImg%2C%20diffGroup)%3B%20panel.append(label%2C%20stack)%3B%20viewer.appendChild(panel)%3B%20Promise.all(%5BoldImg.decode()%2C%20newImg.decode()%5D).then(()%20%3D%3E%20%7B%20const%20w%20%3D%20Math.max(oldImg.naturalWidth%2C%20newImg.naturalWidth)%3B%20const%20h%20%3D%20Math.max(oldImg.naturalHeight%2C%20newImg.naturalHeight)%3B%20const%20widthPct%20%3D%20(img)%20%3D%3E%20(img.naturalWidth%20%2F%20w)%20*%20100%20%2B%20%22%25%22%3B%20stack.style.width%20%3D%20%60min(100%25%2C%20%24%7Bw%7Dpx)%60%3B%20stack.style.aspectRatio%20%3D%20%60%24%7Bw%7D%20%2F%20%24%7Bh%7D%60%3B%20oldImg.style.width%20%3D%20widthPct(oldImg)%3B%20newImg.style.width%20%3D%20baseImg.style.width%20%3D%20widthPct(newImg)%3B%20%7D%2C%20()%20%3D%3E%20%7B%7D)%3B%20%7D%20%7D)()%3B
```

## Usage

1. Open a GitLab MR and go to the **Changes** tab.
2. Click **GL Image Diff** in your bookmarks bar.
3. A pixel diff panel appears beneath each image diff as you scroll. The
   bookmarklet observes the DOM and injects panels the moment each file is
   rendered by GitLab's virtual scrolling.

**Reading the diff:** The panel shows the new screenshot in greyscale as
context. Changed pixels glow in colour on top. Grey = unchanged, colour =
changed.

## Regenerating the URL from source

After editing `gitlab-image-diff.js`, run

```bash
node -e "
const src = require('fs').readFileSync('./gitlab-image-diff.js', 'utf8');
const min = src
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\/\/[^\n]*/g, '')
  .replace(/\s+/g, ' ')
  .trim();
process.stdout.write('javascript:' + encodeURIComponent(min) + '\n');
"
```

Paste the output into the **Installation** section above.

## How the diff rendering works

Pure CSS compositing, so no canvas or CORS is needed.

**Layer 1** — base: the new image with `filter: grayscale(1) contrast(0.3)`

**Layer 2** — diff group, composited onto layer 1 with
`mix-blend-mode: color-dodge`:

- Inside the group: old image (normal) + new image with
  `mix-blend-mode: difference` → `|new − old|` per pixel
- `filter: brightness(10) saturate(4)` amplifies the result; the filter also
  isolates the group, so the difference is computed before it is amplified
- `color-dodge(base, 0) = base` → unchanged pixels (diff = 0) leave the grey
  untouched
- `color-dodge(base, diff) = base / (1 − diff)` → non-linear: even a small diff
  value pushes the result sharply toward white, making changed pixels clearly
  visible as bright coloured spots
