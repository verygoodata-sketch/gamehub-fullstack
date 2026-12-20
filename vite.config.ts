import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    esbuild: { jsx: "automatic" },
    define: {
      "process.env.NEXT_PUBLIC_API_URL": JSON.stringify(env.VITE_API_URL || "/api"),
    },
    server: {
      proxy: {
        "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
      },
    },
  };
});
