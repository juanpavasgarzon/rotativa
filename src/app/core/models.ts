import { z } from "zod";
const short = z.string().trim().min(1).max(125);
const color = z.string().regex(/^#[\da-f]{6}$/i);
export const series = z.object({
  id: z.number().int().positive(),
  name: short,
  author: short,
  motto: short,
  accent: color,
  paper: color,
  ink: color,
  alert: color,
  layout: z.enum(["Papel", "Editorial", "Plano"]),
  font: z.enum(["Montserrat", "Georgia", "Arial"]),
});
const page = z.object({
  kind: z.enum(["cover", "text", "flow", "pair", "steps", "photo"]),
  title: z.string().max(140),
  sub: z.string().max(140),
  body: z.string().max(800),
  extra: z.string().max(800),
  items: z.array(z.string().max(150)).max(8),
  art: z.number().int().min(0).max(19).optional(),
  image: z
    .string()
    .max(6000000)
    .regex(/^(?:data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+\/=]+)?$/),
});
export function needsDate(status: string): boolean {
  return status === "Programado" || status === "Planificado";
}

export const article = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: short,
    seriesId: z.number().int().positive(),
    number: z.number().int().min(1).max(9999),
    topic: z.string().max(120),
    post: z.string().max(3000),
    slides: z.array(page).min(1).max(40),
    date: z.union([
      z.literal(""),
      z.iso.datetime({ local: true, precision: -1 }),
    ]),
    status: z.enum([
      "Borrador",
      "Listo",
      "Planificado",
      "Programado",
      "Publicado",
      "Archivado",
    ]),
  })
  .refine((a) => !needsDate(a.status) || a.date.length > 0, "Falta la fecha");
const bodyLimit: Partial<Record<Slide["kind"], number>> = {
  cover: 40,
  steps: 60,
};
const lineLimit = 26;
const textLimit = 140;
const stepLimit = 16;
export const generated = z
  .object({
    title: short,
    topic: short,
    post: z.string().min(1).max(3000),
    slides: z.array(page.omit({ image: true })).length(9),
  })
  .superRefine((g, ctx) => {
    g.slides.forEach((slide, i) => {
      const limit = bodyLimit[slide.kind];
      if (limit && slide.body.length > limit) {
        ctx.addIssue({
          code: "custom",
          path: ["slides", i, "body"],
          message:
            "En " +
            slide.kind +
            ", body es una línea de hasta " +
            limit +
            " caracteres",
        });
      }
    });
  });
export type Series = z.infer<typeof series>;
export type Slide = z.infer<typeof page>;
export type Article = z.infer<typeof article>;
export const documentSchema = z
  .object({ article, series })
  .refine((d) => d.article.seriesId === d.series.id);
export const base: Series = {
  id: 1,
  name: "Sistemas en papel",
  author: "Juan Pavas",
  motto: "Build. Scale. Simplify.",
  accent: "#1549df",
  ink: "#112137",
  paper: "#f9f8f2",
  alert: "#c43c24",
  layout: "Papel",
  font: "Montserrat",
};
export const kinds = {
  cover: "Portada",
  text: "Contenido",
  flow: "Flujo",
  pair: "Comparación",
  steps: "Pasos",
  photo: "Imagen",
};
export const arts = [
  "Origen doble",
  "Dos hacia uno",
  "Corte",
  "Contenedor",
  "Atajo",
  "Red de puntos",
  "Red de bloques",
  "Anillos",
  "Escalera",
  "Cuadrícula",
  "Ciclo",
  "Bifurcación",
  "Capas",
  "Onda",
  "Puente",
  "Fila",
  "Equilibrio",
  "Ventana",
  "Espiral",
  "Intersección",
];
export function artFor(number: number) {
  if (number > 11) {
    return 7 + ((number - 12) % 13);
  }
  const type = number - 1;
  if (type < 4) {
    return type;
  }
  if (type < 6) {
    return 4;
  }
  return type % 2 === 0 ? 5 : 6;
}
export const pad = (v: number) => String(v).padStart(2, "0");
export const blank = (kind: Slide["kind"] = "text", title = ""): Slide => ({
  kind,
  title,
  sub: "",
  body: "",
  extra: "",
  image: "",
  items: {
    cover: ["Entrada", "Proceso", "Salida"],
    flow: ["Inicio", "Acción", "Decisión", "Resultado"],
    pair: ["Caso", "Solución"],
    text: [],
    steps: ["Primer paso", "Segundo paso"],
    photo: [],
  }[kind],
});
export function fresh(s: Series, number: number): Article {
  const slides = [
    blank("cover"),
    blank("text", "El escenario"),
    blank("flow", "El problema"),
    blank("text", "La solución"),
    blank("flow", "El flujo corregido"),
    blank("steps", "Pseudocódigo"),
    blank("pair", "El caso límite"),
    blank("pair", "La prueba"),
    blank("text", "Para debatir"),
  ];
  return {
    id: crypto.randomUUID(),
    title: "",
    topic: "",
    seriesId: s.id,
    number,
    slides,
    post: "",
    date: "",
    status: "Borrador",
  };
}
const longDash = /\s*[\u2013\u2014]\s*/g;
export const clean = <T>(value: T): T =>
  JSON.parse(JSON.stringify(value).replace(longDash, ", "));
function missingContent(slide: Slide) {
  switch (slide.kind) {
    case "photo":
      return !slide.image;
    case "steps":
      return slide.items.length === 0;
    case "flow":
      return slide.items.length !== 4;
    case "pair":
      return !slide.body.trim() || !slide.extra.trim();
    case "text":
      return !slide.body.trim();
    default:
      return false;
  }
}

export function validate(a: Article, s: Series) {
  const parsed = documentSchema.safeParse({ article: a, series: s });
  if (!parsed.success) {
    throw Error(
      "Revisa título, número, fecha y extensión de los campos. " +
        parsed.error.issues[0].path.join("."),
    );
  }
  if (/[\u2013\u2014]/.test(JSON.stringify(parsed.data))) {
    throw Error("Evita los guiones largos: usa comas, puntos o dos puntos.");
  }
  if (a.status !== "Borrador" && a.status !== "Archivado") {
    if (!a.post.trim()) {
      throw Error("Añade el texto de LinkedIn.");
    }
    a.slides.forEach((p, i) => {
      const invalid = !p.title.trim() || missingContent(p);
      if (invalid || p.items.some((x) => !x.trim())) {
        throw Error("Completa la lámina " + (i + 1));
      }
      const body = bodyLimit[p.kind] ?? textLimit;
      const tooLong =
        p.title.length > lineLimit ||
        p.sub.length > lineLimit ||
        p.body.length > body ||
        p.extra.length > textLimit ||
        (p.kind === "flow" && p.items.some((x) => x.length > stepLimit));
      if (tooLong) {
        throw Error("Acorta el texto de la lámina " + (i + 1));
      }
    });
  }
  return parsed.data;
}
