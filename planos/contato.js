(() => {
  const form = document.querySelector('#plans-contact-form');
  if (!form) return;

  const localPreview = ['127.0.0.1', 'localhost'].includes(location.hostname);
  const name = form.elements.namedItem('name');
  const phone = form.elements.namedItem('phone');
  const email = form.elements.namedItem('email');
  const plan = form.elements.namedItem('plan');
  const revenue = form.elements.namedItem('revenue');
  const activity = form.elements.namedItem('activity');
  const submit = form.querySelector('[type="submit"]');
  const status = form.querySelector('#plans-contact-status');
  const whatsapp = form.querySelector('#plans-contact-whatsapp');
  const attributionKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  let leadId;
  let submitting = false;
  submit.disabled = false;

  function clearResult() {
    status.textContent = '';
    delete status.dataset.error;
    whatsapp.hidden = true;
  }

  function whatsappDestination() {
    const selected = ['Start', 'Plus', 'Pro', 'VIP'].includes(plan.value) ? plan.value : '';
    const message = selected
      ? `Olá! Quero saber mais sobre o plano ${selected} da Unclik.`
      : 'Olá! Gostaria de ajuda para escolher um plano da Unclik.';
    return `https://wa.me/5527999382385?text=${encodeURIComponent(message)}`;
  }

  function sourceData() {
    const original = new URLSearchParams(location.search);
    const sourceParams = new URLSearchParams();
    const attribution = {};
    for (const key of attributionKeys) {
      const value = original.get(key)?.trim().slice(0, 200);
      if (!value || /[\u0000-\u001f\u007f]/.test(value)) continue;
      attribution[key] = value;
      sourceParams.set(key, value);
      if (sourceParams.toString().length > 2000) sourceParams.delete(key);
    }
    const query = sourceParams.toString();
    return { source: location.pathname + (query ? `?${query}` : ''), attribution };
  }

  if (!localPreview) {
    submit.textContent = 'Continuar na demonstração';
    [name, phone, email].forEach(field => { field.autocomplete = 'off'; });
  }

  document.querySelectorAll('a[href="#contato"][data-plans-interest]').forEach(link => {
    link.addEventListener('click', () => {
      if (submitting) return;
      const value = link.dataset.plansInterest;
      if (['Start', 'Plus', 'Pro', 'VIP', 'nao-sei'].includes(value)) plan.value = value;
      clearResult();
    });
  });
  form.addEventListener('input', () => {
    name.setCustomValidity('');
    phone.setCustomValidity('');
    email.setCustomValidity('');
    clearResult();
  });
  form.addEventListener('change', clearResult);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting) return;
    clearResult();
    const fullName = name.value.trim();
    const rawPhone = phone.value.trim();
    const digits = rawPhone.replace(/\D/g, '');
    name.setCustomValidity(fullName ? '' : 'Informe seu nome.');
    phone.setCustomValidity(/^\+?[\d\s()-]+$/.test(rawPhone) && /^\d{10,15}$/.test(digits) ? '' : 'Informe um telefone válido com DDD.');
    email.setCustomValidity(!email.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Informe um e-mail válido.');
    if (!form.reportValidity()) return;

    if (!localPreview) {
      status.textContent = 'Demonstração concluída. Seus dados não foram registrados. Você pode conversar diretamente com a equipe pelo WhatsApp.';
      whatsapp.href = 'https://wa.me/5527999382385';
      whatsapp.hidden = false;
      return;
    }

    leadId ||= crypto.randomUUID();
    submitting = submit.disabled = true;
    form.querySelectorAll('input, select').forEach(field => { field.disabled = true; });
    submit.textContent = 'Salvando contato…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: leadId, name: fullName, phone: rawPhone.startsWith('+') ? `+${digits}` : digits, email: email.value.trim(), plan: plan.value, revenue: revenue.value, activity: activity.value, ...sourceData() }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error('Registro não confirmado');
      const result = await response.json();
      if (result.saved !== true) throw new Error('Registro não confirmado');
      status.textContent = 'Contato salvo nesta prévia local. Para iniciar a conversa com a equipe, continue no WhatsApp.';
      whatsapp.href = whatsappDestination();
      whatsapp.hidden = false;
    } catch {
      status.dataset.error = 'true';
      status.textContent = 'Não foi possível salvar nesta prévia. Confira se o servidor local está ativo e tente novamente.';
    } finally {
      submitting = submit.disabled = false;
      form.querySelectorAll('input, select').forEach(field => { field.disabled = false; });
      submit.textContent = 'Salvar e continuar';
    }
  });
})();
