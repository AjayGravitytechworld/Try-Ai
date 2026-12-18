(async () => {
  /* =====================================================================
     FALLBACK DATA — used only if content.json cannot be fetched (e.g. file://)
     ===================================================================== */
  let CATS = {
    artdirection: { label: 'Art Direction', color: 'ink' },
    branding: { label: 'Branding', color: 'pink' },
    webdesign: { label: 'Web Design', color: 'violet' },
    uiux: { label: 'UI / UX', color: 'violet' },
    development: { label: 'Development', color: 'violet' },
    editorial: { label: 'Editorial', color: 'green' },
    poster: { label: 'Poster', color: 'pink' },
    packaging: { label: 'Packaging', color: 'green' },
    exhibition: { label: 'Exhibition', color: 'ink' },
    signage: { label: 'Signage', color: 'grey' },
    motion: { label: 'Motion', color: 'green' }
  };

  let PROJECTS = [
    { id: 'plateosaure', title: 'Platéosaure', cats: ['poster'], image: 'work/Poster-Plateosaure-Museum.webp', caption: 'Poster for the Muséum.', ratio: 0.7741 },
    { id: 'du-rhone', title: 'Du Rhône', cats: ['webdesign', 'development'], video: 'work/Web-Website_and_eshop-Durhone.mp4', caption: 'Website and e-shop.', ratio: 1.4083 },
    { id: 'chanel-michaud', title: 'Chanel', cats: ['editorial'], image: 'work/Editorial-Chanel-Michaud.webp', caption: 'Editorial design for Michaud.', ratio: 0.8002 },
    { id: 'theatre-du-passage', title: 'Théâtre du Passage', cats: ['branding'], image: 'work/Branding-Theatre_du_Passage.webp', caption: 'Visual identity for the Théâtre du Passage.', ratio: 0.8001 },
    { id: 'leon-perrin', title: 'Léon Perrin', cats: ['editorial'], image: 'work/Editorial-Leon_Perrin-Editions_Attinger.jpg', caption: 'Book design for Editions Attinger.', ratio: 1.7781 },
    { id: 'smiling-bee', title: 'Smiling Bee', cats: ['artdirection'], image: 'work/AD-Smiling_Bee-Microcity.png', caption: 'Art direction for Microcity.', ratio: 0.75 },
    { id: 'ars-longa', title: 'Ars longa, vita brevis', cats: ['motion'], video: 'work/Motion-Ars_longa_vita_brevis.mp4', caption: 'Motion design.', ratio: 0.7 },
    { id: 'carac-rose', title: 'Carac Rose', cats: ['packaging'], image: 'work/Packaging-Carac_Rose-Siroscope.webp', caption: 'Packaging for Siroscope.', ratio: 0.7467 },
    { id: 'europe-et-la-paix', title: 'L’Europe et la paix', cats: ['poster'], image: 'work/Poster_L__Europe_et_la_paix-Ville_de_Neuchatel.webp', caption: 'Poster for the Ville de Neuchâtel.', ratio: 0.7771 },
    { id: 'voici-un-dessin-suisse', title: 'Voici un dessin suisse', cats: ['editorial'], image: 'work/Editorial-Voici_un_dessin_suisse-JRP_Ringier.webp', caption: 'Book design for JRP Ringier.', ratio: 0.8 },
    { id: 'kader-attia', title: 'Kader Attia', cats: ['editorial'], image: 'work/Editorial-Kader_Attia-JRP_Ringier.png', caption: 'Book design for JRP Ringier.', ratio: 0.75 },
    { id: 'chateau-de-cartes', title: 'Château de cartes', cats: ['artdirection'], image: 'work/AD-Chateau_de_cartes.webp', caption: 'Photographic art direction.', ratio: 0.7467 },
    { id: 'maladiere', title: 'La Maladière', cats: ['editorial'], image: 'work/Editorial-Maladiere.webp', caption: 'Book design for Editions Attinger.', ratio: 0.8 },
    { id: 'rambling-wheels', title: 'The Rambling Wheels', cats: ['packaging'], image: 'work/Packaging-Vinyle-The_Rambling_Wheels.webp', caption: 'Vinyl record sleeve.', ratio: 0.7467 },
    { id: 'sentier-du-temps', title: 'Sentier du Temps', cats: ['signage'], image: 'work/Signage-Sentier_de_Temps-Ville_de_Neuchatel.webp', caption: 'Signage for the Ville de Neuchâtel.', ratio: 0.7524 },
    { id: 'mindyo', title: 'MindYo', cats: ['uiux'], image: 'work/UI_UX-MindYo.webp', caption: 'UI and UX design.', ratio: 0.7998 },
    { id: 'sessanto-spritz', title: 'Sessanto Spritz', cats: ['poster'], image: 'work/Poster-Sessanto-Spritz-Comiqu__Opera.webp', caption: 'Poster for Comiqu’Opera.', ratio: 0.7467 },
    { id: 'wowl', title: 'Wowl', cats: ['uiux', 'webdesign'], video: 'work/Web-UI_and_UX-Wowl.mp4', caption: 'UI and UX design.', ratio: 1.7292 },
    { id: 'ile-de-sable', title: 'L’Île de sable', cats: ['poster'], image: 'work/Poster-Ile_de_sable-Latenium.webp', caption: 'Poster for the Laténium.', ratio: 0.7996 },
    { id: 'omuseum', title: 'ÔMuséum', cats: ['editorial'], image: 'work/Editorial_OMuseum_Museum.png', caption: 'Magazine design for the Muséum.', ratio: 0.7429 },
    { id: 'histoires-d-objets', title: 'Histoires d’objets', cats: ['exhibition'], image: 'work/Exhibition-Histoire_d__objets-MRVT.webp', caption: 'Exhibition design for the MRVT.', ratio: 0.75 },
    { id: 'museum-tinder', title: 'Museum Tinder', cats: ['development', 'uiux'], image: 'work/Dev-Museum_Tinder-Museum.webp', caption: 'App design and development for the Muséum.', ratio: 0.7571 },
    { id: 'legende-du-temps', title: 'Légende du temps', cats: ['poster'], image: 'work/Poster-Legende_du_temps-Maison_du_concert.webp', caption: 'Poster for the Maison du Concert.', ratio: 1.5692 },
    { id: 'la-distillerie', title: 'La Distillerie', cats: ['webdesign', 'development'], video: 'work/Web-Design_and_dev-La_Distillerie.mp4', caption: 'Website, design and development.', ratio: 1.4014, imageMobile: 'work/Web-Mobile-La_Distillerie.webp' },
    { id: 'oh-ma-bichelouse', title: 'Oh ma Bichelouse!', cats: ['motion'], video: 'work/Motion-Oh%20ma%20Bichelouse-MyNameisFuzzy.mp4', caption: 'Motion design for My Name is Fuzzy.', ratio: 1.3333 },
    { id: 'affiches-neuchateloises', title: 'Affiches neuchâteloises', cats: ['editorial'], image: 'work/Editorial-Affiches_Neuchateloises-Editions_Attinger.webp', caption: 'Book design for Editions Attinger.', ratio: 0.7467 },
    { id: 'old-lady', title: 'Old Lady', cats: ['artdirection'], image: 'work/AD-Old_Lady.png', caption: 'Photographic art direction.', ratio: 1.0 },
    { id: 'michaud-chanel', title: 'Chanel', cats: ['editorial'], image: 'work/Editorial-Michaud-Chanel.webp', caption: 'Editorial design for Michaud.', ratio: 0.8 },
    { id: 'histoires', title: 'Histoires', cats: ['poster'], image: 'work/Poster-Histoires-MRVT.webp', caption: 'Exhibition poster for the MRVT.', ratio: 0.7741 },
    { id: 'le-parfum', title: 'Le Parfum', cats: ['editorial'], image: 'work/Editorial-Le_Parfum.webp', caption: 'Editorial design.', ratio: 0.7645 },
    { id: 'infineed', title: 'Infineed', cats: ['webdesign', 'development'], image: 'work/Web-Design_and_dev-Infineed.webp', caption: 'Website, design and development.', ratio: 0.7997 }
  ];

  let INFO = {
    studio: [
      'We are an independent design studio in Neuchâtel, working across graphic design, art direction and digital design.',
      'We work with clients both emerging and established — cultural institutions, public bodies, companies and individuals — on visual identities and communication across print, screen and moving image.',
      'At its core, JUNGLE is a small, hands-on studio, backed by a network of trusted collaborators. This flexible structure lets us bring the right skills to each project, while maintaining a consistent creative direction and a direct, personal relationship with the people we work with.'
    ],
    process: {
      lead: 'Small on purpose. No account managers, no jargon — you talk to the people who do the work.',
      steps: [
        { title: 'Meet', text: 'We start by meeting you, ideally around a table. Who you are and what is really at stake matter more than any brief.' },
        { title: 'Listen', text: 'We ask questions, listen, and talk it through. The right idea usually comes out of a real conversation, not a pitch.' },
        { title: 'Cut the noise', text: 'No marketing bullshit, no buzzwords. We look for the answer that makes sense, then strip away whatever does not serve it.' },
        { title: 'Make', text: 'The people you met are the people who design and build it — from the first sketch to the finished piece, and beyond.' }
      ]
    },
    contact: {
      project: 'Got something in mind? Write us a few lines — no brief needed yet. We answer every message, and the next step is usually a coffee.',
      internship: 'Now and then we open a place in the studio. Send a short portfolio and tell us who you are. We read everything, and reply when we can.'
    },
    clientsLead: 'Some of the people we have made things with, from A to Z.',
    clients: [
      { name: 'Audemars Piguet' }, { name: 'Bvlgari' }, { name: 'Cartier' }, { name: 'Hermès' },
      { name: 'Michaud' }, { name: 'Migros' }, { name: 'Omega' }, { name: 'Panerai' },
      { name: 'Richemont' }, { name: 'Swatch' }, { name: 'Castel Camerata' }, { name: 'Festi’neuch' },
      { name: 'Laténium' }, { name: 'Muséum' }, { name: 'Musée Jenisch' }, { name: 'Musée Rath' },
      { name: 'MRVT' }, { name: 'Palais de Tokyo' }, { name: 'Tate Modern' }, { name: 'Théâtre du Passage' },
      { name: 'Ville de Neuchâtel' }, { name: 'Jacot' }, { name: 'Du Rhône' }, { name: 'Brändli' },
      { name: 'Université de Neuchâtel' }, { name: 'HE-Arc' }, { name: 'La Distillerie' }, { name: 'TAG Heuer' },
      { name: 'Encor' }, { name: 'Haute Chocolaterie' }, { name: 'Editions du Griffon' }, { name: 'Largeur' },
      { name: 'CERN' }, { name: 'Das Playground' }, { name: 'IDOS' }
    ],
    team: [
      { name: 'Yann D.', role: 'Art Direction & Graphic Design', bio: 'Founder of JUNGLE. Project direction, identity design and overall creative direction across all visual applications.', group: 'studio' },
      { name: 'Clara I.', role: 'Graphic Design', bio: 'Design and development of visual identities, graphic systems and communication across print and digital formats.', group: 'studio' },
      { name: 'Pierre N.', role: 'Technical Direction & Web Development', bio: 'Technical design and development of bespoke websites and digital experiences.', group: 'studio' },
      { name: 'Bastien B.', role: '3D, Motion & Industrial Design', bio: '3D, motion and industrial design — from animated identity applications to physical objects.', group: 'studio' }
    ]
  };

  let HOURS = { days: [1, 2, 3, 4, 5], hours: [['08:00', '12:00'], ['13:00', '18:00']] };
  let CONTACT = {
    name: 'Studio Yann Do',
    email: 'info@yanndo.com',
    phone: '+41 78 725 44 05',
    street: 'Falaises 14',
    city: '2000 Neuchâtel',
    whatsapp: '41787254405',
    telegram: 'yann_do',
    instagram: 'yann_do',
    linkedin: 'https://www.linkedin.com/company/51674984/'
  };

  /* ---------- fallback illustrations ---------- */
  const C = { crimson: '#c8203f', orange: '#e0662a', blue: '#2d5f8a', mustard: '#e2b53a', green: '#2f7d5a', navy: '#1f2a5a', pink: '#e7a3b3', cream: '#efe9dc', ink: '#161616', teal: '#58b7c4', lime: '#bcd35a' };
  const wrap = (w, h, bg, b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${b}</svg>`;
  const ILLU = {
    siroscope(w, h) {
      const cx = w / 2, cy = h / 2, pw = Math.min(w * 0.72, h * 1.3), ph = pw * 0.36, st = ph * 0.075;
      let s = '';
      [C.mustard, C.orange, C.crimson, C.cream, C.orange, C.mustard].forEach((c, i) => {
        const ww = pw - i * st * 2, hh = ph - i * st * 2;
        s += `<rect x="${cx - ww / 2}" y="${cy - hh / 2}" width="${ww}" height="${hh}" rx="${hh / 2}" fill="${c}"/>`;
      });
      return wrap(w, h, C.pink, s);
    },
    kerma(w, h) {
      const cx = w / 2, cy = h * 0.55, T = Math.min(w, h) * 0.36;
      let s = '';
      ['#f0d35a', '#cdb450', '#9f914f', '#706a4d', '#46433c', C.ink].forEach((c, i) => {
        const t = T * (1 - i * 0.11), dx = i * T * 0.035, dy = i * T * 0.045, ax = cx + dx;
        s += `<polygon points="${ax},${cy - t + dy} ${ax + t * 1.15},${cy + t * 0.8 + dy} ${ax - t * 1.15},${cy + t * 0.8 + dy}" fill="${c}"/>`;
      });
      return wrap(w, h, C.cream, s);
    },
    arbalete(w, h) {
      const cx = w / 2, cy = h * 0.52, a = Math.min(w * 0.3, h * 0.4), b = a * 0.42, sw = a * 0.07;
      return wrap(
        w,
        h,
        C.green,
        `<path d="M${cx - a} ${cy + b} Q${cx} ${cy - b * 1.6} ${cx + a} ${cy + b}" fill="none" stroke="${C.cream}" stroke-width="${sw}" stroke-linecap="round"/>` +
          `<path d="M${cx - a} ${cy + b} L${cx} ${cy + b * 1.9} L${cx + a} ${cy + b}" fill="none" stroke="${C.cream}" stroke-width="${sw * 0.25}"/>` +
          `<rect x="${cx - sw * 0.35}" y="${cy - b * 1.7}" width="${sw * 0.7}" height="${b * 3.9}" fill="${C.ink}"/>` +
          `<polygon points="${cx},${cy - b * 2.4} ${cx + sw * 1.3},${cy - b * 1.6} ${cx - sw * 1.3},${cy - b * 1.6}" fill="${C.crimson}"/>`
      );
    },
    durhone(w, h) {
      const cols = 4, rows = 3, S = Math.min(w / (cols + 1.4), h / (rows + 1.4)), x0 = (w - S * cols) / 2, y0 = (h - S * rows) / 2;
      let s = '';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const f = r === 1 && c === 2 ? C.orange : '#6b3f33', x = x0 + c * S, y = y0 + r * S;
        s += `<rect x="${x + S * 0.07}" y="${y + S * 0.07}" width="${S * 0.86}" height="${S * 0.86}" rx="${S * 0.08}" fill="${f}"/><rect x="${x + S * 0.2}" y="${y + S * 0.2}" width="${S * 0.6}" height="${S * 0.6}" rx="${S * 0.05}" fill="none" stroke="#4a2a22" stroke-width="${S * 0.03}"/>`;
      }
      return wrap(w, h, '#3a2320', s);
    },
    passage(w, h) {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.32, n = 40, pal = [C.crimson, C.mustard, C.teal, C.orange, C.lime, C.pink, C.cream];
      let s = '';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        s += `<circle cx="${cx + Math.cos(a) * R}" cy="${cy + Math.sin(a) * R}" r="${R * 0.055}" fill="${pal[i % pal.length]}"/>`;
      }
      return wrap(w, h, C.ink, s + `<circle cx="${cx}" cy="${cy}" r="${R * 0.14}" fill="${C.crimson}"/>`);
    },
    brunner(w, h) {
      const cx = w / 2, u = Math.min(w * 0.1, h * 0.08);
      let s = '';
      const parts = [['c', 0.45, C.crimson], ['t', 1.5, C.green], ['c', 1, C.orange], ['v', 1.3, C.mustard], ['c', 1.35, C.green], ['t', 1.1, C.ink]];
      const tot = parts.reduce((a, p) => a + (p[0] === 'c' ? p[1] * 2 : p[1]) * u, 0) + u * 0.2 * (parts.length - 1);
      let y = (h - tot) / 2;
      parts.forEach(([t, z, c]) => {
        const k = z * u;
        if (t === 'c') { s += `<circle cx="${cx}" cy="${y + k}" r="${k}" fill="${c}"/>`; y += k * 2; }
        else if (t === 't') { s += `<polygon points="${cx},${y} ${cx + k * 0.7},${y + k} ${cx - k * 0.7},${y + k}" fill="${c}"/>`; y += k; }
        else { s += `<polygon points="${cx - k * 0.7},${y} ${cx + k * 0.7},${y} ${cx},${y + k}" fill="${c}"/>`; y += k; }
        y += u * 0.2;
      });
      return wrap(w, h, C.cream, s);
    },
    jacot(w, h) {
      const cx = w / 2, cy = h / 2, r = Math.min(w * 0.3, h * 0.2);
      return wrap(
        w,
        h,
        C.mustard,
        `<circle cx="${cx}" cy="${cy + r * 0.75}" r="${r}" fill="${C.green}"/><circle cx="${cx}" cy="${cy + r * 0.9}" r="${r * 0.84}" fill="${C.blue}"/>` +
          `<path d="M${cx - r} ${cy - r * 0.35} A${r} ${r} 0 0 1 ${cx + r} ${cy - r * 0.35} Q${cx + r} ${cy + r * 0.3} ${cx} ${cy + r * 0.3} Q${cx - r} ${cy + r * 0.3} ${cx - r} ${cy - r * 0.35}Z" fill="${C.orange}"/>`
      );
    },
    filea(w, h) {
      const cols = 4, rows = 6, S = Math.min((w * 0.5) / cols, (h * 0.66) / rows), x0 = (w - S * cols) / 2, y0 = (h - S * rows) / 2;
      let s = `<rect x="${x0 - S * 0.3}" y="${y0 - S * 0.3}" width="${S * cols + S * 0.6}" height="${S * rows + S * 0.3}" fill="${C.navy}"/>`;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const f = r === 2 && c === 1 ? C.orange : C.cream;
        s += `<rect x="${x0 + c * S + S * 0.25}" y="${y0 + r * S + S * 0.2}" width="${S * 0.5}" height="${S * 0.6}" fill="${f}"/>`;
      }
      s += `<rect x="${w * 0.1}" y="${y0 + S * rows}" width="${w * 0.8}" height="${S * 0.08}" fill="${C.cream}"/>`;
      return wrap(w, h, C.blue, s);
    },
    infofauna(w, h) {
      const cx = w / 2, cy = h / 2, a = Math.min(w * 0.36, h * 0.6), b = a * 0.5;
      return wrap(
        w,
        h,
        C.cream,
        `<path d="M${cx - a} ${cy} Q${cx} ${cy - b * 1.6} ${cx + a} ${cy} Q${cx} ${cy + b * 1.6} ${cx - a} ${cy}Z" fill="${C.navy}"/>` +
          [0.6, 0.46, 0.32].map((k, i) => `<circle cx="${cx}" cy="${cy}" r="${b * k * 1.25}" fill="${[C.cream, C.teal, C.navy][i]}"/>`).join('') +
          `<circle cx="${cx}" cy="${cy}" r="${b * 0.18}" fill="${C.ink}"/><circle cx="${cx + b * 0.12}" cy="${cy - b * 0.12}" r="${b * 0.06}" fill="${C.cream}"/>`
      );
    }
  };

  /* =====================================================================
     MACHINE CONSTANTS
     ===================================================================== */
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE = RM ? 30 : 62;
  const MAX = 900;
  const SPACING = 0.62;
  const VXMAX = BASE;
  const TFALL = 0.95;
  const TIPACC = 900;
  const TIPMAX = 28;
  const TILTEND = 9;
  const GQ = 2;
  const GP = 24;
  const FRICT = 5;
  const KC = 9000;
  const CC = 16;
  const R = 8;
  const HOVER_DELAY = 0.5;
  const SLOW = 0.18;
  const INTRO_MIN = RM ? 0.2 : 1.1;
  const RAIL = 0;

  const $ = (id) => document.getElementById(id);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const pad2 = (n) => String(n).padStart(2, '0');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- sound (8-bit Web Audio) ---------- */
  let AC = null, soundOn = true;
  function ac() {
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return null;
      }
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function blip(f1, f2, dur = 0.06, type = 'square', vol = 0.04) {
    if (!soundOn || !AC) return;
    const a = ac();
    if (!a) return;
    const t = a.currentTime;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function noise(dur = 0.18, vol = 0.06) {
    if (!soundOn || !AC) return;
    const a = ac();
    if (!a) return;
    const n = a.sampleRate * dur, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b;
    f.type = 'highpass';
    f.frequency.value = 1800;
    g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination);
    s.start();
  }
  addEventListener('pointerdown', () => ac(), { once: true });

  /* ---------- split-flap display ---------- */
  const FLAP_SEQ = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function flapCells(el, n) {
    el.innerHTML = '<span></span>'.repeat(n);
    return [...el.children];
  }
  function flapTo(cells, text, { wave = 1.4, step = 78, span = 9, sound = true } = {}) {
    return new Promise((res) => {
      const L = FLAP_SEQ.length, tgt = (i) => (text[i] || ' ').toUpperCase();
      if (RM) {
        cells.forEach((c, i) => (c.textContent = tgt(i).trim()));
        res();
        return;
      }
      const st = cells.map((el, i) => {
        const t = tgt(i), ti = FLAP_SEQ.indexOf(t), n = t === ' ' || ti < 0 ? 0 : Math.min(span, ti);
        return { el, t, w: Math.round(i * wave), n, k: 0, s: (ti - n + L) % L };
      });
      const id = setInterval(() => {
        let busy = false;
        for (const c of st) {
          if (c.w > 0) { c.w--; busy = true; continue; }
          if (c.k < c.n) {
            c.k++;
            busy = true;
            const ch = c.k === c.n ? c.t : FLAP_SEQ[(c.s + c.k) % L];
            c.el.textContent = ch.trim();
            c.el.classList.remove('fl');
            void c.el.offsetWidth;
            c.el.classList.add('fl');
          }
        }
        if (busy) {
          if (sound) blip(2400 + Math.random() * 400, 1900, 0.008, 'square', 0.01);
        } else {
          clearInterval(id);
          res();
        }
      }, step);
    });
  }

  /* =====================================================================
     INTRO SEQUENCE
     ===================================================================== */
  const introEl = $('intro'), introT0 = performance.now();
  let ldDone = 0, ldTotal = 0, skipIntro = false, idotX = 0;
  introEl.addEventListener('click', () => { skipIntro = true; });
  const mkRow = (el, t) => [...t].map((c) => { const s = document.createElement('i'); s.textContent = c; el.appendChild(s); return s; });
  let row2 = mkRow($('irow2'), 'Yann Do');
  $('irow2').insertAdjacentHTML('beforeend', '<b class="bl"></b>');
  let row1 = mkRow($('irow1'), 'Studio');

  function layoutStudio() {
    if ($('irow1').classList.contains('svg') || !$('irow1').querySelector('.lw')) return;
    const word = $('iword'), wr = word.getBoundingClientRect(), r2 = $('irow2');
    const base2 = r2.querySelector('.bl').getBoundingClientRect().top - wr.top;
    const cs = getComputedStyle(r2), cv = document.createElement('canvas').getContext('2d');
    cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const under = row2.filter((s) => s.textContent.trim()).map((s) => {
      const r = s.getBoundingClientRect();
      return { l: r.left - wr.left, r: r.right - wr.left, top: base2 - cv.measureText(s.textContent).actualBoundingBoxAscent };
    });
    const L0 = Math.min(...under.map((u) => u.l)), R0 = Math.max(...under.map((u) => u.r)), n = row1.length, step = (R0 - L0) / n;
    const c1 = getComputedStyle($('irow1'));
    cv.font = `${cs.fontWeight} ${c1.fontSize} ${cs.fontFamily}`;
    row1.forEach((ch, j) => {
      const w = ch.parentNode, box = w.getBoundingClientRect(), bw = box.width, hw = bw / 2;
      const base1 = w.querySelector('.bl').getBoundingClientRect().top - box.top;
      const x = L0 + step * (j + 0.5) + (Math.random() - 0.5) * step * 0.35;
      const hits = under.filter((u) => u.r > x - hw * 0.6 && u.l < x + hw * 0.6);
      const surf = hits.length ? Math.min(...hits.map((u) => u.top)) : base2;
      const th = (Math.random() - 0.5) * 28, lift = hw * Math.abs(Math.sin(th * Math.PI / 180));
      Object.assign(w.style, { left: x - hw + 'px', top: surf - base1 - lift + 'px', transformOrigin: `50% ${base1}px`, transform: `rotate(${th.toFixed(1)}deg)` });
    });
  }

  const INTRO_SVG = {
    jungle: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 351.18 73.91"><path d="M30.53,1.07v71.77H0v-13.39h16.07V1.07h14.46Z"/><path d="M50.34,1.07v42.2c0,10.49,6.53,17.25,17.68,17.25s17.57-6.75,17.57-17.25V1.07h14.46v43.27c0,17.35-13.18,29.56-32.03,29.56s-32.14-12.21-32.14-29.56V1.07h14.46Z"/><path d="M119.85,25.71v47.13h-14.46V1.07h14.46l35.24,47.13V1.07h14.46v71.77h-14.46l-35.24-47.13Z"/><path d="M193.63,29.67h53.56c.32,2.36.54,4.82.54,7.28,0,21.75-15.43,36.95-36.96,36.95s-36.95-15.21-36.95-36.95S189.24,0,210.77,0c17.25,0,30.53,9.64,35.14,24.32h-15.32c-3.43-7.07-10.5-10.93-19.82-10.93-13.71,0-22.49,9.21-22.49,23.57s8.78,23.57,22.49,23.57c11.68,0,19.71-6.64,21.96-17.46h-39.1v-13.39Z"/><path d="M298.92,72.84h-46.92V1.07h14.46v58.38h32.46v13.39Z"/><path d="M304.26,1.07h46.92v13.39h-32.46v14.68h32.46v13.39h-32.46v16.92h32.46v13.39h-46.92V1.07Z"/></svg>',
    studio: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 181.28 28.92"><path d="M6.24,7.81c0,1.88,1.61,2.98,4.55,3.34,1.73.16,3.02.31,4.91.51,5.53.51,9.85,2.75,9.85,8.55,0,5.02-3.96,8.67-11.85,8.67-9.06,0-12.63-4.63-13.69-8.59h5.61c.75,1.77,2.98,4.12,8.08,4.12,4.24,0,6.47-1.61,6.47-3.85,0-2.67-1.96-3.53-4.83-3.88l-4.94-.51C4.87,15.66.9,12.95.9,7.97S5.42,0,12.05,0c8.75,0,12.01,4.16,12.83,7.73h-5.38c-.86-1.37-2.86-3.26-7.46-3.26-3.81,0-5.81,1.29-5.81,3.34Z"/><path d="M31.36.51h27.39v4.71h-11.07v23.15h-5.26V5.22h-11.07V.51Z"/><path d="M87.09,16.01V.51h5.22v15.85c0,6.98-4.43,12.56-12.79,12.56s-12.87-5.49-12.87-12.56V.51h5.3v15.5c0,4.83,2.67,8.01,7.57,8.01s7.57-3.18,7.57-8.01Z"/><path d="M102.59.51h11.26c8.91,0,14.91,5.14,14.91,13.93s-5.96,13.93-14.91,13.93h-11.26V.51ZM107.85,5.14v18.6h5.92c5.81,0,9.61-3.53,9.61-9.3s-3.81-9.3-9.61-9.3h-5.92Z"/><path d="M137.8.51h5.3v27.86h-5.3V.51Z"/><path d="M152.08,14.44c0-8.36,6.32-14.4,14.6-14.4s14.6,6.04,14.6,14.4-6.32,14.4-14.6,14.4-14.6-6.04-14.6-14.4ZM175.9,14.44c0-5.3-3.69-9.61-9.22-9.61s-9.18,4.32-9.18,9.61,3.61,9.61,9.18,9.61,9.22-4.28,9.22-9.61Z"/></svg>',
    yanndo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 447.3 85.2"><path d="M76.8,0l-26.4,47.28v36.72h-24.36v-36.72L0,0h25.32l14.04,27.6h.48L53.52,0h23.28Z"/><path d="M115,85.2c-4.48,0-8-1.04-10.56-3.12-2.56-2.08-4.32-4.44-5.28-7.08h-.72c-1.76,2.88-3.9,5.3-6.42,7.26-2.52,1.96-6.02,2.94-10.5,2.94-5.44,0-9.98-1.44-13.62-4.32-3.64-2.88-5.46-6.96-5.46-12.24,0-3.6.62-6.44,1.86-8.52,1.24-2.08,2.88-3.74,4.92-4.98,2.04-1.24,4.44-2.22,7.2-2.94,2.76-.72,5.66-1.48,8.7-2.28,4.32-1.2,7.38-2.54,9.18-4.02,1.8-1.48,2.7-3.22,2.7-5.22,0-1.84-.48-3.32-1.44-4.44-.96-1.12-2.52-1.68-4.68-1.68s-3.98.7-5.46,2.1c-1.48,1.4-2.22,3.98-2.22,7.74l-16.32,2.04c0-8.64,2.58-15.22,7.74-19.74,5.16-4.52,12.18-6.78,21.06-6.78,9.52,0,15.98,1.88,19.38,5.64,3.4,3.76,5.1,8.44,5.1,14.04v27.24c0,1.28.3,2.22.9,2.82.6.6,1.38.9,2.34.9,1.04,0,1.8-.44,2.28-1.32.48-.88.72-2.24.72-4.08v-3.96h7.44v4.44c0,5.52-1.44,10.16-4.32,13.92-2.88,3.76-7.72,5.64-14.52,5.64ZM90.04,70.32c2.24,0,3.96-.94,5.16-2.82,1.2-1.88,1.8-4.14,1.8-6.78v-7.44c-.56.8-1.52,1.54-2.88,2.22-1.36.68-2.84,1.38-4.44,2.1-1.52.72-2.82,1.64-3.9,2.76-1.08,1.12-1.62,2.48-1.62,4.08,0,2.24.54,3.78,1.62,4.62s2.5,1.26,4.26,1.26Z"/><path d="M198.15,38.16v45.84h-23.28v-40.8c0-2-.58-3.54-1.74-4.62-1.16-1.08-2.82-1.62-4.98-1.62s-3.82.54-4.98,1.62c-1.16,1.08-1.74,2.62-1.74,4.62v40.8h-23.28V21.12h22.68v8.28h.6c.24-.88.8-1.88,1.68-3,.88-1.12,2.08-2.16,3.6-3.12,1.52-.96,3.36-1.76,5.52-2.4,2.16-.64,4.6-.96,7.32-.96,5.76,0,10.3,1.72,13.62,5.16,3.32,3.44,4.98,7.8,4.98,13.08Z"/><path d="M267.5,38.16v45.84h-23.28v-40.8c0-2-.58-3.54-1.74-4.62-1.16-1.08-2.82-1.62-4.98-1.62s-3.82.54-4.98,1.62c-1.16,1.08-1.74,2.62-1.74,4.62v40.8h-23.28V21.12h22.68v8.28h.6c.24-.88.8-1.88,1.68-3,.88-1.12,2.08-2.16,3.6-3.12,1.52-.96,3.36-1.76,5.52-2.4,2.16-.64,4.6-.96,7.32-.96,5.76,0,10.3,1.72,13.62,5.16,3.32,3.44,4.98,7.8,4.98,13.08Z"/><path d="M375.9,42c0,7.2-1,13.44-3,18.72-2,5.28-4.86,9.64-8.58,13.08-3.72,3.44-8.24,6-13.56,7.68-5.32,1.68-11.26,2.52-17.82,2.52h-33.6V0h33.6c6.08,0,11.74.84,16.98,2.52,5.24,1.68,9.78,4.24,13.62,7.68,3.84,3.44,6.86,7.8,9.06,13.08,2.2,5.28,3.3,11.52,3.3,18.72ZM350.34,42c0-8.96-1.6-15.06-4.8-18.3-3.2-3.24-7.44-4.86-12.72-4.86h-8.88v46.2h8.88c5.28,0,9.52-1.6,12.72-4.8,3.2-3.2,4.8-9.28,4.8-18.24Z"/><path d="M414.3,19.92c10,0,18,3,24,9s9,13.88,9,23.64-3,17.64-9,23.64-14,9-24,9-18-3-24-9-9-13.88-9-23.64,3-17.64,9-23.64,14-9,24-9ZM414.3,65.76c2.96,0,5.24-1.12,6.84-3.36,1.6-2.24,2.4-5.52,2.4-9.84s-.8-7.6-2.4-9.84c-1.6-2.24-3.88-3.36-6.84-3.36s-5.24,1.12-6.84,3.36c-1.6,2.24-2.4,5.52-2.4,9.84s.8,7.6,2.4,9.84c1.6,2.24,3.88,3.36,6.84,3.36Z"/></svg>'
  };

  async function introSVG(files, rowEl, inline) {
    try {
      let t = null;
      for (const f of files) {
        try {
          const r = await fetch(f, { cache: 'no-store' });
          if (r.ok) {
            const x = await r.text();
            if (/<svg[\s>]/i.test(x)) { t = x; break; }
          }
        } catch (e) {}
      }
      if (!t) t = inline;
      if (!t) return null;
      rowEl.innerHTML = t.replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/gi, '');
      const svg = rowEl.querySelector('svg');
      if (!svg) return null;
      svg.removeAttribute('width');
      svg.removeAttribute('height');
      svg.setAttribute('aria-hidden', 'true');
      let box = svg;
      while (box.children.length === 1 && box.firstElementChild.tagName.toLowerCase() === 'g') box = box.firstElementChild;
      const shapes = [...box.children].filter((n) => /^(path|g|polygon|rect|circle|ellipse|text|use)$/i.test(n.tagName));
      if (!shapes.length) return null;
      shapes.sort((p, q) => { try { return p.getBBox().x - q.getBBox().x; } catch (e) { return 0; } });
      shapes.forEach((s) => { s.style.transformBox = 'fill-box'; s.style.transformOrigin = '50% 100%'; s.style.opacity = 0; });
      rowEl.classList.add('svg');
      return shapes;
    } catch (e) {
      return null;
    }
  }

  let row0 = [];
  const LOCKUP = { jungle: { x: 0.031, y: -0.2525, w: 0.786 }, studio: { x: 0.189, y: -0.0286, w: 0.4596 } };
  const vbOf = (svg) => {
    const v = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    if (v.length === 4 && v[2] > 0) return { w: v[2], h: v[3] };
    try { const b = svg.getBBox(); return { w: b.width, h: b.height }; } catch (e) { return null; }
  };
  const slabH = (Wy) => Math.round(Math.max(7, Math.min(14, Wy * 0.016)));

  function scaleIntroSVG() {
    const sy = $('irow2').querySelector('svg'), sj = $('irow0').querySelector('svg'), ss = $('irow1').querySelector('svg'), word = $('iword');
    const size = (s, w) => { const v = vbOf(s); if (v) Object.assign(s.style, { width: w + 'px', height: (w * v.h) / v.w + 'px' }); };
    if (sy) {
      const vy = vbOf(sy) || { w: 447, h: 85 }, top = ss ? LOCKUP.studio.y : 0;
      const vj0 = sj ? vbOf(sj) || { w: 351, h: 74 } : null, jr = vj0 ? (LOCKUP.jungle.w * vj0.h) / vj0.w + 0.03 : 0;
      const Wy = Math.min(innerWidth * (innerWidth < 761 ? 0.84 : 0.7), 1150, (innerHeight * 0.62) / (vy.h / vy.w - top + jr));
      size(sy, Wy);
      word.classList.add('lockup');
      word.style.width = Wy + 'px';
      word.style.paddingTop = -top * Wy + 'px';
      const Hy = (Wy * vy.h) / vy.w;
      const pos = (row, x, y) => Object.assign(row.style, { position: 'absolute', left: x + 'px', top: y + 'px', margin: 0, padding: 0, width: 'auto', height: 'auto' });
      if (ss) { size(ss, LOCKUP.studio.w * Wy); pos($('irow1'), LOCKUP.studio.x * Wy, 0); }
      if (sj) {
        const Wj = LOCKUP.jungle.w * Wy, vj = vbOf(sj) || { w: 351, h: 74 }, Hj = (Wj * vj.h) / vj.w, h = slabH(Wy);
        size(sj, Wj);
        pos($('irow0'), (Wy - Wj) / 2, -top * Wy + Hy + h);
        let sl = $('islab');
        if (!sl) {
          sl = document.createElement('div');
          sl.id = 'islab';
          sl.className = 'islab';
          sl.innerHTML = '<span class="dots"></span>';
          word.appendChild(sl);
        }
        Object.assign(sl.style, { top: -top * Wy + Hy + 'px', width: Wy + 'px', height: h + 'px' });
        word.style.paddingBottom = h + Hj + 'px';
      }
      return;
    }
    [sj, ss].forEach((s) => { if (s) size(s, Math.min(innerWidth * 0.5, 640)); });
  }

  addEventListener('resize', () => { if (introEl.isConnected) scaleIntroSVG(); });
  function ldPaint() {}
  const anim = (el, kf, o) =>
    RM ? Promise.resolve(Object.assign(el.style, { transform: 'none', opacity: 1 })) : el.animate(kf, Object.assign({ fill: 'forwards' }, o)).finished;
  anim($('ibelt'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1000, easing: 'cubic-bezier(.2,.9,.1,1)' });
  function idots(x) { idotX = x; $('idots').style.backgroundPosition = `${x}px 50%`; }

  const introSVGs = Promise.all([
    introSVG(['intro/JUNGLE.svg'], $('irow0'), INTRO_SVG.jungle),
    introSVG(['intro/STUDIO.svg'], $('irow1'), INTRO_SVG.studio),
    introSVG(['intro/YANNDO.svg'], $('irow2'), INTRO_SVG.yanndo)
  ]).then(([j, s, y]) => {
    if (j) row0 = j;
    if (s) row1 = s;
    if (y) row2 = y;
    scaleIntroSVG();
  });

  /* =====================================================================
     CONTENT LOADING
     ===================================================================== */
  function vidRatio(src) {
    return new Promise((res) => {
      const v = document.createElement('video');
      v.preload = 'metadata';
      v.muted = true;
      v.onloadedmetadata = () => res(v.videoWidth / v.videoHeight || 16 / 9);
      v.onerror = () => res(null);
      v.src = src;
    });
  }
  function imgRatio(src) {
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im.naturalWidth / im.naturalHeight || 4 / 3);
      im.onerror = () => res(null);
      im.src = src;
    });
  }

  let SITE_VERSION = '1.4';
  let SHUFFLE = true;

  async function loadContent() {
    try {
      const r = await fetch('content.json', { cache: 'no-store' });
      if (!r.ok) throw 0;
      const c = await r.json();
      if (c.categories) CATS = c.categories;
      if (c.contact) CONTACT = Object.assign({}, CONTACT, c.contact);
      if (c.about) INFO.studio = Array.isArray(c.about) ? c.about : [c.about];
      if (c.info) INFO = Object.assign({}, INFO, c.info);
      if (c.hours) HOURS = Object.assign({}, HOURS, c.hours);
      if (c.version) SITE_VERSION = String(c.version);
      if (c.shuffle === false) SHUFFLE = false;
      if (Array.isArray(c.projects) && c.projects.length) {
        ldTotal = c.projects.length;
        ldDone = 0;
        ldPaint();
        const PHONE = matchMedia('(max-width:760px) and (pointer:coarse)').matches;
        const prep = async (p) => {
          if (p.ratio || PHONE) {
            const src = (PHONE && p.imageMobile) || p.image;
            if (src) { const im = new Image(); im.decoding = 'async'; im.src = src; }
            p.ratio = p.ratio || 4 / 3;
            ldDone++;
            idots(idotX + 40);
            return p;
          }
          if (p.image) {
            const q = await imgRatio(p.image);
            if (q) p.ratio = p.ratio || q;
            else p.image = null;
          }
          if (p.video && !p.ratio && !p.image) {
            const q = await Promise.race([vidRatio(p.video), wait(2500).then(() => null)]);
            if (q) p.ratio = q;
          }
          p.ratio = p.ratio || 4 / 3;
          ldDone++;
          ldPaint();
          idots(idotX + 40);
          return p;
        };
        PROJECTS = await Promise.all(c.projects.map(prep));
      }
    } catch (e) {
      ldTotal = PROJECTS.length;
      for (ldDone = 0; ldDone <= ldTotal; ldDone++) {
        idots(idotX + 40);
        if (ldDone < ldTotal) await wait(RM ? 0 : 25);
      }
      ldDone = ldTotal;
    }
  }

  await Promise.all([loadContent(), introSVGs]);

  const FIG = new Map(PROJECTS.map((p, i) => [p.id, i + 1]));
  if (SHUFFLE) {
    for (let i = PROJECTS.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [PROJECTS[i], PROJECTS[j]] = [PROJECTS[j], PROJECTS[i]];
    }
  }
  const ALL = PROJECTS.slice();

  /* ---------- helpers ---------- */
  const TOK = { violet: 'var(--violet)', green: 'var(--green)', pink: 'var(--pink)', ink: 'var(--ink)', grey: 'var(--dim)' };
  const colOf = (c) => TOK[c] || c || 'var(--dim)';
  const catCol = (k) => colOf((CATS[k] || {}).color);
  const figOf = (id) => pad2(FIG.get(id) || 0);
  const capOf = (p) => p.caption || String(Array.isArray(p.text) ? p.text[0] : p.text || '').split(/(?<=\.)\s/)[0];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const md = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');

  /* ---------- DOM ---------- */
  const stage = $('stage'), gateEl = $('gate'), beam = $('beam'), laserEl = $('laser'), capEl = $('cap');
  const dotsTop = $('beltTop').querySelector('.dots'), dotsBot = $('beltBot').querySelector('.dots');
  const axleTop = $('beltTop').querySelector('.axle'), axleBot = $('beltBot').querySelector('.axle');
  const mobile = matchMedia('(max-width:760px)');
  const P = {}, items = {}, hovered = new Set(), byEl = new Map();
  let zTop = 10;

  ALL.forEach((p) => {
    P[p.id] = p;
    const el = document.createElement('button');
    el.className = 'card m';
    el.type = 'button';
    el.setAttribute('aria-label', `Fig. ${figOf(p.id)} — ${p.title}`);
    el.innerHTML = '<span class="img"></span>';
    const img = el.querySelector('.img');
    if (p.image) img.style.backgroundImage = `url("${p.image}")`;
    else if (ILLU[p.illu || p.id]) {
      const w = 1200, h = Math.round(1200 / p.ratio);
      img.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(ILLU[p.illu || p.id](w, h))}")`;
    } else img.style.background = catCol(p.cats && p.cats[0]);

    if (p.video) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' });
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.className = 'vid';
      if (p.image) v.src = p.video;
      else {
        v.preload = 'metadata';
        v.src = p.video + '#t=0.1';
        v.classList.add('on', 'still');
      }
      v.addEventListener('playing', () => v.classList.add('on'));
      img.appendChild(v);
    }

    const pin = document.createElement('span');
    pin.className = p.video ? 'pin m vid-pin' : 'pin m';
    pin.style.setProperty('--c', catCol(p.cats && p.cats[0]));
    stage.appendChild(el);
    stage.appendChild(pin);

    const it = { fk: 0.65 + Math.random() * 0.7, id: p.id, el, pin, x: 0, yb: 0, s: 1, r: 0, rv: 0, u: 0, pu: 0, vx: 0, vy: 0, hy: 0, hv: 0, op: 0, sqT: 9, po: 0, state: 'parked', clawed: false };
    items[p.id] = it;
    el.addEventListener('click', () => onCardClick(it));
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovered.add(p.id); });
    el.addEventListener('pointerleave', () => hovered.delete(p.id));
    byEl.set(el, it);
  });

  /* ---------- geometry ---------- */
  let G = {};
  function reserves() {
    if (mobile.matches) {
      const b = $('tabbar').getBoundingClientRect().top;
      return { top: 14, bot: Math.max(0, innerHeight - b) + 10 };
    }
    const nav = $('pnav').getBoundingClientRect();
    const s = $('sub').getBoundingClientRect();
    return { top: Math.max(nav.bottom, s.bottom) + 8, bot: 0 };
  }

  function geom() {
    const W = stage.clientWidth, H = stage.clientHeight, mob = mobile.matches, rs = reserves();
    const pad = Math.round(Math.min(40, Math.max(16, W * 0.03)));
    const th = Math.round(mob ? Math.min(46, Math.max(30, H * 0.06)) : Math.min(62, Math.max(34, H * 0.066)));
    let top0 = Math.round(rs.top + 4);
    let topSurf = top0 + 22 + th;
    let botC = H - Math.max(pad, rs.bot) - 10, botSurf = botC - R;
    const botStart = Math.round(pad * 0.5);
    const maxThumbW = th * Math.max(...ALL.map((p) => p.ratio));
    const drumCx = Math.round(botStart + 2 * R + 12 + maxThumbW / 2 + VXMAX * TFALL);
    let laserY = topSurf + 2 * R + 24;
    let maxH = botSurf - laserY - 14;
    const maxW = mob ? W - botStart - 2 * R - 12 - pad : (W - botStart - 2 * R - 12 - pad) * 0.62;
    if (mob) {
      const want = Math.min(maxH, maxW * 1.3), extra = maxH - want;
      if (extra > 0) {
        const s = Math.round(extra / 2);
        top0 += s; topSurf += s; laserY += s;
        botC -= extra - s; botSurf -= extra - s; maxH = want;
      }
    }
    const topC = topSurf + R;
    const g = (2 * (botSurf - topSurf)) / (TFALL * TFALL);
    const spacing = mob ? maxW * 0.85 : maxW * SPACING;
    G = { W, H, pad, th, topSurf, topC, botC, botSurf, botStart, maxH, maxW, g, drumCx, gateX: drumCx + R + 3, laserY, spacing, lx0: botStart + 4, lx1: drumCx + R + 34 };
  }

  function sizeItems() {
    for (const p of ALL) {
      const it = items[p.id];
      let w = G.maxW, h = w / p.ratio;
      if (h > G.maxH) { h = G.maxH; w = h * p.ratio; }
      it.Dw = w;
      it.Dh = h;
      it.sTop = G.th / h;
      it.tw = G.th * p.ratio;
      it.el.style.width = w + 'px';
      it.el.style.height = h + 'px';
    }
  }

  function placeStatic() {
    const set = (el, x, y, w, h) => Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    set($('beltTop'), G.drumCx - R, G.topC - R, G.W - (G.drumCx - R) + 2, 2 * R);
    set($('beltBot'), G.botStart, G.botC - R, G.W - G.botStart + 2, 2 * R);
    Object.assign(gateEl.style, { left: G.gateX - 1.5 + 'px', top: G.topSurf - 13 + 'px' });
    Object.assign($('rail').style, { top: RAIL + 'px', left: G.botStart + 'px' });
    laserEl.setAttribute('width', G.W);
    laserEl.setAttribute('height', G.H);
    $('emitL').setAttribute('x', G.lx0 - 6);
    $('emitL').setAttribute('y', G.laserY - 6);
    $('emitR').setAttribute('x', G.lx1);
    $('emitR').setAttribute('y', G.laserY - 6);
  }

  /* ---------- state ---------- */
  let sel = new Set(), L = PROJECTS.map((p) => p.id), mode = 'work';
  let queue = [], active = null, lastLanded = null, gateOpen = false, gh = 13, sinceLand = 0, dropReq = false;
  let v = 0, boost = 0, hold = true, hoverT = 0, slowOn = false, laserPulse = 0, laserPh = 0, touchHold = false;
  let offT = 0, offB = 0, angT = 0, angB = 0, curId = null, capId = null;
  const claws = [];

  function setState(it, s) { it.state = s; it.el.dataset.state = s; vidState(it, s); }
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  function vidState(it, s) {
    const vd = it.el.querySelector('video');
    if (!vd) return;
    if (s === 'tip' || s === 'fall') {
      if (vd.preload !== 'auto') { vd.preload = 'auto'; try { vd.load(); } catch (e) {} }
    } else if (s === 'bottom') {
      if (!RM && !saveData) { vd.currentTime = 0; const q = vd.play(); if (q) q.catch(() => {}); }
    } else if (s !== 'settle') {
      vd.pause();
      if (!vd.classList.contains('still')) vd.classList.remove('on');
      try { vd.currentTime = vd.classList.contains('still') ? 0.1 : 0; } catch (e) {}
    }
  }

  function prep(it) {
    it.u = it.pu = -v;
    it.yb = G.topSurf;
    it.s = it.sTop;
    it.r = it.rv = it.hy = it.hv = 0;
    it.op = 1;
    it.cF = false;
    it.clawed = false;
    it.el.style.zIndex = '';
  }

  function enqueue(it) {
    const last = queue.length ? items[queue[queue.length - 1]] : null;
    prep(it);
    it.x = Math.max(G.W + 20, last ? last.x + last.tw + GQ : 0);
    setState(it, 'top');
    queue.push(it.id);
  }

  function insertQueue(it) {
    let i = queue.length;
    while (i > 0 && items[queue[i - 1]].x > it.x) i--;
    queue.splice(i, 0, it.id);
  }

  function park(it) { setState(it, 'parked'); it.op = 0; it.clawed = false; }

  function setup(id, empty) {
    queue = []; active = null; gateOpen = false; gh = 13;
    claws.splice(0).forEach((c) => c.el.remove());
    ALL.forEach((p) => park(items[p.id]));
    if (!L.includes(id)) id = L[0];
    const k = L.indexOf(id), order = L.slice(k).concat(L.slice(0, k));
    let x = G.gateX + 2;
    order.slice(empty ? 0 : 1).forEach((q) => {
      const it = items[q];
      enqueue(it);
      it.x = x;
      it.u = it.pu = 0;
      x += it.tw + GQ + 0.01;
    });
    if (empty) { lastLanded = null; sinceLand = G.spacing; curId = null; return; }
    const cur = items[order[0]];
    cur.s = 1; cur.r = 0; cur.op = 1; cur.yb = G.botSurf; cur.vx = BASE; cur.sqT = 9; cur.po = cur.Dw / 2;
    setState(cur, 'bottom');
    cur.x = G.botStart + 2 * R + 40;
    lastLanded = cur;
    sinceLand = G.spacing - BASE * 5;
    showCurrent(cur.id);
  }

  function releaseReady() {
    if (active || !queue.length || gateOpen) return null;
    const lead = items[queue[0]];
    return !lead.clawed && lead.x <= G.gateX + 3 && Math.abs(lead.u) < 8 && lead.hy === 0 ? lead : null;
  }

  function startFall(it, vx, vy) {
    it.vx = vx; it.vy = vy; it.y0 = it.yb; it.rRel = it.r; it.crossed = it.yb > G.laserY; it.q = 0;
    if (++zTop > 1900) zTop = 11;
    it.el.style.zIndex = zTop;
    setState(it, 'fall');
    active = it;
  }

  /* ---------- claws ---------- */
  function makeClaw() {
    const el = document.createElement('div');
    el.className = 'claw m';
    el.innerHTML = `<span class="car" style="top:${RAIL - 3}px"></span><span class="wire" style="top:${RAIL}px"></span><span class="jaw"></span>`;
    stage.appendChild(el);
    return el;
  }
  function clawOut(it, delay) { if (it.clawed || it.state !== 'top') return; it.clawed = true; claws.push({ it, mode: 'out', t: -delay, el: makeClaw(), len: RAIL, jaw: 0, rail: RAIL }); }
  function clawPick(it) { if (it.clawed || it.state !== 'top') return; it.clawed = true; claws.push({ it, mode: 'pick', t: 0, el: makeClaw(), len: RAIL, jaw: 0, rail: RAIL }); }
  function clawIn(it, delay) {
    let right = G.gateX + 2 - GQ - 24;
    queue.forEach((id) => { const t = items[id]; if (!t.clawed) right = Math.max(right, t.x + t.tw); });
    claws.forEach((c) => { if (c.mode === 'in') right = Math.max(right, c.x + c.it.tw); });
    const x = right + GQ + 24;
    if (x > G.W - it.tw - G.pad) { enqueue(it); return; }
    prep(it);
    it.x = x; it.yb = -10; it.clawed = true;
    setState(it, 'claw');
    claws.push({ it, mode: 'in', t: -delay, el: makeClaw(), x, len: RAIL, jaw: 1, rail: RAIL });
  }
  function grab(it) {
    const i = queue.indexOf(it.id);
    if (i === 0 && gateOpen && !active) gateOpen = false;
    if (i >= 0) queue.splice(i, 1);
    setState(it, 'claw');
    it.hy = 0; it.rv = 0;
    if (++zTop > 1900) zTop = 11;
    it.el.style.zIndex = zTop;
    blip(520, 760, 0.05);
  }
  function updateClaws(dt) {
    const top = G.topSurf - G.th, ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
    for (const c of claws) {
      c.t += dt;
      const it = c.it, t = c.t, RL = c.rail;
      if (t < 0) continue;
      if (c.mode === 'out' || c.mode === 'pick') {
        if (t < 0.52 && it.state !== 'top') { c.mode = 'retract'; c.t = 0; it.clawed = false; continue; }
        if (t < 0.4) { const k = t / 0.4; c.len = RL + (top - RL) * (1 - (1 - k) ** 3); c.jaw = 0; continue; }
        if (t < 0.52) { c.len = top; c.jaw = (t - 0.4) / 0.12; continue; }
        if (it.state === 'top') grab(it);
      }
      if (c.mode === 'out') {
        const k = Math.min(1, (t - 0.52) / 0.6), dy = (G.topSurf + 30) * k * k;
        it.yb = G.topSurf - dy; c.len = top - dy; c.jaw = 1;
        it.r = RM ? 0 : 2.5 * Math.sin(k * 10) * (1 - k);
        if (k >= 1) { park(it); c.done = true; if (L.includes(it.id)) clawIn(it, 0.1); }
      } else if (c.mode === 'pick') {
        const hoverY = G.topSurf - G.th * 0.9;
        if (!c.ph) { c.ph = 'lift'; c.t0 = t; c.y0 = it.yb; }
        if (c.ph === 'lift') {
          const k = Math.min(1, (t - c.t0) / 0.35);
          it.yb = c.y0 + (hoverY - c.y0) * ease(k);
          if (k >= 1) { c.ph = 'travel'; c.t0 = t; c.x0 = it.x; c.x1 = G.drumCx - R - 8 - it.tw; c.dur = Math.max(0.4, Math.abs(c.x1 - c.x0) / 800); }
        } else if (c.ph === 'travel') {
          const k = Math.min(1, (t - c.t0) / c.dur);
          it.x = c.x0 + (c.x1 - c.x0) * ease(k);
          it.r = RM ? 0 : 5 * Math.sin(Math.PI * k) * (c.x1 < c.x0 ? 1 : -1);
          if (k >= 1) { c.ph = 'wait'; c.t0 = t; }
        } else if (c.ph === 'wait') {
          const k = t - c.t0;
          it.r = RM ? 0 : -2.5 * Math.exp(-k * 3) * Math.sin(k * 9);
          if (!active && k > 0.25) { c.ph = 'release'; c.t0 = t; blip(700, 380, 0.05); }
        } else if (c.ph === 'release') {
          const k = Math.min(1, (t - c.t0) / 0.1);
          c.jaw = 1 - k;
          if (k >= 1) { startFall(it, 0, 0); it.po = it.tw / 2; it.clawed = false; c.mode = 'retract'; c.t = 0; }
        }
        c.len = it.yb - G.th;
        if (c.ph !== 'release') c.jaw = 1;
      } else if (c.mode === 'in') {
        if (t < 0.6) {
          const k = t / 0.6;
          it.yb = -10 + (G.topSurf + 10) * (1 - (1 - k) ** 3);
          c.len = Math.max(RL, it.yb - G.th);
          c.jaw = 1;
        } else if (t < 0.72) {
          if (it.state === 'claw') {
            it.yb = G.topSurf; it.u = it.pu = 0; it.clawed = false;
            setState(it, 'top'); insertQueue(it); blip(420, 300, 0.05);
            if (!L.includes(it.id)) clawOut(it, 0.2);
          }
          c.len = top;
          c.jaw = 1 - (t - 0.6) / 0.12;
        } else {
          const k = Math.min(1, (t - 0.72) / 0.35);
          c.len = RL + (top - RL) * (1 - k * k);
          c.jaw = 0;
          if (k >= 1) c.done = true;
        }
      } else {
        if (c.lx === undefined) { c.lx = c.it.x + c.it.tw / 2; c.l0 = c.len; }
        const k = Math.min(1, t / 0.35);
        c.len = c.l0 + (RL - c.l0) * k;
        c.jaw = 0;
        if (k >= 1) c.done = true;
      }
    }
    for (let i = claws.length - 1; i >= 0; i--) {
      if (claws[i].done) { claws[i].el.remove(); claws.splice(i, 1); }
    }
  }

  /* =====================================================================
     PHYSICS SIMULATION
     ===================================================================== */
  function impact(it, rel) { if (rel > 18 && !RM) it.hv = -Math.min(55, rel * 0.8); }
  const sm = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

  function update(dt) {
    boost *= Math.exp(-dt * 1.1);
    const mouseOn = [...hovered].some((id) => items[id].state === 'bottom');
    hoverT = mouseOn ? hoverT + dt : 0;
    slowOn = hoverT > HOVER_DELAY;
    let target = touchHold || hold ? 0 : slowOn ? BASE * SLOW + Math.max(0, boost) : BASE + boost;
    target = Math.max(0, Math.min(MAX, target));
    v += (target - v) * (1 - Math.exp(-dt * (target < v ? 3.5 : 2.2)));
    offT -= v * dt; offB += v * dt;
    angT -= (v * dt / R) * 57.3; angB += (v * dt / R) * 57.3;
    sinceLand += v * dt;

    const wall = active && active.state === 'tip' ? active.x + active.tw + GQ : gateOpen ? -1e9 : G.gateX + 2;
    const SUB = 8, h = dt / SUB;
    for (let n = 0; n < SUB; n++) {
      for (const id of queue) { const it = items[id]; it.f = (-v - it.u) * FRICT * it.fk; }
      if (queue.length) {
        const a = items[queue[0]], d = wall - a.x;
        if (d > 0) {
          a.f += Math.max(0, KC * 1.3 * d - CC * a.u);
          if (!a.cF && -a.u > 18) impact(a, -a.u);
          a.cF = true;
        } else a.cF = false;
      }
      for (let k = 1; k < queue.length; k++) {
        const B = items[queue[k - 1]], A = items[queue[k]], d = B.x + B.tw + GQ - A.x, vr = B.u - A.u;
        if (d > 0) {
          const F = Math.max(0, KC * d + CC * vr);
          A.f += F; B.f -= F;
          if (!A.cF && vr > 18) { impact(A, vr); impact(B, vr * 0.6); }
          A.cF = true;
        } else A.cF = false;
      }
      for (const id of queue) { const it = items[id]; it.u += it.f * h; it.x += it.u * h; }
    }

    for (const id of queue) {
      const it = items[id];
      it.rv += -(it.u - it.pu) * 1.4; it.pu = it.u;
      it.rv += (-200 * it.r - 11 * it.rv) * dt;
      it.r = Math.max(-7, Math.min(7, it.r + it.rv * dt));
      it.hv += 1400 * dt;
      it.hy = Math.min(0, it.hy + it.hv * dt);
      if (it.hy === 0 && it.hv > 0) it.hv = 0;
      if (RM) { it.r = 0; it.hy = 0; }
      it.po = (it.s * it.Dw) / 2;
    }

    if (queue.length && !active) {
      const lead = items[queue[0]];
      if (lead.x + lead.tw / 2 < G.drumCx && !lead.clawed) {
        queue.shift();
        lead.po = G.drumCx - lead.x; lead.hy = 0; lead.ru = lead.u;
        lead.r = Math.min(0, lead.r); lead.rv = 0;
        setState(lead, 'tip');
        active = lead;
      }
    }

    const ready = releaseReady();
    if (ready && v > 2 && (dropReq || sinceLand >= G.spacing)) {
      gateOpen = true; dropReq = false; blip(1800, 1700, 0.018, 'square', 0.025);
    } else if (dropReq && !ready && !active && !queue.length) dropReq = false;

    if (active) {
      const it = active;
      if (it.state === 'tip') {
        it.rv -= (RM ? 5000 : TIPACC) * dt;
        it.r += it.rv * dt;
        if (it.r <= -TIPMAX || RM) {
          startFall(it, -Math.min(Math.abs(it.ru), VXMAX), 40);
          gateOpen = false;
          if (!RM && it.x < G.gateX && it.x + it.tw > G.gateX) { it.vy = -75; it.vx -= 14; it.rRel -= 6; }
        }
      } else if (it.state === 'fall') {
        const yPrev = it.yb;
        it.vy += G.g * dt; it.yb += it.vy * dt; it.x += it.vx * dt;
        if (!it.crossed && yPrev <= G.laserY && it.yb > G.laserY) {
          it.crossed = true; laserPulse = 1; blip(180, 1500, 0.2, 'sawtooth', 0.02);
        }
        if (it.crossed) {
          it.q = Math.min(1, (it.yb - G.laserY) / (G.botSurf - G.laserY));
          let s = it.sTop + (1 - it.sTop) * sm(0, 0.82, it.q);
          s = Math.min(s, Math.max(it.sTop, (it.yb - G.laserY - 4) / it.Dh));
          it.s = s;
          const tEnd = it.rRel < -TILTEND ? -TILTEND : it.rRel > TILTEND ? TILTEND : it.rRel;
          it.r = it.rRel + (tEnd - it.rRel) * sm(0, 0.7, it.q);
          pushBottom(it);
        }
        const a = (it.r * Math.PI) / 180, w = it.s * it.Dw;
        const yL = it.yb - it.po * Math.sin(a), yR = it.yb + (w - it.po) * Math.sin(a);
        const low = Math.max(it.yb, yL, yR);
        if (low >= G.botSurf) {
          it.yb += G.botSurf - low;
          if (Math.abs(it.r) < 1.2) land(it);
          else {
            if (yL >= yR) { const cx = it.x + it.po - it.po * Math.cos(a), cy = it.yb - it.po * Math.sin(a); it.x = cx; it.yb = cy; it.po = 0; }
            else { const cx = it.x + it.po + (w - it.po) * Math.cos(a), cy = it.yb + (w - it.po) * Math.sin(a); it.x = cx - w; it.yb = cy; it.po = w; }
            it.s = 1; it.w0 = 0; it.sqT = 0;
            setState(it, 'settle');
            lastLanded = it; showCurrent(it.id);
            blip(170, 110, 0.08, 'sine', 0.07);
          }
        }
      } else if (it.state === 'settle') {
        const dir = it.r < 0 ? 1 : -1;
        it.w0 += dir * (RM ? 9000 : 1300) * dt;
        it.r += it.w0 * dt;
        it.x += v * dt;
        if ((dir > 0 && it.r >= 0) || (dir < 0 && it.r <= 0)) { it.r = 0; land(it); }
        else pushBottom(it);
      }
    }

    const gt = gateOpen ? 0 : 13;
    gh += Math.max(-110 * dt, Math.min(110 * dt, gt - gh));
    laserPulse *= Math.exp(-dt * 3);
    laserPh += dt * (4 + laserPulse * 20);

    const bot = ALL.map((p) => items[p.id]).filter((it) => it.state === 'bottom').sort((a, b) => a.x - b.x);
    for (const it of bot) { it.vx += (v - it.vx) * (1 - Math.exp(-dt * 4)); it.x += it.vx * dt; it.sqT += dt; it.po = it.Dw / 2; }
    for (let k = 1; k < bot.length; k++) { const a = bot[k - 1], b = bot[k], m = a.x + a.Dw + GP; if (b.x < m) { b.x = m; b.vx = Math.max(b.vx, a.vx); } }
    for (const it of bot) if (it.x > G.W + 30) { if (L.includes(it.id)) enqueue(it); else park(it); }
    updateClaws(dt);
  }

  function land(it) {
    it.s = 1; it.r = 0; it.sqT = 0; it.po = it.Dw / 2; it.yb = G.botSurf;
    it.vx = Math.min(it.vx, 0) + (it.state === 'settle' ? v : 0);
    setState(it, 'bottom');
    active = null; lastLanded = it; sinceLand = 0;
    showCurrent(it.id);
    blip(90, 42, 0.16, 'sine', 0.13);
  }

  function pushBottom(it) {
    const right = it.x + it.s * it.Dw + GP, bottomY = it.yb;
    for (const b of ALL.map((p) => items[p.id]).filter((b) => b.state === 'bottom').sort((a, c) => a.x - c.x)) {
      if (bottomY < G.botSurf - b.Dh) continue;
      if (b.x < right && b.x + b.Dw > it.x) { const dx = right - b.x; b.x = right; b.vx = Math.max(b.vx, v + dx * 40); b.sqT = Math.min(b.sqT, 0.05); }
    }
  }

  /* ---------- rendering ---------- */
  const railEl = $('rail');
  function squash(t) { return RM ? 0 : 0.05 * Math.exp(-t * 8) * Math.cos(t * 24); }
  let lastReady = null, capShown = null;

  function render() {
    dotsTop.style.backgroundPosition = `${offT}px 50%`;
    dotsBot.style.backgroundPosition = `${offB}px 50%`;
    axleTop.style.transform = `rotate(${angT}deg)`;
    axleBot.style.transform = `rotate(${angB}deg)`;
    gateEl.style.transform = `scaleY(${gh / 13})`;
    railEl.classList.toggle('on', claws.length > 0);
    const rdy = !!releaseReady();
    if (rdy !== lastReady) { $$('.rel').forEach((b) => b.classList.toggle('ready', rdy)); lastReady = rdy; }
    const A = RM ? 0 : laserPulse * 7, wl = 26;
    let d = `M${G.lx0} ${G.laserY}`;
    for (let x = G.lx0; x <= G.lx1; x += 3) d += ` L${x} ${(G.laserY + A * Math.sin(((x - G.lx0) / wl) * 6.283 - laserPh)).toFixed(1)}`;
    beam.setAttribute('d', d);
    beam.style.strokeWidth = 1 + laserPulse * 1.2;

    for (const p of ALL) {
      const it = items[p.id];
      if (it.state === 'parked') { it.el.style.opacity = 0; it.pin.style.opacity = 0; continue; }
      const sq = it.state === 'bottom' ? squash(it.sqT) : 0;
      const y = it.yb + (it.state === 'top' ? it.hy : 0);
      it.el.style.transform = `translate(${it.x}px,${y - it.Dh}px) translate(${it.po}px,0) rotate(${it.r}deg) translate(${-it.po}px,0) scale(${it.s * (1 + sq * 0.6)},${it.s * (1 - sq)})`;
      it.el.style.opacity = it.op;
      const onBelt = it.state === 'top' || it.state === 'bottom';
      it.pin.style.opacity = onBelt ? it.op : 0;
      if (onBelt) it.pin.style.transform = `translate(${it.x + (it.s * it.Dw) / 2 - 3}px,${(it.state === 'top' ? G.topC : G.botC) - 3}px)`;
      it.el.tabIndex = onBelt ? 0 : -1;
    }

    for (const c of claws) {
      const it = c.it, cx = c.lx !== undefined ? c.lx : c.mode === 'in' ? c.x + it.tw / 2 : it.x + it.tw / 2, jw = 22 - 10 * c.jaw;
      c.el.style.transform = `translateX(${cx}px)`;
      c.el.children[1].style.height = Math.max(0, c.len - c.rail) + 'px';
      Object.assign(c.el.children[2].style, { top: c.len - 2 + 'px', left: -jw / 2 + 'px', width: jw + 'px' });
    }
    renderCaption();
  }

  function renderCaption() {
    let id = null;
    if (mode === 'work' && !CH.on) {
      for (const h of hovered) if (items[h].state === 'bottom') { id = h; break; }
    }
    if (id !== capShown) {
      capShown = id;
      if (id) { const c = capHTML(id); capEl.innerHTML = c.row + c.line + '<span class="ln"></span>'; }
      capEl.classList.toggle('on', !!id);
    }
    if (id) {
      capEl.classList.toggle('held', slowOn);
      const it = items[id];
      capEl.classList.add('side');
      capEl.style.maxWidth = '320px';
      capEl.style.transform = `translate(${it.x - 10}px,${it.yb}px) translate(-100%,-100%)`;
    }
  }

  let last = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (dt > 0) {
      if (CH.on) chuteTick(dt);
      else if (!rotMQ.matches) { update(dt); render(); }
      printerTick(dt);
    }
    requestAnimationFrame(loop);
  }

  /* ---------- interactions ---------- */
  let suppressClick = false;
  function onCardClick(it) {
    if (mode !== 'work') return;
    if (suppressClick) { suppressClick = false; return; }
    if (it.state === 'top' && !it.clawed) {
      if (queue[0] === it.id && releaseReady()) { dropReq = true; blip(300, 140, 0.08); return; }
      clawPick(it);
      blip(300, 500, 0.06);
    }
  }
  function release() { if (mode !== 'work') setMode('work'); dropReq = true; blip(300, 140, 0.08); }
  document.addEventListener('click', (e) => { if (e.target.closest('.rel')) release(); });
  function setSound(on) { soundOn = on; $$('.snd').forEach((b) => (b.textContent = on ? 'Sound on' : 'Sound off')); if (on) { ac(); blip(660, 1320, 0.07); } }
  $$('.snd').forEach((b) => b.addEventListener('click', () => setSound(!soundOn)));

  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : sysDark.matches);
  function paintTheme() { $$('.thm').forEach((b) => (b.textContent = isDark() ? 'Day' : 'Night')); }
  function toggleTheme() {
    const d = !isDark();
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
    paintTheme();
    blip(d ? 440 : 880, d ? 220 : 1760, 0.06);
  }
  $$('.thm').forEach((b) => b.addEventListener('click', toggleTheme));
  sysDark.addEventListener('change', paintTheme);
  paintTheme();

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') {
      if (pnav.classList.contains('open')) setMore(false);
      else if (mode !== 'work') setMode('work');
      return;
    }
    if (mode !== 'work') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); release(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); boost = Math.min(MAX, boost + 220); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); boost = Math.max(-BASE, boost - 220); }
  });

  addEventListener('wheel', (e) => {
    if (mobile.matches || mode !== 'work' || e.target.closest('.sub,.pnav,.sheet')) return;
    e.preventDefault();
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    boost = Math.max(-BASE, Math.min(MAX, boost + d * 0.9));
  }, { passive: false });

  let g0 = null;
  stage.addEventListener('pointerdown', (e) => {
    if (mode !== 'work') return;
    const card = e.target.closest('.card'), it = card ? byEl.get(card) : null, onImg = !!(it && it.state === 'bottom');
    g0 = { x: e.clientX, y: e.clientY, last: e.clientX, onImg, moved: false, id: e.pointerId, t: performance.now() };
    if (onImg && e.pointerType !== 'mouse') g0.lp = setTimeout(() => { touchHold = true; }, 280);
    if (!card && capId) capId = null;
  });
  addEventListener('pointermove', (e) => {
    if (!g0 || e.pointerId !== g0.id) return;
    const dx = e.clientX - g0.last; g0.last = e.clientX;
    if (!g0.moved && Math.abs(e.clientX - g0.x) > 8) { g0.moved = true; clearTimeout(g0.lp); }
    if (g0.moved && !g0.onImg) boost = Math.min(MAX, boost + Math.abs(dx) * 3);
  });
  function endGesture(e) {
    if (!g0 || e.pointerId !== g0.id) return;
    clearTimeout(g0.lp); touchHold = false; suppressClick = g0.moved;
    if (g0.onImg && e.clientX - g0.x < -50 && Math.abs(e.clientY - g0.y) < 70 && performance.now() - g0.t < 600) release();
    g0 = null;
  }
  addEventListener('pointerup', endGesture);
  addEventListener('pointercancel', endGesture);

  /* ---------- sub-menu & nav ---------- */
  const subEl = $('sub'), sheetSub = $('sheetSub'), linkEl = $('link');
  const count = (k) => (k === 'all' ? PROJECTS.length : PROJECTS.filter((p) => (p.cats || []).includes(k)).length);
  const SECTIONS = [['studio', 'Studio'], ['process', 'Process'], ['team', 'Team'], ['clients', 'Clients'], ['contact', 'Contact']];

  function subHTML() {
    if (mode === 'work') {
      const cats = [['all', { label: 'All' }], ...Object.entries(CATS)];
      return cats
        .filter(([k]) => k === 'all' || count(k))
        .map(([k, c], i) => `<button type="button" class="pb lite chip up" data-f="${esc(k)}" style="--d:${i}"><span>${esc(c.label)}</span><span class="n">${pad2(count(k))}</span></button>`)
        .join('');
    }
    return SECTIONS.map(([k, l], i) => `<button type="button" class="pb lite idx up" data-s="${k}" style="--d:${i}" aria-current="${k === secOn}"><span class="n">${pad2(i + 1)}</span><span>${l}</span></button>`).join('');
  }

  function renderSub() {
    const h = subHTML();
    subEl.innerHTML = h;
    sheetSub.innerHTML = h;
    subEl.setAttribute('aria-label', mode === 'work' ? 'Filter projects' : 'Sections');
    paintKeys();
    lastReady = null;
    placeLink();
  }

  function placeLink() {
    const btn = document.querySelector(`.pnav .nav[data-mode="${mode}"]`);
    if (!btn || mobile.matches) return;
    const r = btn.getBoundingClientRect(), x = Math.round(r.left + r.width / 2);
    subEl.style.left = Math.round(r.left) + 'px';
    Object.assign(linkEl.style, { left: x + 'px', top: r.bottom + 'px', height: Math.max(0, subEl.getBoundingClientRect().top - r.bottom) + 'px' });
  }

  function onSubClick(e) {
    const f = e.target.closest('[data-f]'), s = e.target.closest('[data-s]');
    if (f && f.classList.contains('empty')) { blip(200, 160, 0.05); return; }
    if (f) {
      const k = f.dataset.f, was = k === 'all' ? sel.size === 0 : sel.has(k);
      if (k === 'all') sel.clear();
      else if (sel.has(k)) sel.delete(k);
      else sel.add(k);
      const on = k === 'all' ? true : sel.has(k);
      on && !was ? blip(660, 1320, 0.07) : blip(880, 440, 0.07);
      paintKeys();
      applyFilter();
    } else if (s) {
      blip(520, 1040, 0.05);
      const t = $('sec-' + s.dataset.s);
      if (t) infov.scrollTo({ top: t.offsetTop, behavior: RM ? 'auto' : 'smooth' });
      setSheet(false);
    }
  }
  subEl.addEventListener('click', onSubClick);
  sheetSub.addEventListener('click', onSubClick);

  function paintKeys() {
    [subEl, sheetSub].forEach((box) => {
      box.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x.dataset.f === 'all' ? sel.size === 0 : sel.has(x.dataset.f)));
      box.classList.toggle('some', sel.size > 0);
    });
  }

  function applyFilter() {
    const nL = PROJECTS.filter((p) => sel.size === 0 || (p.cats || []).some((c) => sel.has(c))).map((p) => p.id);
    if (!nL.length) return;
    L = nL;
    if (CH.on) { chuteSync(); return; }
    let dOut = 0, dIn = 0;
    queue.slice().forEach((id) => { if (!L.includes(id)) { clawOut(items[id], dOut); dOut += 0.09; } });
    const base = dOut ? 0.45 : 0;
    L.forEach((id) => { const it = items[id]; if (it.state === 'parked') { clawIn(it, base + dIn); dIn += 0.12; } });
  }

  const sheet = $('sheet'), mtog = $('mtog');
  function setSheet(o) {
    sheet.classList.toggle('open', o);
    sheet.setAttribute('aria-hidden', !o);
    mtog.setAttribute('aria-expanded', o);
    mtog.textContent = o ? '–' : '+';
    mtog.setAttribute('aria-pressed', o);
  }
  mtog.addEventListener('click', () => { setSheet(!sheet.classList.contains('open')); blip(600, 900, 0.05); });

  /* ---------- Pavilion menu ---------- */
  const pnav = $('pnav');
  let moreAnim = 0;
  function setMore(o) {
    const T = $('tog'), els = [...$('pmore').children], my = ++moreAnim;
    T.textContent = o ? '–' : '+';
    T.setAttribute('aria-expanded', o);
    T.setAttribute('aria-pressed', o);
    blip(o ? 600 : 900, o ? 900 : 600, 0.05);
    els.forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
    if (RM) { pnav.classList.toggle('open', o); return; }
    if (o) {
      pnav.classList.add('open');
      const n = els.length;
      els.forEach((el, i) => {
        const k = n - 1 - i, delay = k * 70, dur = 430 + i * 25, dx = -(el.offsetLeft + el.offsetWidth + 4);
        el.animate(
          [{ transform: `translateX(${dx}px)` }, { transform: 'translateX(4px)', offset: 0.72, easing: 'ease-out' }, { transform: 'translateX(-1px)', offset: 0.88 }, { transform: 'none' }],
          { duration: dur, delay, easing: 'cubic-bezier(.3,0,.25,1)', fill: 'backwards' }
        );
        if (i < n - 1) {
          const nb = els[i + 1];
          setTimeout(() => {
            if (my !== moreAnim) return;
            nb.animate([{ transform: 'none' }, { transform: 'translateX(3px) scaleX(.97)', offset: 0.3 }, { transform: 'translateX(-1px)', offset: 0.7 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
            blip(1500 + i * 120, 1200, 0.02, 'square', 0.012);
          }, delay + dur * 0.72);
        }
      });
    } else {
      els.forEach((el, i) => el.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-(el.offsetLeft + el.offsetWidth + 4)}px)`, opacity: 1 }], { duration: 320, delay: i * 35, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }));
      setTimeout(() => {
        if (my !== moreAnim) return;
        pnav.classList.remove('open');
        els.forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
      }, 320 + els.length * 35);
    }
  }
  $('tog').addEventListener('click', () => setMore(!pnav.classList.contains('open')));

  function paintModes() {
    $$('.pnav .nav').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    $$('#tabbar [data-go]').forEach((b) => b.setAttribute('aria-current', b.dataset.go === mode));
  }
  $$('.pnav .nav').forEach((b) => b.addEventListener('click', () => { blip(520, 1040, 0.07); setMode(b.dataset.mode); }));
  $$('#tabbar [data-go]').forEach((b) => b.addEventListener('click', () => { blip(520, 1040, 0.07); setSheet(false); setMode(b.dataset.go); }));

  function setMode(m) {
    if (m === mode) return;
    mode = m;
    paintModes();
    const info = m === 'info';
    stage.classList.toggle('info', info);
    hold = info; hovered.clear(); capId = null;
    infov.setAttribute('aria-hidden', !info);
    secOn = info ? 'studio' : null;
    renderSub();
    $('tabbar').classList.remove('hide');
    if (info) { infov.scrollTop = 0; lastScroll = 0; requestAnimationFrame(() => { spy(); kick(); }); }
    else { printerOff(); $$('.infov .in').forEach((s) => s.classList.remove('in')); $$('.sh').forEach((s) => (s._done = false)); }
  }

  /* =====================================================================
     INFO SECTIONS
     ===================================================================== */
  const infov = $('infov');
  const words = (t) => { let i = 0; return String(t).split(/\s+/).map((w) => `<span class="w"><i style="--i:${i++}">${md(w)}</i></span>`).join(' '); };

  function clientsHTML() {
    const cl = (INFO.clients || []).map((c) => (typeof c === 'string' ? { name: c } : c)).filter((c) => c && c.name);
    if (!cl.length) return '';
    const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    const sk = (c) => key(c.sort || c.name);
    cl.sort((a, b) => sk(a).localeCompare(sk(b)));
    const g = new Map();
    cl.forEach((c) => {
      const l = (sk(c).match(/[A-Z0-9]/) || ['#'])[0];
      if (!g.has(l)) g.set(l, []);
      g.get(l).push(c);
    });
    return `<section class="sec" id="sec-clients"><div class="flap sh" data-t="04 CLIENTS"></div>` +
      `<p class="lead">${words(INFO.clientsLead || 'Some of the people we have made things with, from A to Z.')}</p>` +
      `<div class="ix">${[...g].map(([l, cs], i) => `<div class="ixg rise" style="--d:${i % 6}"><div class="flap sh ixl" data-t="${l}"></div><ul>${cs.map((c) => `<li>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : `<span class="cn">${esc(c.name)}</span>`}</li>`).join('')}</ul></div>`).join('')}</div></section>`;
  }

  const TEAM_SVG = {
    yann: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 181.5 210.39"><path class="a1" d="M155.93,178.81l-8.37-.36-.18-20.91c32.46-21.02,45.12-61.84,23.06-94.79,3.5-19.06-.36-38.49-15.36-50.84-6.63-5.46-14-8.9-22.48-10.59-23.29-4.64-47.59,3.17-63.6,20.71-6.37,6.98-11.11,14.75-14.49,23.7l-44.4,8.39c-2.76.52-4.17,3.38-3.91,5.78.22,2.08,1.91,4.5,4.49,4.78l29.9,3.2c-5.8,10.44-8.42,21.22-8.23,32.67l-21.41,4.8c-4.58,1.02-7.71,4.43-6.93,9.26.33,1.61-.42,2.43-1.56,3.25-2.6,1.86-2.84,5.23-2.14,8.09.65,2.63,2,4.54,4.88,5.19l2.5,8.85c-2.92,2.8-4.03,6.2-4.06,10.04-.09,9.07,6.8,16.41,16.1,16.49.71,5.43,5.42,9.09,11.09,8.36,6.77-.88,13.55-2.64,19.99-4.72,4.77-1.54,6.56-6.17,5.96-10.66l-1.21-8.99c4.5,3.64,8.39,6.87,13.4,9.33l-.1,18.79c-1.61.55-2.87.55-4.19.46-9.46-.67-17.15,6.38-17.24,15.91-.08,7.39,5.26,14.85,12.96,14.98l24.75.42c4.45.08,8.2-1.22,11.14-4.16,2.9-2.9,4.2-6.96,3.72-11.31l-.02-26.03,16.17-.37.18,29.92c.04,7.34,7.22,11.97,14.27,11.91l24.52-.23c7.44-.07,13.24-6.48,13.85-13.6.74-8.66-4.48-16.37-13.06-17.71Z"/><path class="a2" d="M163.28,65c-14.57-8.87-30.58-14.31-47.59-16.28-18.44-2.38-37.89-.48-55.27,6.27-13.55,11.4-21.49,28.23-20.95,46.12,1.96,1.96,3.35,3.87,4.25,6.51,3.62-.02,5.83,2.4,6.88,5.54.82,2.46,1.07,5-.93,7.13l3.25,16.92,8.37,9.01c22.98,19.54,56.53,21.24,81.7,5.67,30.28-18.73,41.72-57.28,20.28-86.89ZM74.44,113.58c-4.32.29-7.5-3.01-7.49-6.68.01-3.89,3.15-6.94,7.27-6.86,3.64.07,6.65,2.93,6.88,6.33.24,3.61-2.49,6.92-6.66,7.21ZM114.36,121.1h-20.17c-2.18-.01-3.67-1.47-3.9-3.36-.22-1.83,1.13-4.13,3.42-4.13l20.43-.03c1.89,0,3.24,1.76,3.31,3.27.08,1.77-.97,3.5-3.1,4.25ZM133.09,113.73c-3.84,0-6.95-3.11-6.95-6.94s3.11-6.94,6.95-6.94,6.95,3.11,6.95,6.94-3.11,6.94-6.95,6.94Z"/><path class="a2" d="M119.04,42.18c16,2.09,30.55,7.34,44.7,14.92.95-7.14.83-13.53-.95-20.28-3.19-12.37-11.8-21.61-23.46-26.26-6.72-2.64-13.73-3.82-20.96-3.57,3.24,11.94,3.48,23.55.67,35.2Z"/><path class="a2" d="M111.9,41.24c2.78-11.78,2.39-22.97-.99-33.77-13.98,1.97-26.31,8.3-35.7,18.26-5.6,6.29-10.21,12.95-13.08,21.21,16.35-5.47,32.87-6.98,49.78-5.7Z"/><path class="a2" d="M154.49,185.67l-10.84-.12c-1.8-.02-3.38-1.27-3.39-3.11l-.08-14.02-16.64,5.08.05,24.35c0,3.34,2.97,5.64,6.04,5.64l23.02-.05c5.42-.01,9.66-3.35,9.26-9.36-.29-4.29-3.18-8.37-7.41-8.41Z"/><path class="a2" d="M76.28,182.51c-.05,1.9-1.72,3.27-3.6,3.27l-10,.09c-4.6.04-7.79,4.08-8.12,8.53-.21,2.79.7,5.17,2.51,6.9,1.74,1.67,3.99,2.14,6.89,2.15l22.25.1c3.62.02,6.41-2.45,6.62-6.14l-.04-23.48-16.43-3.72-.07,12.3Z"/><path class="a2" d="M48.39,150.16l-5.28-27.16-31.13,7.32,2.22,7.13c3.55-.26,6.62.77,9.19,2.94,4.26,3.47,6.4,8.5,6.45,14.17l18.56-4.4Z"/><path class="a2" d="M28.36,161.1l-2.5,3.19c.19,2.74,2.03,5.09,4.79,4.44l17.02-4c3.35-.79,2.82-4.33,1.69-8.48l-21,4.85Z"/><path class="a2" d="M17.1,144.32c-2.35-1.1-5-.13-5.88,2.18-2.02,5.34.7,11.54,6.14,13.19,2.21.67,4.43-.19,5.15-2.69,1.43-5.02-.87-10.55-5.41-12.68Z"/><rect class="a2" x="6.05" y="117.47" width="38.66" height="3.47" transform="translate(-26.42 8.88) rotate(-13.13)"/><path class="a2" d="M11.12,115.17l25.69-6.01c.12-1.09-.94-2.87-2.07-2.61l-23.27,5.29c-1.01.27-1.1,2.96-.35,3.33Z"/></svg>',
    clara: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 239.75 210"><g><path class="a1" d="M204.83,81.33c-.63,1.56.66,3.26,1.86,3.67,1.36.46,2.95.47,4.17-.89,1.88-2.08,2.2-4.93,1.87-7.47-.44-3.34-2.32-5.65-4.05-8.37-2.79-4.38-1.51-10.23,2.17-13.79l7.36-7.13c4.9-6.17,4.38-13.94.56-20.62-.89-1.55-1.02-3.32-3.04-3.75-1.56-.33-3.36.28-4.11,1.65-.75,1.36-.78,3.26.22,4.57,3.91,5.07,3.63,11.68-1.09,16.24l-7.08,6.82c-4.96,6.36-4.95,14.75-.04,21.11,1.91,2.47,2.35,5.1,1.19,7.98Z"/><path class="a1" d="M237.49,43.02c-1.07-1.97-3.1-2.83-5.09-2.08-1.93.72-2.8,3.43-1.56,5.25,3.13,4.57,1.61,9.89-2.9,12.82-7.97,5.18-9.85,15.07-5.01,23.01.93,1.52,1.33,3.06,3.04,3.3,1.75.25,3.31-.43,4.05-1.63.93-1.53.51-3.44-.57-4.9-3.41-4.62-2.67-10.24,1.64-13.67,2.1-1.67,4.29-3.36,5.91-5.51,3.77-5.01,3.42-11.24.5-16.59Z"/><path class="a1" d="M229.97,93.59l-32.74-.28-21.03-18.75,11.82-24.88c.98-2.05.94-4.21-.2-6.22-.81-1.45-2.61-3.17-4.78-3.41l-31.08-3.41-9.68-30.79c-.78-2.47-2.5-4.41-4.27-5.13-2.6-1.05-5.33-1.04-7.52.47l-29.28,20.18L73.34,1.86c-3.75-2.63-10.19-1.17-11.64,3.31l-10.44,32.13-33.66,4.35c-2.3.3-4.1,2.43-4.8,3.9-1.07,2.24-.5,4.29.44,6.36l11.59,25.35L2.54,97.91c-1.87,1.73-2.78,3.71-2.49,6.25.22,1.91,1.25,3.81,3.21,5.14l23.53,16.08-8.85,25.78c-.8,2.34-.45,4.74,1.04,6.45,1.51,1.73,3.49,2.49,6.1,2.3l29.39-2.11,9.36,15.82c.96,1.62.33,4.2.04,5.92-1.53.54-2.82.46-4.34.38-5.92-.3-11.33,2.65-14.19,7.16-3.16,4.98-3.32,11.25-.32,16.18,2.87,4.71,8.09,6.79,13.48,6.75l24.86-.17c5.45-.04,11.39-4.84,11.44-10.53l.32-35.93,7.01-3.64,8.35,4.23.23,34.3c.05,6.65,6.28,11.62,12.77,11.56l27.43-.27c8.41-.54,13.52-8.29,12.47-16.29-1.06-8.15-8.15-13.79-16.39-13.43l-4.77-.17c-.88-2.28-.69-4.33.36-6.25l11.18-20.47,26.08-4.25c2.94,5.15,7.71,9.83,13.62,9.97l19.04.46c10.38.25,20.08-6.41,20.95-17.14l3.42-42.02c.31-3.86-3.41-6.33-6.9-6.36Z"/></g><path class="a2" d="M168.93,77.59c-.67-1.19-.84-2.61-.23-3.91l12.72-26.89-30.89-3.21c-2.59.18-4.25-1.29-5-3.59l-10.76-33.23c-10.84,6.91-20.45,13.66-30.11,20.94-1.54,1.16-3.42,2.29-5.29.96l-29.15-20.69c-.62-.44-1.25-.44-1.72-.13-.24.16-.57.58-.73,1.11l-9.76,31.1c-.67,2.14-1.99,3.85-4.41,4.14l-34.1,4.15,12.68,27.47c.96,2.08,1,3.88-1.04,5.36l-24.19,22.2,25.65,17.43c1.78,1.25,2.26,3.26,1.51,5.3l-9.31,26.84,31.19-2.09c1.69-.11,2.99.89,3.87,2.18l9.57,16.07,29.64-15.63c1.42-.75,2.86-1.39,4.46-.62l33.43,16.07,10.22-18.85c.77-1.42,1.42-2.84,3.21-3.59l26.57-4.46c.42-1.5.4-2.73-.08-3.97-11.49-1.44-18.78-12.63-15.38-23.57,2.23-7.17,8.29-11.7,15.8-12.14-.63-3.21.09-5.62,1.87-7.42,1.69-1.71,4.08-1.57,7.12-1.93l-17.39-15.42ZM73.31,110.27c-3.81,0-6.9-3.08-6.9-6.89s3.09-6.89,6.9-6.89,6.9,3.08,6.9,6.89-3.09,6.89-6.9,6.89ZM113.37,117.62h-20.14c-2.09,0-3.66-1.68-3.75-3.45-.09-1.89,1.33-4.03,3.56-4.04h20.41c2.18,0,3.51,1.8,3.61,3.56.12,2.03-1.35,3.93-3.69,3.93ZM133.27,110.1c-4.52.08-7.41-3.35-7.16-7.34.23-3.68,3.75-6.52,7.78-6.08,3.57.39,6.32,3.25,6.33,6.55.01,3.67-2.82,6.79-6.94,6.87Z"/><path class="a2" d="M184.42,138.87c-.16,6.66,4.5,12.15,11.01,13.21l20.12.1c6.98-1.26,10.78-6.78,11.26-13.45l2.74-38.16-45.31-.35.19,38.65Z"/><path class="a2" d="M134.53,182.78v-1.28s-16.72-7.15-16.72-7.15l-.09,22.43c-.01,3.29,2.31,6.41,5.86,6.39l26.26-.15c4.3-.02,6.8-4.28,6.55-8.15-.29-4.54-3.38-8.34-8.21-8.36l-9.71-.03c-2.22,0-3.84-1.47-3.95-3.7Z"/><path class="a2" d="M71.37,182.79c.08,1.94-1.29,3.68-3.33,3.68h-9c-4.72-.02-8.42,3.08-9.04,8.11-.56,4.51,2.52,8.69,7.05,8.69l24.95.04c3.68,0,5.87-3.1,5.86-6.55l-.06-22.69-16.43,8.65v.07Z"/><path class="a2" d="M177.15,130.72v-21.27c-5.16.37-8.56,4.16-9.17,8.99-.72,5.8,3.06,11.73,9.17,12.27Z"/></svg>',
    pierre: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 205.11 188.33"><path class="a1" d="M204.79,11.1c-.02-6.5-6.4-11.03-12.43-11.04L122.87,0,47.9.08c-5.85,0-12.51,4.53-12.54,10.71l-.29,61.07-25.55.18c-5.87.04-10.04,5.21-9.47,10.86l11.48,46.81c1.21,4.94,5.22,8.81,10.5,8.82l61.59.06-.12,18.62c-1.3.79-2.72.59-4.08.68-8.72-.82-16.14,4.73-17.6,13.35-1.41,8.34,4.29,17.11,13.17,17.1l28.69-.03c5.52,0,11.35-5.09,11.4-10.64l.31-39.79c2.55-.95,4.42-2.58,5.63-5.28l12.5.13.24,43.87c.04,7.27,7.34,11.64,14.04,11.63l24.55-.03c7.91,0,14.61-5.48,15.1-13.38.33-5.34-1.11-10.1-4.83-13.55-3.58-3.32-8.03-4.82-13.34-4.15-.69.02-3.21.1-3.45-.86l-.18-23.58,30.98-.19c5.72-.03,8.5-4.88,8.48-10.14l-.33-111.26Z"/><path class="a2" d="M192.26,7H47.51c-2.82.01-5.21,2.44-5.21,5.09v59.81s31.57.12,31.57.12c5.68.02,10.07,4.14,11.48,9.38l7.85,33.63c.4,1.73.65,3.44,1.57,5.02l17.85.04c3.89,0,6.68,2.53,8.34,5.71l73.8.04c2.3,0,3.18-1.38,3.18-3.56l-.14-110.62c0-2.84-2.89-4.66-5.53-4.66ZM97.59,76.74c-4.11.19-7.28-3-7.4-6.58-.14-3.98,3.09-7.03,7.21-7.02,3.88,0,6.96,2.92,7.06,6.57.1,3.59-2.7,6.84-6.87,7.04ZM137.62,83.87l-20.25.04c-2.25,0-3.89-1.82-3.87-3.72.02-2.04,1.56-3.8,3.87-3.8l20.46.06c2.11,0,3.33,1.96,3.31,3.73-.02,1.62-1.26,3.69-3.53,3.69ZM157.12,76.73c-4.07-.07-7.02-3.47-6.93-6.96.1-3.79,3.26-6.63,7.17-6.63,3.96,0,6.95,2.89,7.1,6.57.15,3.74-3,7.09-7.33,7.01Z"/><path class="a2" d="M158.5,160.75l-.1-20.02h-17.48l-.13,34.01c-.01,3.83,2.73,6.74,6.57,6.71l25.98-.17c4.33-.03,7.11-3.84,7.05-8.27-.07-4.99-3.41-9.06-8.13-9.08l-10.41-.04c-1.83,0-3.34-1.28-3.35-3.13Z"/><path class="a2" d="M111.98,126.92l-21.07-.17c-1.69-.01-2.89-1.77-2.89-3.41l-10-41.49c-.41-1.72-2.86-3.03-4.66-3.03l-62.89-.06c-2.41,0-3.61,2.06-3.1,4.15l10.8,44.12c.21,2.5,2.04,4.74,4.87,4.74l89.15-.03c1.51,0,2.38-1.73,2.29-2.63-.09-.83-1.1-2.18-2.51-2.2ZM46.06,112.19c-3.65,0-6.61-2.96-6.61-6.6s2.96-6.6,6.61-6.6,6.61,2.96,6.61,6.6-2.96,6.6-6.61,6.6Z"/><path class="a2" d="M90.82,161.26c-.01,2.09-1.94,3.19-3.9,3.19l-9.41.03c-5.31.02-8.96,4.58-8.7,9.73.25,4.9,3.84,7.67,8.82,7.68l23.8.02c3.27,0,6.65-2.11,6.65-5.84v-28.76s-17.17,0-17.17,0l-.1,13.95Z"/></svg>',
    bastien: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 191.73 207.92"><path class="a1" d="M188.03,125.38l-23.29-37.12-18.83-30.15-28.72-46.55C112.74,4.33,105.83.02,97.62,0c-8.37-.02-14.74,4.47-19.33,11.43L3.44,125.1c-4.37,6.64-4.69,14.56-.33,21.37,3.97,6.2,10.77,10.69,18.41,10.73l35.84.19-.34,17.9c-.02,1.11-2.77,1.17-3.65,1.1-9.68-1.05-17.68,6.08-18.12,15.59-.43,9.38,6.88,16.04,16.11,15.93l25.4-.29c5.96-.58,11.33-6.04,11.36-12.07l.21-38.18h15.72s.26,38.59.26,38.59c.05,7.28,7.23,12.03,13.95,11.97l24.98-.22c8.31-.07,13.98-7.67,13.88-15.61-.12-9.53-7.74-16.72-17.31-15.77-1.44-.09-2.89.03-4.34-.56l-.21-18.51h33c7.07,0,13.45-1.77,18.21-6.89,6.74-7.24,6.71-16.78,1.56-24.98Z"/><path class="a2" d="M155.61,87.29l-13.7,2.69c-.85,9.01-8.18,15.87-16.9,16.37-8.84.51-16.69-5.65-18.39-14.56-7.03-2.35-14.4-2.19-21.32.24-2.01,9.1-10.25,15.06-19.17,14.31-8.55-.72-15.83-7.45-16.54-16.37l-12.89-2.61-27.41,41.87c-2.69,4.34-2.76,9.44-.08,13.58,2.85,4.41,7.67,7.59,13.28,7.59l149-.09c5.38,0,10.11-3.8,12.12-8.26,1.42-3.15,1.72-7.24-.14-10.21l-27.86-44.56ZM106.52,118.36h-20.71c-2.35,0-3.96-1.85-3.93-3.93.02-1.95,1.6-3.85,3.95-3.85l20.46.03c1.94,0,3.34,1.88,3.51,3.34.22,1.95-.98,3.66-3.28,4.41Z"/><path class="a2" d="M69.03,71.65c7.13.53,13.73,5.53,16.23,12.91,6.87-1.29,13.29-1.54,20.25-.25.96.18,1.56-.75,1.74-1.21,2.77-6.92,9.49-11.52,16.8-11.49,7.15.02,13.75,4.38,16.76,11.17l10.54-2.22L110.84,14.95c-3.11-5.04-7.5-8.04-13.26-8.05-5.71,0-10,3.26-13.2,8.08l-24.66,37.17-18.67,28.52c3.46.96,6.39,1.89,9.64,2.02,3.32-7.25,10.49-11.62,18.33-11.04Z"/><path class="a2" d="M128.14,179.54l-.08-13.48h-16.69l-.07,27.95c0,3.62,2.24,7,6.02,6.99l22.46-.04c2.94,0,5.54-.08,7.58-2.12,1.74-1.74,2.64-3.96,2.51-7.15-.18-4.55-3.14-8.5-7.62-8.51l-10.46-.04c-2.06,0-3.64-1.49-3.65-3.61Z"/><path class="a2" d="M64.4,179.05c0,2.29-1.16,4.07-3.58,4.08l-10.43.05c-4.9.02-8.05,4.55-8.06,9.35,0,4.07,2.67,8.33,7.25,8.37l24.76.18c3.69.03,6.62-2.87,6.63-6.58l.04-28.44h-16.55l-.05,12.98Z"/></svg>'
  };

  const avKey = (p) => (p.avatar || String(p.name || '').split(/[\s.]/)[0]).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\.svg$/, '').replace(/^team\//, '');
  const cleanSVG = (t) => t.replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/gi, '').replace(/<defs>[\s\S]*?<\/defs>/i, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/cls-1/g, 'a1').replace(/cls-2/g, 'a2');

  function loadAvatars() {
    $$('.tm .av').forEach(async (el) => {
      try {
        const r = await fetch('team/' + el.dataset.av + '.svg', { cache: 'no-store' });
        if (!r.ok) return;
        const t = await r.text();
        if (/<svg[\s>]/i.test(t)) el.innerHTML = cleanSVG(t);
      } catch (e) {}
    });
  }

  function buildInfo() {
    const st = INFO.studio || [], pc = INFO.process || {}, tm = INFO.team || [], ct = INFO.contact || {};
    const grp = (g) =>
      tm
        .filter((p) => (p.group || 'studio') === g)
        .map((p, i) => `<div class="tm rise${g === 'network' ? ' net' : ''}" style="--d:${i}"><span class="nm">${esc(p.name)}</span><span class="av" data-av="${esc(avKey(p))}" aria-hidden="true">${TEAM_SVG[avKey(p)] || ''}</span><span class="rl up">${esc(p.role || '')}</span><p class="bio body">${md(p.bio || '')}</p></div>`)
        .join('');
    const ph = CONTACT.phone.replace(/\s/g, '');
    infov.innerHTML =
      `<section class="sec" id="sec-studio"><div class="flap sh" data-t="01 STUDIO"></div>` +
      `<p class="lead">${words(st[0] || '')}</p>` +
      `<div class="cols body">${st.slice(1).map((t, i) => `<p class="rise" style="--d:${i}">${md(t)}</p>`).join('')}</div>` +
      `<div class="caps rise"><span class="k">Capabilities</span><div class="capl">${Object.entries(CATS).map(([k, c], i, a) => `<span class="ci"><button type="button" data-cap="${esc(k)}"${count(k) ? '' : ' class="empty" tabindex="-1"'}>${esc(c.label)}${count(k) ? `<sup>${pad2(count(k))}</sup>` : ''}</button>${i < a.length - 1 ? '<span class="sl" aria-hidden="true">/</span>' : ''}</span>`).join('')}</div></div></section>` +
      `<section class="sec" id="sec-process"><div class="flap sh" data-t="02 PROCESS"></div>` +
      `${pc.lead ? `<p class="lead">${words(pc.lead)}</p>` : ''}` +
      `<div class="steps">${(pc.steps || []).map((s, i) => `<div class="step rise" style="--d:${i}"><span class="no">${pad2(i + 1)}.</span><h3>${esc(s.title)}${/[.!?]$/.test(s.title) ? '' : '.'}</h3><p class="body">${md(s.text)}</p></div>`).join('')}</div></section>` +
      `<section class="sec" id="sec-team"><div class="flap sh" data-t="03 TEAM"></div>` +
      `<div class="team"><div class="tgrp up rise">Studio</div>${grp('studio')}${tm.some((p) => p.group === 'network') ? `<div class="tgrp up rise">Network</div>${grp('network')}` : ''}</div></section>` +
      `${clientsHTML()}` +
      `<section class="sec" id="sec-contact"><div class="flap sh" data-t="05 CONTACT"></div>` +
      `<div class="cgrid"><div>` +
      `<a class="mail" href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a>` +
      `${ct.project || ct.internship ? `<div class="notes body">${ct.project ? `<p class="rise"><b>New project</b>${md(ct.project)}</p>` : ''}${ct.internship ? `<p class="rise" style="--d:1"><b>Internships</b>${md(ct.internship)}</p>` : ''}</div>` : ''}` +
      `<div class="clines up rise" style="--d:2"><span><span class="k">Call</span><a href="tel:${esc(ph)}">${esc(CONTACT.phone)}</a><br><span class="nowc">—</span> <span class="ostat"><i></i><span class="otxt">—</span></span></span><span><span class="k">Chat</span><a href="https://wa.me/${esc((CONTACT.whatsapp || ph).replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp</a><br><a href="https://t.me/${esc((CONTACT.telegram || '+' + ph.replace(/\D/g, '')).replace(/^@/, ''))}" target="_blank" rel="noopener">Telegram</a></span>${CONTACT.instagram || CONTACT.linkedin ? `<span><span class="k">Follow</span>${CONTACT.instagram ? `<a href="https://www.instagram.com/${esc(CONTACT.instagram.replace(/^@/, ''))}/" target="_blank" rel="noopener">Instagram</a>` : ''}${CONTACT.instagram && CONTACT.linkedin ? '<br>' : ''}${CONTACT.linkedin ? `<a href="${esc(CONTACT.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}</span>` : ''}<span><span class="k">Visit</span>${esc(CONTACT.street)}<br>${esc(CONTACT.city)}</span></div>` +
      `</div>` +
      `<div class="pwrap"><div class="printer" id="printer"><div class="paper" id="paper"><div class="ticket" id="ticket"></div></div><div class="housing"><span class="slot"></span><span class="pled" id="pled"></span></div></div></div></div></section>`;

    $$('.sh').forEach((el) => { el._cells = flapCells(el, el.dataset.t.length); });
    $$('.mailbtn').forEach((a) => (a.href = 'mailto:' + CONTACT.email));
    $$('.callbtn').forEach((a) => (a.href = 'tel:' + ph));
    loadAvatars();
    infov.querySelectorAll('[data-cap]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const k = btn.dataset.cap;
        if (!count(k)) { blip(200, 160, 0.05); return; }
        blip(660, 1320, 0.07);
        sel = new Set([k]);
        setMode('work');
        paintKeys();
        applyFilter();
      })
    );
  }
  buildInfo();

  let secOn = null;
  const revealIO = new IntersectionObserver(
    (ents) => {
      for (const en of ents) {
        if (!en.isIntersecting || mode !== 'info') continue;
        const el = en.target;
        if (el.classList.contains('sh')) {
          if (!el._done) { el._done = true; flapTo(el._cells, el.dataset.t, { wave: 0.6, min: 2, max: 7 }); }
        } else if (el.classList.contains('pwrap')) printerOn();
        else el.classList.add('in');
      }
    },
    { root: infov, threshold: 0, rootMargin: '0px' }
  );
  $$('.infov .lead,.infov .rise,.infov .sh,.infov .pwrap').forEach((el) => revealIO.observe(el));

  function kick() {
    $$('.infov .lead,.infov .rise,.infov .sh,.infov .pwrap').forEach((el) => {
      revealIO.unobserve(el);
      revealIO.observe(el);
    });
  }

  let lastScroll = 0;
  function spy() {
    if (mode !== 'info') return;
    const y = infov.scrollTop + infov.clientHeight * 0.45;
    let cur = null;
    $$('.sec').forEach((s) => { if (s.offsetTop <= y) cur = s; });
    const k = cur ? cur.id.slice(4) : 'studio';
    if (k !== secOn) {
      secOn = k;
      [subEl, sheetSub].forEach((b) => b.querySelectorAll('.idx').forEach((x) => x.setAttribute('aria-current', x.dataset.s === k)));
    }
    const st = infov.scrollTop;
    if (Math.abs(st - lastScroll) > 6) {
      $('tabbar').classList.toggle('hide', st > lastScroll && st > 80 && !sheet.classList.contains('open'));
      lastScroll = st;
    }
  }
  infov.addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });

  /* ---------- ticket printer ---------- */
  const paper = $('paper'), ticket = $('ticket'), pled = $('pled');
  let pr = { h: 0, target: 0, acc: 0, drag: 0, state: 'idle' }, printT = null;

  function ticketNo() {
    let n = 1;
    try { n = (+localStorage.getItem('jungle-ticket') || 0) + 1; localStorage.setItem('jungle-ticket', n); } catch (e) {}
    return String(n).padStart(4, '0');
  }
  function barcode() {
    let s = '', x = 0;
    while (x < 100) {
      const w = 1 + Math.random() * 3, gp = 1 + Math.random() * 2.5;
      s += `currentColor ${x}% ${x + w * 0.5}%,transparent ${x + w * 0.5}% ${x + w * 0.5 + gp * 0.5}%,`;
      x += w * 0.5 + gp * 0.5;
    }
    return `linear-gradient(90deg,${s.slice(0, -1)})`;
  }
  function buildTicket() {
    const n = +ticketNo(), serving = Math.max(1, n - 3 - Math.floor(Math.random() * 3));
    ticket.innerHTML =
      `<div class="big">Studio Yann Do</div><div>Take a number — we'll call you</div>` +
      `<div class="rule"></div><div>Your number</div><div class="num">${String(n).padStart(4, '0')}</div><div>Now serving ${String(serving).padStart(4, '0')}</div>` +
      `<div class="rule"></div><div>Please bring</div>` +
      `<div><i class="box"></i>An idea</div><div><i class="box"></i>A deadline</div><div><i class="box"></i>A budget</div>` +
      `<div class="rule"></div><div>Hand it in at</div><div><a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></div>` +
      `<div class="bars" style="background:${barcode()}"></div><div class="end">Pull to tear — the address is copied</div>${SITE_VERSION ? `<div class="ver">Machine ${esc(SITE_VERSION)}</div>` : ''}`;
  }
  function startPrint(delay) {
    buildTicket();
    pr = { h: 0, target: 0, acc: -delay, drag: 0, state: 'printing' };
    paper.style.height = '0px';
    pled.classList.add('on');
  }
  function printerOn() { clearTimeout(printT); if (pr.state === 'idle') startPrint(0.6); }
  function printerOff() { clearTimeout(printT); pr.state = 'idle'; paper.style.height = '0px'; paper.style.transform = ''; pled.classList.remove('on'); }
  function printerTick(dt) {
    if (pr.state !== 'printing') return;
    pr.acc += dt;
    const full = ticket.offsetHeight || 380, step = 17;
    while (pr.acc >= 0.075 && pr.target < full) {
      pr.acc -= 0.075;
      pr.target = Math.min(full, pr.target + step);
      blip(1500 + Math.random() * 300, 1400, 0.012, 'square', 0.018);
    }
    pr.h += (pr.target - pr.h) * (1 - Math.exp(-dt * 30));
    paper.style.height = pr.h + 'px';
    if (pr.target >= full && pr.h > full - 1) { pr.state = 'ready'; pled.classList.remove('on'); }
  }

  let dragY = null;
  paper.addEventListener('pointerdown', (e) => {
    if (pr.state !== 'ready' || e.target.closest('a')) return;
    dragY = e.clientY;
    paper.setPointerCapture(e.pointerId);
  });
  paper.addEventListener('pointermove', (e) => {
    if (dragY === null) return;
    pr.drag = Math.min(0, e.clientY - dragY);
    paper.style.transform = `translateY(${pr.drag * 0.25}px)`;
    if (pr.drag < -70) tear();
  });
  paper.addEventListener('pointerup', () => { if (dragY === null) return; dragY = null; paper.style.transform = ''; pr.drag = 0; });

  function tear() {
    dragY = null; pr.state = 'torn'; noise(0.2, 0.07);
    const r = paper.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const t = document.createElement('div');
    t.className = 'torn';
    Object.assign(t.style, { left: r.left - s.left + 'px', top: r.top - s.top + 'px', width: r.width + 'px' });
    t.appendChild(ticket.cloneNode(true));
    t.firstChild.removeAttribute('id');
    stage.appendChild(t);
    paper.style.height = '0px';
    paper.style.transform = '';
    pr.h = 0;
    t.animate(
      [{ transform: 'none' }, { transform: 'translate(-30px,-40px) rotate(-4deg)', offset: 0.25 }, { transform: 'translate(-80px,-900px) rotate(-14deg)' }],
      { duration: 1100, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' }
    ).finished.then(() => t.remove());
    try { navigator.clipboard.writeText(CONTACT.email).catch(() => {}); } catch (e) {}
    printT = setTimeout(() => { if (mode === 'info' && pr.state === 'torn') startPrint(0.2); }, 2400);
  }

  /* ---------- Zurich clock & open status ---------- */
  function showCurrent(id) { curId = id; }
  function isOpen(d) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
    const day = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
    const m = +p.hour * 60 + +p.minute;
    const hm = (s) => { const [h, mi] = s.split(':'); return +h * 60 + +mi; };
    const R = HOURS.hours || [[HOURS.open, HOURS.close]];
    return (HOURS.days || []).includes(day) && R.some(([o, c]) => o && c && m >= hm(o) && m < hm(c));
  }
  function tickClock() {
    try {
      const d = new Date(), time = d.toLocaleTimeString('fr-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' }), open = isOpen(d);
      $$('.ctime').forEach((e) => (e.textContent = time));
      $$('.nowc').forEach((e) => (e.textContent = time));
      $$('.ostat').forEach((e) => e.classList.toggle('open', open));
      $$('.otxt').forEach((e) => (e.textContent = open ? 'Open' : 'Closed'));
    } catch (e) {}
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- resize ---------- */
  let wasMobile = mobile.matches;
  function softRelayout() {
    const o = G;
    geom(); sizeItems(); placeStatic();
    const dx = G.gateX - o.gateX, fy = (G.botSurf - G.topSurf) / (o.botSurf - o.topSurf || 1);
    for (const p of ALL) {
      const it = items[p.id];
      switch (it.state) {
        case 'top':
        case 'tip':
          it.x += dx; it.yb = G.topSurf;
          if (it.state === 'top') { it.s = it.sTop; it.po = (it.s * it.Dw) / 2; }
          else it.po = G.drumCx - it.x;
          break;
        case 'claw':
          it.x += dx;
          if (it.yb > 0) it.yb = G.topSurf + (it.yb - o.topSurf);
          it.s = it.sTop;
          break;
        case 'fall':
          it.x += dx;
          it.yb = G.topSurf + (it.yb - o.topSurf) * fy;
          it.y0 = G.topSurf + (it.y0 - o.topSurf) * fy;
          break;
        case 'settle':
        case 'bottom':
          it.yb = G.botSurf;
          if (it.state === 'bottom') it.po = it.Dw / 2;
          break;
      }
    }
    claws.forEach((c) => {
      if (c.x !== undefined) c.x += dx;
      if (c.lx !== undefined) c.lx += dx;
      if (c.x0 !== undefined) c.x0 += dx;
      if (c.x1 !== undefined) c.x1 += dx;
    });
  }

  function onResize() {
    placeLink();
    if (mobile.matches !== wasMobile) {
      wasMobile = mobile.matches;
      setSheet(false); renderSub(); setChute(mobile.matches);
      geom(); sizeItems(); placeStatic();
      if (!CH.on) setup(curId || L[0], !curId);
      return;
    }
    softRelayout();
    if (CH.on) chuteLayout();
  }
  let rz;
  if (typeof ResizeObserver !== 'undefined') {
    let raf = 0;
    new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(onResize); }).observe(stage);
  } else addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(onResize, 140); });

  /* =====================================================================
     MOBILE CHUTE
     ===================================================================== */
  const chute = $('chute'), cq = $('cq'), cbelt = $('cbelt'), claser = $('claser'), ccap = $('ccap'), chint = $('chint');
  const hatchL = $('hatchL'), hatchR = $('hatchR'), fillL = hatchL.firstElementChild, fillR = hatchR.firstElementChild;
  const rotMQ = matchMedia('(orientation:landscape) and (max-height:520px) and (hover:none)');
  const AUTO = 6.5;
  const CH = { n: 0, last: 0, q: [], caps: true, on: false, started: false, busy: false, cur: null, piece: null, idle: 0, hinted: false, gen: 0, hist: [], held: false, fished: false };
  let CG = {};
  const bgCache = {};
  const mVid = (p) => p.videoMobile || (p.imageMobile ? null : p.video);

  function bgOf(p) {
    if (bgCache[p.id] !== undefined) return bgCache[p.id];
    let b = null;
    const im = p.imageMobile || p.image;
    if (im) b = `url("${im}")`;
    else if (ILLU[p.illu || p.id]) {
      const w = 1000, h = Math.round(1000 / (p.ratio || 1));
      b = `url("data:image/svg+xml,${encodeURIComponent(ILLU[p.illu || p.id](w, h))}")`;
    }
    return (bgCache[p.id] = b);
  }
  function paintBg(el, p) {
    const b = bgOf(p);
    if (b) { el.style.backgroundImage = b; return; }
    if (mVid(p)) { el.style.backgroundColor = 'var(--key)'; el.dataset.vid = p.id; grabFrame(p); return; }
    el.style.background = catCol(p.cats && p.cats[0]);
  }
  const grabbing = {};
  function grabFrame(p) {
    if (grabbing[p.id]) return;
    grabbing[p.id] = 1;
    const v = document.createElement('video');
    Object.assign(v, { muted: true, playsInline: true, preload: 'auto' });
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    let done = false;
    const snap = () => {
      if (done || !v.videoWidth) return;
      done = true;
      try {
        const c = document.createElement('canvas'), w = Math.min(720, v.videoWidth);
        c.width = w; c.height = Math.round((w * v.videoHeight) / v.videoWidth);
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        const u = `url("${c.toDataURL('image/jpeg', 0.82)}")`;
        bgCache[p.id] = u;
        document.querySelectorAll(`[data-vid="${p.id}"]`).forEach((e) => (e.style.backgroundImage = u));
      } catch (e) {}
      v.pause(); v.removeAttribute('src'); v.load();
    };
    v.addEventListener('loadeddata', () => { v.pause(); try { v.currentTime = Math.min(0.6, (v.duration || 2) / 4); } catch (e) { snap(); } }, { once: true });
    v.addEventListener('seeked', snap, { once: true });
    setTimeout(snap, 6000);
    v.src = mVid(p);
    v.load();
    v.play().catch(() => {});
  }

  const thumbs = {};
  function thumb(id) {
    let el = thumbs[id];
    if (!el) { el = thumbs[id] = document.createElement('span'); el.className = 'cth'; el.dataset.id = id; paintBg(el, P[id]); }
    el.style.width = CG.tw + 'px';
    el.style.height = CG.TH + 'px';
    return el;
  }
  function piece(id) {
    const p = P[id], el = document.createElement('div');
    el.className = 'cpiece';
    paintBg(el, p);
    if (mVid(p)) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: mVid(p) });
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      el.appendChild(v);
    }
    sizePiece(el);
    return el;
  }
  function sizePiece(el) { Object.assign(el.style, { top: CG.ft + 'px', width: CG.W + 'px', height: CG.fh + 'px' }); }
  function chuteLayout() {
    const W = stage.clientWidth, H = stage.clientHeight, sat = $('sat').offsetHeight || 0;
    const tb = $('tabbar').getBoundingClientRect();
    const floor = Math.round((tb.height && tb.top < H ? tb.top : H - 70) - 16);
    const top = sat + 12, TH = 44, beltY = top + TH, laserY = beltY + 14, ft = beltY + 30, fh = Math.max(120, floor - ft);
    CG = { W, H, top, TH, beltY, laserY, ft, fh, floor, tw: Math.max(14, Math.round((TH * W) / fh)) };
    CG.bx = Math.round(CG.tw + 22);
    Object.assign(cq.style, { top: top + 'px', height: TH + 'px', paddingLeft: CG.bx + 4 + 'px' });
    cbelt.style.top = beltY + 'px'; cbelt.style.left = CG.bx + 'px';
    claser.style.top = laserY + 'px';
    [hatchL, hatchR].forEach((h) => (h.style.top = floor + 'px'));
    ccap.style.bottom = H - floor + 10 + 'px';
    chint.style.top = ft + fh / 2 + 'px';
    Object.values(thumbs).forEach((t) => { t.style.width = CG.tw + 'px'; t.style.height = TH + 'px'; });
    if (CH.piece) sizePiece(CH.piece);
  }
  function order() {
    CH.q = CH.q.filter((id) => L.includes(id) && id !== CH.cur);
    for (const id of L) if (id !== CH.cur && !CH.q.includes(id)) CH.q.push(id);
    return CH.q;
  }
  function stripRender(anim = true) {
    const first = new Map();
    if (anim) for (const el of cq.children) first.set(el.dataset.id, el.getBoundingClientRect().left);
    const ids = order();
    cq.replaceChildren(...ids.map(thumb));
    if (!anim || RM) return;
    ids.forEach((id, k) => {
      const el = thumbs[id], a = first.get(id), b = el.getBoundingClientRect().left;
      if (a == null) el.animate([{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 520 + k * 20, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
      else if (Math.abs(a - b) > 0.5) el.animate([{ transform: `translateX(${a - b}px)` }, { transform: 'none' }], { duration: 560, delay: 140, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' });
    });
    cbelt.lastElementChild.previousElementSibling.animate([{ backgroundPosition: '0 50%' }, { backgroundPosition: `${-(CG.tw + 3)}px 50%` }], { duration: 560, delay: 140, easing: 'cubic-bezier(.3,.7,.2,1)' });
  }
  function capHTML(id) {
    const p = P[id], c = String(capOf(p)).trim();
    const line = p.year ? `${c.replace(/\.$/, '')}, ${p.year}.` : c;
    const cats = (p.cats || []).filter((k) => CATS[k]).map((k, i) => `<span class="pb lite up" style="--d:${2 + i}">${esc(CATS[k].label)}</span>`).join('');
    return {
      row: `<div class="row"><span class="pb fig up" style="--d:0">Fig.&nbsp;<span class="n">${figOf(id)}</span></span><span class="pb t" style="--d:1">${esc(p.title)}</span>${cats}</div>`,
      line: line ? `<span class="pb lite d" style="--d:${3 + (p.cats || []).length}">${md(line)}</span>` : ''
    };
  }
  function hatchSwing(T = 1) {
    if (RM) return;
    const k = (a) => [{ transform: 'rotate(0)' }, { transform: `rotate(${a}deg)`, offset: 0.22, easing: 'ease-out' }, { transform: `rotate(${a}deg)`, offset: 0.55, easing: 'ease-in' }, { transform: `rotate(${-a * 0.08}deg)`, offset: 0.8 }, { transform: 'rotate(0)' }];
    hatchL.animate(k(80), { duration: 780 * Math.max(T, 0.6) });
    hatchR.animate(k(-80), { duration: 780 * Math.max(T, 0.6) });
  }
  function chuteGo(dir = 1, target) {
    if (CH.busy || !L.length) return;
    const q = order();
    if (!q.length && CH.piece) return;
    const nid = target || (dir > 0 ? q[0] : q[q.length - 1]) || L[0];
    const picked = q.indexOf(nid) > 0;
    if (nid === CH.cur && CH.piece) return;
    CH.busy = true; CH.idle = 0;
    const gen = ++CH.gen;
    chint.classList.add('off');
    dropCCap();
    const now = performance.now(), quick = CH.n >= 2 ? (now - CH.last < 1600 ? 0.42 : 0.58) : 1;
    CH.n++; CH.last = now;
    const old = CH.piece, T = RM ? 0 : quick;
    let delay = 0;
    if (old) {
      blip(260, 70, 0.1, 'square', 0.05);
      hatchSwing(T);
      const v = old.querySelector('video');
      if (v) v.pause();
      old.style.zIndex = 3;
      old.animate([{ transform: 'none' }, { transform: `translate(0,${CG.H - CG.ft + 60}px)` }], { duration: 560 * T + 1, delay: 110 * T, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' }).finished.then(() => old.remove());
      delay = 250 * T;
    }
    const th = thumbs[nid], r0 = th && th.isConnected ? th.getBoundingClientRect() : null;
    const prev = CH.cur;
    CH.q = q.filter((id) => id !== nid);
    if (prev && L.includes(prev)) { if (dir < 0) CH.q.unshift(prev); else CH.q.push(prev); }
    if (prev) {
      if (dir < 0 && CH.hist[CH.hist.length - 1] === nid) CH.hist.pop();
      else if (dir > 0) { CH.hist.push(prev); if (CH.hist.length > 60) CH.hist.shift(); }
    }
    CH.cur = nid; curId = nid;
    const pc = piece(nid);
    chute.appendChild(pc);
    CH.piece = pc;
    const s0 = CG.TH / CG.fh, x0 = r0 ? r0.left : CG.bx + 4, y0 = (r0 ? r0.top : CG.top) - CG.ft;
    const D = (picked ? 1450 : 1000) * T + 1;
    let K;
    if (picked) {
      const xf = CG.bx - CG.tw - 8, ly = y0 - Math.min(18, Math.max(8, CG.top - 4));
      K = [
        { transform: `translate(${x0}px,${y0}px) scale(${s0})` },
        { transform: `translate(${x0}px,${ly}px) scale(${s0})`, offset: 0.1, easing: 'cubic-bezier(.4,0,.2,1)' },
        { transform: `translate(${xf}px,${ly}px) scale(${s0})`, offset: 0.38, easing: 'ease-in-out' },
        { transform: `translate(${xf}px,${ly}px) scale(${s0})`, offset: 0.44, easing: 'cubic-bezier(.5,0,.85,.4)' },
        { transform: 'translate(0,0) scale(1)', offset: 0.84, easing: 'ease-out' },
        { transform: `translate(0,${CG.fh * 0.02}px) scale(1.012,.98)`, offset: 0.91, easing: 'ease-in-out' },
        { transform: 'none' }
      ];
    } else {
      K = [
        { transform: `translate(${x0}px,${y0}px) scale(${s0})` },
        { transform: `translate(${x0}px,${y0 + CG.TH * 0.3}px) scale(${s0})`, offset: 0.14, easing: 'cubic-bezier(.5,0,.85,.4)' },
        { transform: 'translate(0,0) scale(1)', offset: 0.76, easing: 'ease-out' },
        { transform: `translate(0,${CG.fh * 0.02}px) scale(1.012,.98)`, offset: 0.86, easing: 'ease-in-out' },
        { transform: 'none' }
      ];
    }
    pc.animate(K, { duration: D, delay, fill: 'backwards' });
    if (r0) th.style.visibility = 'hidden';
    setTimeout(() => { if (th) th.style.visibility = ''; stripRender(true); }, picked ? delay + D * 0.3 : delay);
    blip(picked ? 700 : 420, picked ? 1100 : 180, 0.05, 'square', 0.03);
    if (picked) setTimeout(() => { if (gen === CH.gen) blip(900, 300, 0.05, 'square', 0.03); }, delay + D * 0.44);
    setTimeout(() => { if (gen === CH.gen) blip(150, 55, 0.08, 'square', 0.05); }, delay + D * (picked ? 0.84 : 0.76));
    setTimeout(() => {
      if (gen !== CH.gen) return;
      showCCap(nid);
      const v = pc.querySelector('video');
      if (v) v.play().catch(() => {});
      CH.busy = false; CH.idle = 0;
      if (!CH.hinted) { CH.hinted = true; setTimeout(() => { if (CH.gen === gen) chint.classList.remove('off'); }, 900); }
      else if (!CH.fished && CH.hist.length && !CH.fishHint) {
        CH.fishHint = true;
        chint.textContent = 'Swipe ↑ to fish it back';
        setTimeout(() => { if (CH.gen === gen) chint.classList.remove('off'); }, 900);
      }
    }, delay + D);
  }

  function chuteFish() {
    if (CH.busy || !CH.piece) return;
    CH.hist = CH.hist.filter((id) => L.includes(id) && id !== CH.cur);
    const hid = CH.hist.pop();
    if (!hid) {
      blip(120, 80, 0.12, 'square', 0.05);
      if (!RM) {
        const k = (a) => [{ transform: 'rotate(0)' }, { transform: `rotate(${a}deg)` }, { transform: `rotate(${-a * 0.6}deg)` }, { transform: `rotate(${a * 0.3}deg)` }, { transform: 'rotate(0)' }];
        hatchL.animate(k(7), { duration: 360, easing: 'ease-out' });
        hatchR.animate(k(-7), { duration: 360, easing: 'ease-out' });
        CH.piece.animate([{ transform: 'none' }, { transform: `translateY(${CG.fh * 0.012}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      }
      CH.idle = 0;
      return;
    }
    CH.busy = true; CH.fished = true;
    const gen = ++CH.gen, T = RM ? 0 : 1;
    chint.classList.add('off');
    ccap.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    if (ccap.firstChild && !RM) ccap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(() => { if (CH.gen === gen) { ccap.innerHTML = ''; ccap.getAnimations().forEach((a) => a.cancel()); } });
    else ccap.innerHTML = '';
    const old = CH.piece, oid = CH.cur;
    const v0 = old.querySelector('video');
    if (v0) v0.pause();
    CH.q = CH.q.filter((id) => id !== hid && id !== oid);
    CH.q.unshift(oid);
    CH.cur = hid; curId = hid;
    blip(140, 520, 0.09, 'square', 0.05);
    hatchSwing();
    const s0 = CG.TH / CG.fh, x0 = CG.bx + 4, y0 = CG.top - CG.ft;
    old.style.zIndex = 3;
    stripRender(true);
    const th = thumbs[oid];
    if (th) { th.getAnimations().forEach((a) => a.cancel()); th.style.visibility = 'hidden'; }
    old.animate(
      [{ transform: 'none' }, { transform: `translate(0,${-CG.fh * 0.03}px) scale(1.01)`, offset: 0.12, easing: 'ease-out' }, { transform: `translate(${x0}px,${y0}px) scale(${s0})`, easing: 'cubic-bezier(.5,0,.2,1)' }],
      { duration: 620 * T + 1, fill: 'forwards' }
    ).finished.then(() => { old.remove(); if (th) th.style.visibility = ''; blip(900, 1200, 0.03, 'square', 0.02); });
    const pc = piece(hid);
    chute.appendChild(pc);
    CH.piece = pc;
    const D = 640 * T + 1, delay = 120 * T;
    pc.animate(
      [
        { transform: `translate(0,${CG.H - CG.ft + 40}px)`, easing: 'cubic-bezier(.12,.75,.3,1)' },
        { transform: `translate(0,${-CG.fh * 0.045}px)`, offset: 0.62, easing: 'cubic-bezier(.5,0,.8,.5)' },
        { transform: `translate(0,${CG.fh * 0.012}px) scale(1.012,.985)`, offset: 0.82, easing: 'ease-out' },
        { transform: 'none' }
      ],
      { duration: D, delay, fill: 'backwards' }
    );
    setTimeout(() => { if (gen === CH.gen) blip(150, 55, 0.08, 'square', 0.05); }, delay + D * 0.8);
    setTimeout(() => {
      if (gen !== CH.gen) return;
      ccap.getAnimations().forEach((a) => a.cancel());
      showCCap(hid);
      const v = pc.querySelector('video');
      if (v) v.play().catch(() => {});
      CH.busy = false;
      CH.idle = -AUTO * 0.6;
    }, delay + D);
  }

  function showCCap(id) {
    ccap.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    if (!CH.caps || !id) { ccap.innerHTML = ''; ccap.classList.remove('on'); return; }
    const c = capHTML(id);
    ccap.innerHTML = c.row + c.line;
    ccap.classList.add('on');
    if (RM) return;
    const bl = [...ccap.querySelectorAll('.pb')], st = CH.n > 2 ? 28 : 45;
    bl.forEach((el, k) => {
      const delay = k * st;
      el.animate([{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      if (k < 3) setTimeout(() => blip(1400 - k * 120, 1200, 0.012, 'square', 0.008), delay);
    });
  }
  function dropCCap() {
    const bl = [...ccap.querySelectorAll('.pb')];
    if (!bl.length || RM) { ccap.innerHTML = ''; return; }
    bl.forEach((el, k) => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 160, delay: k * 10, easing: 'ease-in', fill: 'forwards' }));
    const box = ccap;
    setTimeout(() => { if (!CH.busy) return; box.innerHTML = ''; }, 200 + bl.length * 10);
  }
  function setCaps(on) {
    CH.caps = on;
    $$('.capt').forEach((b) => { b.textContent = on ? 'Captions on' : 'Captions off'; b.setAttribute('aria-pressed', on); });
    if (!CH.busy) showCCap(CH.cur);
    on ? blip(660, 1320, 0.07) : blip(880, 440, 0.07);
  }
  $$('.capt').forEach((b) => b.addEventListener('click', () => setCaps(!CH.caps)));
  function chuteSync() {
    if (!CH.on) return;
    if (!CH.started || CH.busy) { stripRender(true); return; }
    if (!L.includes(CH.cur)) chuteGo(1);
    else stripRender(true);
  }
  function chuteTick(dt) {
    if (!CH.started) { if (!hold && mode === 'work') { CH.started = true; chuteGo(1); } return; }
    const run = mode === 'work' && !hold && !CH.busy && !CH.held && !sheet.classList.contains('open') && !rotMQ.matches && L.length > 1 && !document.hidden;
    if (run) { CH.idle += dt; if (CH.idle >= AUTO) chuteGo(1); }
    const p = CH.busy ? 0 : Math.max(0, Math.min(1, CH.idle / AUTO));
    fillL.style.transform = fillR.style.transform = `scaleX(${p.toFixed(3)})`;
  }

  let cg0 = null;
  chute.addEventListener('pointerdown', (e) => {
    if (!CH.on || mode !== 'work') return;
    cg0 = { x: e.clientX, y: e.clientY, id: e.pointerId };
    CH.held = true;
    if (CH.idle > 0) CH.idle = 0;
  });
  chute.addEventListener('pointerup', (e) => {
    if (!cg0 || e.pointerId !== cg0.id) return;
    const dx = e.clientX - cg0.x, dy = e.clientY - cg0.y;
    cg0 = null; CH.held = false;
    if (CH.idle > 0) CH.idle = 0;
    if (sheet.classList.contains('open')) { setSheet(false); return; }
    const t = e.target.closest('.cth');
    if (dy < -60 && -dy > Math.abs(dx) * 1.2) chuteFish();
    else if (dy > 60 && dy > Math.abs(dx) * 1.2) chuteGo(1);
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) chuteGo(dx < 0 ? 1 : -1);
    else if (Math.hypot(dx, dy) < 14) { if (t) chuteGo(1, t.dataset.id); else chuteGo(1); }
  });
  chute.addEventListener('pointercancel', () => { cg0 = null; CH.held = false; });

  function setChute(on) {
    CH.on = on;
    stage.classList.toggle('mob', on);
    if (on) { chuteLayout(); stripRender(false); }
    else { const v = CH.piece && CH.piece.querySelector('video'); if (v) v.pause(); }
  }

  /* =====================================================================
     STARTUP & INTRO ORCHESTRATION
     ===================================================================== */
  renderSub();
  setSheet(false);
  setChute(mobile.matches);
  geom();
  sizeItems();
  placeStatic();
  setup(L[0], true);
  if (document.fonts) document.fonts.ready.then(() => { softRelayout(); placeLink(); if (CH.on) chuteLayout(); });
  requestAnimationFrame((t) => { last = t; requestAnimationFrame(loop); });

  function studioChain(t1) {
    const L1 = row1, land = (i) => t1 + i * 110 + 576;
    const go = (el, frames, dur, at, snd) =>
      setTimeout(() => {
        el.getAnimations().forEach((x) => x.cancel());
        el.style.transformBox = 'view-box';
        el.style.transformOrigin = '0 0';
        el.animate(frames.map((f) => Object.assign({ opacity: 1 }, f)), { duration: dur, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
        if (snd) blip(snd, snd * 0.5, 0.03, 'square', 0.02);
      }, at);

    [[2, 0.165], [3, 1.542], [4, 0.622]].forEach(([i, dy]) =>
      go(L1[i], [{ transform: 'none' }, { transform: `translate(0,${dy}px)` }], 140, land(i) + 330, 0)
    );

    const cx = 45.05, cy = 9.628, tx = -4.703, ty = 2.915, th = -14.9;
    const tf = (k, a) => `translate(${tx * k}px,${ty * k}px) translate(${cx}px,${cy}px) rotate(${a}deg) translate(${-cx}px,${-cy}px)`;
    go(L1[1], [{ transform: tf(0, 0) }, { transform: tf(0.35, th * 0.25), offset: 0.35, easing: 'ease-in' }, { transform: tf(1.04, th * 1.06), offset: 0.82, easing: 'ease-out' }, { transform: tf(1, th) }], 520, land(1) + 340, 760);

    const ox = 8.145, oy = 21.829;
    go(
      L1[5],
      [
        { transform: 'none' },
        { transform: `translate(${ox * 0.35}px,${oy * 0.05}px)`, offset: 0.3, easing: 'ease-in' },
        { transform: `translate(${ox}px,${oy * 0.35}px)`, offset: 0.5, easing: 'cubic-bezier(.5,0,1,.6)' },
        { transform: `translate(${ox}px,${oy}px)`, offset: 0.8, easing: 'ease-out' },
        { transform: `translate(${ox}px,${oy * 0.9}px)`, offset: 0.9, easing: 'ease-in' },
        { transform: `translate(${ox}px,${oy}px)` }
      ],
      760,
      land(5) + 340,
      0
    );
    setTimeout(() => blip(160, 60, 0.08, 'square', 0.05), land(5) + 340 + 610);
  }

  while (!skipIntro && (performance.now() - introT0) / 1000 < INTRO_MIN) await wait(60);
  if (!skipIntro && !RM) {
    const E = 'cubic-bezier(.55,0,.9,.45)';
    const fallH = (c) => {
      const r = c.getBoundingClientRect(), s = c.ownerSVGElement;
      let k = 1;
      if (s) {
        const vb = s.viewBox && s.viewBox.baseVal;
        if (vb && vb.width) k = s.getBoundingClientRect().width / vb.width || 1;
      }
      return (Math.max(r.bottom, 0) + 60) / k;
    };
    const drop = (c, delay) => {
      const r = (Math.random() - 0.5) * 16;
      return c.animate(
        [
          { opacity: 1, transform: `translateY(${-fallH(c)}px) rotate(${r}deg)` },
          { opacity: 1, transform: `translateY(0) rotate(${r * 0.15}deg)`, offset: 0.62, easing: 'ease-out' },
          { opacity: 1, transform: 'translateY(0) scale(1.08,.86)', offset: 0.72, easing: 'ease-out' },
          { opacity: 1, transform: 'translateY(-6%) scale(.98,1.03)', offset: 0.85, easing: 'ease-in' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 980, delay, easing: E, fill: 'forwards' }
      ).finished.catch(() => {});
    };

    layoutStudio();

    const drop1 = (c, delay) => {
      const t = +(c.dataset.tilt || 0), r = (Math.random() - 0.5) * 50;
      return c.animate(
        [
          { opacity: 1, transform: `translateY(${-fallH(c)}px) rotate(${r}deg)` },
          { opacity: 1, transform: `translateY(0) rotate(${t}deg)`, offset: 0.64, easing: 'ease-out' },
          { opacity: 1, transform: `translateY(-10%) rotate(${t * 1.3}deg)`, offset: 0.8, easing: 'ease-in' },
          { opacity: 1, transform: `translateY(0) rotate(${t}deg)` }
        ],
        { duration: 900, delay, easing: E, fill: 'forwards' }
      ).finished.catch(() => {});
    };

    const slab = $('islab');
    const tS = row0.length ? row0.length * 70 + 980 + 80 : 0, tY = slab ? tS + 760 + 120 : tS, t1 = tY + row2.length * 70 + 260;
    const absorb = (at) =>
      setTimeout(() => {
        row0.forEach((c, i) =>
          c.animate(
            [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'scale(1.012,.93)', offset: 0.3, easing: 'ease-out' }, { opacity: 1, transform: 'scale(.996,1.015)', offset: 0.65, easing: 'ease-in-out' }, { opacity: 1, transform: 'none' }],
            { duration: 420, delay: i * 12 }
          )
        );
        if (slab) slab.animate([{ transform: 'none' }, { transform: `translateY(${Math.max(2, slab.offsetHeight * 0.35)}px)`, offset: 0.3, easing: 'ease-out' }, { transform: 'translateY(-1px)', offset: 0.65 }, { transform: 'none' }], { duration: 420 });
        blip(110, 60, 0.1, 'square', 0.05);
      }, at);

    let slabAnim = Promise.resolve();
    if (slab) {
      slabAnim = slab.animate(
        [{ opacity: 1, transform: `translateY(${-(slab.getBoundingClientRect().bottom + 60)}px)` }, { opacity: 1, transform: 'translateY(0)', offset: 0.62, easing: 'ease-out' }, { opacity: 1, transform: 'translateY(-30%)', offset: 0.8, easing: 'ease-in' }, { opacity: 1, transform: 'none' }],
        { duration: 760, delay: tS, easing: E, fill: 'forwards' }
      ).finished.catch(() => {});
      setTimeout(() => blip(300, 90, 0.07, 'square', 0.04), tS + 760 * 0.62);
      absorb(tS + 760 * 0.62 - 40);
    }

    absorb(tY + Math.floor(row2.length / 2) * 70 + 980 * 0.62);
    const order = [slabAnim, ...row0.map((c, i) => drop(c, i * 70)), ...row2.map((c, i) => drop(c, tY + i * 70)), ...row1.map((c, i) => drop1(c, t1 + i * 110))];
    const chain = $('irow1').classList.contains('svg') && row1.length >= 6;
    if (chain) studioChain(t1);
    await Promise.all(order);
    if (chain) await wait(1150);
    await wait(420);

    if (mobile.matches) {
      const ib = $('ibelt');
      ib.classList.add('split');
      ib.insertAdjacentHTML('beforeend', '<i class="ih l"></i><i class="ih r"></i>');
      const [hl, hr] = ib.querySelectorAll('.ih');
      blip(260, 70, 0.1, 'square', 0.05);
      hl.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(82deg)' }], { duration: 300, easing: 'cubic-bezier(.3,0,.6,1)', fill: 'forwards' });
      hr.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-82deg)' }], { duration: 300, easing: 'cubic-bezier(.3,0,.6,1)', fill: 'forwards' });
      $('iword').animate([{ transform: 'none' }, { transform: `translateY(${innerHeight}px)` }], { duration: 700, delay: 90, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' });
      await wait(620);
    } else {
      const d = innerWidth * 1.15, ez = 'cubic-bezier(.5,0,.75,0)';
      $('iword').animate([{ transform: 'none' }, { transform: `translateX(${d}px)` }], { duration: 1050, easing: ez, fill: 'forwards' });
      $('idots').animate([{ backgroundPosition: `${idotX}px 50%` }, { backgroundPosition: `${idotX + d}px 50%` }], { duration: 1050, easing: ez, fill: 'forwards' });
      await wait(820);
    }
  }

  introEl.classList.add('out');
  hold = false;
  setTimeout(() => introEl.remove(), 700);
})();
