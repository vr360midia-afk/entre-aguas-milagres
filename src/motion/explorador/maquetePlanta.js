// Maquete arquitetônica 3D fiel 1:1 às plantas oficiais do Entre Águas Milagres:
//   - Base de maquete chanfrada texturizada diretamente com a planta humanizada real (0% de divergência de layout/medidas)
//   - Paredes arquitetônicas 3D extrudadas pixel a pixel sobre as paredes oficiais (img/plantas/paredes.json)
//   - Lâmina d'água 3D translúcida sobre a piscina exata da planta
//   - Suporte aos 3 pavimentos reais de cada casa: Térreo, 1º Pavimento e Rooftop
import {
  BoxGeometry,
  DoubleSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
} from 'three';

const LARGURA_BASE = 18.0; // largura lógica da prancha arquitetônica em metros
const ALTURA_PAREDE = 1.32; // corte arquitetônico limpo de maquete de estande (permite ler todo o mobiliário)
const ESPESSURA_BASE = 0.42;

// Hotspots exatos em coordenadas normalizadas [u, v] sobre cada planta oficial
const HOTSPOTS_UV = {
  'beach_lake-terreo': {
    living: [0.42, 0.59],
    cozinha: [0.42, 0.74],
    varanda: [0.61, 0.63],
    piscina: [0.64, 0.22],
    suite: [0.20, 0.77],
  },
  'beach_lake-pav1': {
    living: [0.32, 0.57],
    cozinha: [0.41, 0.50],
    varanda: [0.58, 0.62],
    piscina: [0.64, 0.22],
    suite: [0.50, 0.54],
  },
  'beach_lake-rooftop': {
    piscina: [0.54, 0.76],
    lounge: [0.45, 0.50],
    estar: [0.35, 0.60],
    vista: [0.78, 0.52],
  },
  'beach_house-terreo': {
    living: [0.40, 0.34],
    cozinha: [0.41, 0.20],
    varanda: [0.58, 0.30],
    piscina: [0.62, 0.56],
    suite: [0.42, 0.52],
  },
  'beach_house-pav1': {
    living: [0.28, 0.42],
    cozinha: [0.37, 0.17],
    varanda: [0.47, 0.20],
    piscina: [0.62, 0.56],
    suite: [0.38, 0.35],
  },
  'beach_house-rooftop': {
    living: [0.38, 0.42],
    cozinha: [0.31, 0.42],
    varanda: [0.46, 0.20],
    piscina: [0.44, 0.60],
    suite: [0.28, 0.64],
  },
};

// Mapeia cada tipologia do explorador para a família de plantas e o pavimento inicial
export const FAMILIA_PLANTA = {
  tipo: { casa: 'beach_lake', nivelInicial: 'terreo' },
  rooftop_lake: { casa: 'beach_lake', nivelInicial: 'rooftop' },
  cobertura: { casa: 'beach_house', nivelInicial: 'terreo' },
};

let dadosParedesP = null;
function leParedes() {
  return (dadosParedesP ||= fetch('img/plantas/paredes.json').then((r) => {
    if (!r.ok) throw new Error(`paredes.json ${r.status}`);
    return r.json();
  }));
}

const loaderTex = new TextureLoader();
let matsCache = null;

function materiais() {
  if (matsCache) return matsCache;
  matsCache = {
    bordaBase: new MeshStandardMaterial({ color: '#1b222c', roughness: 0.72, metalness: 0.14 }),
    frisoBase: new MeshStandardMaterial({ color: '#c7b89f', roughness: 0.58, metalness: 0.08 }),
    parede: new MeshStandardMaterial({ color: '#f1ece2', roughness: 0.82, metalness: 0.02 }),
    paredeTopo: new MeshStandardMaterial({ color: '#333942', roughness: 0.68, metalness: 0.06 }),
    bordaPiscina: new MeshStandardMaterial({ color: '#d7cec0', roughness: 0.62, metalness: 0.04 }),
    agua: new MeshPhysicalMaterial({
      color: '#46c6be',
      roughness: 0.09,
      metalness: 0.04,
      transparent: true,
      opacity: 0.36,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      side: DoubleSide,
    }),
  };
  return matsCache;
}

/** converte coordenada normalizada (u, v) da planta oficial para (x, z) em metros na prancha 3D */
function uvParaXZ(u, v, W, D) {
  return [(u - 0.5) * W, (v - 0.5) * D];
}

export async function constroiPrancha(plantaId, maxAniso = 8) {
  const todos = await leParedes();
  const spec = todos[plantaId];
  if (!spec) throw new Error(`Planta desconhecida: ${plantaId}`);

  const W = LARGURA_BASE;
  const D = W / spec.aspect;
  const M = materiais();

  const tex = await loaderTex.loadAsync(`img/plantas/${plantaId}.webp`);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = Math.min(maxAniso, 16);
  tex.minFilter = LinearMipmapLinearFilter;
  tex.magFilter = LinearFilter;
  tex.needsUpdate = true;

  const grupo = new Group();

  // 1. Prancha arquitetônica espessa com acabamento em ardósia escura e filete travertino
  const baseEscura = new Mesh(new BoxGeometry(W + 0.28, ESPESSURA_BASE, D + 0.28), M.bordaBase);
  baseEscura.position.set(0, -ESPESSURA_BASE / 2 - 0.02, 0);
  baseEscura.receiveShadow = true;
  baseEscura.castShadow = true;
  grupo.add(baseEscura);

  const friso = new Mesh(new BoxGeometry(W + 0.1, 0.06, D + 0.1), M.frisoBase);
  friso.position.set(0, -0.03, 0);
  friso.receiveShadow = true;
  grupo.add(friso);

  // 2. Superfície superior com a planta humanizada oficial 1:1 (recebe sombras reais das paredes 3D)
  const planoMat = new MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0.02 });
  const topo = new Mesh(new PlaneGeometry(W, D), planoMat);
  topo.rotation.x = -Math.PI / 2;
  topo.position.y = 0.005;
  topo.receiveShadow = true;
  grupo.add(topo);

  // 3. Paredes arquitetônicas 3D extrudadas exatamente sobre cada parede da planta oficial
  const altura = plantaId.endsWith('-rooftop') ? 1.05 : ALTURA_PAREDE;
  for (const [u0, v0, u1, v1] of spec.paredes) {
    const [x0, z0] = uvParaXZ(u0, v0, W, D);
    const [x1, z1] = uvParaXZ(u1, v1, W, D);
    const rw = Math.max(0.11, x1 - x0);
    const rd = Math.max(0.11, z1 - z0);
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;

    const parede = new Mesh(new BoxGeometry(rw, altura, rd), M.parede);
    parede.position.set(cx, altura / 2 + 0.005, cz);
    parede.castShadow = true;
    parede.receiveShadow = true;
    grupo.add(parede);

    // filete escuro no topo do corte arquitetônico (leitura limpa de maquete de estande)
    const cap = new Mesh(new BoxGeometry(rw + 0.006, 0.04, rd + 0.006), M.paredeTopo);
    cap.position.set(cx, altura + 0.025, cz);
    cap.receiveShadow = true;
    grupo.add(cap);
  }

  // 4. Lâmina d'água 3D translúcida + borda baixa na piscina oficial
  if (spec.piscina) {
    const [u0, v0, u1, v1] = spec.piscina;
    const [x0, z0] = uvParaXZ(u0, v0, W, D);
    const [x1, z1] = uvParaXZ(u1, v1, W, D);
    const pw = x1 - x0;
    const pd = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const agua = new Mesh(new PlaneGeometry(pw * 0.94, pd * 0.94), M.agua);
    agua.rotation.x = -Math.PI / 2;
    agua.position.set(cx, 0.08, cz);
    grupo.add(agua);

    const b = 0.09;
    const hBorda = 0.09;
    const bordas = [
      [pw, hBorda, b, cx, hBorda / 2, z0 + b / 2],
      [pw, hBorda, b, cx, hBorda / 2, z1 - b / 2],
      [b, hBorda, pd, x0 + b / 2, hBorda / 2, cz],
      [b, hBorda, pd, x1 - b / 2, hBorda / 2, cz],
    ];
    for (const [bw, bh, bd, bx, by, bz] of bordas) {
      const bm = new Mesh(new BoxGeometry(bw, bh, bd), M.bordaPiscina);
      bm.position.set(bx, by, bz);
      bm.castShadow = true;
      bm.receiveShadow = true;
      grupo.add(bm);
    }
  }

  // 5. Hotspots 3D e poses de câmera calibradas para o tamanho real desta prancha
  const hsUV = HOTSPOTS_UV[plantaId] ?? {};
  const hotspots = {};
  const comodos = {};
  for (const [id, [u, v]] of Object.entries(hsUV)) {
    const [hx, hz] = uvParaXZ(u, v, W, D);
    hotspots[id] = [hx, 0.55, hz];
    comodos[id] = {
      loc: [hx - 1.4, 2.2, hz + 2.4],
      alvo: [hx, 0.4, hz],
      lente: 28,
      sx: 0,
      sy: -0.04,
    };
  }

  const distBase = Math.max(W, D) * 1.42;
  const poses = {
    tipologia: plantaId,
    quadro: [1600, 900],
    sensor: 36,
    frente: { loc: [0.0, distBase * 0.34, distBase * 1.05], alvo: [0.0, 0.3, 0.0], lente: 44, sx: 0.0, sy: 0.0 },
    corte: { loc: [-distBase * 0.16, distBase * 0.78, distBase * 0.76], alvo: [0.0, 0.15, 0.0], lente: 45, sx: 0.02, sy: 0.0 },
    comodos,
    hotspots,
    caixa: { x: [-W / 2, W / 2], y: [-ESPESSURA_BASE, altura + 0.1], z: [-D / 2, D / 2] },
    centro: [0, 0.4, 0],
  };

  return { grupo, poses, textura: tex };
}
