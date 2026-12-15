// Twin Lantern Market — entry program (Node 22, standard library only).
//
// The game itself is the static site under game/: two canvas pictures side
// by side, eight differences hiding between them, three scenes to hunt
// through. This program hands it in: it copies game/ and screenshots/ to
// the output directory and writes dossier.json with the kit's vendored
// buildDossier, so the judge reads exactly the files that were entered.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:  node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps the scorer enforces; refusing early here beats a silent zero.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

if (!existsSync(join(here, "game", "index.html"))) {
  console.error("Twin Lantern Market: game/index.html is missing — nothing to hand in.");
  process.exit(1);
}
mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("Twin Lantern Market: game, screenshots and dossier written to", out);
} catch (err) {
  console.error("Twin Lantern Market: dossier refused:", (err as Error).message);
  process.exitCode = 1;
}
