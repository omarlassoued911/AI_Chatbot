# EVOLVE

EVOLVE is the interactive exhibit that will be embedded in the museum website. That website is still in development. This repository does not contain real museum game ids, a production museum URL, or a finished progression map.

```bash
npm install
npm run dev
npm test
npm run lint
npm run typecheck
npm run build
```

`npm run dev` serves the app at `http://127.0.0.1:5173/`. The development museum simulator is a separate page at `http://127.0.0.1:5173/simulator.html`. It embeds EVOLVE in an iframe and sends placeholder progress messages. It is not the museum, and the production build does not include it.

The message protocol, the placeholder game map, and the values the museum team still has to confirm are in [docs/museum-integration.md](docs/museum-integration.md).
