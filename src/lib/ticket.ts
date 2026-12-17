import qrcode from "qrcode-generator";
import { brand, listaPage } from "@/content/site";

const W = 1080;
const H = 1350;

/** Las familias de next/font tienen nombre generado: se leen de su variable CSS. */
function family(variable: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || "sans-serif";
}

function color(variable: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Parte el texto en líneas que quepan en `max` y devuelve cuántas usó. */
function wrap(ctx: CanvasRenderingContext2D, text: string, y: number, max: number, lineHeight: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y + i * lineHeight, max));
  return lines.length;
}

/** Tarjeta de invitación (PNG 1080×1350, formato de publicación vertical) con QR. */
export async function drawTicket({ store, code, url }: { store: string; code: string; url: string }): Promise<string> {
  const { card } = listaPage.done;
  const display = family("--font-fredoka");
  const body = family("--font-manrope");
  const ink = color("--color-neutral-900");
  const blue = color("--color-primary-500");
  const coral = color("--color-coral");
  const white = color("--color-white");

  const [logo] = await Promise.all([
    loadImage(brand.logo.color.src),
    document.fonts.load(`500 60px ${display}`),
    document.fonts.load(`600 60px ${display}`),
    document.fonts.load(`500 32px ${body}`),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = blue;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.roundRect(48, 48, W - 96, H - 96, 56);
  ctx.fill();

  const logoW = 300;
  ctx.drawImage(logo, (W - logoW) / 2, 104, logoW, (logoW * logo.height) / logo.width);

  ctx.textAlign = "center";
  ctx.fillStyle = ink;
  ctx.font = `500 58px ${display}`;
  ctx.fillText(store, W / 2, 288, W - 200);
  ctx.fillStyle = color("--color-neutral-800");
  ctx.font = `500 34px ${body}`;
  ctx.fillText(card.invites, W / 2, 340);

  // QR con módulos enteros para que no salga borroso
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  const count = qr.getModuleCount();
  const cell = Math.floor(500 / count);
  const size = cell * count;
  const left = Math.round((W - size) / 2);
  const top = 390 + Math.round((500 - size) / 2);
  ctx.fillStyle = ink;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(left + c * cell, top + r * cell, cell, cell);
    }
  }

  ctx.fillStyle = color("--color-neutral-700");
  ctx.font = `500 30px ${body}`;
  ctx.fillText(card.scan, W / 2, 952);
  ctx.fillStyle = blue;
  ctx.font = `600 96px ${display}`;
  ctx.fillText(code.split("").join(" "), W / 2, 1052);

  ctx.fillStyle = coral;
  ctx.font = `600 50px ${display}`;
  wrap(ctx, card.gift, 1142, W - 200, 60);

  ctx.fillStyle = color("--color-neutral-700");
  ctx.font = `500 28px ${body}`;
  ctx.fillText(card.footer, W / 2, 1240, W - 200);

  return canvas.toDataURL("image/png");
}

/** Solo el QR (SVG nítido a cualquier tamaño) para mostrarlo en pantalla. */
export function qrSvg(url: string): string {
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  return `data:image/svg+xml;utf8,${encodeURIComponent(qr.createSvgTag({ cellSize: 8, margin: 0, scalable: true }))}`;
}
