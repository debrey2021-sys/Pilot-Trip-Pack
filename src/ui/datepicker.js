const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function pad2(value) {
  return String(value).padStart(2, '0');
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function formatISODate(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function parseISODate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (month < 1 || month > 12) return null;

  const monthIndex = month - 1;
  const maxDay = getDaysInMonth(year, monthIndex);
  if (day < 1 || day > maxDay) return null;

  return { year, monthIndex, day };
}

const pickerState = {
  input: null,
  year: 0,
  monthIndex: 0,
  selectedDay: null
};

function closePicker() {
  const popup = document.getElementById('dp-popup');
  const overlay = document.getElementById('dp-overlay');
  if (popup) popup.style.display = 'none';
  if (overlay) overlay.style.display = 'none';
}

function positionPopup(input, popup) {
  const rect = input.getBoundingClientRect();
  const popupWidth = popup.offsetWidth || 280;
  const left = Math.max(8, Math.min(rect.left, window.innerWidth - popupWidth - 8));
  popup.style.top = `${rect.bottom + window.scrollY + 6}px`;
  popup.style.left = `${left}px`;
}

function renderCalendar() {
  const title = document.getElementById('dp-title');
  const grid = document.getElementById('dp-grid');
  if (!title || !grid) return;

  const viewDate = new Date(pickerState.year, pickerState.monthIndex, 1);
  title.textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(viewDate);
  grid.innerHTML = '';

  WEEKDAY_LABELS.forEach((label) => {
    const head = document.createElement('div');
    head.textContent = label;
    head.style.fontSize = '11px';
    head.style.fontWeight = '700';
    head.style.textAlign = 'center';
    head.style.color = '#64748b';
    head.style.padding = '4px 0';
    grid.appendChild(head);
  });

  const firstWeekday = viewDate.getDay();
  const daysInMonth = getDaysInMonth(pickerState.year, pickerState.monthIndex);

  for (let i = 0; i < firstWeekday; i += 1) {
    const spacer = document.createElement('div');
    spacer.setAttribute('aria-hidden', 'true');
    grid.appendChild(spacer);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const button = document.createElement('button');
    const isSelected = pickerState.selectedDay === day;

    button.type = 'button';
    button.textContent = String(day);
    button.style.border = isSelected ? '1px solid #0f766e' : '1px solid transparent';
    button.style.background = isSelected ? '#ccfbf1' : 'transparent';
    button.style.borderRadius = '6px';
    button.style.padding = '6px 0';
    button.style.cursor = 'pointer';
    button.style.fontSize = '13px';
    button.style.color = '#0f172a';

    button.addEventListener('mouseenter', () => {
      if (!isSelected) button.style.background = '#f1f5f9';
    });
    button.addEventListener('mouseleave', () => {
      if (!isSelected) button.style.background = 'transparent';
    });
    button.addEventListener('click', () => {
      if (!pickerState.input) return;
      pickerState.selectedDay = day;
      pickerState.input.value = formatISODate(pickerState.year, pickerState.monthIndex, day);
      pickerState.input.dispatchEvent(new Event('input', { bubbles: true }));
      pickerState.input.dispatchEvent(new Event('change', { bubbles: true }));
      closePicker();
    });

    grid.appendChild(button);
  }
}

function shiftMonth(delta) {
  pickerState.monthIndex += delta;
  if (pickerState.monthIndex < 0) {
    pickerState.monthIndex = 11;
    pickerState.year -= 1;
  } else if (pickerState.monthIndex > 11) {
    pickerState.monthIndex = 0;
    pickerState.year += 1;
  }
  renderCalendar();
}

function initSimplePicker() {
  const overlay = document.getElementById('dp-overlay');
  const popup = document.getElementById('dp-popup');
  const prev = document.getElementById('dp-prev');
  const next = document.getElementById('dp-next');

  if (!overlay || !popup || !prev || !next) return;
  if (popup.dataset.initialized === 'true') return;
  popup.dataset.initialized = 'true';

  overlay.addEventListener('click', closePicker);
  prev.addEventListener('click', () => shiftMonth(-1));
  next.addEventListener('click', () => shiftMonth(1));
}

function openSimplePicker(input) {
  if (!input) return;

  const popup = document.getElementById('dp-popup');
  const overlay = document.getElementById('dp-overlay');
  if (!popup || !overlay) return;

  const parsed = parseISODate(input.value);
  const now = new Date();

  pickerState.input = input;
  pickerState.year = parsed ? parsed.year : now.getFullYear();
  pickerState.monthIndex = parsed ? parsed.monthIndex : now.getMonth();
  pickerState.selectedDay = parsed ? parsed.day : null;

  popup.style.display = 'block';
  overlay.style.display = 'block';
  positionPopup(input, popup);
  renderCalendar();
}

if (typeof window !== 'undefined') {
  window.SimplePicker = window.SimplePicker || {};
  window.SimplePicker.init = initSimplePicker;
  window.SimplePicker.open = openSimplePicker;
  window.SimplePicker.init();
}
