import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { draft } from "./draft.mjs";
import {
  readAll,
  root,
  saveArticle,
  saveExport,
  saveSeries,
} from "./store.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, "../dist/browser");
const port = Number(process.env.PORT ?? 4180);
const limit = 64 * 1024 * 1024;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

async function body(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) {
      throw Error("El archivo es demasiado grande.");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function send(res, status, payload) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(payload));
}

async function api(req, res, parts) {
  const [, resource, id, action] = parts;
  if (req.method === "GET" && resource === "state") {
    return send(res, 200, await readAll());
  }
  if (req.method === "PUT" && resource === "articles") {
    const saved = await saveArticle(JSON.parse(await body(req)));
    return send(res, 200, saved);
  }
  if (req.method === "PUT" && resource === "series") {
    return send(res, 200, await saveSeries(JSON.parse(await body(req))));
  }
  if (req.method === "POST" && resource === "articles" && action === "pdf") {
    const folder = await saveExport(id, await body(req));
    return send(res, 200, { folder });
  }
  if (req.method === "POST" && resource === "draft") {
    const { topic } = JSON.parse(await body(req));
    return send(res, 200, await draft(String(topic)));
  }
  return send(res, 404, { error: "No existe." });
}

async function files(req, res) {
  const url = new URL(req.url, "http://localhost");
  let file = join(dist, decodeURIComponent(url.pathname));
  if (!file.startsWith(dist)) {
    return send(res, 403, { error: "Prohibido." });
  }
  const found = await stat(file).catch(() => null);
  if (!found?.isFile()) {
    file = join(dist, "index.html");
  }
  res.writeHead(200, { "content-type": types[extname(file)] ?? "text/plain" });
  createReadStream(file).pipe(res);
}

createServer(async (req, res) => {
  try {
    const parts = new URL(req.url, "http://localhost").pathname.split("/");
    if (parts[1] === "api") {
      return await api(req, res, parts.slice(1));
    }
    return await files(req, res);
  } catch (e) {
    const status = e?.name === "ZodError" ? 422 : 400;
    const noKey =
      e?.name === "Error" && /credential|api.?key|auth/i.test(e.message);
    let message = "Error inesperado.";
    if (noKey) {
      message = "Falta ANTHROPIC_API_KEY en el archivo .env.";
    } else if (e?.issues) {
      message = "Campo inválido: " + e.issues[0].path.join(".");
    } else if (e instanceof Error) {
      message = e.message;
    }
    send(res, status, { error: message });
  }
}).listen(port, process.env.HOST ?? "127.0.0.1", () => {
  console.log("Rotativa en http://127.0.0.1:" + port + " · contenido: " + root);
});
