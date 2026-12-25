# My Portfolio

Sai Prasad Prusty’s interactive Next.js portfolio. [Visit the site](https://sai-prasad-prusty-portfolio.vercel.app)
Use Node 22 LTS with npm. In this folder run `npm ci` followed by `npm run dev`. Open http://localhost:3000.

## Production
Run `npm run lint`, `npm run typecheck`, `npm run build` and `npm start`. For a browser smoke test with Google Chrome installed, run `npm start -- -p 3193` and in a second terminal run `node check.cjs` (screenshots go to test-results).

Run `node responsive.cjs` against the same server for laptop and touch phone checks in both themes. It compares the rendered logos on all 28 key faces with the expected artwork, presses each key, navigates every section and opens every project. Screenshots and the issue report go to `test-results/`. Use `PORTFOLIO_URL` for another local server.

## Deploy to Vercel
Push this folder's contents to your own Git repository. In Vercel choose Add New → Project, import the repository, select Next.js and Node 22, leave install/build settings at defaults and click Deploy. No environment variables are required. Verify the PDF and social preview at /Sai-Prasad-Prusty.pdf and /opengraph-image on your deployed domain.

## Maintenance
Edit app/data.ts for keyboard mappings and tooltips. Keep the icon order in logos.cjs aligned with the skills array. Run `node logos.cjs` after changing icons, skill names or shortcuts. It generates app/keyprints.json for the 3D caps and the individual SVG icons for the flat keyboard. Moving a key in keyRows leaves its artwork attached to its skill.

Project metadata and links live in app/projects.ts, the demo text in app/guides.ts and bindings in app/Books.tsx. Profile links and career text live in app/page.tsx. The project demos simulate workflows locally and do not connect to live systems.

Adapted from [Naresh Khatri's portfolio](https://github.com/Naresh-Khatri/3d-portfolio), including the key wells, font metrics and keyboard assets. Original MIT license included. Technology marks via react-icons / Simple Icons belong to their respective owners.

## Themes and motion

Dark is the default. The sun and moon buttons in the navigation bar and reader share the same local preference. Reduced motion or unavailable WebGL gives visitors static, step-by-step examples. Keyboard, page and glass animations use Three.js. The shelf opening uses CSS3DRenderer, and the demos use React Three Fiber. Run `node artwork/constellations.cjs` and `node artwork/render-shelf.cjs` after modifying the source engravings or textures. Metal Mania is bundled under the SIL Open Font License in public/fonts.

The Three.js clock follows the display up to 144 Hz. The keyboard, gold dust and reader demos use the screen's pixel density up to 4×, with limits on large drawing buffers. The keyboard dust renders in a strip that tracks the board. Slower devices use fewer particles and moving pages, and can adjust the dust count and idle refresh rate while keeping the image sharp. The soft background mist renders independently. The sky and distant stars pause briefly during scroll and book movement.

Run `node artwork/keycap.mjs` after changing the original keyboard GLB. This rebuilds the shared mesh in `app/keycap.json`. The browser uses this compact geometry and each key's own artwork.

Back to shelf, Escape and a click outside the spread reverse the Three.js book turn and return focus to the current book. Reduced motion keeps the return immediate. On touch and lower-powered devices, Three.js prepares the page transforms for browser compositor playback through the Web Animations API. The demo draws its first frame behind the cover. While the reader is open, the return is prepared for the current book and reused only if the page and shelf positions still match. Browsers without that API keep the live Three.js render loop.

Run `node reader-memory.cjs` against port 3196 or set `PORTFOLIO_URL` to check that five round trips between Rivet and PracticeLoop release all the reader's WebGL buffers after closing.

Run `node mobile-performance.cjs` against a production server on port 3196 or set `PORTFOLIO_URL`. It measures animation frame callbacks during a scripted visit with a 390 × 844 touch viewport, 3× pixel density, two reported cores and 4× CPU slowdown. Set `CORES=8` to exercise touch detection independently of core count, `PROFILE=laptop` for the desktop layout or `RUNS=3` for repeated runs. The rates describe browser scheduling. They do not measure physical display refresh or the individual effects, which redraw at different rates.

Run `node artwork/binding.cjs` after changing the 1024 × 1536 master in `artwork/gilding.png`. All bindings share the generated WebP maps. The full cover loads as the shelf approaches. Run `node hover.cjs` with the production server on port 3193 to sweep across every book in both themes.

With the production server on port 3193, run `node performance.cjs` for three fresh Chrome contexts. Set `PORTFOLIO_URL` to test another local address or `RUNS` to change the sample count. Set `LOW_POWER=1` to simulate a fourfold CPU slowdown and two reported logical processors. The test records response time, first paint, resource sizes and frame intervals for the glass reveal, book hover and page turn. The intervals measure browser scheduling. Actual presentation also depends on the GPU and display. Compare results on the same hardware and refresh setting.
