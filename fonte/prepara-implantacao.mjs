import fs from 'node:fs';
import sharp from 'sharp';

fs.mkdirSync('public/img/implantacao', { recursive: true });
fs.mkdirSync('fonte/render', { recursive: true });

const PLANTA_SRC = 'ARQUIVOS EMPREENDIMENTO/00_PLANTAS_BAIXAS/01_Implantacao/01_Planta_Geral.jpg';

// 1) Recorta a faixa aerea da Planta Geral (1499x360)
await sharp(PLANTA_SRC)
  .extract({ left: 0, top: 80, width: 1499, height: 360 })
  .webp({ quality: 92 })
  .toFile('public/img/implantacao/planta-geral.webp');

// 2) Gera imagem de conferencia com grade (X de 5 em 5%, Y de 10 em 10%)
const svgLines = [];
for (let p = 5; p < 100; p += 5) {
  const x = Math.round((p / 100) * 1499);
  svgLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="360" stroke="rgba(255,60,60,0.65)" stroke-width="1"/>`);
  svgLines.push(`<text x="${x + 2}" y="13" fill="#ff2222" font-size="11" font-family="sans-serif" font-weight="bold">${p}</text>`);
  svgLines.push(`<text x="${x + 2}" y="355" fill="#ff2222" font-size="11" font-family="sans-serif" font-weight="bold">${p}</text>`);
}
for (let p = 10; p < 100; p += 10) {
  const y = Math.round((p / 100) * 360);
  svgLines.push(`<line x1="0" y1="${y}" x2="1499" y2="${y}" stroke="rgba(0,220,255,0.65)" stroke-width="1"/>`);
  svgLines.push(`<text x="4" y="${y - 3}" fill="#00e5ff" font-size="11" font-family="sans-serif" font-weight="bold">${p}</text>`);
}
const svg = Buffer.from(`<svg width="1499" height="360" xmlns="http://www.w3.org/2000/svg">${svgLines.join('')}</svg>`);

await sharp('public/img/implantacao/planta-geral.webp')
  .composite([{ input: svg }])
  .jpeg({ quality: 90 })
  .toFile('fonte/render/implantacao-grade.jpg');

// 3) Recorte automatico das bordas bege das laminas do book
async function cropAndSave(src, dest, autoCrop = false) {
  let img = sharp(src);
  if (autoCrop) {
    const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info;
    const isBg = (x, y) => {
      const i = (y * w + x) * 4;
      return data[i] > 224 && data[i + 1] > 217 && data[i + 2] > 204;
    };
    let y0 = 0;
    let y1 = h - 1;
    let x0 = 0;
    let x1 = w - 1;
    for (let y = 0; y < h; y++) {
      let n = 0;
      for (let x = 0; x < w; x += 3) if (!isBg(x, y)) n++;
      if (n > w * 0.16) { y0 = y; break; }
    }
    for (let y = h - 1; y >= 0; y--) {
      let n = 0;
      for (let x = 0; x < w; x += 3) if (!isBg(x, y)) n++;
      if (n > w * 0.16) { y1 = y; break; }
    }
    for (let x = 0; x < w; x++) {
      let n = 0;
      for (let y = y0; y <= y1; y += 3) if (!isBg(x, y)) n++;
      if (n > (y1 - y0) * 0.16) { x0 = x; break; }
    }
    for (let x = w - 1; x >= 0; x--) {
      let n = 0;
      for (let y = y0; y <= y1; y += 3) if (!isBg(x, y)) n++;
      if (n > (y1 - y0) * 0.16) { x1 = x; break; }
    }
    const left = Math.min(w - 10, x0 + 3);
    const top = Math.min(h - 10, y0 + 3);
    const width = Math.max(10, (x1 - x0 + 1) - 6);
    const height = Math.max(10, (y1 - y0 + 1) - 6);
    img = sharp(src).extract({ left, top, width, height });
  }
  const meta = await img.clone().metadata();
  if (meta.width > 1440) img = img.resize({ width: 1440 });
  await img.webp({ quality: 86 }).toFile(`public/img/implantacao/${dest}`);
}

const jobs = [
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/02_Empreendimento/Entrada.jpg', 'portaria.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/02_Empreendimento/foto-04-empreendimento.jpg', 'recepcao.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Playground.jpg', 'playground.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Sala_Kids.jpg', 'sala-kids.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/02_Empreendimento/foto-06-empreendimento.jpg', 'petplay.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/02_Empreendimento/foto-02-empreendimento.jpg', 'lounge-entreaguas.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/05_Lagoas_e_lazer/foto-lounge-03-1024x572.jpg', 'lounge-entreaguas-2.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/05_Lagoas_e_lazer/foto-lounge-02-1024x572.jpg', 'lounge-entreaguas-3.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/05_Lagoas_e_lazer/foto-lounge-01-1024x572.jpg', 'lounge-praia.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Lounges.jpg', 'lounge-praia-2.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Lounge_Molhado.jpg', 'lounge-molhado.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Bicicletas.jpg', 'bicicletario.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Quadra_de_Tenis.jpg', 'quadra-tenis.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Quadra_de_Beach_Tennis.jpg', 'quadra-beach-tennis.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/04_Beach_Club/Beach_Club.jpg', 'beach-club.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/04_Beach_Club/Piscina_Beach_Club.jpg', 'beach-club-piscina.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/04_Beach_Club/Varanda_Bar_Beach_Club.jpg', 'beach-club-bar.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Restaurante.jpg', 'beach-club-restaurante.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Academia.jpg', 'beach-club-academia.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Spa_e_Sauna_Seca_e_Molhada.jpg', 'beach-club-spa.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/13_Key_Mob/05_Lazer_e_Infraestrutura/Varanda_das_Piscinas.jpg', 'beach-club-wellness.webp', true],
  ['ARQUIVOS EMPREENDIMENTO/02_Empreendimento/foto-08-empreendimento.jpg', 'deck-contemplativo.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/05_Lagoas_e_lazer/foto-deck-comtemplativo.jpg', 'deck-mar.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/02_Empreendimento/foto-05-empreendimento.jpg', 'lagoas-casas.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/02_Empreendimento/foto-01-empreendimento.jpg', 'beach-house-vista.webp', false],
  ['ARQUIVOS EMPREENDIMENTO/02_Empreendimento/foto-03-empreendimento.jpg', 'beach-lake-entardecer.webp', false],
];

for (const [src, dest, crop] of jobs) {
  await cropAndSave(src, dest, crop);
}
console.log(`Geradas ${jobs.length + 1} imagens em public/img/implantacao/`);
