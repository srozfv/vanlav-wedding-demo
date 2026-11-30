// Set to the agency's counter ID after the analytics owner approves activation.
const VANLAV_METRICA_ID = 0;
const validGoals = new Set([
  'hero_brief', 'choose_full', 'choose_coord', 'choose_inspiration',
  'portfolio_filter', 'case_open', 'inspiration_save', 'price_view',
  'brief_view', 'brief_start', 'brief_ready', 'telegram_click', 'phone_click', 'whatsapp_click'
]);

if (VANLAV_METRICA_ID > 0) {
  window.ym = window.ym || function () { (window.ym.a ||= []).push(arguments); };
  window.ym.l = Date.now();
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://mc.yandex.ru/metrika/tag.js';
  document.head.append(script);
  window.ym(VANLAV_METRICA_ID, 'init', { clickmap: false, webvisor: false, trackLinks: false });
}

function trackVanlav(goal) {
  if (!validGoals.has(goal)) return;
  try {
    const key = 'vanlav-funnel-v1';
    const counts = JSON.parse(sessionStorage.getItem(key) || '{}');
    counts[goal] = (counts[goal] || 0) + 1;
    sessionStorage.setItem(key, JSON.stringify(counts));
  } catch { /* Analytics must not interrupt the visitor. */ }
  if (VANLAV_METRICA_ID > 0) window.ym(VANLAV_METRICA_ID, 'reachGoal', goal);
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;
  if (link.dataset.goal) trackVanlav(link.dataset.goal);
  if (link.href.startsWith('tel:')) trackVanlav('phone_click');
  if (link.hostname === 't.me') trackVanlav('telegram_click');
  if (link.hostname === 'wa.me') trackVanlav('whatsapp_click');
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      trackVanlav(target.closest('section').id + '_view');
      observer.unobserve(target);
    });
  });
  document.querySelectorAll('#price .section-head, #brief h2').forEach((heading) => {
    observer.observe(heading);
  });
}

