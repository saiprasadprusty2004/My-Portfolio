# My Portfolio

Sai Prasad Prusty’s interactive Next.js portfolio. [Visit the site](https://sai-prasad-prusty-portfolio.vercel.app)
Use Node 22 LTS with npm. In this folder run `npm ci` followed by `npm run dev`. Open http://localhost:3000.

## Production
Run `npm run lint`, `npm run typecheck`, `npm run build` and `npm start`. For a browser smoke test with Google Chrome installed, run `npm start -- -p 3179` and in a second terminal run `node check.cjs` (screenshots go to test-results).

## Deploy to Vercel
Push this folder's contents to your own Git repository. In Vercel choose Add New → Project, import the repository, select Next.js and Node 22, leave install/build settings at defaults and click Deploy. No environment variables are required. Verify the PDF and social preview at /Sai-Prasad-Prusty.pdf and /opengraph-image on your deployed domain.

## Maintenance
Edit app/data.ts for keyboard mappings, tooltips and projects. Keep the icon order in logos.cjs aligned and run node logos.cjs after icon changes. Profile links and career text live in app/page.tsx. The project demos simulate workflows locally and do not connect to live systems.

Adapted from [Naresh Khatri's portfolio](https://github.com/Naresh-Khatri/3d-portfolio), including the Chibi keyboard scene, key wells, counter model, font metrics and keyboard assets. Original MIT license included. Technology marks via react-icons / Simple Icons belong to their respective owners.



