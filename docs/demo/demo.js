const pages = [...document.querySelectorAll('[data-module]')];
function showPage() {
  const requested = location.hash.slice(1) || new URLSearchParams(location.search).get('view');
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
const stationPreviews = {
  games: ['Games', 'Discover original browser games and approved classic cabinets on a compatible Family TV.', ['Star Catch', 'Ocean Match', 'Classic arcade']],
  movies: ['TV & movies', 'Browse parent-approved cartoons, films and supported educational media.', ['Cartoons', 'Movies', 'Educational video']],
  music: ['Music', 'Find approved music and dance along to the treehouse jukebox.', ['Music shelf', 'Original beats']],
  books: ['Books', 'Open a picture book, turn the pages and return to your place later.', ['Illustrated books', 'Continue reading']],
  missions: ['Missions', 'Build, draw, solve puzzles and discover new things through original learning activities.', ['Ocean Match', 'Treehouse builder', 'Toy-car track']]
};
for (const button of document.querySelectorAll('[data-station]')) {
  button.addEventListener('click', () => {
    const [title, description, examples] = stationPreviews[button.dataset.station];
    document.querySelector('#station-title').textContent = title;
    document.querySelector('#station-description').textContent = description;
    document.querySelector('#station-examples').replaceChildren(...examples.map(example => {
      const item = document.createElement('span');
      item.textContent = example;
      return item;
    }));
    for (const station of document.querySelectorAll('[data-station]')) {
      station.setAttribute('aria-pressed', String(station === button));
    }
  });
}
window.addEventListener('hashchange', () => {
  showPage();
  requestAnimationFrame(() => document.querySelector('.main').scrollTo(0, 0));
});
showPage();
requestAnimationFrame(() => document.querySelector('.main').scrollTo(0, 0));
