// Dados do empreendimento Entre Águas Milagres — 4 casas lado a lado no explorador horizontal.

// ---------- o conjunto de casas ----------
export const PREDIO = {
  modo: 'horizontal',
  // 4 casas lado a lado (da esquerda para a direita: R = 1, 2, 3, 4 no mapa de IDs)
  primeiro: 1,
  ultimo: 4,
  // a casa de exemplo: os botões de explorar abrem nela, e a página se prepara por ela
  exemplo: 1,
  // maquetes 3D interativas 360° fiéis às plantas oficiais (Térreo · 1º Pavimento · Rooftop)
  voo: null,
  tem3d: true,
  regua: [1, 4],
};

/** a tipologia de cada casa (uma chave de TIPOLOGIAS) */
export const tipologiaDoAndar = (casa) => (casa === 1 ? 'tipo' : casa === 2 ? 'rooftop_lake' : casa === 3 ? 'cobertura' : 'rooftop_house');

/** detalhes específicos de cada uma das 4 casas exibidas lado a lado */
const CASAS = {
  1: { rotulo: 'Casa 01', etiqueta: 'Beach Lake', resumo: '204 m² · até 4 suítes · 2 vagas', preco: 'A partir de R$ 3.095.000' },
  2: { rotulo: 'Casa 02', etiqueta: 'Beach Lake+', resumo: '261 m² · piscina + rooftop 56 m²', preco: 'Sob consulta' },
  3: { rotulo: 'Casa 03', etiqueta: 'Beach House', resumo: '304 m² · até 5 suítes · 3 vagas', preco: 'Sob consulta' },
  4: { rotulo: 'Casa 04', etiqueta: 'Beach House+', resumo: '367 m² · piscina + rooftop 63 m²', preco: 'Sob consulta' },
};

export const STATUS = {
  disponivel: 'Disponível',
  reservado: 'Reservado',
  vendido: 'Vendido',
};

// status por casa (o que não está aqui é "disponivel")
const STATUS_ANDAR = {};

const STATUS_UNIDADE = {};

export const TIPOLOGIAS = {
  tipo: {
    nome: 'Beach Lake',
    titulo: (casa) => (casa === 2 ? 'Beach Lake · Rooftop' : 'Beach Lake'),
    area: 204,
    suites: 4,
    vagas: 2,
    resumo: '204 a 261 m² · até 4 suítes · 2 vagas',
    preco: (casa) => CASAS[casa]?.preco ?? 'A partir de R$ 3.095.000',
    texto:
      'A partir de 204 m² (ou 261 m² com varanda, piscina privativa e rooftop opcional de 56 m²). Até 4 suítes, 2 vagas, cozinha e estar integrados à varanda gourmet pé na areia frente à lagoa.',
    numeros: [
      ['204–261 m²', 'área privativa'],
      ['Até 4', 'suítes'],
      ['2', 'vagas'],
    ],
    corte: { img: 'img/tipo/corte', fundo: '#0d141a' },
    comodos: [
      ['living', 'Living e jantar'],
      ['cozinha', 'Cozinha com ilha'],
      ['varanda', 'Varanda gourmet'],
      ['piscina', 'Piscina e deck'],
      ['suite', 'Suíte térrea'],
    ],
  },
  rooftop_lake: {
    nome: 'Beach Lake · Rooftop',
    titulo: () => 'Beach Lake · Rooftop',
    area: 261,
    suites: 4,
    vagas: 2,
    resumo: '261 m² · piscina + rooftop de 56 m²',
    preco: () => 'Sob consulta',
    texto:
      'Versão completa da Beach Lake com rooftop opcional de 56 m²: piscina elevada com borda de vidro, deck em madeira, estar íntimo, bancada gourmet, lavabo e vista panorâmica para o coqueiral e o mar.',
    numeros: [
      ['261 m²', 'com rooftop de 56 m²'],
      ['Até 4', 'suítes'],
      ['2', 'vagas'],
    ],
    corte: { img: 'img/rooftop_lake/corte', fundo: '#0d141b' },
    comodos: [
      ['piscina', 'Piscina elevada'],
      ['lounge', 'Lounge descoberto'],
      ['estar', 'Estar íntimo e gourmet'],
      ['vista', 'Orla e lagoas'],
    ],
  },
  cobertura: {
    nome: 'Beach House',
    titulo: (casa) => (casa === 4 ? 'Beach House · Rooftop' : 'Beach House'),
    area: 304,
    suites: 5,
    vagas: 3,
    resumo: '304 a 367 m² · até 5 suítes · 3 vagas',
    preco: (casa) => CASAS[casa]?.preco ?? 'Sob consulta',
    texto:
      'A partir de 304 m², chegando a 367 m² com rooftop opcional de 63 m² com piscina elevada. Até 5 suítes (ou opção de sala ampliada), 3 vagas e piscina privativa à beira das lagoas cristalinas.',
    numeros: [
      ['304–367 m²', 'com rooftop opcional de 63 m²'],
      ['Até 5', 'suítes'],
      ['3', 'vagas'],
    ],
    corte: { img: 'img/cobertura/corte', fundo: '#03080d' },
    comodos: [
      ['living', 'Sala ampliada'],
      ['cozinha', 'Cozinha e jantar'],
      ['varanda', 'Varanda gourmet'],
      ['piscina', 'Rooftop e piscina'],
      ['suite', 'Suíte térrea'],
    ],
  },
  rooftop_house: {
    nome: 'Beach House · Rooftop',
    titulo: () => 'Beach House · Rooftop',
    area: 367,
    suites: 5,
    vagas: 3,
    resumo: '367 m² · piscina + rooftop de 63 m²',
    preco: () => 'Sob consulta',
    texto:
      'Configuração máxima da Beach House com 367 m² totais e rooftop opcional de 63 m²: piscina elevada com borda de vidro, espaço gourmet completo, mesa de jantar, estar descoberto e vista para o mar da Praia do Patacho.',
    numeros: [
      ['367 m²', 'com rooftop de 63 m²'],
      ['Até 5', 'suítes'],
      ['3', 'vagas'],
    ],
    corte: { img: 'img/cobertura/corte', fundo: '#03080d' },
    comodos: [
      ['piscina', 'Piscina elevada 63 m²', 'img/cobertura/piscina'],
      ['lounge', 'Lounge gourmet', 'img/cobertura/living'],
      ['estar', 'Cozinha e jantar', 'img/cobertura/cozinha'],
      ['vista', 'Terraço e vista mar', 'img/lazer/terraco'],
    ],
  },
};

/** cômodos reais de cada pavimento oficial (Térreo · 1º Pavimento · Rooftop · 3 Pavimentos) */
export const PAVIMENTOS = {
  beach_lake: {
    terreo: [
      ['living', 'Living e jantar', 'img/tipo/living'],
      ['cozinha', 'Cozinha com ilha', 'img/tipo/cozinha'],
      ['varanda', 'Varanda gourmet', 'img/tipo/varanda'],
      ['piscina', 'Piscina e deck', 'img/tipo/piscina'],
      ['suite', 'Suíte 01 (térrea)', 'img/tipo/suite'],
    ],
    pav1: [
      ['suite_master', 'Suíte 04 Master (banheira)', 'img/tipo/suite'],
      ['suite_03', 'Suíte 03 (varanda)', 'img/tipo/suite'],
      ['suite_02', 'Suíte 02', 'img/tipo/suite'],
      ['varanda_sup', 'Varanda conjugada', 'img/tipo/varanda'],
    ],
    rooftop: [
      ['piscina', 'Piscina elevada (56 m²)', 'img/rooftop_lake/piscina'],
      ['lounge', 'Lounge descoberto', 'img/rooftop_lake/lounge'],
      ['estar', 'Estar íntimo e gourmet', 'img/rooftop_lake/estar'],
      ['vista', 'Orla e lagoas', 'img/rooftop_lake/vista'],
    ],
    todos: [
      ['terreo', 'Térreo · Social e piscina', 'img/tipo/living'],
      ['pav1', '1º Pavimento · 3 suítes', 'img/tipo/suite'],
      ['rooftop', 'Rooftop opcional · 56 m²', 'img/rooftop_lake/piscina'],
    ],
  },
  beach_house: {
    terreo: [
      ['living', 'Sala ampliada', 'img/cobertura/living'],
      ['cozinha', 'Cozinha e jantar', 'img/cobertura/cozinha'],
      ['varanda', 'Varanda gourmet', 'img/cobertura/varanda'],
      ['piscina', 'Piscina privativa', 'img/lazer/casa-praia'],
      ['suite', 'Suítes térreas', 'img/cobertura/suite'],
    ],
    pav1: [
      ['suite_master', 'Suíte Master', 'img/cobertura/suite'],
      ['varanda_sup', 'Varanda Master', 'img/cobertura/varanda'],
      ['suite_02', 'Suíte 02', 'img/cobertura/suite'],
      ['suite_03', 'Suíte 03', 'img/cobertura/suite'],
    ],
    rooftop: [
      ['piscina', 'Piscina elevada (63 m²)', 'img/cobertura/piscina'],
      ['lounge', 'Lounge gourmet', 'img/cobertura/living'],
      ['estar', 'Espaço gourmet e jantar', 'img/cobertura/cozinha'],
      ['vista', 'Vista Praia do Patacho', 'img/lazer/terraco'],
    ],
    todos: [
      ['terreo', 'Térreo · Sala ampliada e piscina', 'img/cobertura/living'],
      ['pav1', '1º Pavimento · Suíte Master + 2 suítes', 'img/cobertura/suite'],
      ['rooftop', 'Rooftop opcional · 63 m²', 'img/cobertura/piscina'],
    ],
  },
};

export const casaDaTipologia = (tip) => (tip === 'cobertura' || tip === 'rooftop_house' ? 'beach_house' : 'beach_lake');
export const nivelInicialDaTipologia = (tip) => (tip === 'rooftop_lake' || tip === 'rooftop_house' ? 'rooftop' : 'terreo');

// ---------- montagem (não precisa mexer daqui para baixo) ----------
/** 10,8 → "R$ 10,8 mi"; 1,05 → "R$ 1,05 mi"; 0,85 → "R$ 850 mil"; um texto passa como está */
export const reais = (v) => {
  if (typeof v !== 'number') return v;
  if (v >= 2) return `R$ ${v.toFixed(1).replace('.', ',')} mi`;
  if (v >= 1) return `R$ ${v.toFixed(2).replace(/0$/, '').replace('.', ',')} mi`;
  return `R$ ${Math.round(v * 1000)} mil`;
};

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export const ANDARES = {};
for (let andar = PREDIO.primeiro; andar <= PREDIO.ultimo; andar++) {
  const tipologia = tipologiaDoAndar(andar);
  const tip = TIPOLOGIAS[tipologia];
  const info = CASAS[andar];
  if (!tip?.unidades?.length) {
    // uma unidade/casa por marcador
    const status = STATUS_ANDAR[andar] ?? 'disponivel';
    const preco = reais(info?.preco ?? tip.preco(andar));
    ANDARES[andar] = {
      andar,
      tipologia,
      status,
      preco,
      resumo: info?.resumo ?? tip.resumo,
      rotulo: info?.rotulo ?? tip.rotulo,
      etiqueta: info?.etiqueta ?? tip.nome,
      numeroCurto: String(andar).padStart(2, '0'),
      precoCard: status === 'vendido' ? 'Unidade vendida' : preco,
      unidades: null,
    };
    continue;
  }
  // várias unidades por andar
  const unidades = tip.unidades.map((un) => {
    const numero = `${andar}${un.final}`;
    const status = STATUS_UNIDADE[numero] ?? 'disponivel';
    const valor = un.preco(andar);
    return { ...un, numero, status, valor, preco: reais(valor) };
  });
  const livres = unidades.filter((u) => u.status !== 'vendido');
  const disponiveis = unidades.filter((u) => u.status === 'disponivel').length;
  const status = disponiveis ? 'disponivel' : livres.length ? 'reservado' : 'vendido';
  const valores = livres.map((u) => u.valor).filter((v) => typeof v === 'number');
  const preco = valores.length ? `a partir de ${reais(Math.min(...valores))}` : livres.length ? reais(livres[0].valor) : 'Andar vendido';
  ANDARES[andar] = {
    andar,
    tipologia,
    status,
    preco,
    resumo: `${plural(unidades.length, 'unidade', 'unidades')} · ${plural(disponiveis, 'disponível', 'disponíveis')}`,
    precoCard: preco,
    unidades,
  };
}

export const ordinal = (n) => `${n}º`;
