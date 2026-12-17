// Maquetes arquitetônicas 3D procedurais (Three.js) baseadas nas plantas reais do Entre Águas Milagres:
//   - tipo:         Beach Lake (Pavimento Térreo)
//   - rooftop_lake: Beach Lake (Rooftop opcional 56 m²)
//   - cobertura:    Beach House (Pavimento Térreo)
// Todas em metros (eixo Y para cima, frente da varanda/lagoa em +X ou +Z conforme a planta).
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
} from 'three';

// ---------- texturas procedurais sutis (piso travertino, madeira ripada, pastilha piscina) ----------
function texPiso(corBase = '#e3d8c6', corJunta = '#cfc2ad', tiles = 4) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = corBase;
  g.fillRect(0, 0, 256, 256);
  // variação sutil de pedra natural
  for (let i = 0; i < 420; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(120,100,75,0.035)';
    g.fillRect(Math.random() * 256, Math.random() * 256, 12 + Math.random() * 28, 8 + Math.random() * 20);
  }
  g.strokeStyle = corJunta;
  g.lineWidth = 1.5;
  const passo = 256 / tiles;
  for (let i = 0; i <= tiles; i++) {
    g.beginPath(); g.moveTo(i * passo, 0); g.lineTo(i * passo, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * passo); g.lineTo(256, i * passo); g.stroke();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

function texDeck() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#a4774c';
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    g.fillStyle = y % 32 === 0 ? 'rgba(255,235,200,0.08)' : 'rgba(60,35,15,0.09)';
    g.fillRect(0, y, 256, 14);
    g.fillStyle = 'rgba(40,22,8,0.35)';
    g.fillRect(0, y + 14, 256, 2);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

function texPiscina() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const cores = ['#3f9a94', '#49a8a1', '#388e88', '#52b4ad', '#439f99'];
  const n = 8, s = 256 / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      g.fillStyle = cores[(x * 7 + y * 13) % cores.length];
      g.fillRect(x * s, y * s, s, s);
      g.strokeStyle = 'rgba(255,255,255,0.16)';
      g.lineWidth = 1;
      g.strokeRect(x * s + 0.5, y * s + 0.5, s - 1, s - 1);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
}

// ---------- paleta compartilhada (materiais naturais litorâneos do Entre Águas) ----------
function criaMateriais() {
  const floorTex = texPiso('#e6dccb', '#d1c4ae', 4);
  const deckTex = texDeck();
  const poolTex = texPiscina();

  return {
    lajeBase: new MeshStandardMaterial({ color: '#c4b8a5', roughness: 0.88, metalness: 0.02 }),
    piso: new MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.04 }),
    deck: new MeshStandardMaterial({ map: deckTex, roughness: 0.78, metalness: 0.03 }),
    parede: new MeshStandardMaterial({ color: '#ece5d9', roughness: 0.86, metalness: 0.01 }),
    paredeTopo: new MeshStandardMaterial({ color: '#d8cfc0', roughness: 0.9, metalness: 0.0 }),
    madeira: new MeshStandardMaterial({ color: '#b48454', roughness: 0.65, metalness: 0.04 }),
    madeiraEscura: new MeshStandardMaterial({ color: '#7d5938', roughness: 0.7, metalness: 0.05 }),
    pedraClara: new MeshStandardMaterial({ color: '#dcd2c0', roughness: 0.58, metalness: 0.05 }),
    pedraVerde: new MeshStandardMaterial({ color: '#6b8c78', roughness: 0.48, metalness: 0.06 }),
    linho: new MeshStandardMaterial({ color: '#f3eee5', roughness: 0.92, metalness: 0.0 }),
    linhoAreia: new MeshStandardMaterial({ color: '#dfd3be', roughness: 0.92, metalness: 0.0 }),
    oliva: new MeshStandardMaterial({ color: '#707b53', roughness: 0.86, metalness: 0.0 }),
    tapete: new MeshStandardMaterial({ color: '#d7cab3', roughness: 0.95, metalness: 0.0 }),
    metalEscuro: new MeshStandardMaterial({ color: '#22262b', roughness: 0.38, metalness: 0.72 }),
    inox: new MeshStandardMaterial({ color: '#b8bec4', roughness: 0.28, metalness: 0.82 }),
    ceramica: new MeshStandardMaterial({ color: '#f6f4ef', roughness: 0.25, metalness: 0.05 }),
    folhagem: new MeshStandardMaterial({ color: '#4d6f40', roughness: 0.82, metalness: 0.0 }),
    folhagemClara: new MeshStandardMaterial({ color: '#638850', roughness: 0.82, metalness: 0.0 }),
    piscinaFundo: new MeshStandardMaterial({ map: poolTex, roughness: 0.35, metalness: 0.05 }),
    agua: new MeshPhysicalMaterial({
      color: '#52c4bd',
      roughness: 0.08,
      metalness: 0.02,
      transparent: true,
      opacity: 0.62,
      transmission: 0.15,
      side: DoubleSide,
    }),
    vidro: new MeshPhysicalMaterial({
      color: '#a8c6cc',
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.32,
      side: DoubleSide,
    }),
    luzQuente: new MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf7d', emissiveIntensity: 1.4, roughness: 0.4 }),
  };
}

// ---------- primitivas arquitetônicas ----------
function box(g, w, h, d, x, y, z, mat, shadow = true) {
  const m = new Mesh(new BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

function cyl(g, rTop, rBot, h, x, y, z, mat, seg = 18) {
  const m = new Mesh(new CylinderGeometry(rTop, rBot, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

/** parede cortada com topo levemente mais escuro para leitura de maquete */
function parede(g, x0, z0, x1, z1, M, alt = 2.65, esp = 0.22) {
  const dx = x1 - x0, dz = z1 - z0;
  const comp = Math.hypot(dx, dz);
  if (comp < 0.02) return;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const ang = Math.atan2(dx, dz);
  const w = new Group();
  w.position.set(cx, 0, cz);
  w.rotation.y = ang;
  box(w, esp, alt, comp, 0, alt / 2, 0, M.parede);
  box(w, esp + 0.005, 0.04, comp + 0.005, 0, alt + 0.02, 0, M.paredeTopo, false);
  g.add(w);
}

/** porta de correr envidraçada com caixilho preto */
function portaVidro(g, x0, z0, x1, z1, M, alt = 2.45) {
  const dx = x1 - x0, dz = z1 - z0;
  const comp = Math.hypot(dx, dz);
  const w = new Group();
  w.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  w.rotation.y = Math.atan2(dx, dz);
  const folhas = Math.max(2, Math.round(comp / 1.4));
  box(w, 0.07, 0.04, comp, 0, 0.02, 0, M.metalEscuro, false);
  box(w, 0.07, 0.04, comp, 0, alt, 0, M.metalEscuro, false);
  for (let i = 0; i <= folhas; i++) {
    const z = -comp / 2 + (comp * i) / folhas;
    box(w, 0.06, alt, 0.05, 0, alt / 2, z, M.metalEscuro, false);
  }
  const pane = new Mesh(new PlaneGeometry(comp - 0.08, alt - 0.08), M.vidro);
  pane.rotation.y = Math.PI / 2;
  pane.position.set(0, alt / 2, 0);
  w.add(pane);
  g.add(w);
}

/** piscina rebaixada com água turquesa translúcida e borda */
function piscina(g, x, z, w, d, M, elevada = false) {
  const p = new Group();
  p.position.set(x, 0, z);
  const baseY = elevada ? 0.45 : 0;
  if (elevada) {
    box(p, w + 0.36, 0.9, d + 0.36, 0, 0.45, 0, M.pedraClara);
  } else {
    // borda da piscina
    box(p, w + 0.32, 0.16, 0.16, 0, 0.08, -d / 2 - 0.08, M.pedraClara);
    box(p, w + 0.32, 0.16, 0.16, 0, 0.08, d / 2 + 0.08, M.pedraClara);
    box(p, 0.16, 0.16, d, -w / 2 - 0.08, 0.08, 0, M.pedraClara);
    box(p, 0.16, 0.16, d, w / 2 + 0.08, 0.08, 0, M.pedraClara);
  }
  // fundo em pastilha turquesa
  const fundo = new Mesh(new PlaneGeometry(w, d), M.piscinaFundo);
  fundo.rotation.x = -Math.PI / 2;
  fundo.position.y = elevada ? 0.56 : 0.03;
  fundo.receiveShadow = true;
  p.add(fundo);
  // lâmina d'água
  const agua = new Mesh(new PlaneGeometry(w, d), M.agua);
  agua.rotation.x = -Math.PI / 2;
  agua.position.y = elevada ? 0.84 : 0.13;
  agua.name = 'agua_superficie';
  p.add(agua);
  if (elevada) {
    // guarda-corpo de vidro na borda externa
    const gv = new Mesh(new BoxGeometry(w + 0.34, 0.45, 0.05), M.vidro);
    gv.position.set(0, baseY + 0.68, d / 2 + 0.16);
    p.add(gv);
  }
  g.add(p);
}

/** sofá elegante com almofadas */
function sofa(g, x, z, w, rotY, M, matTecido = null) {
  const t = matTecido || M.linho;
  const s = new Group();
  s.position.set(x, 0, z);
  s.rotation.y = rotY;
  box(s, w, 0.14, 0.92, 0, 0.14, 0, M.madeira);
  box(s, w - 0.16, 0.24, 0.84, 0, 0.32, 0.04, t);
  box(s, w, 0.52, 0.18, 0, 0.48, -0.38, t);
  box(s, 0.16, 0.42, 0.9, -w / 2 + 0.08, 0.4, 0, t);
  box(s, 0.16, 0.42, 0.9, w / 2 - 0.08, 0.4, 0, t);
  g.add(s);
}

/** sofá em L */
function sofaL(g, x, z, w, d, rotY, M) {
  const s = new Group();
  s.position.set(x, 0, z);
  s.rotation.y = rotY;
  sofa(s, 0, 0, w, 0, M);
  box(s, 0.95, 0.28, d, w / 2 - 0.48, 0.28, d / 2 + 0.2, M.linho);
  box(s, 0.95, 0.12, d, w / 2 - 0.48, 0.1, d / 2 + 0.2, M.madeira);
  g.add(s);
}

/** mesa de jantar retangular com cadeiras */
function mesaRetangular(g, x, z, w, d, cadeirasLado, rotY, M) {
  const m = new Group();
  m.position.set(x, 0, z);
  m.rotation.y = rotY;
  box(m, w, 0.07, d, 0, 0.74, 0, M.madeira);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(m, 0.08, 0.72, 0.08, sx * (w / 2 - 0.16), 0.36, sz * (d / 2 - 0.14), M.madeiraEscura);
  for (let i = 0; i < cadeirasLado; i++) {
    const cx = -w / 2 + (w / cadeirasLado) * (i + 0.5);
    for (const sz of [-1, 1]) {
      const cz = sz * (d / 2 + 0.26);
      box(m, 0.44, 0.06, 0.44, cx, 0.45, cz, M.linhoAreia);
      box(m, 0.44, 0.36, 0.06, cx, 0.64, cz + sz * 0.2, M.madeira);
    }
  }
  g.add(m);
}

/** mesa redonda com cadeiras */
function mesaRedonda(g, x, z, r, nCad, M, matTampo = null) {
  const m = new Group();
  m.position.set(x, 0, z);
  cyl(m, r, r, 0.06, 0, 0.75, 0, matTampo || M.madeira, 24);
  cyl(m, 0.18, 0.28, 0.72, 0, 0.36, 0, M.madeiraEscura, 16);
  for (let i = 0; i < nCad; i++) {
    const a = (i / nCad) * Math.PI * 2;
    const cx = Math.cos(a) * (r + 0.32), cz = Math.sin(a) * (r + 0.32);
    const c = new Group();
    c.position.set(cx, 0, cz);
    c.rotation.y = -a + Math.PI / 2;
    box(c, 0.42, 0.06, 0.42, 0, 0.44, 0, M.linhoAreia);
    box(c, 0.42, 0.34, 0.06, 0, 0.62, 0.19, M.madeira);
    m.add(c);
  }
  g.add(m);
}

/** cama king com cabeceira ripada, criados e abajures acesos */
function cama(g, x, z, rotY, M) {
  const c = new Group();
  c.position.set(x, 0, z);
  c.rotation.y = rotY;
  // tapete
  box(c, 2.8, 0.02, 2.6, 0, 0.01, 0.15, M.tapete, false);
  // base + colchão
  box(c, 1.95, 0.28, 2.08, 0, 0.16, 0, M.linhoAreia);
  box(c, 1.88, 0.22, 2.0, 0, 0.38, 0, M.linho);
  // manta nos pés
  box(c, 1.92, 0.06, 0.72, 0, 0.5, 0.6, M.linhoAreia);
  // travesseiros
  box(c, 0.76, 0.14, 0.42, -0.44, 0.54, -0.68, M.linho);
  box(c, 0.76, 0.14, 0.42, 0.44, 0.54, -0.68, M.linho);
  // cabeceira + painel de madeira
  box(c, 2.1, 0.85, 0.1, 0, 0.55, -1.04, M.linhoAreia);
  box(c, 2.6, 2.2, 0.06, 0, 1.15, -1.12, M.madeira);
  // criados e abajures
  for (const sx of [-1.25, 1.25]) {
    box(c, 0.45, 0.34, 0.4, sx, 0.24, -0.84, M.madeira);
    cyl(c, 0.11, 0.14, 0.22, sx, 0.54, -0.84, M.luzQuente, 12);
  }
  g.add(c);
}

/** escada em degraus de madeira */
function escada(g, x, z, degraus, comp, larg, rotY, M) {
  const e = new Group();
  e.position.set(x, 0, z);
  e.rotation.y = rotY;
  const passo = comp / degraus;
  const altTotal = 2.45;
  for (let i = 0; i < degraus; i++) {
    const h = ((i + 1) / degraus) * altTotal;
    box(e, passo + 0.04, 0.1, larg, -comp / 2 + passo * (i + 0.5), h, 0, M.madeira);
  }
  g.add(e);
}

/** planta tropical em vaso */
function plantaVaso(g, x, z, escala, M) {
  const p = new Group();
  p.position.set(x, 0, z);
  cyl(p, 0.22 * escala, 0.16 * escala, 0.38 * escala, 0, 0.19 * escala, 0, M.pedraClara, 12);
  const folhas = [
    [0, 0.65, 0, 0.34],
    [0.2, 0.52, 0.14, 0.24],
    [-0.18, 0.56, -0.12, 0.25],
    [0.12, 0.58, -0.18, 0.22],
    [-0.14, 0.48, 0.18, 0.22],
  ];
  for (const [fx, fy, fz, r] of folhas) {
    const s = new Mesh(new SphereGeometry(r * escala, 10, 8), fx >= 0 ? M.folhagem : M.folhagemClara);
    s.position.set(fx * escala, fy * escala, fz * escala);
    s.scale.set(1.1, 0.75, 1.1);
    s.castShadow = true;
    p.add(s);
  }
  g.add(p);
}

// ============================================================================
// 1. BEACH LAKE — PAVIMENTO TÉRREO (tipo)
// ============================================================================
function constroiBeachLake(M) {
  const g = new Group();

  // laje principal + recorte da suíte térrea à esquerda e piscina no fundo à direita
  box(g, 15.6, 0.32, 9.6, 0.2, -0.16, 0.2, M.lajeBase);
  box(g, 15.4, 0.04, 9.4, 0.2, 0.02, 0.2, M.piso, false);
  // extensão da suíte 01 à esquerda
  box(g, 4.4, 0.32, 4.4, -5.8, -0.16, 3.2, M.lajeBase);
  box(g, 4.2, 0.04, 4.2, -5.8, 0.02, 3.2, M.piso, false);
  // deck da piscina ao fundo-direita
  box(g, 6.2, 0.32, 3.4, 4.6, -0.16, -4.8, M.lajeBase);
  box(g, 6.0, 0.04, 3.2, 4.6, 0.02, -4.8, M.piso, false);

  // paredes externas e divisórias internas (layout exato de 01_Pavimento_terreo_Variante_A)
  parede(g, -4.4, -3.2, 2.2, -3.2, M); // parede da TV / escada
  parede(g, -4.4, -3.2, -4.4, 1.2, M); // lateral esquerda
  parede(g, -7.8, 1.2, -4.0, 1.2, M); // topo suíte 01
  parede(g, -7.8, 1.2, -7.8, 5.2, M); // parede esquerda suíte 01
  parede(g, -7.8, 5.2, -3.8, 5.2, M); // frente suíte 01
  parede(g, -3.8, 1.8, -3.8, 5.2, M); // divisória suíte / WC
  parede(g, -3.8, 5.2, -1.6, 5.2, M); // frente WC
  parede(g, -1.6, 2.2, -1.6, 5.2, M); // direita WC
  parede(g, -1.6, 4.6, 7.6, 4.6, M, 1.35); // mureta baixa frontal (cozinha + bancada gourmet)
  // divisória lavanderia atrás da escada
  parede(g, -4.4, -4.6, -1.2, -4.6, M, 2.1);
  parede(g, -4.4, -4.6, -4.4, -3.2, M, 2.1);
  parede(g, -1.2, -4.6, -1.2, -3.2, M, 2.1);

  // grandes portas de vidro entre o living e a varanda gourmet
  portaVidro(g, 2.2, -3.1, 2.2, 4.4, M);

  // escada de madeira ao fundo-esquerda
  escada(g, -2.5, -2.55, 11, 3.6, 1.15, 0, M);

  // painel de TV e rack no living
  box(g, 3.2, 2.1, 0.12, 0.4, 1.25, -3.02, M.madeira);
  box(g, 3.1, 0.45, 0.48, 0.4, 0.38, -2.75, M.madeira);
  box(g, 1.5, 0.88, 0.06, 0.4, 1.32, -2.93, M.metalEscuro, false);

  // living e jantar
  box(g, 3.8, 0.02, 3.1, 0.0, 0.05, -0.6, M.tapete, false);
  sofa(g, 0.3, 0.5, 2.6, Math.PI, M);
  cyl(g, 0.55, 0.55, 0.34, -0.1, 0.19, -0.75, M.madeira, 20);
  cyl(g, 0.32, 0.32, 0.42, 0.55, 0.23, -0.95, M.madeiraEscura, 16);
  // poltrona
  box(g, 0.85, 0.34, 0.82, 1.45, 0.22, -1.2, M.linhoAreia);
  box(g, 0.85, 0.52, 0.16, 1.45, 0.48, -1.55, M.linhoAreia);
  // mesa de jantar redonda
  mesaRedonda(g, -2.4, 0.5, 0.82, 6, M);

  // cozinha com ilha curva + bancada
  box(g, 3.2, 0.9, 0.98, 0.0, 0.47, 2.25, M.pedraClara);
  box(g, 0.85, 0.04, 0.58, -0.1, 0.94, 2.25, M.metalEscuro, false); // cooktop
  for (const bx of [-0.5, 0.35]) cyl(g, 0.2, 0.18, 0.64, bx, 0.34, 1.55, M.madeira, 12);
  box(g, 3.5, 0.88, 0.68, 0.1, 0.46, 4.05, M.pedraClara);
  box(g, 0.82, 1.85, 0.75, 1.65, 0.95, 4.0, M.inox); // geladeira

  // suíte térrea 01 + WC 01
  cama(g, -5.9, 3.4, Math.PI, M);
  box(g, 0.55, 2.1, 1.5, -4.2, 1.07, 3.5, M.madeiraEscura); // armário
  box(g, 0.75, 0.82, 0.48, -2.6, 0.43, 2.6, M.pedraClara); // bancada WC
  box(g, 0.42, 0.42, 0.55, -2.5, 0.23, 3.9, M.ceramica); // vaso sanitário

  // varanda gourmet (direita)
  box(g, 3.4, 0.02, 2.7, 4.6, 0.05, -2.1, M.tapete, false);
  sofa(g, 4.5, -2.6, 2.4, 0, M, M.oliva);
  cyl(g, 0.5, 0.5, 0.32, 4.0, 0.18, -1.65, M.madeira, 18);
  mesaRetangular(g, 5.1, 1.1, 2.6, 1.15, 3, Math.PI / 2, M);
  // bancada gourmet + churrasqueira
  box(g, 3.8, 0.88, 0.68, 5.0, 0.46, 4.05, M.pedraClara);
  box(g, 0.95, 0.48, 0.58, 6.2, 1.14, 4.02, M.inox);

  // piscina privativa ao fundo-direita
  piscina(g, 4.6, -4.8, 4.8, 2.3, M, false);

  // plantas tropicais
  plantaVaso(g, 2.65, -3.2, 1.15, M);
  plantaVaso(g, 7.2, 3.7, 1.1, M);

  const poses = {
    tipologia: 'tipo',
    quadro: [1600, 900],
    sensor: 36,
    frente: { loc: [0.5, 5.8, 24.0], alvo: [0.5, 0.9, 0.4], lente: 45, sx: 0.0, sy: 0.0 },
    corte: { loc: [-3.5, 19.5, 19.2], alvo: [0.2, 0.4, 0.4], lente: 46, sx: 0.02, sy: 0.0 },
    comodos: {
      living: { loc: [-2.8, 1.65, 1.2], alvo: [3.5, 1.2, -0.8], lente: 26, sx: 0, sy: -0.04 },
      cozinha: { loc: [-2.4, 1.65, 3.1], alvo: [2.2, 1.1, 1.8], lente: 26, sx: 0, sy: -0.04 },
      varanda: { loc: [2.6, 1.65, 3.2], alvo: [5.5, 1.1, -1.2], lente: 26, sx: 0, sy: -0.04 },
      piscina: { loc: [2.2, 1.9, -2.2], alvo: [5.2, 0.4, -4.8], lente: 28, sx: 0, sy: -0.04 },
      suite: { loc: [-4.4, 1.65, 2.0], alvo: [-6.4, 1.1, 3.8], lente: 26, sx: 0, sy: -0.04 },
    },
    hotspots: {
      living: [0.1, 1.1, -0.3],
      cozinha: [0.1, 1.1, 2.4],
      varanda: [5.1, 1.1, 1.0],
      piscina: [4.6, 0.6, -4.8],
      suite: [-5.9, 1.1, 3.4],
    },
    caixa: { x: [-8.0, 8.0], y: [-0.32, 2.75], z: [-6.6, 5.5] },
    centro: [0.0, 0.8, 0.0],
  };

  return { grupo: g, poses };
}

// ============================================================================
// 2. BEACH LAKE — ROOFTOP OPCIONAL 56 m² (rooftop_lake)
// ============================================================================
function constroiRooftopLake(M) {
  const g = new Group();

  // laje principal do rooftop
  box(g, 11.4, 0.32, 7.6, 0.4, -0.16, 0.2, M.lajeBase);
  box(g, 11.2, 0.04, 7.4, 0.4, 0.02, 0.2, M.piso, false);
  // lajes técnicas laterais
  box(g, 3.2, 0.32, 3.6, -5.8, -0.16, 2.2, M.lajeBase);
  box(g, 3.0, 0.04, 3.4, -5.8, 0.02, 2.2, M.lajeBase, false);

  // paredes do volume fechado (escada + estar íntimo + lavabo)
  parede(g, -4.6, -3.4, 2.0, -3.4, M, 2.4);
  parede(g, -4.6, -3.4, -4.6, 0.8, M, 2.4);
  parede(g, -7.2, 0.6, -4.6, 0.6, M, 1.4);
  parede(g, -7.2, 0.6, -7.2, 3.8, M, 1.4);
  parede(g, -7.2, 3.8, -2.6, 3.8, M, 1.4);
  parede(g, -4.4, 0.6, -4.4, 3.8, M, 2.2);
  parede(g, -2.6, 0.6, -2.6, 3.8, M, 2.2);
  parede(g, -2.6, 3.8, 1.4, 3.8, M, 1.2); // bancada gourmet
  // parede de fundo do lounge descoberto + jardineira
  parede(g, 2.0, -3.4, 5.8, -3.4, M, 1.5);
  parede(g, 5.8, -3.4, 5.8, 0.4, M, 1.2);

  // porta de vidro para o terraço
  portaVidro(g, 1.4, -3.2, 1.4, 3.6, M, 2.2);

  // escada em L de madeira
  escada(g, -3.2, -2.3, 9, 2.6, 1.0, 0, M);

  // estar íntimo + mesa redonda verde + bancada gourmet
  sofa(g, -3.2, -0.6, 1.7, Math.PI / 2, M, M.linhoAreia);
  mesaRedonda(g, -0.8, 1.6, 0.72, 6, M, M.pedraVerde);
  box(g, 2.8, 0.88, 0.64, -0.6, 0.46, 3.3, M.pedraClara);
  box(g, 0.65, 0.04, 0.45, -0.6, 0.92, 3.3, M.metalEscuro, false);

  // lavabo
  box(g, 0.62, 0.82, 0.42, -3.9, 0.43, 1.4, M.pedraClara);
  box(g, 0.4, 0.4, 0.52, -3.9, 0.22, 2.5, M.ceramica);

  // terraço descoberto: sofá, pufes oliva e jardineira tropical
  sofa(g, 2.6, -2.4, 2.1, 0, M);
  cyl(g, 0.36, 0.36, 0.36, 2.4, 0.2, -0.4, M.oliva, 16);
  cyl(g, 0.36, 0.36, 0.36, 3.3, 0.2, -0.4, M.oliva, 16);
  // jardineira cheia de vegetação tropical
  box(g, 1.5, 0.75, 3.2, 4.85, 0.38, -1.6, M.pedraClara);
  plantaVaso(g, 4.85, -2.5, 1.25, M);
  plantaVaso(g, 4.85, -1.5, 1.35, M);
  plantaVaso(g, 4.85, -0.5, 1.2, M);

  // deck de madeira elevado + piscina elevada com borda de vidro
  box(g, 1.9, 0.56, 3.2, 2.4, 0.28, 2.0, M.deck);
  piscina(g, 4.6, 1.9, 2.3, 3.0, M, true);

  const poses = {
    tipologia: 'rooftop_lake',
    quadro: [1600, 900],
    sensor: 36,
    frente: { loc: [0.4, 5.2, 20.0], alvo: [0.4, 0.9, 0.2], lente: 45, sx: 0.0, sy: 0.0 },
    corte: { loc: [-3.2, 16.5, 15.8], alvo: [0.3, 0.4, 0.3], lente: 46, sx: 0.02, sy: 0.0 },
    comodos: {
      piscina: { loc: [2.0, 1.85, 2.4], alvo: [4.8, 0.8, 1.8], lente: 26, sx: 0, sy: -0.04 },
      lounge: { loc: [1.5, 1.65, 0.8], alvo: [3.2, 1.0, -2.2], lente: 26, sx: 0, sy: -0.04 },
      estar: { loc: [1.0, 1.65, 1.2], alvo: [-1.8, 1.1, 1.2], lente: 26, sx: 0, sy: -0.04 },
      vista: { loc: [2.4, 1.75, -1.2], alvo: [5.0, 1.0, -1.6], lente: 26, sx: 0, sy: -0.04 },
    },
    hotspots: {
      piscina: [4.6, 1.05, 1.9],
      lounge: [2.7, 1.0, -1.6],
      estar: [-0.8, 1.0, 1.5],
      vista: [4.8, 1.15, -1.6],
    },
    caixa: { x: [-7.4, 6.2], y: [-0.32, 2.5], z: [-3.8, 4.1] },
    centro: [0.0, 0.8, 0.0],
  };

  return { grupo: g, poses };
}

// ============================================================================
// 3. BEACH HOUSE — PAVIMENTO TÉRREO (cobertura)
// ============================================================================
function constroiBeachHouse(M) {
  const g = new Group();

  // laje ampla quase quadrada (304 m²)
  box(g, 14.2, 0.34, 13.8, 0.0, -0.17, 0.0, M.lajeBase);
  box(g, 14.0, 0.04, 13.6, 0.0, 0.02, 0.0, M.piso, false);

  // paredes perimetrais e internas
  parede(g, -6.4, -6.4, 6.4, -6.4, M); // parede dos fundos (cozinha + gourmet)
  parede(g, -6.4, -6.4, -6.4, 6.2, M); // lateral esquerda
  parede(g, -6.4, 6.2, -1.8, 6.2, M); // frente suíte esquerda
  parede(g, -3.2, 1.4, -3.2, 6.2, M); // divisória suíte esquerda / WC
  parede(g, -6.4, 1.4, -3.2, 1.4, M); // topo suíte esquerda
  parede(g, -1.8, 1.2, 1.8, 1.2, M); // topo suíte central
  parede(g, -1.8, 1.2, -1.8, 6.2, M); // esquerda suíte central
  parede(g, 1.8, 1.2, 1.8, 5.2, M); // direita suíte central
  parede(g, -1.8, 5.2, 1.8, 5.2, M); // frente suíte central

  // grande porta de vidro entre living e varanda gourmet
  portaVidro(g, 1.8, -6.2, 1.8, 1.0, M);

  // cozinha linear com pedra verde e mesa longa de 10 lugares
  box(g, 4.4, 0.9, 0.72, -1.0, 0.47, -5.85, M.madeira);
  box(g, 4.4, 0.8, 0.08, -1.0, 1.35, -6.22, M.pedraVerde, false);
  box(g, 0.85, 2.0, 0.75, -3.6, 1.02, -5.85, M.inox);
  mesaRetangular(g, -0.9, -4.1, 3.2, 1.15, 4, 0, M);

  // escada de madeira à esquerda
  escada(g, -5.1, -1.8, 11, 3.2, 1.35, Math.PI / 2, M);

  // living amplo com sofá em L
  box(g, 4.2, 0.02, 3.4, -0.9, 0.05, -1.4, M.tapete, false);
  sofaL(g, -0.8, -1.6, 3.2, 1.6, 0, M);
  cyl(g, 0.45, 0.45, 0.34, -2.5, 0.19, -0.8, M.linhoAreia, 16);

  // 2 suítes térreas
  cama(g, -4.8, 4.1, 0, M);
  cama(g, 0.0, 3.1, Math.PI / 2, M);

  // varanda gourmet (topo-direita)
  box(g, 4.0, 0.88, 0.72, 4.2, 0.46, -5.85, M.pedraClara);
  box(g, 0.95, 0.48, 0.58, 5.5, 1.14, -5.82, M.inox);
  mesaRetangular(g, 4.1, -4.1, 3.0, 1.1, 4, 0, M);
  box(g, 3.8, 0.02, 3.2, 4.2, 0.05, -1.0, M.tapete, false);
  sofa(g, 2.8, -0.9, 2.6, Math.PI / 2, M);
  box(g, 0.95, 0.3, 0.75, 4.4, 0.17, -1.0, M.madeiraEscura); // mesa de centro orgânica
  box(g, 0.78, 0.36, 0.78, 5.6, 0.22, -0.4, M.linhoAreia);

  // piscina privativa ampla (inferior-direita)
  piscina(g, 4.8, 3.9, 2.8, 4.8, M, false);

  // plantas tropicais
  plantaVaso(g, 6.2, -5.4, 1.25, M);
  plantaVaso(g, 2.6, 3.8, 1.35, M);
  plantaVaso(g, 6.2, 0.8, 1.1, M);

  const poses = {
    tipologia: 'cobertura',
    quadro: [1600, 900],
    sensor: 36,
    frente: { loc: [0.0, 6.2, 26.0], alvo: [0.0, 0.9, 0.0], lente: 45, sx: 0.0, sy: 0.0 },
    corte: { loc: [-3.2, 21.5, 20.5], alvo: [0.0, 0.4, 0.2], lente: 46, sx: 0.02, sy: 0.0 },
    comodos: {
      living: { loc: [-2.8, 1.65, -0.2], alvo: [2.8, 1.1, -2.0], lente: 26, sx: 0, sy: -0.04 },
      cozinha: { loc: [-3.2, 1.65, -3.2], alvo: [0.8, 1.2, -5.2], lente: 26, sx: 0, sy: -0.04 },
      varanda: { loc: [2.2, 1.65, 0.4], alvo: [4.8, 1.1, -4.0], lente: 26, sx: 0, sy: -0.04 },
      piscina: { loc: [2.6, 2.0, 1.2], alvo: [5.0, 0.5, 4.2], lente: 28, sx: 0, sy: -0.04 },
      suite: { loc: [-1.4, 1.65, 2.2], alvo: [0.8, 1.1, 3.4], lente: 26, sx: 0, sy: -0.04 },
    },
    hotspots: {
      living: [-0.8, 1.1, -1.4],
      cozinha: [-0.9, 1.1, -4.4],
      varanda: [4.2, 1.1, -1.2],
      piscina: [4.8, 0.6, 3.9],
      suite: [0.0, 1.1, 3.1],
    },
    caixa: { x: [-7.2, 7.2], y: [-0.34, 2.75], z: [-7.0, 7.0] },
    centro: [0.0, 0.8, 0.0],
  };

  return { grupo: g, poses };
}

let materiaisCache = null;

export function constroiMaquete(tipologia) {
  materiaisCache ||= criaMateriais();
  if (tipologia === 'rooftop_lake') return constroiRooftopLake(materiaisCache);
  if (tipologia === 'cobertura') return constroiBeachHouse(materiaisCache);
  return constroiBeachLake(materiaisCache);
}
