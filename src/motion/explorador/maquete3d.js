// Maquete cortada em 3D interativa 360° no Three.js (procedurais a partir das plantas reais do Entre Águas).
// Câmera com sensor de 36 mm (quadro virtual 1600×900, 16:9) + shift, garantindo alinhamento exato com o palco.
// Rotação livre 360° na horizontal (sem retorno forçado), inclinação vertical ampla (14° a 82°) e zoom na roda/pinça.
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
  PointLight,
  RGBAFormat,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { constroiMaquete } from './maqueteProcedural.js';

const QUADRO = [1600, 900];
const SENSOR = 36;
const ARRASTO = { elMin: 14, elMax: 82, distMin: 0.62, distMax: 1.48 };
const lerp = (a, b, u) => a + (b - a) * u;
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rad = (g) => (g * Math.PI) / 180;

/** { loc, alvo } → azimute, elevação e distância em volta do alvo (y sobe) */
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

/** arco entre duas poses: sempre escolhe o menor caminho angular mesmo após várias voltas 360° */
export function arco(a, b, u) {
  const pa = polar(a.loc, a.alvo), pb = polar(b.loc, b.alvo);
  const alvo = lerp3(a.alvo, b.alvo, u);
  let daz = ((pb.az - pa.az + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return {
    loc: deOrbita(alvo, pa.az + daz * u, lerp(pa.el, pb.el, u), lerp(pa.dist, pb.dist, u)),
    alvo,
    lente: lerp(a.lente, b.lente, u),
    sx: lerp(a.sx, b.sx, u),
    sy: lerp(a.sy, b.sy, u),
    q: { x: lerp(a.q.x, b.q.x, u), y: lerp(a.q.y, b.q.y, u), s: lerp(a.q.s, b.q.s, u) },
  };
}

/** mergulho no cômodo: sobe sobre as paredes e desce pelo vão sem teto até o olhar da foto */
function mergulho(a, b, u, topoY) {
  const p0 = a.loc, p3 = b.loc;
  const acima = [p3[0], Math.max(topoY + 3.2, p3[1] + 3.6), p3[2]];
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

// sombra de contato macia sob a laje da maquete
function texturaSombra() {
  const n = 128;
  const px = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = Math.abs((x + 0.5) / n - 0.5) * 2;
      const dy = Math.abs((y + 0.5) / n - 0.5) * 2;
      const a = (1 - smooth(0.62, 1, dx)) * (1 - smooth(0.58, 1, dy));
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
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const cena = new Scene();
  const camera = new PerspectiveCamera();
  camera.matrixAutoUpdate = true;
  const raiz = new Group();
  cena.add(raiz);

  // iluminação de estúdio arquitetônico (fim de tarde quente + preenchimento azul-noite)
  const hemi = new HemisphereLight('#c9ddf5', '#3d3024', 0.78);
  cena.add(hemi);

  const sol = new DirectionalLight('#ffdfa8', 1.85);
  sol.position.set(16, 26, 14);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.near = 4;
  sol.shadow.camera.far = 65;
  sol.shadow.camera.left = -14;
  sol.shadow.camera.right = 14;
  sol.shadow.camera.top = 14;
  sol.shadow.camera.bottom = -14;
  sol.shadow.bias = -0.0005;
  sol.shadow.normalBias = 0.03;
  cena.add(sol);

  // luz de recorte azulada oposta ao sol para realçar as quinas ao girar 360°
  const recorte = new DirectionalLight('#7db2e8', 0.58);
  recorte.position.set(-18, 14, -16);
  cena.add(recorte);

  // luz quente interna sutil emanando dos ambientes
  const interna = new PointLight('#ffd08a', 18, 22, 1.8);
  interna.position.set(0, 3.4, 0.5);
  cena.add(interna);

  const sombraTex = texturaSombra();
  const carga = {}; // tipologia → Promise<{grupo, poses}>
  let atual = null;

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

  function carrega(tipologia) {
    return (carga[tipologia] ||= Promise.resolve().then(() => {
      const { grupo: modelo, poses } = constroiMaquete(tipologia);
      const grupo = new Group();
      grupo.add(modelo);
      const { x: [x0, x1], z: [z0, z1], y: [y0] } = poses.caixa;
      const sombra = new Mesh(
        new PlaneGeometry((x1 - x0) * 1.38, (z1 - z0) * 1.42),
        new MeshBasicMaterial({ color: 0x02050a, alphaMap: sombraTex, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }),
      );
      sombra.rotation.x = -Math.PI / 2;
      sombra.position.set((x0 + x1) / 2, y0 - 0.03, (z0 + z1) / 2);
      sombra.renderOrder = -1;
      grupo.add(sombra);
      grupo.visible = false;
      raiz.add(grupo);
      renderer.compile(cena, camera);
      return { grupo, poses };
    }));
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

  // ---------- órbita livre 360° com inércia suave e zoom ----------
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
    const dz = orbita.flutua * Math.sin(t * 0.5) * 0.008;
    const de = orbita.flutua * Math.sin(t * 0.38 + 1.1) * 0.005;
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
    // normaliza azAlvo para a volta mais próxima antes de animar para 0
    const voltas = Math.round(orbita.azAlvo / (Math.PI * 2));
    orbita.az -= voltas * Math.PI * 2;
    orbita.azAlvo -= voltas * Math.PI * 2;
    gsap.killTweensOf(orbita, 'azAlvo,elAlvo,distAlvo');
    gsap.to(orbita, { azAlvo: 0, elAlvo: 0, distAlvo: 1, duration: 1.0, ease: 'power3.out' });
  }

  function solta() {
    cancelAnimationFrame(laco);
    laco = 0;
    gsap.killTweensOf(orbita);
    orbita.flutua = 0;
    poseCorte = null;
  }

  // arrasto livre 360° (mouse + toque + pinça para zoom) sem voltar sozinho ao soltar
  const ponteiros = new Map();
  let arrasto = null;
  let pinca0 = null;

  function ligaArrasto(el, podeArrastar) {
    el.addEventListener('pointerdown', (e) => {
      if (!poseCorte || !podeArrastar(e) || e.target.closest('.ponto') || e.target.closest('.planta__orbita-reset')) return;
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
      // 360° irrestrito na horizontal: 0.42° por pixel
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

    // zoom suave com a roda do mouse sobre a maquete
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

  // ---------- API ----------
  return {
    carrega,
    async usa(tipologia) {
      const r = await carrega(tipologia);
      if (atual) atual.grupo.visible = false;
      atual = r;
      r.grupo.visible = true;
      hotspots = Object.entries(r.poses.hotspots).map(([id, p]) => ({ id, p: new Vector3(...p) }));
      return r.poses;
    },
    get poses() { return atual?.poses; },
    aoDesenhar(fn) {
      aoDesenhar = () => fn(Object.fromEntries(hotspots.map((h) => [h.id, projeta(h.p)])));
    },
    pose(nome, q) {
      const d = nome === 'frente' || nome === 'corte' ? atual.poses[nome] : atual.poses.comodos[nome];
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
