// Dados da Planta de Implantação oficial (00_PLANTAS_BAIXAS/01_Implantacao/01_Planta_Geral.jpg)
// Coordenadas [x, y] em porcentagem (0–100) sobre a faixa aérea recortada (1499 × 360).

export const ZONAS_UNIDADES = [
  {
    id: 'beach_house',
    nome: 'Unidades Beach House',
    resumo: '304 a 367 m² · até 5 suítes · 3 vagas · Rooftop opcional 63 m²',
    preco: 'Sob consulta',
    descricao:
      'Setor mais reservado da implantação, junto à mata preservada e a uma lagoa privativa a oeste. Casas amplas de dois pavimentos com opção de sala ampliada e rooftop de 63 m².',
    andarAlvo: 3, // abre Beach House no explorador 3D 360°
    etiqueta: [23.2, 47.0],
    poligonos: [
      '18.1,28.5 29.6,34.5 29.0,48.5 18.0,42.5',
      '16.8,51.0 27.9,51.5 27.9,68.2 16.5,67.5',
    ],
    fotos: [
      { src: 'img/implantacao/beach-house-vista.webp', legenda: 'Beach House · Fachada com pergolado e piscina privativa' },
      { src: 'img/implantacao/recepcao.webp', legenda: 'Casas integradas às lagoas de água doce' },
    ],
  },
  {
    id: 'beach_lake',
    nome: 'Unidades Beach Lake',
    resumo: '204 a 261 m² · até 4 suítes · 2 vagas · Rooftop opcional 56 m²',
    preco: 'A partir de R$ 3.095.000',
    descricao:
      'Distribuídas ao longo das curvas orgânicas das grandes lagoas balneáveis centrais e norte, todas as unidades Beach Lake têm acesso direto à praia de areia branca e água doce.',
    andarAlvo: 1, // abre Beach Lake no explorador 3D 360°
    etiqueta: [46.5, 44.5],
    poligonos: [
      '23.0,15.5 29.0,21.5 34.5,19.0 43.2,10.5 46.5,12.5 58.6,24.5 72.0,18.0 82.0,32.5 80.5,39.0 70.5,25.5 58.6,31.0 44.5,19.0 34.5,26.5 27.5,27.0 22.0,20.0',
      '34.0,33.0 45.0,24.5 56.5,33.5 55.2,40.5 44.5,32.5 35.5,40.0',
      '60.0,37.0 72.5,32.5 84.5,51.0 82.8,59.5 71.5,40.5 60.2,44.5',
      '31.2,51.5 57.5,56.5 57.5,64.0 30.8,59.5',
      '60.2,57.5 74.5,62.5 82.2,74.5 81.8,81.5 75.5,79.0 75.0,71.5 60.0,64.5',
    ],
    fotos: [
      { src: 'img/implantacao/lagoas-casas.webp', legenda: 'Conjunto Beach Lake debruçado sobre as lagoas balneáveis' },
      { src: 'img/implantacao/beach-lake-entardecer.webp', legenda: 'Pôr do sol nas lagoas entre as unidades Beach Lake' },
    ],
  },
];

export const PONTOS_IMPLANTACAO = [
  {
    numero: 1,
    nome: 'Áreas de serviço / operacionais',
    categoria: 'infra',
    descricao:
      'Núcleos de apoio técnico, manutenção, governança e operação hoteleira posicionados discretamente nas extremidades do terreno para preservar o silêncio das áreas residenciais.',
    pinos: [
      [15.9, 53.0],
      [87.1, 52.5],
    ],
    fotos: [
      { src: 'img/implantacao/portaria.webp', legenda: 'Infraestrutura e acesso de serviço integrados ao paisagismo' },
      { src: 'img/implantacao/recepcao.webp', legenda: 'Gestão profissional e manutenção dedicada do condomínio' },
    ],
  },
  {
    numero: 2,
    nome: 'Playground',
    categoria: 'lazer',
    descricao:
      'Três praças infantis sombreadas pelo coqueiral ao longo da implantação, com brinquedos em madeira natural, circuito motor ao ar livre e complemento na Sala Kids do Beach Club.',
    pinos: [
      [17.6, 53.3],
      [44.5, 14.5],
      [70.9, 22.0],
    ],
    fotos: [
      { src: 'img/implantacao/playground.webp', legenda: 'Playground em madeira natural sob o coqueiral' },
      { src: 'img/implantacao/sala-kids.webp', legenda: 'Sala Kids climatizada para atividades infantis' },
    ],
  },
  {
    numero: 3,
    nome: 'Petplay',
    categoria: 'lazer',
    descricao:
      'Dois espaços gramados e sombreados dedicados aos pets nas extremidades da alameda sul, integrados ao paisagismo de Benedito Abbud.',
    pinos: [
      [28.8, 65.5],
      [74.3, 76.2],
    ],
    fotos: [
      { src: 'img/implantacao/petplay.webp', legenda: 'Áreas externas amplas e sombreadas para passeios ao ar livre' },
      { src: 'img/implantacao/lagoas-casas.webp', legenda: '1,3 km de orla interna arborizada ao redor das lagoas' },
    ],
  },
  {
    numero: 4,
    nome: 'Portaria',
    categoria: 'acesso',
    descricao:
      'Duas portarias com controle de acesso 24h: chegada principal pela alameda arborizada a oeste e acesso exclusivo direto à Praia do Patacho e ao Beach Club a leste.',
    pinos: [
      [20.5, 17.5],
      [86.8, 66.4],
    ],
    fotos: [
      { src: 'img/implantacao/portaria.webp', legenda: 'Alameda arborizada e pórtico de chegada Entre Águas' },
      { src: 'img/implantacao/beach-club.webp', legenda: 'Passarela de acesso à praia junto à portaria leste' },
    ],
  },
  {
    numero: 5,
    nome: 'Recepção',
    categoria: 'acesso',
    descricao:
      'Recepção e concierge na entrada principal do condomínio, oferecendo apoio completo a moradores, convidados e gestão profissional de temporada (short stay).',
    pinos: [[22.2, 11.7]],
    fotos: [
      { src: 'img/implantacao/portaria.webp', legenda: 'Chegada principal sob o túnel verde até a recepção' },
      { src: 'img/implantacao/recepcao.webp', legenda: 'Arquitetura acolhedora de boas-vindas junto às lagoas' },
    ],
  },
  {
    numero: 6,
    nome: 'Lounge ENTREÁGUAS / Bar / Miniempório',
    categoria: 'lazer',
    descricao:
      'O coração social do empreendimento, implantado sobre o eixo que conecta as duas grandes lagoas balneáveis. Reúne cobertura escultural em madeira, bar de apoio, miniempório gourmet e lounges voltados para a água.',
    pinos: [[58.8, 51.0]],
    fotos: [
      { src: 'img/implantacao/lounge-entreaguas.webp', legenda: 'Lounge Entre Águas · Cobertura vazada sobre o deck entre lagoas' },
      { src: 'img/implantacao/lounge-entreaguas-2.webp', legenda: 'Pavilhão central com estar aberto para as duas lagoas' },
      { src: 'img/implantacao/lounge-entreaguas-3.webp', legenda: 'Bar, mesas de convivência e solário junto à água' },
    ],
  },
  {
    numero: 7,
    nome: 'Bicicletário',
    categoria: 'lazer',
    descricao:
      'Estação de bicicletas compartilhadas estrategicamente posicionada próxima ao Beach Club e às quadras, facilitando o deslocamento sustentável por toda a alameda e pela Praia do Patacho.',
    pinos: [[82.5, 41.4]],
    fotos: [
      { src: 'img/implantacao/bicicletario.webp', legenda: 'Bicicletas compartilhadas para percorrer a praia e o condomínio' },
    ],
  },
  {
    numero: 8,
    nome: 'Quadra de tênis',
    categoria: 'lazer',
    descricao:
      'Quadra oficial de tênis cercada de vegetação tropical ao lado do Beach Club, complementada pelas quadras de beach tennis pé na areia.',
    pinos: [[86.1, 45.6]],
    fotos: [
      { src: 'img/implantacao/quadra-tenis.webp', legenda: 'Quadra oficial de tênis junto ao complexo do Beach Club' },
      { src: 'img/implantacao/quadra-beach-tennis.webp', legenda: 'Quadras de beach tennis com pé na areia' },
    ],
  },
  {
    numero: 9,
    nome: 'Beach Club',
    categoria: 'lazer',
    descricao:
      'Mais de 5.000 m² à beira-mar na Praia do Patacho (selo Bandeira Azul): piscina de borda infinita, varanda bar, restaurante gastronômico, academia vista mar, SPA com saunas seca e molhada, espaço wellness e espaço wedding.',
    pinos: [[89.5, 71.7]],
    fotos: [
      { src: 'img/implantacao/beach-club.webp', legenda: 'Beach Club · Pergolado principal com vista para o mar do Patacho' },
      { src: 'img/implantacao/beach-club-piscina.webp', legenda: 'Piscina adulto e infantil com palmeiras à beira-mar' },
      { src: 'img/implantacao/beach-club-bar.webp', legenda: 'Varanda bar de frente para a Praia do Patacho' },
      { src: 'img/implantacao/beach-club-restaurante.webp', legenda: 'Restaurante autoral integrado ao Beach Club' },
      { src: 'img/implantacao/beach-club-academia.webp', legenda: 'Academia equipada com vista aberta para o mar' },
      { src: 'img/implantacao/beach-club-spa.webp', legenda: 'SPA com saunas seca e molhada e hidromassagem' },
      { src: 'img/implantacao/beach-club-wellness.webp', legenda: 'Varanda das piscinas e espaço wellness' },
    ],
  },
  {
    numero: 10,
    nome: 'Decks contemplativos',
    categoria: 'lazer',
    descricao:
      'Três decks de madeira debruçados sobre as lagoas balneáveis para contemplação do nascer e pôr do sol, prática de yoga e leitura ao ar livre.',
    pinos: [
      [18.9, 44.8],
      [33.4, 40.3],
      [83.8, 65.0],
    ],
    fotos: [
      { src: 'img/implantacao/deck-contemplativo.webp', legenda: 'Deck contemplativo sobre a lagoa ao pôr do sol' },
      { src: 'img/implantacao/deck-mar.webp', legenda: 'Solário e deck voltados para o mar do Patacho' },
    ],
  },
  {
    numero: 11,
    nome: 'Lounge de praia',
    categoria: 'lazer',
    descricao:
      'Faixa de areia branca e fofa com espreguiçadeiras, ombrelones, lounges molhados e serviço de apoio junto às lagoas e à orla do Patacho.',
    pinos: [[57.0, 42.5]],
    fotos: [
      { src: 'img/implantacao/lounge-praia.webp', legenda: 'Lounge de praia pé na areia junto à lagoa central' },
      { src: 'img/implantacao/lounge-praia-2.webp', legenda: 'Espreguiçadeiras e gazebos privativos na areia da Praia do Patacho' },
      { src: 'img/implantacao/lounge-molhado.webp', legenda: 'Lounges molhados sobre o espelho d’água' },
    ],
  },
  {
    numero: 12,
    nome: 'Ecotrilha',
    categoria: 'lazer',
    descricao:
      'Trilha ecológica imersa na faixa de mata nativa preservada a oeste do terreno, conectando os moradores à flora e à brisa da Rota Ecológica dos Milagres.',
    pinos: [[16.4, 41.4]],
    fotos: [
      { src: 'img/implantacao/portaria.webp', legenda: 'Vegetação nativa e túnel verde preservado no entorno oeste' },
      { src: 'img/implantacao/deck-contemplativo.webp', legenda: 'Integração entre mata preservada e lagoas naturais' },
    ],
  },
  {
    numero: 13,
    nome: 'Carregadores veiculares',
    categoria: 'infra',
    descricao:
      'Quatro estações de recarga para veículos elétricos distribuídas ao longo das alamedas internas e próximo ao Beach Club, além de apoio com carrinhos elétricos de golfe.',
    pinos: [
      [28.5, 57.2],
      [56.1, 36.2],
      [58.8, 69.5],
      [84.3, 46.7],
    ],
    fotos: [
      { src: 'img/implantacao/portaria.webp', legenda: 'Alameda interna arborizada com estações de recarga elétrica' },
    ],
  },
];
