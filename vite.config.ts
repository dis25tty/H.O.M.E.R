import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  define: {
    __HOMER_OWNER_EMAIL__: JSON.stringify(
      process.env.VITE_OWNER_EMAIL ||
        (process.env.OWNER_EMAILS || "").split(",")[0]?.trim() ||
        "",
    ),
  },
  build: { outDir: "dist" },
  server: { host: "127.0.0.1" },
});
