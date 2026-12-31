// Each topic is an ordinary fragment link. Without JavaScript all stories stay visible.
const finder = document.querySelector('.finder');
if (finder) {
  const input = finder.querySelector('input');
  const cards = [...document.querySelectorAll('.module')];
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function filterTopics() {
    const words = normalize(input.value).trim().split(/\s+/);
    let count = 0;
    for (const card of cards) {
      const name = card.querySelector('h3').textContent;
      const topics = [...card.querySelectorAll('[data-search]')];
      for (const topic of topics) {
        const terms = normalize([name, topic.textContent, topic.dataset.search].join(' '));
        topic.hidden = !words.every(word => terms.includes(word));
        if (!topic.hidden) count++;
      }
      card.hidden = topics.every(topic => topic.hidden);
    }
    finder.querySelector('[role=status]').textContent = count
      ? count + (count === 1 ? ' feature' : ' features') : 'No matches. Try another word or show all.';
  }
  input.oninput = filterTopics;
  finder.querySelector('button').onclick = () => { input.value = ''; filterTopics(); input.focus(); };
  finder.hidden = false;
  filterTopics();
}

const explorer = document.querySelector('.explorer');
if (explorer) {
  const topics = [...explorer.querySelectorAll('.topics a')];
  const stories = [...explorer.querySelectorAll('.story')];
  function selectTopic() {
    const target = topics.find(link => link.hash === location.hash);
    const active = target || topics[0];
    for (const link of topics) {
      if (link === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    for (const story of stories) story.hidden = '#' + story.id !== active.hash;
    if (target) explorer.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange', selectTopic);
  // Native fragment scrolling runs again after images load on an initial deep link.
  window.addEventListener('load', selectTopic, {once:true});
  selectTopic();
}

// Local illustrations only. All values disappear on reload.
function example(id, markup, setup) {
  const panel = document.querySelector('[data-try="' + id + '"]');
  if (!panel) return;
  panel.innerHTML = '<small>Try it · Sample data</small>' + markup;
  const find = selector => panel.querySelector(selector);
  const buttons = [...panel.querySelectorAll('button')];
  setup(find, buttons, find('output'));
  panel.hidden = false;
}

example('search', `
  <label for="sample-query">Search Saturday</label>
  <input id="sample-query" type="search" value="library">
  <ul><li>Return library books <b>9:30 AM · Personal</b></li>
  <li>Lunch <b>11:30 AM · Family</b></li>
  <li>Library craft afternoon <b>2:00 PM · Family</b></li>
  <li>Lemon herb pasta <b>6:00 PM · Küche</b></li></ul>
  <output></output>`, (find, buttons, output) => {
  const input = find('input');
  input.oninput = () => {
    const rows = [...find('ul').children];
    for (const row of rows) row.hidden = !row.textContent.toLowerCase().includes(input.value.trim().toLowerCase());
    const count = rows.filter(row => !row.hidden).length;
    output.textContent = count ? count + ' of 4 plans · Try “family”' : 'No plans found. Try “lunch”.';
  };
  input.oninput();
});

example('schedule', `
  <h4>Friday overnight</h4><p>Usually at Robin’s. Alex proposed a switch for this Friday.</p>
  <div class="options"><button>Pending</button><button>Accept</button><button>Decline</button></div>
  <output></output>`, (find, buttons, output) => {
  choose(buttons, i => {
    output.textContent = ['Waiting for a reply · Robin still has Friday.', 'Agreed · Alex has this Friday.', 'Declined · Friday stays with Robin.'][i] + ' Next week stays the same.';
  });
});

function choose(buttons, update) {
  buttons.forEach((button, index) => {
    button.onclick = () => {
      buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      update(index);
    };
  });
  buttons[0].click();
}

example('portions', `
  <h4>Lemon herb pasta</h4><div class="options"><button>4 servings</button><button>2 servings</button><button>6 servings</button></div>
  <ul><li>Pasta <b></b></li><li>Lemons <b></b></li><li>Olive oil <b></b></li></ul>
  <output></output><div class="options"><button>Previous</button><button>Next step</button></div>`, (find, buttons, output) => {
  let step = 0;
  const steps = ['Boil the pasta until tender. Save a splash of cooking water before draining.', 'Whisk the lemon juice and olive oil together.', 'Toss the pasta with the dressing, herbs and a splash of the cooking water.'];
  function show() {
    output.textContent = 'Step ' + (step + 1) + ' of 3 · ' + steps[step];
    buttons[3].disabled = step === 0;
    buttons[4].disabled = step === steps.length - 1;
  }
  choose(buttons.slice(0,3), i => {
    const n = [4,2,6][i];
    [n * 3 + ' oz', n / 2, n / 2 + ' tbsp'].forEach((v,j) => find('ul').children[j].querySelector('b').textContent = v);
  });
  buttons[3].onclick = () => { step--; show(); };
  buttons[4].onclick = () => { step++; show(); };
  show();
});

example('fund', `
  <h4>Harbor Fund</h4>
  <p>Sample price · $25 per share</p>
  <div class="options"><button>Combined</button><button>Brokerage</button><button>Retirement</button></div>
  <div class="exposure"><span></span><span></span></div>
  <ul><li>Brokerage <b>12 shares · $300</b></li><li>Retirement <b>8 shares · $200</b></li></ul>
  <output></output>`, (find, buttons, output) => {
  choose(buttons, i => {
    find('.exposure span:first-child').hidden = find('li:first-child').hidden = i === 2;
    find('.exposure span:last-child').hidden = find('li:last-child').hidden = i === 1;
    output.textContent = ['20 shares · $500 across both accounts','12 shares · 60% of the combined holding','8 shares · 40% of the combined holding'][i];
  });
});

example('remote', `
  <h4>Lounge TV</h4><div class="screen"><strong></strong><output></output></div>
  <div class="options"><button aria-label="Previous sample channel">CH −</button><button aria-label="Next sample channel">CH +</button><button aria-expanded="false">Guide</button></div>
  <div class="options" hidden></div><p>Sample lineup · No video playback</p>`, (find, buttons, output) => {
  const lineup = ['Cartoon Rewind','PBS & Science','Discovery Era','Tales of Tomorrow','Silent & Inkwell'];
  const list = find('.options[hidden]');
  let current = 0;
  function tune(i) {
    current = (i + lineup.length) % lineup.length;
    find('.screen strong').textContent = 'CH 0' + (current + 1);
    output.textContent = lineup[current];
    [...list.children].forEach((b,j) => b.setAttribute('aria-pressed', String(current === j)));
  }
  lineup.forEach((name,i) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => tune(i);
    list.append(button);
  });
  buttons[0].onclick = () => tune(current - 1);
  buttons[1].onclick = () => tune(current + 1);
  buttons[2].onclick = () => {
    list.hidden = !list.hidden;
    buttons[2].setAttribute('aria-expanded', String(!list.hidden));
  };
  tune(0);
});

example('mame', `
  <label for="game-search">Classic Arcade / MAME</label>
  <input id="game-search" type="search" placeholder="Search games or systems">
  <div class="game-options"><button>Beacon Sprint · Arcade</button><button>Harbor Rally · MAME</button><button>Moonlight Circuit · MAME</button><button>Orchard Dash · Neo Geo</button><button disabled>Sunset Slalom · MAME (needs emulator)</button><button>Tidepool Trail · MAME</button></div>
  <output></output>`, (find, buttons, output) => {
  const input = find('input');
  function select(button) {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    const emulator = button?.textContent.includes('MAME') ? 'MAME' : 'RetroArch';
    if (button) output.textContent = 'In the desktop app this selection opens in ' + emulator + '.';
  }
  buttons.forEach(button => button.onclick = () => select(button));
  input.oninput = () => {
    const query = input.value.toLowerCase().trim();
    buttons.forEach(button => button.hidden = !button.textContent.toLowerCase().includes(query));
    const matches = buttons.filter(b => !b.hidden);
    select(matches.length === 1 && !matches[0].disabled ? matches[0] : null);
    if (!matches.length) output.textContent = 'No games found. Try “rally”.';
    else if (matches.every(b => b.disabled)) output.textContent = 'Install a compatible emulator to play this set.';
    else if (matches.length > 1) output.textContent = 'Pick a game to see which emulator it uses.';
  };
  select(buttons[1]);
});

example('code', `
  <h4>Reach the star</h4><div class="board" role="img"></div>
  <div class="options"><button aria-label="Left">←</button><button aria-label="Up">↑</button><button aria-label="Down">↓</button><button aria-label="Right">→</button></div>
  <div class="options"><button>▶ Run</button><button>↶ Undo</button><button>Reset</button></div>
  <output></output>`, (find, buttons, output) => {
  const board = find('.board'), moves = [];
  for (let i = 0; i < 25; i++) board.append(document.createElement('span'));
  function draw(run = false) {
    let x = 1, y = 3;
    if (run) for (const move of moves) {
      x = Math.max(0, Math.min(4, x + [-1,0,0,1][move]));
      y = Math.max(0, Math.min(4, y + [0,-1,1,0][move]));
    }
    [...board.children].forEach((cell,i) => cell.textContent = i === y*5+x ? '🤖' : i === 8 ? '⭐' : '');
    board.setAttribute('aria-label', 'Robot in row ' + (y+1) + ', column ' + (x+1) + '. Star in row 2, column 4.');
    const path = moves.map(i => buttons[i].textContent).join(' ');
    output.textContent = path ? path + (run ? (x === 3 && y === 1 ? ' · ⭐ You did it!' : ' · Try another route') : '') : 'Tap arrows, then Run.';
    buttons[4].disabled = buttons[5].disabled = !moves.length;
    buttons.slice(0,4).forEach(b => b.disabled = moves.length >= 12);
  }
  buttons.slice(0,4).forEach((b,i) => b.onclick = () => { moves.push(i); draw(); });
  buttons[4].onclick = () => draw(true);
  buttons[5].onclick = () => { moves.pop(); draw(); };
  buttons[6].onclick = () => { moves.length = 0; draw(); };
  draw();
});
