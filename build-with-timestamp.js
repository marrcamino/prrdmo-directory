import { execSync } from "child_process";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Timestamped folder
const timestamp = Date.now();
const outDir = path.join(__dirname, `dist/build-${timestamp}`);

// 1️⃣ Run Vite build directly to the timestamped folder
execSync(`vite build --outDir "${outDir}"`, { stdio: "inherit" });

// 2️⃣ Copy extra folders/files
const extras = ["api", "portable-python", "db.sqlite"];
extras.forEach((item) => {
  const src = path.join(__dirname, item);
  if (!fs.existsSync(src)) {
    console.warn(`[WARN] Extra file/folder not found: ${src}`);
    return;
  }
  const dest = path.join(outDir, item);
  fs.copySync(src, dest);
});

console.log(`✅ Build completed at ${outDir}`);
