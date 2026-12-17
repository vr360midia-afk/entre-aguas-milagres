// Formulário de atendimento: valida os campos e direciona o lead para o WhatsApp oficial do Entre Águas Milagres.
const WHATSAPP = '558288238188';
const NOMES_TIPOLOGIA = {
  beach_lake: 'Beach Lake (204–261 m²)',
  beach_house: 'Beach House (304–367 m²)',
};

export function contato() {
  const form = document.querySelector('.form');
  const aviso = form.querySelector('.form__aviso');
  const botao = form.querySelector('.form__enviar');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    for (const campo of form.querySelectorAll('input[required]')) {
      const valido = campo.value.trim() && campo.checkValidity();
      campo.setAttribute('aria-invalid', !valido);
      if (!valido && ok) {
        campo.focus();
        ok = false;
      }
    }
    if (!ok) {
      aviso.textContent = 'Confira os campos marcados.';
      return;
    }
    const nome = form.nome.value.trim();
    const primeiroNome = nome.split(' ')[0];
    const telefone = form.telefone.value.trim();
    const email = form.email.value.trim();
    const tipKey = form.tipologia?.value ?? 'beach_lake';
    const tipNome = NOMES_TIPOLOGIA[tipKey] ?? tipKey;

    const texto = `Olá! Tenho interesse no Entre Águas Milagres.\n\nNome: ${nome}\nTelefone: ${telefone}\nE-mail: ${email}\nTipologia: ${tipNome}`;
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

    botao.disabled = true;
    botao.textContent = 'Abrindo WhatsApp…';
    window.open(url, '_blank', 'noopener,noreferrer');

    setTimeout(() => {
      aviso.textContent = `Obrigado, ${primeiroNome}. Caso o WhatsApp não tenha aberto automaticamente, `;
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.textDecoration = 'underline';
      link.style.color = 'var(--musgo)';
      link.textContent = 'clique aqui para continuar o atendimento';
      aviso.append(link, '.');
      botao.disabled = false;
      botao.textContent = 'Solicitar atendimento';
      form.reset();
    }, 500);
  });
}
