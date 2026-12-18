import { artFor, pad, type Article, type Series } from "../core/models";
import { illustration } from "./art";
export async function paint(
  el: HTMLCanvasElement,
  a: Article,
  s: Series,
  index: number,
) {
  const p = a.slides[index];
  const c = el.getContext("2d")!;
  el.width = 1080;
  el.height = 1350;
  c.scale(1.35, 1.35);
  const { accent: b, ink: w, paper: n, alert: r } = s;
  let warning = false;
  c.fillStyle = n;
  c.fillRect(0, 0, 800, 1000);
  const font = (sz: number, wt: number) =>
    (c.font = wt + " " + sz + "px " + s.font);
  function text(
    x: number,
    y: number,
    v: string,
    sz = 28,
    col = w,
    wt = 700,
    max = 696,
    center = false,
  ) {
    font(sz, wt);
    while (c.measureText(v).width > max && sz > 14) {
      font(--sz, wt);
    }
    if (sz < 18) {
      warning = true;
    }
    c.fillStyle = col;
    c.textAlign = center ? "center" : "left";
    c.fillText(v, x, y, max);
  }
  function para(y: number, v: string, sz: number, h: number, wt = 500) {
    let lines: string[] = [];
    do {
      font(sz, wt);
      lines = [];
      for (const paragraph of v.split("\n")) {
        let l = "";
        for (const word of paragraph.split(" ")) {
          const next = (l + " " + word).trim();
          if (l && c.measureText(next).width > 692) {
            lines.push(l);
            l = word;
          } else l = next;
        }
        lines.push(l);
      }
      if (lines.length * sz * 1.32 <= h || sz <= 18) {
        break;
      }
      sz--;
    } while (true);
    if (lines.length * sz * 1.32 > h) {
      warning = true;
    }
    lines
      .slice(0, Math.floor(h / (sz * 1.32)))
      .forEach((l, i) => text(52, y + i * sz * 1.32, l, sz, w, wt));
  }
  function line(
    x: number,
    y: number,
    u: number,
    v: number,
    color = w,
    width = 2,
  ) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  if (s.layout === "Plano") {
    c.globalAlpha = 0.15;
    c.fillStyle = b;
    for (let i = 0; i < 800; i += 24) {
      for (let j = 0; j < 1000; j += 24) {
        c.fillRect(i, j, 2, 2);
      }
    }
    c.globalAlpha = 1;
  }
  if (s.layout === "Editorial") {
    c.fillStyle = b;
    c.fillRect(0, 0, 17, 1000);
    line(52, 90, 748, 90, b, 8);
  } else {
    for (let k = 0; k < 3; k++) {
      line(54 + k * 11, 65, 65 + k * 11, 43, b, 6);
    }
    line(52, 90, 748, 90);
  }
  text(
    s.layout === "Editorial" ? 52 : 108,
    62,
    s.name.toUpperCase(),
    19,
    w,
    850,
    465,
  );
  text(595, 62, "SERIE   /   " + pad(a.number), 19, b, 700, 155);
  line(52, 914, 748, 914);
  text(52, 962, s.author, 24, w, 850, 236);
  text(305, 960, s.motto, 19, w, 700, 332);
  text(660, 960, pad(index + 1) + " / " + pad(a.slides.length), 19, b, 700, 90);
  const cover = p.kind === "cover";
  text(
    48,
    187,
    p.title || (cover ? a.title : "") || "Título",
    cover ? 84 : 54,
    w,
    850,
  );
  text(48, cover ? 278 : 249, p.sub, cover ? 84 : 54, b, 850);
  if (cover) {
    illustration(c, s, p.art ?? artFor(a.number));
    p.items
      .slice(0, 3)
      .forEach((l, j) => text(160 + j * 240, 759, l, 22, w, 700, 205, true));
    text(52, 855, p.body || a.topic, 34, b, 800);
  } else if (p.kind === "text") {
    para(369, p.body, 42, 550);
  } else if (p.kind === "pair") {
    for (const j of [0, 1]) {
      text(52, 334 + 290 * j, (p.items[j] || "").toUpperCase(), 24, j ? b : r);
      para(400 + 290 * j, j ? p.extra : p.body, 33, 222);
    }
    line(52, 565, 748, 565);
  } else if (p.kind === "steps") {
    const gap = Math.min(106, 525 / Math.max(1, p.items.length));
    p.items.forEach((v, i) => {
      line(52, 306 + i * gap, 748, 306 + i * gap);
      text(52, 350 + i * gap, pad(i + 1), 23, b);
      text(116, 350 + i * gap, v, 28, w, 600, 630);
    });
    text(52, 870, p.body, 22, b);
  } else if (p.kind === "flow") {
    const end = index === 2 ? r : b;
    [0, 1, 2, 3].forEach((j) => {
      const x = [52, 460, 460, 52][j],
        y = j < 2 ? 328 : 525;
      c.fillStyle = j === 3 ? end : w;
      c.fillRect(x, y, 288, 110);
      text(x + 144, y + 66, p.items[j] ?? "", 31, n, 700, 257, true);
    });
    for (const [x, y, u, v] of [
      [354, 383, 444, 383],
      [604, 451, 604, 510],
      [445, 580, 355, 580],
    ]) {
      const angle = Math.atan2(v - y, u - x),
        color = y === 580 ? end : b;
      line(x, y, u, v, color, 5);
      for (const f of [-0.65, 0.65]) {
        line(
          u,
          v,
          u - 19 * Math.cos(angle + f),
          v - 19 * Math.sin(angle + f),
          color,
          5,
        );
      }
    }
    para(721, p.body, 30, 188);
  } else if (p.image) {
    const img = new Image();
    img.src = p.image;
    await img.decode();
    const k = Math.min(694 / img.width, 440 / img.height);
    c.drawImage(
      img,
      400 - (img.width * k) / 2,
      517 - (img.height * k) / 2,
      img.width * k,
      img.height * k,
    );
    para(790, p.body, 26, 122);
  }
  return warning;
}
