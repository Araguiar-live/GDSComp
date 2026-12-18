import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * Render publishes `dist` at the repo root. The Ease & Co. static build
 * lands in `bakery-dist`; copy that site into every folder Render might publish.
 */
const bakeryDist = resolve("bakery-dist");
const bakeryIndex = join(bakeryDist, "index.html");

if (!existsSync(bakeryIndex)) {
  console.error("Ease & Co. static build is missing index.html.");
  console.error(`Expected: ${bakeryIndex}`);
  process.exit(1);
}

const publishRoots = [resolve("dist"), resolve("build")];
const dests = [...publishRoots];

if (existsSync(resolve(".output"))) dests.push(resolve(".output"));
if (existsSync(resolve(".output/public"))) dests.push(resolve(".output/public"));

for (const dest of dests) {
  mkdirSync(dest, { recursive: true });
  if (publishRoots.includes(dest)) {
    rmSync(dest, { recursive: true, force: true });
    mkdirSync(dest, { recursive: true });
  }
  cpSync(bakeryDist, dest, { recursive: true });
  if (!existsSync(join(dest, "index.html"))) {
    console.error(`Publish directory is missing index.html: ${dest}`);
    process.exit(1);
  }
  console.log(`Render static site: ${bakeryDist} → ${dest}`);
}
