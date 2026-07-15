import { cp, mkdir, rm } from "node:fs/promises";

const files = ["index.html", "styles.css", "app.js", "favicon.svg"];

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await Promise.all(files.map((file) => cp(file, `dist/${file}`)));
await cp("lib", "dist/lib", { recursive: true });

console.log(`Built ScopeLint: ${files.length} assets and audit engine copied to dist/`);
