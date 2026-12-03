(() => {
  const measurementId = 'G-CJJJWVCS4T';
  const choiceKey = 'kriar-analytics-choice';
  const disableKey = 'ga-disable-' + measurementId;
  const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  let choice;
  let started = false;

  try { choice = localStorage.getItem(choiceKey); } catch {}
  window[disableKey] = choice !== 'accepted';

  function startAnalytics() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', denied);
    gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', measurementId, {
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  const panel = document.createElement('aside');
  panel.className = 'analytics-preferences';
  panel.setAttribute('aria-labelledby', 'analytics-preferences-title');
  panel.innerHTML = '<h2 id="analytics-preferences-title">Medição de visitas</h2>' +
    '<p>Permita o Google Analytics para contar visitas e cliques no orçamento. <a href="/privacidade.html#medicao-de-visitas">Política de privacidade</a></p>' +
    '<div><button type="button" data-analytics-choice="declined">Recusar</button>' +
    '<button type="button" data-analytics-choice="accepted">Aceitar</button></div>';
  panel.hidden = choice === 'accepted' || choice === 'declined';
  document.body.append(panel);

  const preferences = document.createElement('button');
  preferences.type = 'button';
  preferences.className = 'analytics-preferences-link';
  preferences.textContent = 'Preferências de cookies';
  preferences.setAttribute('aria-expanded', String(!panel.hidden));
  (document.querySelector('footer .footer-links') ?? document.querySelector('footer') ?? document.body).append(preferences);

  function applyChoice(value) {
    choice = value;
    window[disableKey] = choice !== 'accepted';
    if (choice === 'accepted') {
      if (started) gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
      else startAnalytics();
    } else if (started) {
      gtag('consent', 'update', denied);
    }
  }

  for (const button of panel.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      applyChoice(button.dataset.analyticsChoice);
      try { localStorage.setItem(choiceKey, choice); } catch {}
      panel.hidden = true;
      preferences.setAttribute('aria-expanded', 'false');
    });
  }
  preferences.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    preferences.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) panel.querySelector('button').focus();
  });
  window.addEventListener('storage', event => {
    if (event.key === choiceKey) applyChoice(event.newValue);
  });

  document.getElementById('whatsapp-order')?.addEventListener('click', () => {
    if (choice === 'accepted') gtag('event', 'clique_whatsapp_orcamento');
  });
  if (choice === 'accepted') startAnalytics();
})();
