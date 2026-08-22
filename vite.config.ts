import path from "node:path"
import { fileURLToPath } from "node:url"
import fs from "node:fs"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import type { IncomingMessage, ServerResponse } from "node:http"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function isSpaPath(url: string | undefined) {
  const pathname = (url ?? "").split("?")[0]
  if (!pathname || pathname === "/index.html") return false
  if (pathname.startsWith("/api") || pathname.startsWith("/@") || pathname.startsWith("/src") || pathname.startsWith("/node_modules")) {
    return false
  }
  const ext = path.posix.extname(pathname)
  return !ext
}

/** Serve index.html for /login, /help, /reports/:id, etc. */
function spaHistoryFallback(): Plugin {
  const handle = (req: IncomingMessage, _res: ServerResponse, next: () => void) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      next()
      return
    }
    if (isSpaPath(req.url)) {
      req.url = "/index.html"
    }
    next()
  }

  return {
    name: "spa-history-fallback",
    configureServer(server) {
      return () => {
        server.middlewares.use(handle)
      }
    },
    configurePreviewServer(server) {
      return () => {
        server.middlewares.use(handle)
      }
    },
  }
}

/** GitHub Pages: unknown paths are served as 404.html. Use the SPA shell. */
function spaFallback404(): Plugin {
  return {
    name: "spa-fallback-404",
    apply: "build",
    writeBundle(options) {
      const dir = options.dir ?? path.resolve(__dirname, "dist")
      const index = path.join(dir, "index.html")
      if (fs.existsSync(index)) {
        fs.copyFileSync(index, path.join(dir, "404.html"))
      }
    },
  }
}

export default defineConfig({
  appType: "spa",
  plugins: [react(), tailwindcss(), spaHistoryFallback(), spaFallback404()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api/v1": {
        target: "https://dev.biffle.ai",
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
  },
})
