import { defineConfig } from "vite";

// `base` is set to "./" so the build works under any GitHub Pages path —
// gh-pages serves repos under /<repo-name>/, but this keeps assets relative
// so it also works when served from the root (preview, custom domain).
export default defineConfig({
  base: "./",
  server: { port: 5173, strictPort: true },
  build: { outDir: "dist", target: "es2022", sourcemap: true },
});
