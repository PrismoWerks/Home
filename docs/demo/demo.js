const pages = [...document.querySelectorAll('[data-module]')];
function showPage() {
  const requested = location.hash.slice(1) || new URLSearchParams(location.search).get('view');
  const current = pages.some(page => page.id === requested) ? requested : 'home';
  document.body.dataset.view = current;
  for (const page of pages) page.hidden = page.id !== current;
  for (const link of document.querySelectorAll('[data-page]')) {
    const selected = link.dataset.page === (current === 'robot-adventure' ? 'kids' : current);
    link.classList.toggle('active', selected);
    if (selected) {
      link.setAttribute('aria-current', 'page');
      link.scrollIntoView({block:'nearest', inline:'nearest'});
    }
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

// Changes only affect this sample household until the page is reset.
const byId = id => document.getElementById(id);
byId('reset-demo').onclick = () => location.reload();
let accepted = false;
byId('answer').onclick = () => {
  accepted = !accepted;
  byId('answer').textContent = accepted ? 'Undo reply' : 'Accept bike ride';
  byId('reply').textContent = accepted ? 'Agreed' : 'Needs reply';
  byId('ride').textContent = accepted ? 'Bike ride' : 'Bike ride?';
  for (const id of ['ride', 'reply']) byId(id).classList.toggle('gold', !accepted);
  byId('count-reply').textContent = accepted ? '0' : '1';
  byId('pending-title').textContent = accepted ? 'Sunday is set' : 'One thing to decide';
  byId('pending-text').textContent = accepted ? 'You agreed to Riley’s Sunday bike ride.' : 'Riley suggested a Sunday bike ride. A response is still needed.';
};

const groceries = [...document.querySelectorAll('#kuche input[type=checkbox]')];
function countGroceries() {
  const count = groceries.filter(item => !item.checked).length;
  document.querySelectorAll('[data-groceries]').forEach(node => node.textContent = count);
}
groceries.forEach(item => item.addEventListener('change', countGroceries));
countGroceries();
let cooked = false;
byId('cook').onclick = () => {
  cooked = !cooked;
  byId('cook').textContent = cooked ? 'Undo cooking' : 'Mark pasta cooked';
  byId('pantry').textContent = cooked ? '2 tbsp olive oil left after dinner.' : '4 tbsp olive oil on hand. Tonight’s pasta uses 2 tbsp.';
  document.querySelector('[data-dinner]').textContent = cooked ? 'Cooked · four servings' : 'Dinner · four servings';
  document.querySelectorAll('.cooked').forEach(node => node.hidden = !cooked);
};

const parts = ['start', 'body', 'head', 'arms', 'legs'];
const prompts = ['👕 Add body', '🤖 Add head', '🦾 Add arms', '🦿 Add legs'];
const scenes = {workshop:'Pick a new look', home:'Explore the neighborhood', sail:'Set sail with a friend'};
let step = 0;
function robotStep() {
  const ready = step === parts.length - 1;
  byId('robot-view').src = '../screenshots/robot/' + parts[step] + '.png';
  byId('robot-view').alt = step === 0 ? 'An empty robot workbench' : 'Robot with ' + parts.slice(1,step + 1).join(', ');
  byId('parts-count').textContent = step + ' of 4 parts';
  byId('prompt').textContent = ready ? 'Your robot is ready!' : 'Build your robot';
  byId('add-part').hidden = ready;
  byId('add-part').textContent = prompts[step] || '';
  byId('places').hidden = !ready;
  byId('rebuild').hidden = step === 0;
  for (const button of byId('places').children) button.setAttribute('aria-pressed', 'false');
}
byId('add-part').onclick = () => {
  step++;
  robotStep();
  if (byId('add-part').hidden) byId('places').firstElementChild.focus({preventScroll:true});
};
byId('rebuild').onclick = () => { step = 0; robotStep(); byId('add-part').focus({preventScroll:true}); };
for (const button of byId('places').children) {
  button.onclick = () => {
    const scene = button.dataset.scene;
    byId('robot-view').src = '../screenshots/robot/' + scene + '.png';
    byId('robot-view').alt = byId('prompt').textContent = scenes[scene];
    for (const other of byId('places').children) other.setAttribute('aria-pressed', String(button === other));
  };
}
robotStep();
const cabinetNotes = [
  'Alley Circuit · Race a friend side by side to the finish line.',
  'Rooftop Run · Time your jumps to get from roof to roof.',
  'Classic Arcade · Search your installed games and select a cabinet to launch it in Prismocade.'
];
const cabinets = document.querySelectorAll('.game');
cabinets.forEach((button, i) => {
  button.onclick = () => {
    byId('game-info').textContent = cabinetNotes[i];
    cabinets.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  };
});
