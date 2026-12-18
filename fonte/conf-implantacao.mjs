import sharp from 'sharp';
import { PONTOS_IMPLANTACAO, ZONAS_UNIDADES } from '../src/data/implantacao.js';

const W = 1499;
const H = 360;

const polys = ZONAS_UNIDADES.flatMap((z) =>
  z.poligonos.map((pts) => {
    const scaled = pts
      .split(' ')
      .map((pair) => {
        const [x, y] = pair.split(',').map(Number);
        return `${((x / 100) * W).toFixed(1)},${((y / 100) * H).toFixed(1)}`;
      })
      .join(' ');
    const cor = z.id === 'beach_house' ? 'rgba(243,201,139,0.28)' : 'rgba(130,210,190,0.22)';
    const borda = z.id === 'beach_house' ? '#f3c98b' : '#7ee0cb';
    return `<polygon points="${scaled}" fill="${cor}" stroke="${borda}" stroke-width="2"/>`;
  })
).join('');

const pins = PONTOS_IMPLANTACAO.flatMap((p) =>
  p.pinos.map(([x, y]) => {
    const cx = ((x / 100) * W).toFixed(1);
    const cy = ((y / 100) * H).toFixed(1);
    return `<circle cx="${cx}" cy="${cy}" r="10" fill="rgba(243,201,139,0.92)" stroke="#0f1620" stroke-width="2"/><text x="${cx}" y="${(Number(cy) + 3.5).toFixed(1)}" text-anchor="middle" font-size="10" font-family="sans-serif" font-weight="bold" fill="#0f1620">${p.numero}</text>`;
  })
).join('');

const svg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${polys}${pins}</svg>`);

await sharp('public/img/implantacao/planta-geral.webp')
  .composite([{ input: svg }])
  .jpeg({ quality: 92 })
  .toFile('fonte/render/implantacao-conf.jpg');

console.log('Conferencia gerada em fonte/render/implantacao-conf.jpg');
