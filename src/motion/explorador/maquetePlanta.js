// Maquete arquitetônica 3D fiel 1:1 às 6 plantas oficiais do Entre Águas Milagres:
//   - Beach Lake:  Térreo · 1º Pavimento · Rooftop (56 m²) · 3 Pavimentos (vista explodida 3D)
//   - Beach House: Térreo · 1º Pavimento · Rooftop (63 m²) · 3 Pavimentos (vista explodida 3D)
import {
  BoxGeometry,
  CylinderGeometry,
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

const LARGURA_BASE = 18.0;
const ALTURA_PAREDE = 1.32;
const ESPESSURA_BASE = 0.42;

// Hotspots exatos em coordenadas normalizadas [u, v] sobre cada uma das 6 plantas oficiais
const HOTSPOTS_UV = {
  'beach_lake-terreo': {
    living: [0.42, 0.59],
    cozinha: [0.42, 0.74],
    varanda: [0.61, 0.63],
    piscina: [0.64, 0.22],
    suite: [0.20, 0.77],
  },
  'beach_lake-pav1': {
    suite_master: [0.50, 0.54],
    suite_03: [0.50, 0.77],
    suite_02: [0.20, 0.77],
    varanda_sup: [0.58, 0.65],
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
    suite_master: [0.38, 0.17],
    varanda_sup: [0.47, 0.17],
    suite_02: [0.38, 0.35],
    suite_03: [0.38, 0.61],
  },
  'beach_house-rooftop': {
    piscina: [0.44, 0.60],
    lounge: [0.38, 0.40],
    estar: [0.30, 0.42],
    vista: [0.47, 0.19],
  },
};

export const FAMILIA_PLANTA = {
  tipo: { casa: 'beach_lake', nivelInicial: 'terreo' },
  rooftop_lake: { casa: 'beach_lake', nivelInicial: 'rooftop' },
  cobertura: { casa: 'beach_house', nivelInicial: 'terreo' },
  rooftop_house: { casa: 'beach_house', nivelInicial: 'rooftop' },
};

let dadosParedesP = null;
function leParedes() {
  return (dadosParedesP ||= fetch('img/plantas/paredes.json').then((r) => {
    if (!r.ok) throw new Error(`paredes.json ${r.status}`);
    return r.json();
  }));
}

const loaderTex = new TextureLoader();
const cacheTex = {};
let matsCache = null;

function materiais() {
  if (matsCache) return matsCache;
  matsCache = {
    bordaBase: new MeshStandardMaterial({ color: '#1b222c', roughness: 0.72, metalness: 0.14 }),
    frisoBase: new MeshStandardMaterial({ color: '#c7b89f', roughness: 0.58, metalness: 0.08 }),
    parede: new MeshStandardMaterial({ color: '#f1ece2', roughness: 0.82, metalness: 0.02 }),
    paredeTopo: new MeshStandardMaterial({ color: '#333942', roughness: 0.68, metalness: 0.06 }),
    bordaPiscina: new MeshStandardMaterial({ color: '#d7cec0', roughness: 0.62, metalness: 0.04 }),
    haste: new MeshStandardMaterial({ color: '#f3c98b', roughness: 0.35, metalness: 0.7, transparent: true, opacity: 0.42 }),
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

function carregaTex(plantaId, maxAniso) {
  return (cacheTex[plantaId] ||= loaderTex.loadAsync(`img/plantas/${plantaId}.webp`).then((tex) => {
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = Math.min(maxAniso, 16);
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }));
}

function uvParaXZ(u, v, W, D) {
  return [(u - 0.5) * W, (v - 0.5) * D];
}

/** cria o grupo 3D de um pavimento individual (prancha + paredes + piscina) */
function montaCamada(spec, tex, plantaId, M, alturaMult = 1) {
  const W = LARGURA_BASE;
  const D = W / spec.aspect;
  const grupo = new Group();

  const espBase = alturaMult < 1 ? ESPESSURA_BASE * 0.65 : ESPESSURA_BASE;
  const baseEscura = new Mesh(new BoxGeometry(W + 0.24, espBase, D + 0.24), M.bordaBase);
  baseEscura.position.set(0, -espBase / 2 - 0.02, 0);
  baseEscura.receiveShadow = true;
  baseEscura.castShadow = true;
  grupo.add(baseEscura);

  const friso = new Mesh(new BoxGeometry(W + 0.08, 0.05, D + 0.08), M.frisoBase);
  friso.position.set(0, -0.025, 0);
  friso.receiveShadow = true;
  grupo.add(friso);

  const topo = new Mesh(new PlaneGeometry(W, D), new MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0.02 }));
  topo.rotation.x = -Math.PI / 2;
  topo.position.y = 0.005;
  topo.receiveShadow = true;
  grupo.add(topo);

  const altura = (plantaId.endsWith('-rooftop') ? 1.05 : ALTURA_PAREDE) * alturaMult;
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

    const cap = new Mesh(new BoxGeometry(rw + 0.006, 0.04, rd + 0.006), M.paredeTopo);
    cap.position.set(cx, altura + 0.025, cz);
    cap.receiveShadow = true;
    grupo.add(cap);
  }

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
    for (const [bw, bh, bd, bx, by, bz] of [
      [pw, hBorda, b, cx, hBorda / 2, z0 + b / 2],
      [pw, hBorda, b, cx, hBorda / 2, z1 - b / 2],
      [b, hBorda, pd, x0 + b / 2, hBorda / 2, cz],
      [b, hBorda, pd, x1 - b / 2, hBorda / 2, cz],
    ]) {
      const bm = new Mesh(new BoxGeometry(bw, bh, bd), M.bordaPiscina);
      bm.position.set(bx, by, bz);
      bm.castShadow = true;
      bm.receiveShadow = true;
      grupo.add(bm);
    }
  }

  return { grupo, W, D, altura };
}

export async function constroiPrancha(plantaId, maxAniso = 8) {
  const todos = await leParedes();
  const M = materiais();

  // modo vista explodida 3D com todos os 3 pavimentos empilhados ('beach_lake-todos' ou 'beach_house-todos')
  if (plantaId.endsWith('-todos')) {
    const casa = plantaId.replace('-todos', '');
    const niveis = ['terreo', 'pav1', 'rooftop'];
    const ids = niveis.map((n) => `${casa}-${n}`);
    const texs = await Promise.all(ids.map((id) => carregaTex(id, maxAniso)));
    const grupo = new Group();
    const passoY = 4.6;
    let W = LARGURA_BASE, D = 12;

    ids.forEach((id, idx) => {
      const spec = todos[id];
      const camada = montaCamada(spec, texs[idx], id, M, 0.78);
      camada.grupo.position.y = idx * passoY;
      W = camada.W;
      D = camada.D;
      grupo.add(camada.grupo);
    });

    // hastes arquitetônicas finas douradas conectando os 4 cantos dos 3 pavimentos
    const altTotal = passoY * 2;
    const hasteGeo = new CylinderGeometry(0.03, 0.03, altTotal, 8);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const h = new Mesh(hasteGeo, M.haste);
        h.position.set(sx * (W / 2 - 0.15), altTotal / 2, sz * (D / 2 - 0.15));
        grupo.add(h);
      }
    }

    // hotspots nos 3 níveis (Térreo + 1º Pavimento + Rooftop)
    const hotspots = {};
    const comodos = {};
    const mapa = [
      ['terreo', `${casa}-terreo`, 0, 'living'],
      ['pav1', `${casa}-pav1`, passoY, 'suite_master'],
      ['rooftop', `${casa}-rooftop`, passoY * 2, 'piscina'],
    ];
    for (const [id, pid, py, ref] of mapa) {
      const uv = HOTSPOTS_UV[pid]?.[ref] ?? [0.5, 0.5];
      const [hx, hz] = uvParaXZ(uv[0], uv[1], W, D);
      hotspots[id] = [hx, py + 0.65, hz];
      comodos[id] = { loc: [hx - 2.0, py + 2.6, hz + 3.2], alvo: [hx, py + 0.5, hz], lente: 28, sx: 0, sy: -0.04 };
    }

    const distBase = Math.max(W, D) * 1.65;
    const meioY = passoY;
    const poses = {
      tipologia: plantaId,
      quadro: [1600, 900],
      sensor: 36,
      frente: { loc: [0.0, meioY + 3.0, distBase * 1.15], alvo: [0.0, meioY, 0.0], lente: 44, sx: 0.0, sy: 0.0 },
      corte: { loc: [-distBase * 0.42, meioY + distBase * 0.58, distBase * 0.9], alvo: [0.0, meioY, 0.0], lente: 44, sx: 0.02, sy: 0.0 },
      comodos,
      hotspots,
      caixa: { x: [-W / 2, W / 2], y: [-ESPESSURA_BASE, altTotal + 1.4], z: [-D / 2, D / 2] },
      centro: [0, meioY, 0],
    };

    return { grupo, poses, texturas: texs };
  }

  const spec = todos[plantaId];
  if (!spec) throw new Error(`Planta desconhecida: ${plantaId}`);
  const tex = await carregaTex(plantaId, maxAniso);
  const { grupo, W, D, altura } = montaCamada(spec, tex, plantaId, M, 1);

  const hsUV = HOTSPOTS_UV[plantaId] ?? {};
  const hotspots = {};
  const comodos = {};
  for (const [id, [u, v]] of Object.entries(hsUV)) {
    const [hx, hz] = uvParaXZ(u, v, W, D);
    hotspots[id] = [hx, 0.55, hz];
    comodos[id] = { loc: [hx - 1.4, 2.2, hz + 2.4], alvo: [hx, 0.4, hz], lente: 28, sx: 0, sy: -0.04 };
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

  return { grupo, poses, texturas: [tex] };
}
