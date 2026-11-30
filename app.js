const gallery = document.querySelector('#gallery');
const photo = document.querySelector('#gallery-photo');
const title = document.querySelector('#gallery-title');
const counter = document.querySelector('#counter');
const originalCase = document.querySelector('#original-case');
let chosen = 0;
let frame = 0;
let trigger;
let inspiration = "";

function showFrame(index) {
  frame = (index + 6) % 6;
  photo.src = 'assets/case-' + chosen + '-' + frame + '.webp';
  photo.alt = title.textContent + ', фотография ' + (frame + 1);
  counter.textContent = (frame + 1) + ' из 6';
}

document.querySelectorAll('[data-case]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !gallery.showModal) return;
    event.preventDefault();
    trigger = link;
    chosen = Number(link.dataset.case);
    title.textContent = link.querySelector('h3').textContent;
    originalCase.href = link.href;
    trackVanlav("case_open");
    showFrame(0);
    gallery.showModal();
  });
});
document.querySelector('#previous').onclick = () => showFrame(frame - 1);
document.querySelector('#next').onclick = () => showFrame(frame + 1);
gallery.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showFrame(frame + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
gallery.addEventListener('click', (event) => { if (event.target === gallery) gallery.close(); });
gallery.addEventListener('close', () => trigger?.focus());

const filters = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('[data-format]')];
filters.forEach((button) => {
  button.addEventListener('click', () => {
    filters.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    trackVanlav('portfolio_filter');
    projects.forEach((project) => {
      project.hidden = button.dataset.filter !== 'all' && project.dataset.format !== button.dataset.filter;
    });
  });
});

const form = document.querySelector('#request');
document.querySelector('#add-inspiration').addEventListener('click', () => {
  inspiration = title.textContent;
  const note = document.querySelector('#inspiration');
  note.textContent = 'Пример для организаторов: ' + inspiration;
  note.hidden = false;
  trackVanlav('inspiration_save');
  trigger = undefined;
  gallery.close();
  const brief = document.querySelector('#brief');
  history.pushState(null, '', '#brief');
  brief.scrollIntoView();
  form.elements.service.focus({ preventScroll: true });
  draft.hidden = true;
});
const message = document.querySelector('#message');
const draft = document.querySelector('#draft');
const status = document.querySelector('#status');
const telegram = document.querySelector('#telegram');

document.querySelectorAll('[data-plan]').forEach((link) => {
  link.addEventListener('click', () => {
    form.elements.service.value = link.dataset.plan;
    draft.hidden = true;
  });
});
form.addEventListener('input', () => { draft.hidden = true; });
form.addEventListener('input', () => trackVanlav('brief_start'), { once: true });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const date = data.get('date');
  const guests = data.get('guests');
  const lines = [
    'Здравствуйте! Хотим обсудить свадьбу с VANLAV.',
    'Интересует: ' + data.get('service'),
    'Дата: ' + (date ? date.split('-').reverse().join('.') : 'пока не выбрали'),
    'Количество гостей: ' + (guests || 'пока не определились'),
    'Бюджет: ' + data.get('budget'),
    inspiration ? 'Понравилась свадьба: ' + inspiration : '',
    'Подскажите, пожалуйста, как записаться на первую встречу?'
  ];
  trackVanlav('brief_ready');
  message.value = lines.filter(Boolean).join('\n');
  telegram.href = 'https://t.me/+79258935051?text=' + encodeURIComponent(message.value);
  draft.hidden = false;
  status.textContent = '';
  message.focus();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    status.textContent = 'Сообщение скопировано.';
  } catch {
    message.focus();
    message.select();
    status.textContent = 'Текст выделен. Скопируйте его вручную.';
  }
});
