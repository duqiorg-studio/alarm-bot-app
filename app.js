'use strict';
const $ = id => document.getElementById(id);
const tg = window.Telegram?.WebApp;
// A reply-keyboard launch can have empty initData. Identity comes from the Bot API message.
const inside = Boolean(tg?.sendData && tg.platform && tg.platform !== 'unknown');
if (inside) {
  tg.ready();
  tg.expand();
  if (tg.isVersionAtLeast?.('6.9')) tg.setHeaderColor('#101114');
} else {
  $('footer').textContent = 'Предпросмотр · Скопируй команду в чат с ботом';
}

const icons = {
  clock: 'M6 3 2 7m16-4 4 4M7 20l-1 2m11-2 1 2M12 9v4l3 2M4 13a8 8 0 1 1 16 0 8 8 0 1 1-16 0Z',
  edit: 'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Z M14 6l4 4',
  sun: 'M2 18h20M6 15a6 6 0 0 1 12 0M3 21h18M12 3v3M4 7l2 2m14-2-2 2M2 14h1m18 0h1',
  speaker: 'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
  mute: 'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
  tap: 'M7 12V6a2 2 0 0 1 4 0v7-3l7 2q2 1 2 3l-1 5a2 2 0 0 1-2 2h-6q-2 0-3-2l-5-6q1-3 4 0v-3M4 7a5 5 0 0 1 10-1',
  target: 'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18ZM12 1v6m0 10v6M1 12h6m10 0h6M11 12h2',
  calc: 'M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5m0-5-5 5m10-4h7m-7 4h7',
  play: 'M6 4v16l14-8Z', list: 'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  cats: 'M3 11V3l6 4a12 12 0 0 1 6 0l6-4v8a9 8 0 1 1-18 0ZM8 12v1m8-1v1m-5 2h2l-1 1Z',
  eyes: 'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0',
  signal: 'M3 7h18v13H3ZM7 2l5 5 5-5M8 11v5m4-5v5m4-5v5',
  scan: 'M3 8V4h4m10 0h4v4m0 8v4h-4M7 20H3v-4M2 12h20M9 8h1m4 0h1m-5 8h4',
  ghost: 'M4 21V10a8 8 0 0 1 16 0v11l-4-3-4 3-4-3ZM9 9v2m6-2v2m-5 4q2-2 4 0',
  door: 'M3 21h18M5 21V3h14v18M9 12v2',
  monitor: 'M3 4h18v13H3ZM12 17v4m-5 0h10',
  refresh: 'M20 5v5h-5M4 19v-5h5m-5 0a8 8 0 0 0 15 2m1-6A8 8 0 0 0 5 8',
  wave: 'M2 10v4m5-9v14m5-17v20m5-15v10m5-7v4',
  type: 'M4 7V4h16v3m-8-3v16m-4 0h8', code: 'm7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  moon: 'M10 3a9 9 0 1 0 11 11A9 9 0 0 1 10 3Z',
  delete: 'M3 6h18M9 6V3h6v3M5 6l2 15h10l2-15M10 10v7m4-7v7', x: 'M6 6l12 12M6 18 18 6',
};

const days = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const selected = new Set();
const picker = (id, values) => {
  const select = document.createElement('select');
  select.id = id;
  for (const [value, label] of values) select.add(new Option(label, value));
  return select;
};
function field(label, control) {
  const wrapper = document.createElement('label');
  wrapper.append(label, control);
  $('fields').append(wrapper);
  return control;
}
function choice(label, options) {
  return field(label, picker('variant', options));
}
function number(label, value, min, max) {
  const input = Object.assign(document.createElement('input'), {type:'number', value, min, max, required:true});
  return field(label, input);
}

// Only the Bot API sends commands to the PC. No credentials or PC endpoint in the page.
let buildCommand;
function sheet(title, note, build) {
  $('title').textContent = title;
  $('note').textContent = note;
  $('fields').replaceChildren();
  $('result').textContent = '';
  $('submit').textContent = inside ? 'Отправить' : 'Копировать команду';
  $('submit').disabled = false;
  buildCommand = build;
  $('sheet').showModal();
}
function confirmCommand(cmd, title, note = 'Ответ придёт в чат с ботом.') {
  sheet(title, note, () => cmd);
}
function send(cmd) {
  if (inside) {
    try {
      tg.sendData(JSON.stringify({v:1, cmd})); // Telegram closes the keyboard Mini App on send.
      $('submit').disabled = true;
      $('result').textContent = 'Команда отправлена в Telegram.';
    } catch {
      $('result').textContent = 'Не удалось отправить. Скопируй команду: ' + cmd;
    }
  } else {
    $('result').textContent = cmd;
    navigator.clipboard?.writeText(cmd).then(() => {
      if ($('result').textContent === cmd) $('result').textContent = 'Скопировано: ' + cmd;
    }).catch(() => {});
  }
}
$('settings').onsubmit = event => {
  event.preventDefault();
  const cmd = buildCommand();
  if (cmd) send(cmd);
};
$('close').onclick = () => $('sheet').close();
$('stop').onclick = () => inside ? send('/stop') : confirmCommand('/stop','Остановить всё');
for (const el of document.querySelectorAll('[data-cmd]')) {
  const title = el.firstChild.textContent.trim();
  el.onclick = () => confirmCommand(el.dataset.cmd, title);
}
for (const btn of document.querySelectorAll('[data-tab]')) {
  btn.onclick = () => {
    for (const tab of document.querySelectorAll('[data-tab]')) tab.setAttribute('aria-pressed', tab === btn);
    for (const section of document.querySelectorAll('main section')) section.hidden = section.id !== btn.dataset.tab;
    window.scrollTo(0,0);
  };
}

// Schedule builder: allow arbitrary weekdays, including a one-off alarm (no days selected).
const dayKey = () => Array.from(selected).sort().join('');
function renderDays() {
  for (const btn of $('days').children) btn.setAttribute('aria-pressed',selected.has(btn.dataset.day));
  for (const btn of $('presets').children) btn.setAttribute('aria-pressed',dayKey() === btn.dataset.days);
}
days.forEach((day, i) => {
  const btn = document.createElement('button');
  btn.dataset.day = String(i);
  btn.textContent = day.toUpperCase();
  btn.onclick = () => {
    if (!selected.delete(btn.dataset.day)) selected.add(btn.dataset.day);
    renderDays();
  };
  $('days').append(btn);
});
for (const preset of $('presets').children) {
  preset.onclick = () => {
    selected.clear();
    for (const d of preset.dataset.days) selected.add(d);
    renderDays();
  };
}
$('reset').onclick = () => { selected.clear(); renderDays(); };
renderDays();
const active = id => $(id).querySelector('[aria-pressed=true]');
for (const id of ['modes','challenge']) {
  for (const btn of $(id).children) {
    btn.onclick = () => {
      for (const other of $(id).children) other.setAttribute('aria-pressed',other === btn);
      $('modeHint').textContent = active('modes').dataset.val === 'alarm' ? 'Громкая сирена сразу после запуска.' : 'Через 2 минуты скример включит звук на 100%, затем продолжится сирена.';
    };
  }
}
$('time').oninput = () => {
  $('schedule').textContent = $('time').value ? `Поставить на ${$('time').value}` : 'Выбери время';
  $('schedule').disabled = !$('time').value;
};
document.querySelector('.clock').onclick = () => {
  try { $('time').showPicker(); } catch { $('time').focus(); }
};
function alarm(now) {
  if (!now && !$('time').reportValidity()) return;
  const mode = active('modes').dataset.val;
  const challenge = active('challenge').dataset.val;
  const repeat = dayKey().split('').map(d => days[d]).join(',');
  const cmd = ['/'+mode, now ? '' : $('time').value, now ? '' : repeat, challenge].filter(Boolean).join(' ');
  const label = {run:'Поймать кнопку 5 раз',math:'Решить 3 примера','':'Выключить одним нажатием'}[challenge];
  const signal = mode === 'quiet' ? 'Рассвет' : 'Сирена';
  confirmCommand(cmd, now ? 'Запустить сейчас?' : `Будильник на ${$('time').value}`,
    [signal, now ? '' : (repeat || 'Разово'), label].filter(Boolean).join(' · '));
}
$('schedule').onclick = () => alarm(false);
$('now').onclick = () => alarm(true);

const faces = [
  'Призрак','Демон','Кукла','Оскал','Циклоп','Паук','Глитч',
  'Оборотень','Банши','Богомол','Рогач','Шут','Фантом','Механик','Легион',
  'Клешня','Филин','Пиранья','Кобра','Таран',
]
  .map((name, i) => [`#${i+1}`, `#${i+1} · ${name}`]);
const scenes = {
  cats: ['Котопад','Коты заполняют экран'],
  eyes: ['Глаза','Взгляды из темноты'],
  signal: ['Нет сигнала','Помехи на экране'],
  scan: ['Сонный сканер','Шуточный диагноз'],
};
function effect(kind, title) {
  const warn = 'Скример временно включит звук на ПК на 100%. Остановка — Esc.';
  if (kind in scenes) {
    const hint = 'Анимация на ПК. Остановить можно кнопкой «Стоп» или Esc.';
    sheet(title, hint, () => `/${kind} ${seconds.value} ${end.value}`.trim());
    const seconds = number('Секунды · от 4 до 60',10,4,60);
    const end = choice('В конце',[['','Без скримера'],['scream','Случайный скример'],...faces]);
    end.onchange = () => { $('note').textContent = end.value ? hint + ' В конце скример включит звук на 100%.' : hint; };
  } else if (kind === 'scream') {
    sheet(title, warn, () => ['/scream', face.value, seconds.value === '0' ? '' : seconds.value].filter(Boolean).join(' '));
    const face = choice('Вариант', [['','Случайный'],...faces]);
    const seconds = number('Секунды · 0 — один крик',0,0,30);
  } else if (kind === 'trap') {
    const hint = 'До 5 минут. Сработает при следующем вводе. Нужно разрешение ALARM_ACTIVITY на ПК.';
    sheet(title, hint + ' ' + warn, () => `/trap ${variant.value}`.trim());
    const variant = choice('Действие', [['','Случайный скример'],...faces,['bsod','Синий экран'],['update','Обновление со скримером'],['off','Снять засаду']]);
    variant.onchange = () => {
      $('note').textContent = ['bsod','off'].includes(variant.value) ? hint : hint + ' ' + warn;
    };
  } else if (kind === 'knock') {
    sheet(title,'Для серии — 5 повторов с интервалами от 25 до 75 секунд.', () => `/knock ${side.value}`.trim());
    const side = choice('Звук', [['','По центру'],['left','Слева'],['right','Справа'],['loop','Серия'],['off','Остановить']]);
  } else if (kind === 'bsod' || kind === 'fakeupdate') {
    const hint = 'Имитация на экране ПК. Система не перезагрузится.';
    sheet(title, hint, () => `/${kind} ${seconds.value}${end?.value || ''}`);
    const seconds = number('Секунды',15,4,120);
    const end = kind === 'fakeupdate' ? choice('В конце',[[' quiet','Без скримера'],['','Скример']]) : null;
    if (end) end.onchange = () => { $('note').textContent = end.value ? hint : hint + ' ' + warn; };
  } else {
    sheet(title,'До 260 символов. Текст будет отправлен боту.', () => {
      const text = input.value.replace(/\s+/g,' ').trim();
      if (!text) { $('result').textContent = 'Введи сообщение'; return null; }
      return `/${kind} ${text}`;
    });
    const input = field('Сообщение', Object.assign(document.createElement('textarea'), {required:true, maxLength:260, rows:3, placeholder:'Доброе утро!'}));
  }
}
for (const [key,icon,title,info] of [
  ['scream','ghost','Скример',`${faces.length} вариантов`],['knock','door','Стук','Слева или справа'],
  ['bsod','monitor','Синий экран','Имитация сбоя'],['fakeupdate','refresh','Обновление','Зависнуть на 99%'],
  ...Object.entries(scenes).map(([key, labels]) => [key, key, ...labels]),
  ['trap','target','Засада','При движении мыши'],['say','wave','Озвучить','Голос Windows'],
  ['creep','ghost','Жуткий голос','Медленная речь'],['type','type','Печать','Красный текст'],['matrix','code','Матрица','Зелёный текст'],
]) {
  const btn = document.createElement('button');
  btn.dataset.icon = icon;
  btn.id = key;
  btn.append(title, Object.assign(document.createElement('small'),{textContent:info}));
  btn.onclick = () => effect(key,title);
  const group = ['say','creep','type','matrix'].includes(key) ? 'messages' : 'effects';
  $(key in scenes ? 'scenes' : group).append(btn);
}
const off = document.createElement('button');
off.dataset.icon = 'x';
off.append('Снять засаду',Object.assign(document.createElement('small'),{textContent:'Отменить ожидание'}));
off.onclick = () => confirmCommand('/trap off','Снять засаду?');
$('effects').append(off);
$('volume').oninput = () => {
  $('percent').textContent = `${$('volume').value}%`;
  $('apply').textContent = `Установить ${$('volume').value}%`;
};
$('apply').onclick = () => confirmCommand(`/vol ${$('volume').value}`,`Установить ${$('volume').value}%?`,'Будет включён звук на активных выходах ПК.');
$('cancel').onclick = () => {
  sheet('Удалить будильник','Удалятся все повторы на указанное время.', () => `/cancel ${time.value}`);
  const time = field('Время на ПК', Object.assign(document.createElement('input'), {type:'time',value:$('time').value,required:true}));
};
$('antisleep').onclick = () => {
  sheet('Анти-сон','Через 5 минут после выключения кнопкой бот попросит подтвердить пробуждение.', () => `/antisleep ${mode.value}`);
  const mode = choice('Проверка', [['on','Включить'],['off','Выключить']]);
};
for (const el of document.querySelectorAll('[data-icon]')) {
  const path = icons[el.dataset.icon];
  el.insertAdjacentHTML('afterbegin', `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`);
}
