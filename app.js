const root = document.documentElement;
const themeButton = document.querySelector('.theme-control');
const filters = document.querySelector('#filters');
const query = document.querySelector('#query');
const kind = document.querySelector('#kind');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
const normalize = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const releases = [...document.querySelectorAll('.release')].map((element) => ({
  element,
  text: normalize(element.textContent),
  kinds: new Set([...element.querySelectorAll('[data-kind]')].map((item) => item.dataset.kind)),
}));

function applyFilters(updateAddress = true) {
  const term = normalize(query.value.trim());
  let visible = 0;
  for (const release of releases) {
    const matches = release.text.includes(term) && (!kind.value || release.kinds.has(kind.value));
    release.element.hidden = !matches;
    visible += Number(matches);
  }
  count.textContent = visible === 1 ? '1 versão' : `${visible} versões`;
  empty.hidden = visible > 0;

  if (updateAddress) {
    const url = new URL(location.href);
    for (const [key, value] of [['q', query.value.trim()], ['tipo', kind.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, '', url);
  }
}

const initial = new URLSearchParams(location.search);
query.value = initial.get('q') || '';
kind.value = initial.get('tipo') || '';
applyFilters(false);
filters.hidden = false;
count.hidden = false;
filters.addEventListener('submit', (event) => {
  event.preventDefault();
  applyFilters();
});
filters.addEventListener('input', () => applyFilters());
filters.addEventListener('reset', (event) => {
  event.preventDefault();
  query.value = '';
  kind.value = '';
  applyFilters();
  query.focus();
});
document.querySelector('#releases').addEventListener('click', (event) => {
  const link = event.target.closest('.release-date a');
  if (link) {
    query.value = '';
    kind.value = '';
    applyFilters();
  }
});

function updateTheme(value) {
  const dark = value === 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
}
let preference;
try {
  preference = localStorage.getItem('caderno-theme');
} catch {
  preference = null;
}
updateTheme(preference || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateTheme(theme);
  try {
    localStorage.setItem('caderno-theme', theme);
  } catch {
    // The theme still applies for the current page.
  }
});
