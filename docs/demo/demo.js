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
  games: ['Games', 'Catch falling stars, find a matching pair of sea creatures or take your robot out for an adventure.', ['Star Catch', 'Ocean Match', 'Robot Adventure 3D']],
  computer: ['Computer games', 'Look through the computer games your family has approved, then choose All games to return to the arcade.', ['Adventures', 'All games']],
  phone: ['Family Phone', 'Use a paired personal device to call or message approved family members. Family Phone stays off the shared TV.', ['Calls', 'Messages', 'Shared family messages']],
  pbs: ['PBS KIDS', 'Choose an educational game or settle in for a video when this station is enabled.', ['Live TV', 'Games', 'Videos']],
  movies: ['TV & movies', 'Browse parent-approved cartoons, films and supported educational media.', ['Cartoons', 'Movies', 'Educational video']],
  music: ['Music', 'Find approved music and dance along to the clubhouse jukebox.', ['Music shelf', 'Original beats']],
  books: ['Learning & books', 'Open a picture book and turn the pages together. On supported setups, visit the GCompris Learning Center for more activities.', ['Picture books', 'Continue reading', 'Learning Center']],
  missions: ['Missions', 'Build, draw, solve puzzles and discover new things through original learning activities.', ['Ocean Match', 'Junior Programmer', 'Toy-car track']]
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
function choices(attribute, choose) {
  const buttons = [...document.querySelectorAll('[data-' + attribute + ']')];
  for (const button of buttons) {
    button.onclick = () => {
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
      choose(button.dataset[attribute]);
    };
  }
}

choices('filter', source => {
  const rows = document.querySelectorAll('[data-source]');
  for (const row of rows) row.hidden = source !== 'all' && row.dataset.source !== source;
  byId('visible-plans').textContent = [...rows].filter(row => !row.hidden).length;
});

const pack = byId('pack');
const redeem = byId('redeem');
function showRoutine(stage) {
  const requested = stage === 'requested';
  const approved = stage === 'approved';
  pack.disabled = requested || approved;
  redeem.disabled = !pack.checked;
  redeem.hidden = approved;
  redeem.textContent = requested ? 'Approve as parent' : 'Request reward';
  byId('undo-reward').hidden = !pack.disabled;
  byId('routine-status').textContent = pack.checked ? 'Backpack packed' : 'Backpack to pack';
  byId('earned').textContent = approved ? 'Approved! Choose the family movie. 8 stars used.'
    : requested ? '8 stars reserved. Waiting for a parent to approve.'
    : (pack.checked ? 8 : 6) + ' of 8 stars to choose the family movie.';
}
pack.onchange = () => showRoutine('earning');
redeem.onclick = () => showRoutine(pack.disabled ? 'approved' : 'requested');
byId('undo-reward').onclick = () => { pack.checked = false; showRoutine('earning'); };

let cooked = false;
let servings = 4;
function showRecipe() {
  const oil = servings / 2;
  const pasta = servings * 3 + ' oz';
  byId('cook').textContent = cooked ? 'Undo cooking' : 'Mark pasta cooked';
  byId('pantry').textContent = cooked ? (4 - oil) + ' tbsp olive oil left after dinner.'
    : '4 tbsp olive oil on hand. Tonight’s pasta uses ' + oil + ' tbsp.';
  byId('ingredient-size').textContent = pasta + ' pasta · ' + oil + (oil === 1 ? ' lemon' : ' lemons') + ' · ' + oil + ' tbsp olive oil';
  byId('lemon-count').textContent = oil;
  byId('pasta-size').textContent = pasta;
  document.querySelector('[data-dinner]').textContent = (cooked ? 'Cooked' : 'Dinner') + ' · ' + servings + ' servings';
  document.querySelector('[data-portions]').textContent = servings;
  for (const button of document.querySelectorAll('[data-serves]')) button.disabled = cooked;
  for (const node of document.querySelectorAll('.cooked')) node.hidden = !cooked;
}
choices('serves', value => { servings = Number(value); showRecipe(); });
byId('cook').onclick = () => { cooked = !cooked; showRecipe(); };
showRecipe();

const cashFlow = {
  spending: [['Mortgage payment', '−$1,350'], ['Groceries', '−$173'], ['Restaurant', '−$87'], ['Internet', '−$65'], ['Fuel', '−$54']],
  income: [['First paycheck', '+$4,800'], ['Second paycheck', '+$4,800']],
  transfer: [['Checking to savings', '$500']]
};
function showFlow(group) {
  const host = byId('transactions');
  host.replaceChildren();
  for (const [title, amount] of cashFlow[group]) {
    const row = document.createElement('div');
    row.className = 'mini';
    const value = document.createElement('b');
    value.textContent = amount;
    row.append(title, value);
    host.append(row);
  }
  if (group === 'transfer') {
    const note = document.createElement('p');
    note.textContent = 'Money moved between accounts. Income and spending stay the same.';
    host.append(note);
  }
}
choices('flow', showFlow);
showFlow('spending');
byId('food-limit').oninput = event => {
  const limit = Number(event.target.value);
  const left = limit - 260;
  byId('limit-value').textContent = '$' + limit;
  byId('food-left').textContent = '$' + Math.abs(left) + (left < 0 ? ' over budget' : ' left') + ' after $260 in spending.';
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
const stations = [...document.querySelectorAll('[data-view-id]')];
const stationImage = byId('station-image');
const roomDescription = stationImage.alt;
const stationStories = {
  workshop:'room', theme:'room', telephone:'room', battlestation:'pc', cabinet:'originals',
  mame:'mame', foosball:'tabletop', 'record-player':'records', television:'tv', guide:'tv'
};
function visitStation(button) {
  const id = stationStories[button.dataset.viewId];
  const story = byId('station-story');
  story.href = '../prismocade.html#' + id;
  story.textContent = id === 'tv' ? 'Try the TV remote →' : id === 'mame' ? 'Search sample games →' : 'Explore this station →';
  const room = button.dataset.viewId === 'workshop';
  const name = button.textContent;
  stationImage.src = button.dataset.image;
  stationImage.alt = room ? roomDescription : 'Prismocade · ' + name;
  byId('full-station').href = stationImage.src;
  byId('workshop-spots').hidden = !room;
  byId('arcade-title').textContent = name;
  byId('game-info').textContent = button.dataset.note;
  for (const item of stations) item.setAttribute('aria-pressed', String(item === button));
}
for (const button of stations) button.onclick = () => visitStation(button);
for (const spot of document.querySelectorAll('[data-spot]')) {
  spot.onclick = () => {
    const button = stations.find(item => item.dataset.viewId === spot.dataset.spot);
    visitStation(button);
    button.focus({preventScroll:true});
  };
}

const requestedStation = new URLSearchParams(location.search).get('station');
const initialStation = stations.find(button => button.dataset.viewId === requestedStation);
if (initialStation) visitStation(initialStation);
