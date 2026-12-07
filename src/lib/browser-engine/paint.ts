import { Box } from "./layout";

export function paintBoxes(
  ctx: CanvasRenderingContext2D,
  boxes: Box[],
  scrollY: number,
  cssW: number,
  cssH: number
) {
  ctx.save();
  ctx.clearRect(0, 0, cssW, cssH);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, cssW, cssH);

  for (const b of boxes) {
    const y = b.y - scrollY;
    if (y + b.h < 0 || y > cssH) continue;

    const bg = b.styles["background-color"];
    if (bg && bg !== "transparent" && !b.text) {
      ctx.fillStyle = bg;
      ctx.fillRect(b.x, y, b.w, b.h);
    }

    if (b.isImage) {
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(b.x, y, b.w, b.h);
      ctx.fillStyle = "#6b7280";
      ctx.font = "12px sans-serif";
      ctx.fillText("image", b.x + 8, y + b.h / 2);
      continue;
    }

    if (b.text) {
      const size = parseFloat(b.styles["font-size"] || "14") || 14;
      const weight = b.styles["font-weight"] || "normal";
      ctx.font = `${weight} ${size}px system-ui,sans-serif`;
      ctx.fillStyle = b.styles.color || "#111";
      ctx.fillText(b.text, b.x, y + size);
      if (b.isLink) {
        ctx.strokeStyle = b.styles.color || "#0563c1";
        ctx.beginPath();
        ctx.moveTo(b.x, y + size + 2);
        ctx.lineTo(b.x + Math.min(b.w, ctx.measureText(b.text).width), y + size + 2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function hitTest(boxes: Box[], x: number, y: number, scrollY: number): Box | null {
  for (let i = boxes.length - 1; i >= 0; i--) {
    const b = boxes[i];
    if (!b.isLink || !b.href) continue;
    const by = b.y - scrollY;
    if (x >= b.x && x <= b.x + b.w && y >= by && y <= by + b.h) return b;
  }
  return null;
}
