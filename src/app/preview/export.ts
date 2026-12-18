import type { Series, Article } from "../core/models";
import { paint } from "./draw";
export async function pdf(a: Article, s: Series) {
  const { jsPDF } = await import("jspdf");
  await document.fonts.ready;
  const doc = new jsPDF({ unit: "pt", format: [800, 1000], compress: true });
  doc.setProperties({ title: a.title, author: s.author });
  const canvas = document.createElement("canvas");
  for (let i = 0; i < a.slides.length; i++) {
    if (await paint(canvas, a, s, i)) {
      throw Error(
        "Acorta el contenido de la lámina " +
          (i + 1) +
          " para que sea legible.",
      );
    }
    if (i) {
      doc.addPage();
    }
    doc.addImage(canvas, "PNG", 0, 0, 800, 1000, undefined, "FAST");
  }
  return doc.output("blob");
}
