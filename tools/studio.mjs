#!/usr/bin/env node
// CLI de Rotativa: lo mismo que hace el estudio, sin abrir el front.
// Toda escritura pasa por server/store.mjs, así que respeta las mismas reglas.
import { readFileSync } from "node:fs";
import { article, fresh, series, validate } from "../src/app/core/models.ts";
import { draft } from "../server/draft.mjs";
import { readAll, root, saveArticle, saveSeries } from "../server/store.mjs";

const [command, ...args] = process.argv.slice(2);

const readInput = (source) =>
  JSON.parse(readFileSync(source === "-" ? 0 : source, "utf8"));

const flag = (name, fallback) => {
  const at = args.indexOf("--" + name);
  return at >= 0 ? args[at + 1] : fallback;
};

const commands = {
  async list() {
    const all = await readAll();
    for (const s of all.series) {
      console.log("Serie " + s.id + ": " + s.name);
      const mine = all.articles
        .filter((a) => a.seriesId === s.id)
        .sort((a, b) => a.number - b.number);
      for (const a of mine) {
        console.log(
          "  " +
            String(a.number).padStart(2, "0") +
            " [" +
            a.status +
            "] " +
            a.title +
            " (" +
            a.id +
            ")",
        );
      }
    }
  },

  async check() {
    const all = await readAll();
    for (const name of all.errors) {
      console.log("INVÁLIDO " + name);
    }
    let invalid = all.errors.length;
    for (const a of all.articles) {
      const owner = all.series.find((s) => s.id === a.seriesId);
      try {
        validate(a, owner);
      } catch (e) {
        invalid++;
        console.log("INVÁLIDO " + a.title + " (" + a.id + "): " + e.message);
      }
    }
    console.log(
      all.articles.length + " artículos, " + all.series.length + " series",
    );
    process.exitCode = invalid ? 1 : 0;
  },

  async template() {
    const all = await readAll();
    const seriesId = Number(flag("serie", 1));
    const owner = all.series.find((s) => s.id === seriesId);
    const next =
      Math.max(
        0,
        ...all.articles
          .filter((a) => a.seriesId === seriesId)
          .map((a) => a.number),
      ) + 1;
    console.log(JSON.stringify(fresh(owner, next), null, 2));
  },

  async article() {
    const saved = await saveArticle(article.parse(readInput(args[0])));
    console.log("Guardado: " + saved.id);
  },

  async series() {
    const saved = await saveSeries(series.parse(readInput(args[0])));
    console.log("Guardada: " + saved.name);
  },

  async draft() {
    const topic = args
      .filter((x, i) => !x.startsWith("--") && !args[i - 1]?.startsWith("--"))
      .join(" ");
    const all = await readAll();
    const seriesId = Number(flag("serie", 1));
    const owner = all.series.find((s) => s.id === seriesId);
    const number =
      Math.max(
        0,
        ...all.articles
          .filter((a) => a.seriesId === seriesId)
          .map((a) => a.number),
      ) + 1;
    const base = fresh(owner, number);
    const made = await draft(topic);
    const saved = await saveArticle({
      ...base,
      ...made,
      slides: made.slides.map((s) => ({ ...s, image: "" })),
    });
    console.log("Borrador guardado: " + saved.id + " en " + root);
  },
};

if (!commands[command]) {
  console.log(
    "Uso: npm run studio -- <list|check|template|article|series|draft> [...]",
  );
  process.exit(1);
}

try {
  await commands[command]();
} catch (e) {
  console.error(
    e?.issues ? "Campo inválido: " + e.issues[0].path.join(".") : e.message,
  );
  process.exit(1);
}
