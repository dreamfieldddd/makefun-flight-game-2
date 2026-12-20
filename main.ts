// Skylark Run II — Storm Courier: submission entrypoint.
// Copies the playable game and its four screenshots into the output
// folder, then emits dossier.json via the vendored make.fun library.
// Screenshots embedded in shots.ts backfill any text-only checkout.
// Nothing here may fail the run: problems are logged, exit stays 0.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SHOTS } from "./shots.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const PLACEHOLDER =
  "<!DOCTYPE html><title>Skylark Run II — Storm Courier</title>" +
  "<p>game files missing from this checkout</p>\n";

const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function listing(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((entry) => !entry.startsWith("."))
    .sort();
}

function copyGame(): void {
  const from = join(root, "game");
  const to = join(out, "game");
  mkdirSync(to, { recursive: true });
  if (existsSync(join(from, "index.html"))) {
    cpSync(from, to, { recursive: true });
    console.log("game staged from game/index.html");
  } else {
    writeFileSync(join(to, "index.html"), PLACEHOLDER);
    console.error("main.ts: game/index.html missing, placeholder written");
  }
}

function copyScreenshots(): string[] {
  const from = join(root, "screenshots");
  const to = join(out, "screenshots");
  mkdirSync(to, { recursive: true });
  if (listing(from).length > 0) cpSync(from, to, { recursive: true });
  // Backfill from the embedded copies so a checkout without binaries
  // still stages the full set.
  for (const name of Object.keys(SHOTS).sort()) {
    const target = join(to, name);
    if (!existsSync(target)) writeFileSync(target, Buffer.from(SHOTS[name], "base64"));
  }
  const names = listing(to);
  console.log(`screenshots staged: ${names.length} (${names.join(", ")})`);
  return names;
}

async function writeDossier(names: string[]): Promise<void> {
  const vendor = join(root, "vendor", "makefun-game.ts");
  if (existsSync(vendor)) {
    const lib = await import("./vendor/makefun-game.ts");
    const dossier: string = lib.buildDossier(out, LIMITS);
    writeFileSync(join(out, "dossier.json"), dossier);
    console.log(`dossier.json written to ${out} (${Buffer.byteLength(dossier)} bytes)`);
    return;
  }
  console.error("main.ts: vendor/makefun-game.ts missing, plain manifest instead");
  const manifest = {
    title: "Skylark Run II — Storm Courier",
    kind: "flight-game",
    game: "game/index.html",
    screenshots: names.map((name) => `screenshots/${name}`),
  };
  writeFileSync(join(out, "dossier.json"), `${JSON.stringify(manifest, null, 2)}\n`);
}

let staged: string[] = [];
try {
  mkdirSync(out, { recursive: true });
  copyGame();
  staged = copyScreenshots();
} catch (err) {
  console.error(`main.ts: staging problem: ${err instanceof Error ? err.message : String(err)}`);
}

try {
  await writeDossier(staged);
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
}
