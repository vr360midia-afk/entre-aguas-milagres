import { PONTOS_IMPLANTACAO, ZONAS_UNIDADES } from '../data/implantacao.js';

export function implantacao({ lenis, explorador }) {
  const secao = document.querySelector('#implantacao');
  if (!secao) return;

  const svgZonas = secao.querySelector('.implantacao__zonas');
  const camada = secao.querySelector('.implantacao__camada');
  const boxUnidades = secao.querySelector('.implantacao__unidades');
  const boxLegenda = secao.querySelector('.implantacao__legenda');
  const filtros = [...secao.querySelectorAll('.implantacao__filtros button')];
  const modal = document.querySelector('#impl-modal');

  // Referências do modal
  const mSelo = modal.querySelector('.impl-modal__selo');
  const mTitulo = modal.querySelector('.impl-modal__titulo');
  const mDesc = modal.querySelector('.impl-modal__desc');
  const mFotos = modal.querySelector('.impl-modal__fotos');
  const mLegenda = modal.querySelector('.impl-modal__legenda');
  const mCont = modal.querySelector('.impl-modal__cont');
  const mNav = modal.querySelector('.impl-modal__nav');
  const mMinis = modal.querySelector('.impl-modal__minis');
  const mBtn3d = modal.querySelector('.impl-modal__3d');
  const mFechar = modal.querySelector('.impl-modal__fechar');
  const mAnt = modal.querySelector('[data-impl-nav="-1"]');
  const mProx = modal.querySelector('[data-impl-nav="1"]');

  const NS = 'http://www.w3.org/2000/svg';
  const polysPorZona = new Map();
  const etiqPorZona = new Map();
  const cardPorZona = new Map();
  const pinosPorNum = new Map();
  const itemPorNum = new Map();

  // 1) Desenha polígonos + etiquetas + cards das zonas de unidades
  for (const zona of ZONAS_UNIDADES) {
    const polys = [];
    for (const pts of zona.poligonos) {
      const poly = document.createElementNS(NS, 'polygon');
      poly.setAttribute('points', pts);
      poly.setAttribute('class', `implantacao__poly implantacao__poly--${zona.id}`);
      poly.addEventListener('pointerenter', () => destacaZona(zona.id, true));
      poly.addEventListener('pointerleave', () => destacaZona(zona.id, false));
      poly.addEventListener('click', () => abreModalZona(zona));
      svgZonas.appendChild(poly);
      polys.push(poly);
    }
    polysPorZona.set(zona.id, polys);

    const etiq = document.createElement('button');
    etiq.type = 'button';
    etiq.className = 'implantacao__etiqueta';
    etiq.style.left = `${zona.etiqueta[0]}%`;
    etiq.style.top = `${zona.etiqueta[1]}%`;
    const dot = document.createElement('i');
    dot.setAttribute('aria-hidden', 'true');
    const txt = document.createElement('span');
    txt.textContent = zona.nome;
    etiq.append(dot, txt);
    etiq.addEventListener('pointerenter', () => destacaZona(zona.id, true));
    etiq.addEventListener('pointerleave', () => destacaZona(zona.id, false));
    etiq.addEventListener('click', () => abreModalZona(zona));
    camada.appendChild(etiq);
    etiqPorZona.set(zona.id, etiq);

    // Card da unidade abaixo do mapa
    const card = document.createElement('article');
    card.className = 'implantacao__unidade';
    const info = document.createElement('div');
    info.className = 'implantacao__unidade-info';
    const tit = document.createElement('div');
    tit.className = 'implantacao__unidade-titulo';
    const cor = document.createElement('span');
    cor.className = `implantacao__cor implantacao__cor--${zona.id}`;
    cor.setAttribute('aria-hidden', 'true');
    const h3 = document.createElement('h3');
    h3.textContent = zona.nome;
    tit.append(cor, h3);
    const p = document.createElement('p');
    p.textContent = `${zona.resumo} · ${zona.preco}`;
    info.append(tit, p);

    const acoes = document.createElement('div');
    acoes.className = 'implantacao__unidade-acoes';
    const btnFotos = document.createElement('button');
    btnFotos.type = 'button';
    btnFotos.className = 'implantacao__btn-sec';
    btnFotos.textContent = 'Ver fotos';
    btnFotos.addEventListener('click', () => abreModalZona(zona));

    const btn3d = document.createElement('button');
    btn3d.type = 'button';
    btn3d.className = 'implantacao__btn-3d';
    btn3d.textContent = 'Planta 3D 360° →';
    btn3d.addEventListener('click', () => explorador.abrir(zona.andarAlvo));

    acoes.append(btnFotos, btn3d);
    card.append(info, acoes);
    card.addEventListener('pointerenter', () => destacaZona(zona.id, true));
    card.addEventListener('pointerleave', () => destacaZona(zona.id, false));
    boxUnidades.appendChild(card);
    cardPorZona.set(zona.id, card);
  }

  // 2) Desenha os 23 pinos numerados (1 a 13) + legenda clicável
  for (const ponto of PONTOS_IMPLANTACAO) {
    const listaPinos = [];
    for (const [x, y] of ponto.pinos) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'implantacao__pino';
      btn.style.left = `${x}%`;
      btn.style.top = `${y}%`;
      btn.setAttribute('aria-label', `${ponto.numero} — ${ponto.nome}. Abrir fotos`);

      const numSpan = document.createElement('span');
      numSpan.textContent = String(ponto.numero);
      const dica = document.createElement('span');
      dica.className = 'implantacao__dica-pino';
      dica.setAttribute('aria-hidden', 'true');
      dica.textContent = `${ponto.numero} · ${ponto.nome}`;
      btn.append(numSpan, dica);

      btn.addEventListener('pointerenter', () => destacaPonto(ponto.numero, true));
      btn.addEventListener('pointerleave', () => destacaPonto(ponto.numero, false));
      btn.addEventListener('click', () => abreModalPonto(ponto));
      camada.appendChild(btn);
      listaPinos.push(btn);
    }
    pinosPorNum.set(ponto.numero, listaPinos);

    const li = document.createElement('li');
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'implantacao__item';

    const n = document.createElement('span');
    n.className = 'implantacao__num';
    n.textContent = String(ponto.numero).padStart(2, '0');

    const nome = document.createElement('span');
    nome.className = 'implantacao__item-nome';
    nome.textContent = ponto.nome;

    const qtd = document.createElement('span');
    qtd.className = 'implantacao__item-qtd';
    qtd.textContent = ponto.fotos.length > 1 ? `${ponto.fotos.length} fotos →` : 'Ver foto →';

    item.append(n, nome, qtd);
    item.addEventListener('pointerenter', () => destacaPonto(ponto.numero, true));
    item.addEventListener('pointerleave', () => destacaPonto(ponto.numero, false));
    item.addEventListener('click', () => abreModalPonto(ponto));
    li.appendChild(item);
    boxLegenda.appendChild(li);
    itemPorNum.set(ponto.numero, item);
  }

  function destacaZona(id, on) {
    for (const p of polysPorZona.get(id) || []) p.classList.toggle('ativa', on);
    etiqPorZona.get(id)?.classList.toggle('ativa', on);
    cardPorZona.get(id)?.classList.toggle('ativa', on);
  }

  function destacaPonto(num, on) {
    for (const p of pinosPorNum.get(num) || []) p.classList.toggle('ativo', on);
    itemPorNum.get(num)?.classList.toggle('ativo', on);
  }

  // 3) Filtros (Tudo · Unidades · Lazer)
  for (const b of filtros) {
    b.addEventListener('click', () => {
      const f = b.dataset.filtro || 'tudo';
      secao.dataset.filtro = f;
      for (const outro of filtros) outro.setAttribute('aria-pressed', String(outro === b));
    });
  }

  // 4) Modal de fotos com dissolve suave (sem cortes)
  let fotosAtuais = [];
  let idx = 0;
  let alvo3d = null;
  let aberto = false;

  function abreModal({ selo, titulo, descricao, fotos, andarAlvo = null }) {
    fotosAtuais = fotos;
    idx = 0;
    alvo3d = andarAlvo;

    mSelo.textContent = selo;
    mTitulo.textContent = titulo;
    mDesc.textContent = descricao;

    mBtn3d.hidden = !andarAlvo;

    mFotos.textContent = '';
    mMinis.textContent = '';

    fotos.forEach((f, i) => {
      const img = document.createElement('img');
      img.className = `impl-modal__foto${i === 0 ? ' ativa' : ''}`;
      img.src = f.src;
      img.alt = f.legenda;
      img.decoding = 'async';
      mFotos.appendChild(img);

      if (fotos.length > 1) {
        const mb = document.createElement('button');
        mb.type = 'button';
        mb.className = `impl-modal__mini${i === 0 ? ' ativa' : ''}`;
        mb.setAttribute('aria-label', `Foto ${i + 1}: ${f.legenda}`);
        const mi = document.createElement('img');
        mi.src = f.src;
        mi.alt = '';
        mb.appendChild(mi);
        mb.addEventListener('click', () => vaiFoto(i));
        mMinis.appendChild(mb);
      }
    });

    mMinis.hidden = fotos.length <= 1;
    mNav.hidden = fotos.length <= 1;
    atualizaFoto();

    aberto = true;
    modal.classList.add('aberto');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('travado');
    lenis?.stop();
    mTitulo.focus({ preventScroll: true });
  }

  function abreModalPonto(ponto) {
    abreModal({
      selo: `Ponto ${String(ponto.numero).padStart(2, '0')} · Implantação`,
      titulo: ponto.nome,
      descricao: ponto.descricao,
      fotos: ponto.fotos,
    });
  }

  function abreModalZona(zona) {
    abreModal({
      selo: `Setor Residencial · ${zona.preco}`,
      titulo: zona.nome,
      descricao: `${zona.resumo}. ${zona.descricao}`,
      fotos: zona.fotos,
      andarAlvo: zona.andarAlvo,
    });
  }

  function atualizaFoto() {
    const imgs = [...mFotos.querySelectorAll('.impl-modal__foto')];
    const minis = [...mMinis.querySelectorAll('.impl-modal__mini')];
    imgs.forEach((el, i) => el.classList.toggle('ativa', i === idx));
    minis.forEach((el, i) => el.classList.toggle('ativa', i === idx));
    mLegenda.textContent = fotosAtuais[idx]?.legenda || '';
    mCont.textContent = `${idx + 1} / ${fotosAtuais.length}`;
  }

  function vaiFoto(n) {
    if (!fotosAtuais.length) return;
    idx = (n + fotosAtuais.length) % fotosAtuais.length;
    atualizaFoto();
  }

  function fechaModal() {
    if (!aberto) return;
    aberto = false;
    modal.classList.remove('aberto');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('travado');
    lenis?.start();
  }

  mFechar.addEventListener('click', fechaModal);
  mAnt.addEventListener('click', () => vaiFoto(idx - 1));
  mProx.addEventListener('click', () => vaiFoto(idx + 1));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) fechaModal();
  });

  mBtn3d.addEventListener('click', () => {
    const andar = alvo3d;
    fechaModal();
    if (andar) explorador.abrir(andar);
  });

  addEventListener('keydown', (e) => {
    if (!aberto) return;
    if (e.key === 'Escape') fechaModal();
    else if (e.key === 'ArrowRight') vaiFoto(idx + 1);
    else if (e.key === 'ArrowLeft') vaiFoto(idx - 1);
  });
}
