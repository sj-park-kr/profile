try {
  const theme = localStorage.getItem('theme');
  if (theme) document.documentElement.dataset.theme = theme;
} catch {}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('.print-btn')?.addEventListener('click', () => print());
});
