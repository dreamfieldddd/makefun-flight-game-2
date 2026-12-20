// Skylark Run II hand-in entrypoint (Node standard library only).
// Stages game/ plus screenshots/ into the output directory and writes
// dossier.json through the vendored make.fun game library when present.
// Embedded base64 screenshots in shots.ts cover text-only checkouts.
// Every failure is logged, never thrown: the exit code stays 0.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SHOTS } from "./shots.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const FALLBACK_PAGE =
  "<!DOCTYPE html><title>Skylark Run II — Storm Courier</title>" +
  "<p>game files missing from this checkout</p>\n";

function visibleNames(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => !name.startsWith(".")).sort();
}

function stageGame(): void {
  const source = join(here, "game");
  const target = join(dest, "game");
  mkdirSync(target, { recursive: true });
  if (existsSync(join(source, "index.html"))) {
    cpSync(source, target, { recursive: true });
  } else {
    writeFileSync(join(target, "index.html"), FALLBACK_PAGE);
    console.error("main.ts: game/index.html missing, wrote a placeholder page");
  }
}

function stageScreenshots(): string[] {
  const source = join(here, "screenshots");
  const target = join(dest, "screenshots");
  mkdirSync(target, { recursive: true });
  if (visibleNames(source).length > 0) {
    cpSync(source, target, { recursive: true });
  }
  for (const name of Object.keys(SHOTS).sort()) {
    const file = join(target, name);
    if (!existsSync(file)) {
      writeFileSync(file, Buffer.from(SHOTS[name], "base64"));
    }
  }
  const staged = visibleNames(target);
  console.log(`screenshots staged: ${staged.length} (${staged.join(", ")})`);
  return staged;
}

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

async function emitDossier(staged: string[]): Promise<void> {
  if (existsSync(join(here, "vendor", "makefun-game.ts"))) {
    const lib = await import("./vendor/makefun-game.ts");
    const dossier = lib.buildDossier(dest, CAPS);
    writeFileSync(join(dest, "dossier.json"), dossier);
    console.log(`dossier.json written to ${dest} (${Buffer.byteLength(dossier)} bytes)`);
    return;
  }
  console.error("main.ts: vendor/makefun-game.ts missing, writing a plain manifest");
  const manifest = {
    title: "Skylark Run II — Storm Courier",
    kind: "flight-game",
    game: "game/index.html",
    screenshots: staged.map((name) => `screenshots/${name}`),
  };
  writeFileSync(join(dest, "dossier.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`manifest dossier.json written to ${dest}`);
}

let staged: string[] = [];
try {
  mkdirSync(dest, { recursive: true });
  stageGame();
  staged = stageScreenshots();
} catch (err) {
  console.error(`main.ts: staging problem: ${err instanceof Error ? err.message : String(err)}`);
}

try {
  await emitDossier(staged);
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
}
