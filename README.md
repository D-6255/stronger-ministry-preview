# Stronger Ministry

Run `npm run build`, then `npm start` and open [http://127.0.0.1:4128/](http://127.0.0.1:4128/) to preview the site at the same root path as production. You can also open [dist/index.html](dist/index.html) directly for a quick look with JavaScript enabled.

## Publishing on GitHub Pages

The site targets [https://www.strongerministry.com/](https://www.strongerministry.com/). Publish the **contents of [dist/](dist/)** at the root of the GitHub Pages publishing source, with `index.html`, `CNAME` and the hidden `.nojekyll` file side by side. The build creates both Pages files and keeps them in place during cleanup. `CNAME` contains only `www.strongerministry.com`. The domain is configured in [src/paths.mjs](src/paths.mjs).

The six public pages use the custom domain for canonical and Open Graph URLs. `robots.txt` allows crawling from `/` and points to `/sitemap.xml`. The 404 page and three static redirects are marked `noindex`. The old paths `/coopers-story-1/` and `/donate-page/` redirect to `/good-news/` and `/donate/`. The `/contact/` redirect opens the Connect Today form at `/#email-cooper`.

## Notes for Noah and Cooper

- The six supplied Wix pages and 23 original image files stay in `source/`. The build checks every file in the image inventory and uses 19 unique pictures plus the ministry logo. Three photo files have identical copies. The public folder includes optimized versions, local fonts and their licenses.
- Both forms validate the fields and prepare an email addressed to `cooper@strongerministry.com`. The visitor reviews and sends it in their mail app. A copyable draft stays on screen if the app fails to open. Long messages use copy and paste so an email link cannot truncate them. The site has no lead database or automatic delivery.
- Five recordings play on the page when hosted. The first sermon, *Stronger Ministries*, opens on YouTube because YouTube would not play it embedded. When opening the site directly from disk, every recording opens on YouTube. The media cards retain local photos underneath the YouTube thumbnails.
- The supplied YouTube channel `https://www.youtube.com/@roopercoy` returned 404. The YouTube icons lead to Cooper’s recordings on the Media page. To change that destination, edit `videoLibrary` in `src/layout.mjs` and rebuild. The two TikTok addresses reflect the different links on the original Media page and footer.
- The Good News page preserves the supplied John 3:16 wording, including “he gave only Son.” Cooper may want to review that phrase. The Donate page retains the prayer request and collects no payments.

## Local workflow

The project uses Node.js 22 or later. On another machine, use `npm ci` with the original `source/` directory present. Browser checks require the Playwright Chromium and WebKit browsers.

| Command | Purpose |
| --- | --- |
| `npm run source` | Recreate the local text and photo inventory from the supplied Wix files. |
| `npm run build` | Regenerate `dist/` from `src/`, the originals and installed fonts. |
| `npm start` | Serve the built files on the local loopback address, port 4128. |
| `npm test` | Check the supplied content and routes, root paths, canonical metadata, sitemap and GitHub Pages files. |
| `npm run test:e2e` | Verify every built file over local HTTP, then check navigation, responsive layouts, motion, keyboard and touch controls, drafts, social links and playback. Third-party link checks require internet access. |

Browser results are in [qa/browser-report.json](qa/browser-report.json). The [desktop](qa/shots/live-motion-1440.jpg) and [phone](qa/shots/live-motion-390.jpg) captures show the opening screen. Browser tests intercept every draft email without sending anything.

