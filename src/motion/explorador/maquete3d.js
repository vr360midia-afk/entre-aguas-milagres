// Maquete arquitetônica 3D interativa 360° (Three.js) fiel às plantas oficiais do Entre Águas Milagres.
// Suporta rotação livre 360° (sem retorno forçado), inclinação de 18° até 86° (vista a pino), zoom suave na roda/pinça
// e troca instantânea entre os 3 pavimentos oficiais (Térreo · 1º Pavimento · Rooftop) mantendo o ângulo atual!
import { gsap } from 'gsap';
import {
  ACESFilmicToneMapping,
  DataTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { constroiPrancha, FAMILIA_PLANTA } from './maquetePlanta.js';

const QUADRO = [1600, 900];
const SENSOR = 36;
const ARRASTO = { elMin: 18, elMax: 86, distMin: 0.56, distMax: 1.5 };
const lerp = (a, b, u) => a + (b - a) * u;
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rad = (g) => (g * Math.PI) / 180;

function polar(loc, alvo) {
  const dx = loc[0] - alvo[0], dy = loc[1] - alvo[1], dz = loc[2] - alvo[2];
  const dist = Math.hypot(dx, dy, dz);
  return { az: Math.atan2(dx, dz), el: Math.asin(Math.max(-1, Math.min(1, dy / dist))), dist };
}

function deOrbita(alvo, az, el, dist) {
  return [
    alvo[0] + Math.sin(az) * Math.cos(el) * dist,
    alvo[1] + Math.sin(el) * dist,
    alvo[2] + Math.cos(az) * Math.cos(el) * dist,
  ];
}

export function arco(a, b, u) {
  const pa = polar(a.loc, a.alvo), pb = polar(b.loc, b.alvo);
  const alvo = lerp3(a.alvo, b.alvo, u);
  const daz = ((pb.az - pa.az + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return {
    loc: deOrbita(alvo, pa.az + daz * u, lerp(pa.el, pb.el, u), lerp(pa.dist, pb.dist, u)),
    alvo,
    lente: lerp(a.lente, b.lente, u),
    sx: lerp(a.sx, b.sx, u),
    sy: lerp(a.sy, b.sy, u),
    q: { x: lerp(a.q.x, b.q.x, u), y: lerp(a.q.y, b.q.y, u), s: lerp(a.q.s, b.q.s, u) },
  };
}

function mergulho(a, b, u, topoY) {
  const p0 = a.loc, p3 = b.loc;
  const acima = [p3[0], Math.max(topoY + 3.2, p3[1] + 3.4), p3[2]];
  const p1 = [lerp(p0[0], p3[0], 0.55), lerp(p0[1], acima[1], 0.5), lerp(p0[2], p3[2], 0.55)];
  const v = 1 - u;
  const loc = [0, 1, 2].map((i) => v * v * v * p0[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * acima[i] + u * u * u * p3[i]);
  const ua = smooth(0.1, 0.92, u);
  const us = smooth(0.25, 1, u);
  return {
    loc,
    alvo: lerp3(a.alvo, b.alvo, ua),
    lente: lerp(a.lente, b.lente, us),
    sx: lerp(a.sx, b.sx, us),
    sy: lerp(a.sy, b.sy, us),
    q: { x: lerp(a.q.x, b.q.x, us), y: lerp(a.q.y, b.q.y, us), s: lerp(a.q.s, b.q.s, us) },
  };
}

function texturaSombra() {
  const n = 128;
  const px = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = Math.abs((x + 0.5) / n - 0.5) * 2;
      const dy = Math.abs((y + 0.5) / n - 0.5) * 2;
      const a = (1 - smooth(0.68, 1, dx)) * (1 - smooth(0.66, 1, dy));
      px.fill(Math.round(a * 255), (y * n + x) * 4, (y * n + x) * 4 + 4);
    }
  }
  const t = new DataTexture(px, n, n, RGBAFormat);
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

export function criaMaquete({ palco, canvas, movel }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const cena = new Scene();
  const camera = new PerspectiveCamera();
  camera.matrixAutoUpdate = true;
  const raiz = new Group();
  cena.add(raiz);

  // iluminação de estúdio limpa para valorizar a planta real e projetar sombras macias das paredes 3D
  const hemi = new HemisphereLight('#ffffff', '#635b52', 1.15);
  cena.add(hemi);

  const sol = new DirectionalLight('#ffedd1', 1.25);
  sol.position.set(14, 28, 16);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.near = 4;
  sol.shadow.camera.far = 70;
  sol.shadow.camera.left = -14;
  sol.shadow.camera.right = 14;
  sol.shadow.camera.top = 14;
  sol.shadow.camera.bottom = -14;
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.025;
  cena.add(sol);

  const recorte = new DirectionalLight('#a7c7e8', 0.42);
  recorte.position.set(-16, 16, -14);
  cena.add(recorte);

  const sombraTex = texturaSombra();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const cargaPrancha = {}; // plantaId → Promise<{ grupo, poses }>
  let atual = null;
  let casaAtual = 'beach_lake';
  let nivelAtual = 'terreo';

  let W = 0, H = 0;
  function medeTela() {
    const w = palco.clientWidth, h = palco.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, movel() ? 1.5 : 2);
    if (w === W && h === H && renderer.getPixelRatio() === dpr) return;
    W = w;
    H = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
  }

  function carregaPrancha(plantaId) {
    return (cargaPrancha[plantaId] ||= constroiPrancha(plantaId, maxAniso).then(({ grupo: modelo, poses, texturas }) => {
      const grupo = new Group();
      grupo.add(modelo);
      const { x: [x0, x1], z: [z0, z1], y: [y0] } = poses.caixa;
      const sombra = new Mesh(
        new PlaneGeometry((x1 - x0) * 1.26, (z1 - z0) * 1.26),
        new MeshBasicMaterial({ color: 0x02050a, alphaMap: sombraTex, transparent: true, opacity: 0.68, depthWrite: false, toneMapped: false }),
      );
      sombra.rotation.x = -Math.PI / 2;
      sombra.position.set((x0 + x1) / 2, y0 - 0.04, (z0 + z1) / 2);
      sombra.renderOrder = -1;
      grupo.add(sombra);
      grupo.visible = false;
      raiz.add(grupo);
      renderer.compile(cena, camera);
      for (const tex of texturas ?? []) renderer.initTexture(tex);
      return { grupo, poses };
    }));
  }

  function idInicial(tipologia) {
    const fam = FAMILIA_PLANTA[tipologia] ?? FAMILIA_PLANTA.tipo;
    return `${fam.casa}-${fam.nivelInicial}`;
  }

  function carrega(tipologia) {
    return carregaPrancha(idInicial(tipologia));
  }

  // ---------- pose e desenho ----------
  let pose = null;
  const v = new Vector3();
  const alvoV = new Vector3();
  let hotspots = [];
  let aoDesenhar = null;

  function aplicaCamera(p) {
    medeTela();
    const k = SENSOR / p.lente;
    const fw = QUADRO[0] * p.q.s, fh = QUADRO[1] * p.q.s;
    const asp = QUADRO[1] / QUADRO[0];
    const u0 = (0 - p.q.x) / fw, u1 = (W - p.q.x) / fw;
    const v0 = (0 - p.q.y) / fh, v1 = (H - p.q.y) / fh;
    camera.position.set(p.loc[0], p.loc[1], p.loc[2]);
    alvoV.set(p.alvo[0], p.alvo[1], p.alvo[2]);
    camera.up.set(0, 1, 0);
    camera.lookAt(alvoV);
    camera.updateMatrixWorld();
    const dist = camera.position.distanceTo(alvoV);
    const near = Math.max(0.05, dist * 0.12);
    const far = dist + 140;
    camera.near = near;
    camera.far = far;
    const esq = (u0 - 0.5 + p.sx) * k * near;
    const dir = (u1 - 0.5 + p.sx) * k * near;
    const cima = ((0.5 - v0) * asp + p.sy) * k * near;
    const baixo = ((0.5 - v1) * asp + p.sy) * k * near;
    camera.projectionMatrix.makePerspective(esq, dir, cima, baixo, near, far);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  function projeta(p3) {
    v.copy(p3).project(camera);
    return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z];
  }

  function desenha() {
    if (!pose || !atual) return;
    aplicaCamera(pose);
    renderer.render(cena, camera);
    aoDesenhar?.();
  }

  function setPose(p) {
    pose = p;
    desenha();
  }

  // ---------- órbita livre 360° + inclinação até vista a pino + zoom ----------
  let laco = 0;
  let poseCorte = null;
  const orbita = { az: 0, el: 0, dist: 1, azAlvo: 0, elAlvo: 0, distAlvo: 1, t0: 0, flutua: 0 };

  function passo(agora) {
    laco = requestAnimationFrame(passo);
    if (!poseCorte) return;
    orbita.az += (orbita.azAlvo - orbita.az) * 0.14;
    orbita.el += (orbita.elAlvo - orbita.el) * 0.14;
    orbita.dist += (orbita.distAlvo - orbita.dist) * 0.14;
    const t = (agora - orbita.t0) / 1000;
    const dz = orbita.flutua * Math.sin(t * 0.45) * 0.006;
    const de = orbita.flutua * Math.sin(t * 0.35 + 1.1) * 0.004;
    const pc = polar(poseCorte.loc, poseCorte.alvo);
    const el = Math.min(rad(ARRASTO.elMax), Math.max(rad(ARRASTO.elMin), pc.el + orbita.el + de));
    pose = { ...poseCorte, loc: deOrbita(poseCorte.alvo, pc.az + orbita.az + dz, el, pc.dist * orbita.dist) };
    desenha();
  }

  function assenta(p) {
    poseCorte = p;
    Object.assign(orbita, { az: 0, el: 0, dist: 1, azAlvo: 0, elAlvo: 0, distAlvo: 1, t0: performance.now() });
    gsap.killTweensOf(orbita);
    gsap.to(orbita, { flutua: 1, duration: 1.2, ease: 'power1.inOut' });
    cancelAnimationFrame(laco);
    laco = requestAnimationFrame(passo);
  }

  function resetarVista() {
    if (!poseCorte) return;
    const voltas = Math.round(orbita.azAlvo / (Math.PI * 2));
    orbita.az -= voltas * Math.PI * 2;
    orbita.azAlvo -= voltas * Math.PI * 2;
    gsap.killTweensOf(orbita, 'azAlvo,elAlvo,distAlvo');
    gsap.to(orbita, { azAlvo: 0, elAlvo: 0, distAlvo: 1, duration: 0.9, ease: 'power3.out' });
  }

  function solta() {
    cancelAnimationFrame(laco);
    laco = 0;
    gsap.killTweensOf(orbita);
    orbita.flutua = 0;
    poseCorte = null;
  }

  const ponteiros = new Map();
  let arrasto = null;
  let pinca0 = null;

  function ligaArrasto(el, podeArrastar) {
    el.addEventListener('pointerdown', (e) => {
      if (!poseCorte || !podeArrastar(e) || e.target.closest('.ponto') || e.target.closest('.planta__orbita')) return;
      ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      el.setPointerCapture?.(e.pointerId);
      gsap.killTweensOf(orbita, 'azAlvo,elAlvo,distAlvo');
      if (ponteiros.size === 1) {
        arrasto = { x: e.clientX, y: e.clientY, az: orbita.azAlvo, el: orbita.elAlvo };
        pinca0 = null;
        el.classList.add('arrastando');
      } else if (ponteiros.size === 2) {
        const [a, b] = [...ponteiros.values()];
        pinca0 = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: orbita.distAlvo };
        arrasto = null;
      }
    });

    el.addEventListener('pointermove', (e) => {
      if (!ponteiros.has(e.pointerId)) return;
      ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinca0 && ponteiros.size === 2) {
        const [a, b] = [...ponteiros.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > 10) orbita.distAlvo = Math.max(ARRASTO.distMin, Math.min(ARRASTO.distMax, pinca0.dist * (pinca0.d / d)));
        return;
      }
      if (!arrasto || !poseCorte) return;
      const pc = polar(poseCorte.loc, poseCorte.alvo);
      orbita.azAlvo = arrasto.az - rad((e.clientX - arrasto.x) * 0.42);
      orbita.elAlvo = Math.max(rad(ARRASTO.elMin) - pc.el, Math.min(rad(ARRASTO.elMax) - pc.el, arrasto.el + rad((e.clientY - arrasto.y) * 0.28)));
    });

    const fim = (e) => {
      ponteiros.delete(e.pointerId);
      if (ponteiros.size < 2) pinca0 = null;
      if (ponteiros.size === 0) {
        arrasto = null;
        el.classList.remove('arrastando');
      }
    };
    el.addEventListener('pointerup', fim);
    el.addEventListener('pointercancel', fim);

    el.addEventListener(
      'wheel',
      (e) => {
        if (!poseCorte || !podeArrastar(e)) return;
        e.preventDefault();
        gsap.killTweensOf(orbita, 'distAlvo');
        const fator = Math.exp(e.deltaY * 0.0009);
        orbita.distAlvo = Math.max(ARRASTO.distMin, Math.min(ARRASTO.distMax, orbita.distAlvo * fator));
      },
      { passive: false },
    );
  }

  async function ativaPrancha(plantaId) {
    const r = await carregaPrancha(plantaId);
    if (atual) atual.grupo.visible = false;
    atual = r;
    r.grupo.visible = true;
    hotspots = Object.entries(r.poses.hotspots).map(([id, p]) => ({ id, p: new Vector3(...p) }));
    desenha();
    return r.poses;
  }

  // ---------- API ----------
  return {
    carrega,
    async usa(tipologia) {
      const fam = FAMILIA_PLANTA[tipologia] ?? FAMILIA_PLANTA.tipo;
      casaAtual = fam.casa;
      nivelAtual = fam.nivelInicial;
      for (const n of ['terreo', 'pav1', 'rooftop', 'todos']) if (n !== nivelAtual) carregaPrancha(`${casaAtual}-${n}`).catch(() => {});
      return ativaPrancha(`${casaAtual}-${nivelAtual}`);
    },
    /** troca entre 'terreo', 'pav1', 'rooftop' e 'todos' (3 pavimentos empilhados) ajustando suavemente o alvo/distância */
    async mudarNivel(nivel, q) {
      if (nivel === nivelAtual && atual) return atual.poses;
      nivelAtual = nivel;
      const poses = await ativaPrancha(`${casaAtual}-${nivel}`);
      if (poseCorte && q) {
        const novoCorte = { loc: poses.corte.loc, alvo: poses.corte.alvo, lente: poses.corte.lente, sx: poses.corte.sx, sy: poses.corte.sy, q };
        poseCorte = novoCorte;
      }
      return poses;
    },
    get nivel() { return nivelAtual; },
    get poses() { return atual?.poses; },
    aoDesenhar(fn) {
      aoDesenhar = () => fn(Object.fromEntries(hotspots.map((h) => [h.id, projeta(h.p)])));
    },
    pose(nome, q) {
      const d = nome === 'frente' || nome === 'corte'
        ? atual.poses[nome]
        : (atual.poses.comodos[nome] ?? Object.values(atual.poses.comodos)[0] ?? atual.poses.corte);
      return { loc: d.loc, alvo: d.alvo, lente: d.lente, sx: d.sx, sy: d.sy, q };
    },
    setPose,
    arco,
    mergulho: (a, b, u) => mergulho(a, b, u, atual.poses.caixa.y[1]),
    assenta,
    resetarVista,
    solta,
    ligaArrasto,
    ajusta: () => {
      medeTela();
      desenha();
    },
    get ligado() { return !!laco; },
    get poseAtual() { return pose; },
    QUADRO,
  };
}
