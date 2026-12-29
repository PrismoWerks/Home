// Keep the original image links available if scripting is disabled.
for (const tour of document.querySelectorAll('.tour')) {
  const photos = [...tour.querySelectorAll('.photo')];
  if (!photos.length) continue;
  let selected = 0;
  let stageLink = null;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', tour.getAttribute('aria-label'));
  dialog.innerHTML = '<img alt=""><div class="controls"><button aria-label="Previous image">←</button><span aria-live="polite"></span><button aria-label="Next image">→</button><button aria-label="Close" autofocus>×</button></div>';
  document.body.append(dialog);
  const [back, next, close] = dialog.querySelectorAll('button');
  const controls = dialog.querySelector('.controls').cloneNode(true);
  controls.lastElementChild.remove();
  const strip = document.createElement('div');
  strip.className = 'strip';
  const buttons = photos.map((photo, index) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', photo.dataset.label);
    const image = photo.querySelector('img').cloneNode();
    image.alt = '';
    image.loading = 'lazy';
    button.append(image);
    button.addEventListener('click', () => show(index));
    strip.append(button);
    photo.setAttribute('aria-label', 'Enlarge ' + photo.dataset.label);
    photo.setAttribute('aria-haspopup', 'dialog');
    photo.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || !dialog.showModal) return;
      event.preventDefault();
      dialog.showModal();
      show(index);
    });
    return button;
  });

  // Reuse the current approved images beside each stage description.
  if (tour.closest('.intro')) {
    for (const heading of document.querySelectorAll('[data-stage]')) {
      const index = photos.findIndex(item => item.dataset.label === heading.dataset.stage);
      if (index < 0) continue;
      const link = photos[index].cloneNode(true);
      link.className = 'stage-photo';
      link.removeAttribute('hidden');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || !dialog.showModal) return;
        event.preventDefault();
        stageLink = link;
        dialog.showModal();
        show(index);
      });
      heading.before(link);
    }
  }

  // The written walkthrough and image controls share one selection.
  const steps = Array.from(tour.closest('.example')?.querySelectorAll('.steps strong') || []);
  const choices = steps.map((heading, index) => {
    const choice = document.createElement('button');
    choice.textContent = heading.textContent;
    choice.addEventListener('click', () => {
      show(index);
      if (window.matchMedia('(max-width: 900px)').matches && tour.getBoundingClientRect().top < 0) {
        tour.scrollIntoView({block:'start'});
      }
    });
    heading.replaceWith(choice);
    return choice;
  });

  function show(index) {
    selected = (index + photos.length) % photos.length;
    const current = photos[selected];
    choices.forEach((step, i) => step.setAttribute('aria-pressed', String(i === selected)));
    photos.forEach((photo, i) => {
      photo.hidden = i !== selected;
      buttons[i].setAttribute('aria-pressed', String(i === selected));
    });
    const button = buttons[selected];
    strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.clientWidth) / 2;
    const label = current.dataset.label + (photos.length > 1 ? '  ·  ' + (selected + 1) + ' / ' + photos.length : '');
    controls.querySelector('span').textContent = label;
    if (dialog.open) {
      const preview = dialog.querySelector('img');
      preview.src = current.href;
      preview.alt = current.querySelector('img').alt;
      dialog.querySelector('span').textContent = label;
    }
  }

  for (const button of [back, controls.firstElementChild]) button.onclick = () => show(selected - 1);
  for (const button of [next, controls.lastElementChild]) button.onclick = () => show(selected + 1);
  if (photos.length > 1) tour.append(controls, strip);
  else back.hidden = next.hidden = true;
  close.onclick = () => dialog.close();
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    // A delayed close event must not steal focus from a newly selected control.
    if (!dialog.open && document.activeElement === document.body) {
      (stageLink || photos[selected]).focus({preventScroll:true});
    }
    stageLink = null;
  });
  for (const surface of [tour, dialog]) {
    surface.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(selected + (event.key === 'ArrowLeft' ? -1 : 1));
      if (strip.contains(event.target)) buttons[selected].focus({preventScroll:true});
      if (event.target.matches('.photo')) photos[selected].focus({preventScroll:true});
    });
    const target = surface.querySelector('.pictures, img');
    let start;
    target.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; });
    target.addEventListener('touchmove', e => { if (e.touches.length > 1) start = null; });
    target.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(selected + (dx < 0 ? 1 : -1));
      start = null;
    });
  }
  show(0);
}
