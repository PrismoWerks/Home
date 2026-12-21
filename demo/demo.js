const pages = [...document.querySelectorAll('[data-module]')];
function showPage() {
  const requested = location.hash.slice(1);
  const current = pages.some(page => page.id === requested) ? requested : 'home';
  document.body.dataset.view = current;
  for (const page of pages) page.hidden = page.id !== current;
  for (const link of document.querySelectorAll('[data-page]')) {
    const selected = link.dataset.page === current;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}
function updateRoutines() {
  const routines = [...document.querySelectorAll('[data-routine]')];
  const completed = routines.filter(routine => routine.checked).length;
  document.querySelector('#progress-label').textContent = `${completed} of ${routines.length} complete`;
  document.querySelector('.progress div').style.width = `${completed / routines.length * 100}%`;
}
window.addEventListener('hashchange', showPage);
for (const routine of document.querySelectorAll('[data-routine]')) routine.addEventListener('change', updateRoutines);
showPage();
updateRoutines();
