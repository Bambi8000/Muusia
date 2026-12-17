import { build } from "vite";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// Use the production transforms, including the embedded worker, without
// touching dist or requiring a dev server.
const outDir = await fs.mkdtemp(path.join(os.tmpdir(),"muusia-bench-"));
await build({publicDir:false,build:{outDir,emptyOutDir:false,
  rollupOptions:{input:"tools/benchmark-p42.html"}}});
console.log(path.join(outDir,"tools/benchmark-p42.html"));
