import type { Series } from "../core/models";
export function illustration(
  c: CanvasRenderingContext2D,
  theme: Series,
  art: number,
) {
  const { ink, accent, alert, paper } = theme;
  c.save();
  c.translate(400, 520);
  c.lineWidth = 6;
  c.lineJoin = "round";
  c.lineCap = "round";
  function path(points: number[], color = ink, fill = "") {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let j = 2; j < points.length; j += 2) {
      c.lineTo(points[j], points[j + 1]);
    }
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    c.strokeStyle = color;
    c.stroke();
  }
  function circle(x: number, y: number, r: number, color = ink, bg = paper) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = bg;
    c.fill();
    c.strokeStyle = color;
    c.stroke();
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    color = ink,
    bg = paper,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, 12);
    c.fillStyle = bg;
    c.fill();
    c.strokeStyle = color;
    c.stroke();
  }
  function arrow(x: number, y: number, end: number, color = accent) {
    path([x, y, end, y], color);
    const dx = end > x ? -18 : 18;
    path([end + dx, y - 15, end, y, end + dx, y + 15], color);
  }
  function receipt(x: number, y: number, color: string) {
    const pts = [x, y + 130, x, y, x + 130, y, x + 130, y + 130];
    for (let j = 1; j < 11; j++) {
      pts.push(x + 130 - 13 * j, y + 130 - (j % 2) * 13);
    }
    path(pts, color, color);
    for (let j = 0; j < 3; j++) {
      path(
        [x + 20, y + 25 + j * 19, x + (j === 2 ? 70 : 105), y + 25 + j * 19],
        paper,
      );
    }
    for (let j = 0; j < 9; j++) {
      path([x + 21 + j * 11, y + 87, x + 21 + j * 11, y + 102], paper);
    }
  }
  const drawings: (() => void)[] = [
    () => {
      circle(-215, 0, 86, accent, paper);
      circle(-215, 0, 56, accent, accent);
      circle(-215, 0, 19, paper, paper);
      for (const side of [-1, 1]) {
        const color = side < 0 ? accent : alert;
        path([-126, 0, 0, 0, 0, side * 93], color);
        arrow(0, side * 93, 110, color);
        receipt(142, side * 93 - 65, color);
      }
    },
    () => {
      for (const sign of [-1, 1]) {
        const x = 242 * sign;
        circle(x, -37, 38, ink, ink);
        box(x - 58, 20, 116, 60, ink, ink);
        arrow(sign * 165, 0, sign * 99);
      }
      box(-57, -100, 114, 136, accent, accent);
      box(-76, 22, 152, 50, accent, paper);
      for (const x of [-52, 52]) {
        path([x, 72, x, 104], accent);
      }
      c.fillStyle = paper;
      c.font = "800 40px Montserrat";
      c.textAlign = "center";
      c.fillText("12A", 0, -21);
    },
    () => {
      path([-265, 0, -85, 0, -85, -140, 81, -140, 81, 0, 265, 0], accent);
      c.setLineDash([11, 14]);
      path([-70, 0, 72, 0], alert);
      c.setLineDash([]);
      path([-72, 0, 55, -92], ink);
      for (const x of [-80, 80]) {
        circle(x, 0, 15, ink);
      }
      for (const x of [-260, 260]) {
        circle(x, 0, 32, accent, accent);
      }
      path(
        [-27, 62, -6, 62, -21, 99, 17, 99, -18, 155, -8, 117, -37, 117],
        alert,
        alert,
      );
    },
    () => {
      for (let i = 0; i < 4; i++) {
        circle(-250 + i * 56, -114, 21, accent, accent);
      }
      path([-155, -45, -124, 132, 121, 132, 154, -45], ink);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
          circle(-81 + i * 54, 90 - 55 * j, 20, accent, accent);
        }
      }
      arrow(150, 71, 245);
      circle(285, 71, 21, ink, ink);
    },
    () => {
      for (let i = -1; i <= 1; i++) {
        path([-225, i * 100, -123, i * 100, -123, 0, -60, 0], accent);
        circle(-243, i * 100, 23, accent, accent);
      }
      box(-59, -62, 119, 124, ink);
      path([14, -42, -25, 10, 0, 10, -12, 41, 30, -10, 6, -10], accent, accent);
      arrow(63, 0, 153);
      for (let i = -1; i <= 1; i++) {
        box(175, -25 + i * 60, 125, 50, ink);
        circle(200, i * 60, 5, accent, accent);
      }
    },
    () => {
      const centers = [
        [-225, 0],
        [0, -110],
        [225, 0],
        [0, 110],
      ];
      for (const [x, y] of centers) {
        path([x, y, 0, 0], accent);
      }
      for (const [x, y] of centers) {
        circle(x, y, 32, ink);
      }
      box(-65, -42, 130, 84, accent, accent);
      path([-32, -1, -10, 18, 31, -17], paper);
    },
    () => {
      const centers = [
        [-225, 0],
        [0, -110],
        [225, 0],
        [0, 110],
      ];
      for (const [x, y] of centers) {
        path([x, y, 0, 0], accent);
      }
      for (const [x, y] of centers) {
        box(x - 44, y - 29, 88, 58, ink);
      }
      box(-65, -42, 130, 84, accent, accent);
      path([-32, -1, -10, 18, 31, -17], paper);
    },
    () => {
      circle(0, 0, 190, ink);
      circle(0, 0, 125, accent);
      circle(0, 0, 60, accent, accent);
      circle(190, 0, 14, alert, alert);
    },
    () => {
      for (let i = 0; i < 5; i++) {
        const h = 50 + i * 45;
        box(
          -200 + i * 85,
          110 - h,
          65,
          h,
          i === 4 ? accent : ink,
          i === 4 ? accent : paper,
        );
      }
    },
    () => {
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const hit = i === 1 && j === 1;
          circle(
            -150 + i * 150,
            -110 + j * 110,
            hit ? 38 : 26,
            hit ? accent : ink,
            hit ? accent : paper,
          );
        }
      }
    },
    () => {
      circle(0, 0, 150, accent);
      for (let i = 0; i < 4; i++) {
        const angle = (Math.PI / 2) * i;
        circle(
          Math.cos(angle) * 150,
          Math.sin(angle) * 150,
          22,
          ink,
          i === 0 ? alert : paper,
        );
      }
      path([40, -64, 70, -40, 40, -16], accent);
    },
    () => {
      path([-260, 0, -80, 0], ink);
      for (const y of [-120, 0, 120]) {
        path([-80, 0, 20, y, 180, y], accent);
        circle(215, y, 30, ink, y === 0 ? accent : paper);
      }
      circle(-260, 0, 24, ink, ink);
    },
    () => {
      for (let i = 0; i < 3; i++) {
        box(
          -170 + i * 40,
          90 - i * 95,
          300,
          80,
          i === 2 ? accent : ink,
          i === 2 ? accent : paper,
        );
      }
    },
    () => {
      const wave: number[] = [];
      for (let x = -270; x <= 270; x += 18) {
        wave.push(x, Math.sin(x / 42) * 90);
      }
      path(wave, accent);
      circle(-270, 0, 18, ink, ink);
      circle(270, Math.sin(270 / 42) * 90, 18, alert, alert);
    },
    () => {
      box(-290, -50, 110, 100, ink);
      box(180, -50, 110, 100, ink);
      path([-180, 0, -60, 0], accent);
      path([60, 0, 180, 0], accent);
      c.setLineDash([11, 14]);
      path([-60, 0, 60, 0], alert);
      c.setLineDash([]);
      circle(0, -90, 20, accent, accent);
    },
    () => {
      for (let i = 0; i < 6; i++) {
        box(
          -290 + i * 98,
          -45,
          80,
          90,
          i === 3 ? accent : ink,
          i === 3 ? accent : paper,
        );
      }
      arrow(-290, 110, 290);
    },
    () => {
      path([0, -40, 0, 120], ink);
      path([-60, 120, 60, 120], ink);
      path([-240, -70, 240, -70], accent);
      circle(-200, -125, 46, ink, ink);
      circle(200, -125, 46, accent, accent);
      circle(0, -70, 14, paper, ink);
    },
    () => {
      box(-210, -150, 420, 300, ink);
      path([0, -150, 0, 150], ink);
      path([-210, 0, 210, 0], ink);
      box(20, 20, 170, 110, accent, accent);
      circle(-105, -75, 28, alert, alert);
    },
    () => {
      const spiral: number[] = [];
      for (let t = 0; t <= 5 * Math.PI; t += 0.2) {
        const r = 14 + t * 10;
        spiral.push(Math.cos(t) * r * 1.4, Math.sin(t) * r);
      }
      path(spiral, accent);
      circle(0, 0, 14, ink, ink);
    },
    () => {
      circle(-80, 0, 130, ink);
      circle(80, 0, 130, accent);
      circle(0, 0, 28, alert, alert);
    },
  ];
  drawings[art]?.();
  c.restore();
}
