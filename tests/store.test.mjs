import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

process.env.CONTENT_DIR = await mkdtemp(join(tmpdir(), "rotativa-"));
const { fresh, base, clean } = await import("../src/app/core/models.ts");
const { readAll, saveArticle } = await import("../server/store.mjs");

test("guarda un borrador y lo lee de vuelta", async () => {
  const draft = { ...fresh(base, 1), title: "Prueba" };
  await saveArticle(draft);
  const state = await readAll();
  assert.equal(state.articles.length, 1);
  assert.equal(state.articles[0].title, "Prueba");
});

test("rechaza guiones largos", async () => {
  const draft = { ...fresh(base, 2), title: "Uno — dos" };
  await assert.rejects(saveArticle(draft), /guiones largos/);
});

test("rechaza un número repetido en la serie", async () => {
  const draft = { ...fresh(base, 1), title: "Otro" };
  await assert.rejects(saveArticle(draft), /número ya existe/);
});

test("rechaza una lámina demasiado larga en un artículo listo", async () => {
  const slides = fresh(base, 3).slides.map((slide) => ({
    ...slide,
    title: "Un título que pasa de largo el límite",
    body: "Texto",
    extra: "Texto",
    items: slide.items.length ? slide.items : [],
  }));
  const ready = {
    ...fresh(base, 3),
    title: "Listo",
    post: "Texto",
    status: "Listo",
    slides,
  };
  await assert.rejects(
    saveArticle(ready),
    /Acorta el texto|Completa la lámina/,
  );
});

test("clean reemplaza guiones largos por comas", () => {
  assert.deepEqual(clean({ a: "uno — dos" }), { a: "uno, dos" });
});

test("un cambio sin fecha conserva el borrador hasta que se pueda guardar", async () => {
  const draft = { ...fresh(base, 9), title: "Control de concurrencia" };
  await saveArticle(draft);
  for (const status of ["Planificado", "Programado"]) {
    await assert.rejects(saveArticle({ ...draft, status, date: "" }), /fecha/);
  }
  const state = await readAll();
  const saved = state.articles.find((a) => a.id === draft.id);
  assert.equal(saved.status, "Borrador");
  await saveArticle({ ...saved, status: "Archivado" });
  const updated = await readAll();
  assert.deepEqual(updated.articles.find((a) => a.id === draft.id), {
    ...saved,
    status: "Archivado",
  });
});
