import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  article,
  base,
  documentSchema,
  pad,
  series,
  validate,
} from "../src/app/core/models.ts";

const here = dirname(fileURLToPath(import.meta.url));
export const root = process.env.CONTENT_DIR ?? resolve(here, "../content");
const dirs = {
  articles: join(root, "articles"),
  series: join(root, "series"),
  exports: join(root, "exports"),
};

async function writeJson(file, value) {
  const temp = file + ".tmp";
  await writeFile(temp, JSON.stringify(value, null, 2));
  await rename(temp, file);
}

async function readJson(folder, suffix, schema) {
  await mkdir(folder, { recursive: true });
  const items = [];
  const errors = [];
  for (const name of await readdir(folder)) {
    if (!name.endsWith(suffix)) {
      continue;
    }
    try {
      const raw = JSON.parse(await readFile(join(folder, name), "utf8"));
      items.push(schema.parse(raw));
    } catch {
      errors.push(name);
    }
  }
  return { items, errors };
}

export async function readAll() {
  const found = await readJson(dirs.series, ".serie.json", series);
  const read = await readJson(dirs.articles, ".papel.json", article);
  if (!found.items.some((s) => s.id === base.id)) {
    found.items.push(base);
  }
  return {
    series: found.items.sort((a, b) => a.id - b.id),
    articles: read.items,
    errors: [...found.errors, ...read.errors],
  };
}

export async function saveSeries(value) {
  const parsed = series.parse(value);
  const { series: all } = await readAll();
  const repeated = all.some(
    (s) =>
      s.id !== parsed.id &&
      s.name.toLowerCase() === parsed.name.trim().toLowerCase(),
  );
  if (repeated) {
    throw Error("Ya existe una serie con ese nombre.");
  }
  await mkdir(dirs.series, { recursive: true });
  await writeJson(join(dirs.series, parsed.id + ".serie.json"), parsed);
  return parsed;
}

export async function saveArticle(value) {
  const parsed = article.parse(value);
  const all = await readAll();
  const owner = all.series.find((s) => s.id === parsed.seriesId);
  if (!owner) {
    throw Error("La serie no existe.");
  }
  const repeated = all.articles.some(
    (a) =>
      a.id !== parsed.id &&
      a.seriesId === parsed.seriesId &&
      a.number === parsed.number,
  );
  if (repeated) {
    throw Error("Este número ya existe en la serie.");
  }
  const doc = validate(parsed, owner);
  await mkdir(dirs.articles, { recursive: true });
  await writeJson(join(dirs.articles, parsed.id + ".papel.json"), doc.article);
  return doc.article;
}

function slug(a) {
  const title = a.title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .slice(0, 54);
  return pad(a.number) + "-" + title;
}

export async function saveExport(id, pdf) {
  const { articles } = await readAll();
  const found = articles.find((a) => a.id === id);
  if (!found) {
    throw Error("Guarda el artículo antes de exportar.");
  }
  const folder = join(dirs.exports, slug(found));
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "Carrusel.pdf"), pdf);
  await writeFile(join(folder, "Publicacion.txt"), found.post);
  return folder;
}
