// The js and motion classes are set inline in <head> so nothing flashes before this runs.

// Reveal sections as they scroll into view
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Work page filters. Without JS every card shows.
const chips = document.querySelectorAll('.filters button');
if (chips.length) {
  const cards = document.querySelectorAll('[data-type]');
  const status = document.getElementById('fcount');
  const apply = (type) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === type)));
    cards.forEach((card) => { card.hidden = type !== 'all' && card.dataset.type !== type; card.classList.add('in'); });
    if (status) status.textContent = `${[...cards].filter((c) => !c.hidden).length} projects shown`;
    const url = new URL(location);
    type === 'all' ? url.searchParams.delete('type') : url.searchParams.set('type', type);
    history.replaceState(null, '', url);
  };
  chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.filter)));
  const start = new URLSearchParams(location.search).get('type');
  apply([...chips].some((c) => c.dataset.filter === start) ? start : 'all');
}

// Motion. All of it is skipped for people who ask for reduced motion.
if (document.documentElement.classList.contains('motion')) {
  // Name letters rise out of a mask. Each word stays unbreakable.
  document.querySelectorAll('[data-rise]').forEach((el) => {
    const text = el.textContent.trim();
    let i = 0;
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(' ').map((w) =>
      `<span class="rise" aria-hidden="true">${[...w].map((c) => `<span style="--i:${i++}">${c}</span>`).join('')}</span>`).join(' ');
  });

  // Mono labels type themselves out the first time they scroll into view.
  // Screen readers and print get the full text from a hidden span. The typed copy is aria-hidden.
  const type = (el) => {
    const text = el.dataset.text;
    let k = 0;
    el.classList.add('typing');
    const tick = () => {
      el._t.textContent = text.slice(0, ++k);
      if (k < text.length) return setTimeout(tick, 32);
      el.classList.remove('typing');
      if (el.classList.contains('hero-eye')) { el.classList.add('typed'); setTimeout(() => el.classList.remove('typed'), 4000); }
    };
    tick();
  };
  const labels = document.querySelectorAll('.eyebrow');
  const typeIO = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { typeIO.unobserve(e.target); type(e.target); }
  }, { threshold: 1 });
  labels.forEach((el) => {
    el.dataset.text = el.textContent;
    el.innerHTML = `<span class="sr">${el.innerHTML}</span><span aria-hidden="true">&nbsp;</span>`;
    el._t = el.lastChild;
    typeIO.observe(el);
  });
  addEventListener('beforeprint', () => labels.forEach((el) => { el._t.textContent = el.dataset.text; }));

  // Nav links and buttons decode from noise on hover.
  const glyphs = '<>/\\_=+*#01[]{}';
  const scramble = (el) => {
    if (el.dataset.busy) return;
    const text = el.dataset.label;
    el.dataset.busy = 1;
    let f = 0;
    const step = () => {
      el.textContent = [...text].map((c, j) => (c === ' ' || f > j * 1.6 + 3) ? c : glyphs[Math.random() * glyphs.length | 0]).join('');
      if (f++ < text.length * 1.6 + 3) requestAnimationFrame(step);
      else { el.textContent = text; delete el.dataset.busy; }
    };
    step();
  };
  document.querySelectorAll('.top ul a, .foot a, .btn').forEach((el) => {
    el.dataset.label = el.textContent;
    el.setAttribute('aria-label', el.textContent);
    el.addEventListener('mouseenter', () => scramble(el));
  });
}
