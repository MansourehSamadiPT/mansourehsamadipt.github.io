(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Year
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // Theme toggle
  $('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // Mobile menu
  const toggle = $('#navToggle'), menu = $('#mobileMenu');
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); toggle.setAttribute('aria-expanded', false);
  }));

  // Nav shadow, back-to-top
  const nav = $('#nav'), toTop = $('#toTop');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 10);
    toTop.classList.toggle('show', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0 }));

  // Active section in nav
  const links = $$('.nav-links a');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  // Publication filters with counts
  const pubs = $$('#publications .pub');
  const topics = ['pain', 'cupping', 'neuro', 'ai'];
  const count = t => pubs.filter(p => t === 'all' || p.dataset.topic === t).length;
  $$('.chip').forEach(c => {
    const n = document.createElement('span'); n.className = 'n'; n.textContent = count(c.dataset.filter);
    c.appendChild(n);
  });
  topics.forEach(t => {
    const el = $(`[data-theme-count="${t}"]`);
    if (el) { const n = count(t); el.textContent = `${n} paper${n === 1 ? '' : 's'} →`; }
  });

  function applyFilter(f) {
    $$('.chip').forEach(c => c.classList.toggle('active', c.dataset.filter === f));
    pubs.forEach(p => p.classList.toggle('hide', f !== 'all' && p.dataset.topic !== f));
    // hide empty group headings
    $$('#publications .pubs').forEach(list => {
      const visible = $$('.pub', list).some(p => !p.classList.contains('hide'));
      list.style.display = visible ? '' : 'none';
      const h = list.previousElementSibling;
      if (h && h.classList.contains('pub-group-title')) h.style.display = visible ? '' : 'none';
    });
  }
  $$('.chip').forEach(c => c.addEventListener('click', () => applyFilter(c.dataset.filter)));
  $$('.theme-card').forEach(card => card.addEventListener('click', () => {
    applyFilter(card.dataset.jump);
    $('#publications').scrollIntoView({ behavior: 'smooth' });
  }));

  // Show CV button only if the PDF exists in assets/
  const cv = $('#cvLink');
  if (cv && location.protocol !== 'file:') {
    fetch(cv.getAttribute('href'), { method: 'HEAD' })
      .then(r => { if (r.ok) cv.hidden = false; })
      .catch(() => {});
  }

  // ===== Research atlas =====
  // Give every publication an id: p1..p10 (peer-reviewed), r1.. (under review), a1 (abstract)
  const lists = $$('#publications .pubs');
  ['p', 'r', 'a'].forEach((pre, i) => {
    if (lists[i]) $$('.pub', lists[i]).forEach((li, j) => { li.id = pre + (j + 1); });
  });

  const WAVES = {
    nirs: 'M0,24 C20,10 35,10 50,22 C65,34 80,34 95,20 C110,8 125,10 140,24 C155,36 170,32 185,18 C200,8 215,12 230,24 C245,34 262,32 278,20 C288,14 295,16 300,20',
    emg: 'M0,20 L30,20 L34,12 L37,30 L40,8 L43,34 L46,14 L49,26 L52,20 L90,20 L93,10 L96,32 L99,4 L102,36 L105,12 L108,30 L111,18 L114,22 L160,20 L163,14 L166,28 L169,6 L172,34 L175,10 L178,30 L181,16 L184,20 L230,20 L233,8 L236,32 L239,12 L242,28 L245,20 L300,20',
    pulse: 'M0,24 L60,24 L68,22 L74,24 L84,24 L88,30 L94,4 L100,36 L106,24 L130,24 L140,18 L152,24 L200,24 L208,22 L214,24 L224,24 L228,30 L234,4 L240,36 L246,24 L270,24 L280,18 L292,24 L300,24',
    ai: 'M0,30 L20,30 L20,14 L40,14 L40,26 L60,26 L60,8 L80,8 L80,22 L100,22 L100,12 L120,12 L120,30 L140,30 L140,16 L160,16 L160,24 L180,24 L180,6 L200,6 L200,20 L220,20 L220,28 L240,28 L240,12 L260,12 L260,22 L280,22 L280,16 L300,16',
    us: 'M0,20 Q15,4 30,20 T60,20 T90,20 T120,20 T150,20 T180,20 T210,20 T240,20 T270,20 T300,20'
  };

  const REGIONS = [
    { id: 'brain', x: 200, y: 50, side: 'left', topic: 'pain', wave: 'nirs',
      region: 'Brain', title: 'Motor imagery as central pain modulation',
      status: 'Dissertation · in progress',
      summary: 'Can imagining movement change chronic low back pain? My dissertation compares this central route (motor imagery) with a peripheral one (bridging exercise), using fNIRS over the prefrontal cortex. My hypothesis paper proposes that coupling between prefrontal and lumbar muscle signals could show which route relieves pain.',
      methods: ['fNIRS', 'Motor imagery', 'fNIRS-EMG coupling'], pubs: ['r1', 'p8'] },
    { id: 'jaw', x: 221, y: 93, side: 'right', topic: 'pain', wave: 'us',
      region: 'Jaw', title: 'Masticatory muscles in TMD',
      summary: 'How reliable are ultrasound measurements of the jaw muscles in people with and without temporomandibular disorders?',
      methods: ['Ultrasonography', 'Intra-rater reliability'], pubs: ['p9'] },
    { id: 'neck', x: 200, y: 117, side: 'left', topic: 'pain', wave: 'nirs',
      region: 'Neck', title: 'Mental practice for chronic neck pain',
      summary: 'A systematic review of how mental practice affects pain, function, and quality of life in people with chronic neck pain.',
      methods: ['Systematic review', 'Mental practice'], pubs: ['p8'] },
    { id: 'shoulder', x: 121, y: 166, side: 'left', topic: 'pain', wave: 'pulse',
      region: 'Musculoskeletal system', title: 'Evaluating musculoskeletal pain',
      summary: 'A new approach to evaluating musculoskeletal pain, part of my wider interest in objective pain assessment.',
      methods: ['Pain assessment'], pubs: ['p10'] },
    { id: 'abdomen', x: 222, y: 262, side: 'right', topic: 'ai', wave: 'ai',
      region: 'Metabolism', title: 'AI-written exercise plans for type 2 diabetes',
      summary: 'Are exercise plans written by ChatGPT-4o and Gemini 2.5 Flash safe and complete for people with type 2 diabetes? We scored them against clinical exercise guidelines.',
      methods: ['ChatGPT-4o', 'Gemini 2.5 Flash', 'Guideline-based scoring'], pubs: ['p1', 'a1'] },
    { id: 'lumbar', x: 200, y: 324, side: 'left', topic: 'pain', wave: 'emg',
      region: 'Lower back', title: 'Chronic low back pain: bridging vs. motor imagery',
      status: 'Dissertation · in progress',
      summary: 'The peripheral arm of my dissertation: bridging exercise for chronic low back pain, measured with surface EMG and fNIRS. I also contribute to a study of back muscle function and back pain after spinal surgery.',
      methods: ['Surface EMG', 'fNIRS', 'Bridging exercise'], pubs: ['r1'] },
    { id: 'forearm', x: 297, y: 316, side: 'right', topic: 'neuro', wave: 'emg',
      region: 'Forearm & hand', title: 'Handgrip exercise and neuromuscular fatigue',
      summary: 'How do the mode, intensity, and duration of handgrip contractions change muscle fatigue, intermuscular coordination, and blood pressure, including in young adults with cerebral palsy?',
      methods: ['Surface EMG', 'EMG-EMG coherence', 'Blood pressure'], pubs: ['p5', 'p4', 'p3'] },
    { id: 'calf', x: 149, y: 534, side: 'left', topic: 'cupping', wave: 'nirs',
      region: 'Lower leg muscle', title: 'Cupping therapy and muscle hemodynamics',
      summary: 'What does cupping do to the muscle underneath? We track oxy- and deoxyhemoglobin with near-infrared spectroscopy, for example in the gastrocnemius under different negative pressures, and analyse the signals with wavelet coherence, complexity, and fractal methods.',
      methods: ['NIRS', 'Wavelet phase coherence', 'Fractal & complexity analysis'], pubs: ['p6', 'p7', 'p2', 'r3'] },
    { id: 'ai', x: 352, y: 108, side: 'left', topic: 'ai', wave: 'ai', node: true,
      region: 'Clinic', title: 'Large language models in physiotherapy',
      summary: 'A practice-oriented perspective on how large language models can be applied in physiotherapy, organized around concrete clinical scenarios.',
      methods: ['Scenario-based framework', 'LLMs', 'Patient safety'], pubs: ['r2', 'r4'] }
  ];

  const fig = $('#atlasFigure'), panel = $('#atlasPanel');
  if (fig && panel) {
    let current = 0;
    const hots = REGIONS.map((r, i) => {
      const b = document.createElement('button');
      b.className = `hot ${r.topic} ${r.side}${r.node ? ' ai-node' : ''}`;
      b.style.left = (r.x / 400 * 100) + '%';
      b.style.top = (r.y / 640 * 100) + '%';
      b.setAttribute('aria-label', `${r.region}: ${r.title}`);
      b.innerHTML = (r.node ? '<span class="ai-glyph">LLM</span>' : '') +
        `<span class="hot-label">${r.region}</span>` +
        (r.pubs.length ? `<span class="hot-n">${r.pubs.length}</span>` : '');
      b.addEventListener('click', () => select(i));
      fig.appendChild(b);
      return b;
    });

    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    function paperCard(id) {
      const li = document.getElementById(id);
      if (!li) return '';
      const t = $('.pub-title', li).textContent.trim();
      const venue = $('.venue', li) ? $('.venue', li).textContent.trim() : '';
      const meta = $('.pub-meta', li).textContent;
      const year = (meta.match(/20\d\d/) || [''])[0];
      const first = $('.badge.first', li) ? '<span class="badge first">First author</span>' : '';
      const extra = $$('.badge.new, .badge.review', li).map(b => b.outerHTML).join(' ');
      return `<button class="ap-paper" data-target="${id}"><div class="t">${esc(t)}</div>` +
        `<div class="m"><em>${esc(venue)}</em>${year ? ' · ' + year : ''} ${first} ${extra}</div></button>`;
    }

    function select(i) {
      current = (i + REGIONS.length) % REGIONS.length;
      const r = REGIONS[current];
      hots.forEach((h, j) => h.classList.toggle('active', j === current));
      panel.className = 'atlas-panel ' + r.topic;
      $('#apRegion').textContent = r.region;
      $('#apTitle').innerHTML = esc(r.title) + (r.status ? `<span class="ap-status">${r.status}</span>` : '');
      $('#apSummary').textContent = r.summary;
      $('#apMethods').innerHTML = r.methods.map(m => `<span>${esc(m)}</span>`).join('');
      $('#apPapers').innerHTML = r.pubs.length
        ? r.pubs.map(paperCard).join('')
        : '<div class="ap-empty">Manuscripts from this work are in preparation. Results will appear here.</div>';
      $$('.ap-paper', panel).forEach((c, k) => {
        c.style.animationDelay = (k * 70) + 'ms';
        c.addEventListener('click', () => {
          applyFilter('all');
          const li = document.getElementById(c.dataset.target);
          li.scrollIntoView({ behavior: 'smooth', block: 'center' });
          li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
        });
      });
      const w = $('#apWave');
      w.setAttribute('d', WAVES[r.wave]);
      w.classList.remove('run'); void w.getBoundingClientRect(); w.classList.add('run');
    }

    $('#apPrev').addEventListener('click', () => select(current - 1));
    $('#apNext').addEventListener('click', () => select(current + 1));
    panel.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') select(current + 1);
      if (e.key === 'ArrowLeft') select(current - 1);
    });
    select(REGIONS.findIndex(r => r.id === 'calf'));
  }

  // Cite buttons: copy the citation to the clipboard
  $$('.cite-btn').forEach(b => b.addEventListener('click', async () => {
    const text = b.dataset.cite;
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    const old = b.textContent; b.textContent = 'Copied'; setTimeout(() => { b.textContent = old; }, 1600);
  }));

  // Reveal on scroll
  const items = $$('.section-head, .theme-card, .pub, .pres-card, .course, .tl-item, .card, .news-list li');
  items.forEach(el => el.classList.add('reveal'));
  const rev = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -40px 0px' });
  items.forEach(el => rev.observe(el));
})();
