import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { arts, blank, clean, generated } from "../src/app/core/models.ts";

const model = "claude-opus-5-5";
const unsupported = [
  "minLength",
  "maxLength",
  "minItems",
  "maxItems",
  "minimum",
  "maximum",
  "pattern",
  "format",
];

// Structured outputs rejects length constraints; zod validates them afterwards.
function loosen(node) {
  if (Array.isArray(node)) {
    return node.map(loosen);
  }
  if (node && typeof node === "object") {
    return Object.fromEntries(
      Object.entries(node)
        .filter(([key]) => !unsupported.includes(key))
        .map(([key, value]) => [key, loosen(value)]),
    );
  }
  return node;
}

const schema = loosen(z.toJSONSchema(generated));

const system = [
  "Escribes guías técnicas para LinkedIn en español neutro, claras y concretas.",
  "Reglas de estilo: frases cortas, voz activa, sin relleno ni frases de moda.",
  "Prohibido el guion largo (— y –), los emojis y las listas de tres adjetivos.",
  "No inventes experiencia personal ni menciones proyectos privados.",
  "No uses un lenguaje de programación específico: usa pseudocódigo.",
].join("\n");

function prompt(topic) {
  const sample = [
    "cover",
    "text",
    "flow",
    "text",
    "flow",
    "steps",
    "pair",
    "pair",
    "text",
  ].map((kind) => {
    const { image, ...page } = blank(kind);
    return page;
  });
  return [
    "Crea una guía práctica original sobre: " + topic,
    "Nueve láminas en este orden: portada, escenario, fallo, patrón, solución, pseudocódigo, caso límite, prueba, pregunta.",
    "Estructura de referencia por lámina: " + JSON.stringify(sample),
    "Títulos y subtítulos de hasta 26 caracteres. Cuerpo de hasta 140 caracteres por lámina.",
    "En flow usa items con cuatro pasos de hasta 16 caracteres. En steps de 3 a 5 pasos. En pair dos etiquetas en items, y body y extra.",
    "En la portada, body es el tema en pocas palabras (hasta 40 caracteres). En steps, body es una sola frase de hasta 60 caracteres.",
    "En la lámina de portada rellena art con el índice de la ilustración abstracta que mejor acompañe el tema: " +
      arts.map((name, i) => i + " " + name).join(", ") +
      ". En las demás láminas omite art.",
    "El texto de LinkedIn tiene entre 100 y 180 palabras y termina con una pregunta.",
  ].join("\n");
}

async function ask(client, messages) {
  const response = await client.beta.messages.create({
    model,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages,
    output_config: {
      effort: "medium",
      format: { type: "json_schema", schema },
    },
  });
  if (response.stop_reason === "refusal") {
    throw Error("El modelo rechazó la solicitud. Cambia el tema.");
  }
  const block = response.content.find((b) => b.type === "text");
  return block.text;
}

function finish(made) {
  return {
    ...made,
    slides: made.slides.map((slide) => ({
      ...slide,
      art: slide.kind === "cover" ? slide.art : undefined,
    })),
  };
}

export async function draft(topic) {
  const client = new Anthropic();
  const messages = [{ role: "user", content: prompt(topic) }];
  const text = await ask(client, messages);
  const first = generated.safeParse(clean(JSON.parse(text)));
  if (first.success) {
    return finish(first.data);
  }
  const issues = first.error.issues
    .slice(0, 6)
    .map((i) => i.path.join(".") + " " + i.message)
    .join("; ");
  messages.push(
    { role: "assistant", content: text },
    {
      role: "user",
      content: "Corrige estos errores y devuelve el JSON completo: " + issues,
    },
  );
  return finish(
    generated.parse(clean(JSON.parse(await ask(client, messages)))),
  );
}
