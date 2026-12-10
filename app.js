class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      screen: 'onb', step: 0, name: 'Tara', date: '1996-11-14', time: '08:30', timeUnknown: false, place: 'Mumbai, India',
      lenses: { zodiac: true, vedic: true, tarot: true, numero: true, hd: false, palm: false }, tone: 'direct',
      tab: 'zodiac', sub: { zodiac: 'today', vedic: 'kundli', tarot: 'daily', numero: 'core' }, dayIdx: 0, friendOpen: 'Arjun',
      tarotFlipped: false, spread: 'three', spreadShown: false, draftJ: '', journal: [
        { card: 'Four of Swords', date: '6 DEC', note: 'Took the afternoon off. The card was right, I needed it.' },
        { card: 'Ace of Cups', date: '2 DEC', note: 'Long call with Mei. Felt like old times.' },
        { card: 'The Tower', date: '27 NOV', note: 'The project got cancelled. Strange relief.' }],
      more: null, palm: 0, face: 0,
      ask: false, askCtx: 'zodiac', msgs: [], draft: '', thinking: false, free: 3, premium: false, paywall: false, plan: 'annual', toast: ''
    };
    const st = props.start || 'splash';
    const ONB = { splash: 0, name: 1, date: 2, time: 3, place: 4, lenses: 5, reveal: 6, account: 7, notify: 8 };
    const APP = { today: ['zodiac', 'today'], chart: ['zodiac', 'chart'], friends: ['zodiac', 'friends'], kundli: ['vedic', 'kundli'], dasha: ['vedic', 'dasha'], panchang: ['vedic', 'panchang'], match: ['vedic', 'match'], tarot: ['tarot', 'daily'], spreads: ['tarot', 'spreads'], journal: ['tarot', 'journal'], numero: ['numero', 'core'], numname: ['numero', 'name'], cycles: ['numero', 'cycles'] };
    const S = this.state;
    if (ONB[st] !== undefined) { S.step = ONB[st]; }
    else {
      S.screen = 'app';
      if (APP[st]) { S.tab = APP[st][0]; S.sub = Object.assign({}, S.sub, { [APP[st][0]]: APP[st][1] }); }
      if (st === 'tarot') S.tarotFlipped = true;
      if (st === 'spreads') S.spreadShown = true;
      if (st === 'more' || st === 'hd' || st === 'palm' || st === 'face' || st === 'settings') { S.tab = 'more'; S.more = st === 'more' ? null : st; }
      if (st === 'palm') S.palm = 2;
      if (st === 'face') S.face = 2;
      if (st === 'ask') { S.ask = true; S.askCtx = 'vedic'; S.free = 2; S.msgs = [{ q: 'When does my Rahu dasha end?', done: true, a: 'Your Rahu mahadasha ends in November 2027, and Jupiter\'s sixteen years begin. Rahu years bring hunger and sudden turns; Jupiter years bring teachers and steadier growth. In this last Rahu–Mars stretch, finish things rather than starting big new ones.', basis: 'Vimshottari dasha · Rahu–Mars antardasha · Jupiter in 3rd' }]; }
      if (st === 'askempty') { S.ask = true; S.askCtx = 'zodiac'; }
      if (st === 'paywall') { S.tab = 'tarot'; S.sub = Object.assign({}, S.sub, { tarot: 'spreads' }); S.paywall = true; }
    }
  }
  componentDidUpdate(pp, ps) {
    const s = this.state;
    if (this.scrollEl && (ps.tab !== s.tab || ps.sub !== s.sub || ps.more !== s.more)) this.scrollEl.scrollTop = 0;
    if (this.askEl && (ps.msgs.length !== s.msgs.length || ps.thinking !== s.thinking)) this.askEl.scrollTop = this.askEl.scrollHeight;
  }
  flash(msg) { this.setState({ toast: msg }); clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: '' }), 2200); }
  reduce(n) { while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = String(n).split('').reduce((a, c) => a + (+c), 0); return n; }
  digits(s) { return String(s).replace(/\D/g, '').split('').reduce((a, c) => a + (+c), 0); }
  ask(q, ctx) {
    const s = this.state;
    if (!s.premium && s.free <= 0) { this.setState({ paywall: true, ask: true, askCtx: ctx || s.askCtx }); return; }
    const msgs = s.msgs.concat([{ q: q, done: false }]);
    this.setState({ ask: true, askCtx: ctx || s.askCtx, msgs: msgs, draft: '', thinking: true, free: s.premium ? s.free : s.free - 1 });
    setTimeout(() => {
      const v = this.v || {};
      const r = this.answer(q, v);
      const out = this.state.msgs.slice();
      const i = out.length - 1;
      if (i >= 0) out[i] = { q: q, done: true, a: r[0], basis: r[1] };
      this.setState({ msgs: out, thinking: false });
    }, 1300);
  }
  answer(q, v) {
    const A = {
      'Why do I feel restless today?': ['The Moon is squaring your natal Mercury, so your thoughts are running ahead of your feelings. Your Vedic Moon is also passing through Hasta, a busy, hands-on nakshatra. Do something with your hands before you decide anything.', 'Moon □ natal Mercury · Moon in Hasta · Personal day ' + v.pd],
      'What does my Libra rising mean at work?': ['People meet your Libra rising first: calm, fair, easy to talk to, so you become the one others bring disagreements to. The risk is agreeing just to keep the peace. Your ' + v.sun + ' sun has opinions. Let them show.', 'Ascendant Libra 10° · Sun in ' + v.sun],
      'Am I compatible with Arjun?': ['Arjun\'s Leo sun pushes against your ' + v.sun + ' sun: real attraction, and real arguments about who leads. Your Moons are kinder to each other, so daily life is easier than the fights suggest. In Vedic terms you share 25.5 of 36 gunas.', 'Sun □ Sun · Moon ✶ Moon · Guna milan 25.5/36'],
      'When does my Rahu dasha end?': ['Your Rahu mahadasha ends in November 2027, and Jupiter\'s sixteen years begin. Rahu years bring hunger and sudden turns; Jupiter years bring teachers and steadier growth. In this last Rahu–Mars stretch, finish things rather than starting big new ones.', 'Vimshottari dasha · Rahu–Mars antardasha · Jupiter in 3rd'],
      'Which day this month is good for signing a lease?': ['Look for a waxing Moon in a fixed nakshatra such as Rohini or Uttara Phalguni, outside Rahu Kaal. This month that points to the morning of 21 December, between 9:10 and 11:40. Avoid 15:00 to 16:30 on Tuesdays.', 'Panchang · Muhurta rules · Tula lagna'],
      'What does Moon in Rohini say about me?': ['Rohini is the Moon\'s favourite nakshatra: creative, sensual, drawn to beauty and comfort. You feel things through the body and hold on to what you love. Its shadow is possessiveness, so notice when keeping turns into clinging.', 'Moon in Rohini, pada 2 · Vrishabha rashi'],
      'What is The Star asking of me?': ['The Star comes after the Tower: it is the calm after a shake-up. It asks you to trust that the worst has passed and to let yourself hope out loud. With a personal day ' + v.pd + ', today is for recovering, not pushing.', 'The Star XVII, upright · Personal day ' + v.pd],
      'Should I take the new job?': ['The cards won\'t decide for you, but this spread leans yes, with timing. Four of Swords behind you says you needed rest; the Ace of Pentacles ahead is a concrete offer. Your Rahu period ending in 2027 also favours making the move before then.', 'Three-card spread · Rahu mahadasha'],
      'What does my life path mean for 2027?': ['Life path ' + v.lp + ' (' + v.lpTitle + ') is the pattern you live by. 2027 is a personal year ' + v.py + ' for you: ' + v.pyLine.toLowerCase() + ' Expect the year to ask you to use your ' + v.lpTitle.toLowerCase().replace('the ', '') + ' side in practical ways.', 'Life path ' + v.lp + ' · Personal year ' + v.py],
      'Is my name number lucky?': ['No number is lucky or unlucky on its own. Your expression number ' + v.ex + ' describes how you come across: ' + v.exLine.toLowerCase() + ' Next to life path ' + v.lp + ', it shows how the world sees you versus where you are headed.', 'Expression ' + v.ex + ' · Soul urge ' + v.su + ' · Life path ' + v.lp],
      'What should a Projector do differently?': ['Projectors are guides. You see how others could work better, but your energy isn\'t built for nonstop doing. Wait to be asked before you advise, trust your splenic hunch in the moment, and rest before you\'re tired.', 'Type Projector · Splenic authority · Profile 4/6'],
      'What does my heart line say?': ['Your heart line is long and curves up toward your index finger: warm, loyal, idealistic in love. A small fork at its end suggests you balance head and heart better than most.', 'Palm scan · Heart line']
    };
    if (A[q]) return A[q];
    return ['Here is where your lenses agree. Your ' + v.sun + ' sun wants depth, your Rahu period pushes for change, and life path ' + v.lp + ' says keep moving. Ask again with a time frame, such as "this month" or "by summer", for a sharper answer.', 'Natal chart · Vimshottari dasha · Life path ' + v.lp];
  }
  renderVals() {
    const s = this.state, set = (o) => this.setState(o);
    const frame = ({ 'Deep blue': '#2f3d57', 'Cosmic orange': '#d9622b', 'Silver': '#c9cbce' })[this.props.frame ?? 'Deep blue'] || '#2f3d57';
    let [Y, M, D] = String(s.date || '').split('-').map(Number);
    if (!Y || !M || !D) { Y = 1996; M = 11; D = 14; }
    const TROP = [['Capricorn', 1, 19], ['Aquarius', 2, 18], ['Pisces', 3, 20], ['Aries', 4, 19], ['Taurus', 5, 20], ['Gemini', 6, 20], ['Cancer', 7, 22], ['Leo', 8, 22], ['Virgo', 9, 22], ['Libra', 10, 22], ['Scorpio', 11, 21], ['Sagittarius', 12, 21], ['Capricorn', 12, 31]];
    const SID = [['Dhanu', 1, 13], ['Makara', 2, 12], ['Kumbha', 3, 13], ['Meena', 4, 13], ['Mesha', 5, 14], ['Vrishabha', 6, 14], ['Mithuna', 7, 15], ['Karka', 8, 16], ['Simha', 9, 16], ['Kanya', 10, 16], ['Tula', 11, 15], ['Vrischika', 12, 15], ['Dhanu', 12, 31]];
    const pick = (t) => { for (const r of t) if (M < r[1] || (M === r[1] && D <= r[2])) return r[0]; return t[0][0]; };
    const sun = pick(TROP), sid = pick(SID);
    const lp = this.reduce(this.digits(s.date || '19961114'));
    const ANIMALS = ['Monkey', 'Rooster', 'Dog', 'Pig', 'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat'];
    const cyr = (M < 2 || (M === 2 && D < 5)) ? Y - 1 : Y;
    const animal = ANIMALS[((cyr % 12) + 12) % 12];
    const element = ['Metal', 'Metal', 'Water', 'Water', 'Wood', 'Wood', 'Fire', 'Fire', 'Earth', 'Earth'][((cyr % 10) + 10) % 10];
    const NUM = { 1: ['The Initiator', 'You start things. Independence is your fuel and waiting drains you.'], 2: ['The Diplomat', 'You read the room and bring people together. Your power is quiet.'], 3: ['The Communicator', 'You think out loud and make things. Expression keeps you well.'], 4: ['The Builder', 'You make plans real, brick by brick. Steadiness is your gift.'], 5: ['The Explorer', 'You need movement, change and freedom. Routine is the thing to manage, not escape.'], 6: ['The Caretaker', 'You hold people together. Learn to be held too.'], 7: ['The Seeker', 'You need time alone to think and to trust what you find.'], 8: ['The Powerhouse', 'You are built for ambition, money and influence. Use it cleanly.'], 9: ['The Humanitarian', 'You see the big picture and give a lot. Endings come easier to you than to most.'], 11: ['The Intuitive', 'A master number: you sense things early. Nerves are the price.'], 22: ['The Master Builder', 'A master number: big visions with the patience to build them.'], 33: ['The Teacher', 'A master number: you lead by caring.'] };
    const PY = { 1: 'A year of new beginnings.', 2: 'A year of patience and partnership.', 3: 'A year to create and be seen.', 4: 'A year of hard work and foundations.', 5: 'A year of change and movement.', 6: 'A year of home, love and duty.', 7: 'A year to study, rest and look inward.', 8: 'A year of money, power and results.', 9: 'A year of endings and clearing out.', 11: 'A year of awakening.', 22: 'A year to build something large.', 33: 'A year of service.' };
    const nm = (s.name || 'Tara').trim() || 'Tara';
    const lettersArr = nm.toLowerCase().replace(/[^a-z]/g, '').split('');
    const val = (c) => ((c.charCodeAt(0) - 97) % 9) + 1;
    const vow = (c) => 'aeiou'.indexOf(c) >= 0;
    const exSum = lettersArr.reduce((a, c) => a + val(c), 0), suSum = lettersArr.filter(vow).reduce((a, c) => a + val(c), 0), peSum = exSum - suSum;
    const ex = this.reduce(exSum || 1), su = this.reduce(suSum || 1), pe = this.reduce(peSum || 1);
    const pyFor = (yr) => this.reduce(this.digits(M) + this.digits(D) + this.digits(yr));
    const py = pyFor(2027);
    const now = new Date();
    const pd = this.reduce(pyFor(now.getFullYear()) + this.digits(now.getMonth() + 1) + this.digits(now.getDate()));
    const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const WD = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayLabel = WD[now.getDay()] + ', ' + MON[now.getMonth()] + ' ' + now.getDate();
    const datePretty = D + ' ' + MON[M - 1].charAt(0) + MON[M - 1].slice(1).toLowerCase() + ' ' + Y;
    this.v = { sun: sun, lp: lp, lpTitle: NUM[lp][0], py: py, pyLine: PY[py], pd: pd, ex: ex, exLine: NUM[ex][1], su: su };
    const askQ = (q, ctx) => () => this.ask(q, ctx);

    const step = s.step, onb = s.screen === 'onb', app = s.screen === 'app';
    const next = () => set(s.editing && step <= 5 ? { screen: 'app', tab: 'more', more: 'settings', editing: false } : (step >= 8 ? { screen: 'app' } : { step: step + 1 }));
    const back = () => set({ step: Math.max(0, step - 1) });

    const L = s.lenses;
    const lensDefs = [['zodiac', 'Zodiac', 'Western astrology'], ['vedic', 'Vedic', 'Jyotish · kundli'], ['tarot', 'Tarot', 'Daily cards'], ['numero', 'Numerology', 'Your numbers'], ['hd', 'Human Design', 'Bodygraph'], ['palm', 'Palm and face', 'AI scans']];
    const lensChips = lensDefs.map(([k, label, sub]) => ({ label: label, sub: sub, bg: L[k] ? '#111' : 'transparent', fg: L[k] ? '#f4f4f2' : '#111', toggle: () => set({ lenses: Object.assign({}, L, { [k]: !L[k] }) }) }));
    const toneDefs = { gentle: ['Gentle', 'Like a friend who means well: "Be kind to yourself today."'], direct: ['Direct', 'Short and blunt: "Stop explaining yourself."'], poetic: ['Poetic', 'Slow and lyrical: "Let the tide come in on its own."'] };
    const tones = Object.keys(toneDefs).map((k) => ({ label: toneDefs[k][0], bg: s.tone === k ? '#111' : 'transparent', fg: s.tone === k ? '#f4f4f2' : '#111', pick: () => set({ tone: k }) }));
    const places = [['Mumbai, India', '19.08°N 72.88°E'], ['Toronto, Canada', '43.65°N 79.38°W'], ['London, United Kingdom', '51.51°N 0.13°W'], ['New York, USA', '40.71°N 74.01°W']].map(([label, meta]) => ({ label: label, meta: s.place === label ? 'Selected' : meta, pick: () => set({ place: label }) }));

    const READ = [
      { head: 'Say the quiet part kindly.', body: 'You have been editing yourself so much that people can\'t tell what you want. Today, say one true thing plainly and let it land. Nobody needs the footnotes.', dos: ['Handwritten notes', 'Early nights', 'Long walks'], donts: ['Group chats', 'Apologising twice', 'Sugar at midnight'] },
      { head: 'Clear one shelf.', body: 'The Moon moves into your sixth house and the small things suddenly matter. Fix the thing that annoys you every morning. Momentum starts small.', dos: ['Inbox zero', 'Fresh sheets', 'Lists'], donts: ['Big promises', 'Doomscrolling', 'Borrowing'] },
      { head: 'Let someone help.', body: 'Venus is touching your Moon. Accepting care isn\'t weakness, it\'s a trade. Say yes to the offer you were about to refuse.', dos: ['Dinner invites', 'Soft fabrics', 'Asking'], donts: ['Keeping score', 'Cold coffee', 'Martyrdom'] },
      { head: 'Pick the harder door.', body: 'Mars sharpens your ambition. The easy option will feel safe and then boring by Sunday. Choose the one that scares you a little.', dos: ['Cold showers', 'Pitches', 'Heavy lifting'], donts: ['Hedging', 'Small talk', 'Snoozing'] },
      { head: 'Go quiet. Listen.', body: 'A lunar day for absorbing rather than broadcasting. Read, watch, take notes. You\'ll know what to say on Monday.', dos: ['Libraries', 'Old albums', 'Notebooks'], donts: ['Hot takes', 'Overbooking', 'Caffeine after 3'] }
    ];
    const rd0 = READ[s.dayIdx] || READ[0];
    const rd = { head: rd0.head, body: rd0.body, dos: rd0.dos.map((t) => ({ t: t })), donts: rd0.donts.map((t) => ({ t: t })) };
    const days = [0, 1, 2, 3, 4].map((i) => { const d = new Date(now.getTime() + i * 864e5); return { label: i === 0 ? 'Today' : WD[d.getDay()], color: i === s.dayIdx ? '#111' : '#6f6f6b', line: i === s.dayIdx ? '#111' : 'transparent', pick: () => set({ dayIdx: i }) }; });
    const dSel = new Date(now.getTime() + s.dayIdx * 864e5);
    const tab = s.tab, sub = s.sub[tab];
    const SUBS = { zodiac: [['today', 'Today'], ['chart', 'Chart'], ['friends', 'Friends']], vedic: [['kundli', 'Kundli'], ['dasha', 'Dasha'], ['panchang', 'Panchang'], ['match', 'Match']], tarot: [['daily', 'Daily'], ['spreads', 'Spreads'], ['journal', 'Journal']], numero: [['core', 'Core'], ['name', 'Name'], ['cycles', 'Cycles']] };
    const subs = (SUBS[tab] || []).map(([k, label]) => ({ label: label, color: k === sub ? '#111' : '#6f6f6b', line: k === sub ? '#111' : 'transparent', pick: () => set({ sub: Object.assign({}, s.sub, { [tab]: k }) }) }));
    const nav = [['zodiac', 'Zodiac'], ['vedic', 'Vedic'], ['tarot', 'Tarot'], ['numero', 'Numero'], ['more', 'More']].map(([k, label]) => ({ label: label, color: tab === k ? '#111' : '#6f6f6b', dot: tab === k ? '#111' : 'transparent', pick: () => set({ tab: k, more: null }) }));

    const FR = [
      { name: 'Arjun', big: '☉ Leo ☽ Pisces ↑ Virgo', score: 'Magnetic', dark: true, rows: [['Talking', 'Your Mercury and his: fast, funny, competitive', 0], ['Feelings', 'Moons in Taurus and Pisces: easy comfort', 0], ['Desire', 'His Mars on your Venus: strong pull', 1], ['Leading', 'Two fixed suns: who decides?', 1]] },
      { name: 'Mei', big: '☉ Cancer ☽ Virgo ↑ Taurus', score: 'Easy', dark: false, rows: [['Talking', 'You finish each other\'s thoughts', 0], ['Feelings', 'She grounds your moods', 0], ['Values', 'Both want a home base', 0], ['Pace', 'She plans, you improvise', 1]] },
      { name: 'Sam', big: '☉ Aquarius ☽ Leo ↑ Gemini', score: 'Friction', dark: true, rows: [['Talking', 'Sam debates, you go quiet', 1], ['Feelings', 'His Moon squares yours', 1], ['Ideas', 'Great collaborators on paper', 0], ['Trust', 'Takes time, then holds', 0]] }
    ];
    const friends = FR.map((f) => ({ name: f.name, big: f.big, score: f.score, bg: f.dark ? '#111' : '#fff', fg: f.dark ? '#f4f4f2' : '#111', open: s.friendOpen === f.name, toggle: () => set({ friendOpen: s.friendOpen === f.name ? null : f.name }), ask: askQ('Am I compatible with Arjun?'.replace('Arjun', f.name), 'zodiac'), rows: f.rows.map((r) => ({ k: r[0], v: r[1], fill: r[2] ? '#111' : '#fff' })) }));

    const G = (c) => c + '︎';
    const placements = [[G('☉'), 'Sun', sun + ' · 2nd house'], [G('☽'), 'Moon', 'Taurus · 8th house'], ['↑', 'Ascendant', 'Libra 10°'], [G('☿'), 'Mercury', 'Scorpio · 1st house'], [G('♀'), 'Venus', 'Libra · 1st house'], [G('♂'), 'Mars', 'Virgo · 12th house'], [G('♃'), 'Jupiter', 'Capricorn · 3rd house'], [G('♄'), 'Saturn', 'Aries · 7th house'], [G('♅'), 'Uranus', 'Aquarius · 4th house'], [G('♆'), 'Neptune', 'Capricorn · 4th house']].map((r) => ({ g: r[0], planet: r[1], sign: r[2] }));
    const vedicFacts = [['Lagna', 'Tula (Libra)'], ['Rashi', 'Vrishabha (Taurus)'], ['Nakshatra', 'Rohini, pada 2'], ['Sun, sidereal', sid], ['Ayanamsa', 'Lahiri 23°51′'], ['Current dasha', 'Rahu–Mars']].map((r) => ({ k: r[0], v: r[1] }));
    const span = [1996, 2062], pc = (y) => ((y - span[0]) / (span[1] - span[0]) * 100).toFixed(1) + '%';
    const dashas = [['Moon', 1996, 2002], ['Mars', 2002, 2009], ['Rahu', 2009, 2027.9], ['Jupiter', 2027.9, 2043.9], ['Saturn', 2043.9, 2062]].map((d) => { const cur = d[0] === 'Rahu'; return { lord: d[0], left: pc(d[1]), width: ((d[2] - d[1]) / (span[1] - span[0]) * 100).toFixed(1) + '%', fill: cur ? '#111' : '#fff', tc: cur ? '#111' : '#5f5f5b', years: Math.floor(d[1]) + '–' + Math.floor(d[2]) }; });
    const antars = [['Rahu–Moon', 'Moods, home, mother. Done.', 'APR 25–OCT 26'], ['Rahu–Mars', 'Urgency, conflict, courage. Finish things.', 'NOW–NOV 27'], ['Jupiter–Jupiter', 'Teachers, study, a wider life.', 'NOV 27–JAN 30']].map((a) => ({ name: a[0], note: a[1], when: a[2] }));
    const RK = ['16:30–18:00', '07:30–09:00', '15:00–16:30', '12:00–13:30', '13:30–15:00', '10:30–12:00', '09:00–10:30'];
    const VAAR = ['Ravivar', 'Somvar', 'Mangalvar', 'Budhvar', 'Guruvar', 'Shukravar', 'Shanivar'];
    const panchang = [['Vaar', VAAR[now.getDay()] + ' (' + WDL[now.getDay()] + ')'], ['Tithi', 'Krishna Chaturthi'], ['Nakshatra', 'Hasta'], ['Yoga', 'Saubhagya'], ['Karana', 'Bava'], ['Sunrise', '07:01'], ['Sunset', '18:02'], ['Rahu Kaal', RK[now.getDay()]], ['Abhijit muhurta', '12:08–12:53']].map((r) => ({ k: r[0], v: r[1] }));
    const kootas = [['Varna', 1, 1], ['Vashya', 2, 2], ['Tara', 1.5, 3], ['Yoni', 3, 4], ['Graha maitri', 4, 5], ['Gana', 6, 6], ['Bhakoot', 0, 7], ['Nadi', 8, 8]].map((k) => ({ name: k[0], pct: (k[1] / k[2] * 100) + '%', score: k[1] + '/' + k[2] }));

    const SPR = { three: [['Past', 'Four of Swords', 'You needed the rest you took.'], ['Present', 'The Star', 'Hope returns quietly.'], ['Future', 'Ace of Pentacles', 'A concrete offer arrives.']], yesno: [['Answer', 'Ace of Pentacles', 'Yes, if you act on it this month.']] };
    const cardsDef = SPR[s.spread] || SPR.three;
    const spreadCards = cardsDef.map((c) => ({ pos: c[0], face: s.spreadShown ? c[1] : '✦', line: s.spreadShown ? c[2] : ' ', bg: s.spreadShown ? '#fff' : '#111', fg: s.spreadShown ? '#111' : '#f4f4f2', col: cardsDef.length === 1 ? '2' : 'auto' }));
    const spreads = [['three', 'Three cards', 'Past, present, future', 'Free', false], ['yesno', 'Yes or no', 'One card, one answer', 'Free', false], ['celtic', 'Celtic cross', 'Ten cards for a big question', 'Astro+', true], ['love', 'Two hearts', 'Five cards for a relationship', 'Astro+', true]].map((r) => ({ name: r[1], sub: r[2], tag: s.premium && r[4] ? 'Open' : r[3], tagBg: r[4] && !s.premium ? '#111' : '#fff', tagFg: r[4] && !s.premium ? '#f4f4f2' : '#111', bg: s.spread === r[0] ? '#fff' : 'transparent', pick: () => { if (r[4] && !s.premium) set({ paywall: true }); else if (r[4]) this.flash('Celtic cross and Two hearts open in the full app.'); else set({ spread: r[0], spreadShown: false }); } }));

    const numCards = [['Birthday', this.reduce(D), NUM[this.reduce(D)][0]], ['Expression', ex, NUM[ex][0]], ['Soul urge', su, NUM[su][0]], ['Personal year 2027', py, PY[py]]].map((n) => ({ k: n[0], v: n[1], t: n[2] }));
    const letters = lettersArr.map((c) => ({ ch: c.toUpperCase(), v: val(c), bg: vow(c) ? '#111' : '#fff', fg: vow(c) ? '#f4f4f2' : '#111' }));
    const nameNums = [['Expression', 'All letters: ' + exSum + ' → ' + ex, ex], ['Soul urge', 'Vowels: ' + suSum + ' → ' + su, su], ['Personality', 'Consonants: ' + peSum + ' → ' + pe, pe]].map((n) => ({ k: n[0], calc: n[1], v: n[2], t: NUM[n[2]][1] }));
    const cycles = [2025, 2026, 2027, 2028, 2029].map((yr) => { const n = pyFor(yr), cur = yr === now.getFullYear(); return { year: yr, n: n, t: PY[n], bg: cur ? '#111' : 'transparent', fg: cur ? '#f4f4f2' : '#111' }; });

    const moreItems = [['hd', 'Human Design', 'Type, strategy and authority', ''], ['palm', 'Palm reading', 'AI scan of your lines', 'New'], ['face', 'Face reading', 'Mian xiang, on device', 'New'], ['chinese', 'Chinese zodiac', element + ' ' + animal, ''], ['plus', 'Astro+', 'Unlimited questions, every spread', s.premium ? 'Active' : ''], ['settings', 'Birth data and settings', 'Time, place, house system', '']].map((i) => ({ name: i[1], sub: i[2], tag: i[3], open: () => (i[0] === 'plus' ? set({ paywall: true }) : set({ more: i[0], palm: 0, face: 0 })) }));
    const hdRows = [['Type', 'Projector'], ['Strategy', 'Wait for the invitation'], ['Authority', 'Splenic'], ['Profile', '4/6 Opportunist, Role model'], ['Definition', 'Single'], ['Not-self theme', 'Bitterness']].map((r) => ({ k: r[0], v: r[1] }));
    const palmRows = [['Heart line', 'Long, curving up to the index finger: loyal and idealistic in love.'], ['Head line', 'Straight and clear across the palm: practical, focused thinking.'], ['Life line', 'Deep, wide arc: lots of stamina, recovers fast.'], ['Fate line', 'Faint until mid-palm: direction gets clearer after 30.']].map((r) => ({ k: r[0], v: r[1] }));
    const faceRows = [['Forehead', 'Broad and high: early success through study.'], ['Eyebrows', 'Long and even: loyal friendships.'], ['Eyes', 'Bright, slightly deep-set: an observer who notices everything.'], ['Nose', 'Straight bridge: steady with money in your 40s.'], ['Mouth and chin', 'Full lips, rounded chin: warmth, and a good later life.']].map((r) => ({ k: r[0], v: r[1] }));
    const ALLY = { Rat: 'Dragon, Monkey, Ox', Ox: 'Snake, Rooster, Rat', Tiger: 'Horse, Dog, Pig', Rabbit: 'Goat, Pig, Dog', Dragon: 'Rat, Monkey, Rooster', Snake: 'Ox, Rooster, Monkey', Horse: 'Tiger, Goat, Dog', Goat: 'Rabbit, Horse, Pig', Monkey: 'Rat, Dragon, Snake', Rooster: 'Ox, Snake, Dragon', Dog: 'Tiger, Horse, Rabbit', Pig: 'Rabbit, Goat, Tiger' };
    const ALINE = { Rat: 'Quick, resourceful and charming. You spot opportunities before anyone else and you always have a plan B.', Ox: 'Patient, strong and dependable. You finish what others abandon.', Tiger: 'Brave and restless. You protect people and hate being told what to do.', Rabbit: 'Gentle, tasteful and diplomatic. You build calm wherever you go.', Dragon: 'Bold, lucky and magnetic. People follow you without being asked.', Snake: 'Wise, private and intuitive. You see through people quickly.', Horse: 'Free, energetic and warm. You need open space to be yourself.', Goat: 'Kind, creative and sensitive. Beauty and peace feed you.', Monkey: 'Clever, playful and inventive. You solve problems for fun.', Rooster: 'Honest, sharp and hard-working. You notice every detail.', Dog: 'Loyal and fair. You stand up for people who can\'t.', Pig: 'Generous, sincere and easygoing. You enjoy life and share it.' };
    const settings = [['Name', nm], ['Birth date', datePretty], ['Birth time', s.timeUnknown ? 'Unknown (noon)' : s.time], ['Birth place', s.place], ['House system', 'Placidus'], ['Ayanamsa', 'Lahiri'], ['Tone', toneDefs[s.tone][0]], ['Daily notification', '8:00'], ['Plan', s.premium ? 'Astro+ trial' : 'Free'], ['Export my data', 'JSON →'], ['Delete account', '→'], ['Mental health resources', '→']].map((r) => ({ k: r[0], v: r[1], tap: () => {
      const STEP = { 'Name': 1, 'Birth date': 2, 'Birth time': 3, 'Birth place': 4, 'Tone': 5 };
      if (STEP[r[0]]) { set({ screen: 'onb', step: STEP[r[0]], editing: true }); return; }
      if (r[0] === 'Plan') { set({ paywall: true }); return; }
      const MSG = { 'House system': 'Placidus, Whole sign and Equal houses come in the full app.', 'Ayanamsa': 'Lahiri, Raman and KP ayanamsas come in the full app.', 'Daily notification': 'You can pick any time for your daily line.', 'Export my data': 'We’ll email you a file with everything we store about you.', 'Delete account': 'The real app asks you to confirm, then deletes your data within 30 days.', 'Mental health resources': 'Feeling low? In India call Tele-MANAS on 14416. Elsewhere, findahelpline.com lists free lines.' };
      this.flash(MSG[r[0]] || 'Coming in the full app.');
    } }));

    const CHIPS = {
      zodiac: ['Why do I feel restless today?', 'What does my Libra rising mean at work?', 'Am I compatible with Arjun?'],
      vedic: ['When does my Rahu dasha end?', 'Which day this month is good for signing a lease?', 'What does Moon in Rohini say about me?'],
      tarot: ['What is The Star asking of me?', 'Should I take the new job?'],
      numero: ['What does my life path mean for 2027?', 'Is my name number lucky?'],
      more: ['What should a Projector do differently?', 'What does my heart line say?']
    };
    const chips = (CHIPS[tab] || []).map((q) => ({ q: q, ask: askQ(q, tab) }));
    const showChips = app && !(tab === 'more' && !s.more) && !(tab === 'more' && s.more === 'settings') && !(tab === 'zodiac' && sub === 'friends') && !(tab === 'tarot' && sub === 'journal');
    const CTX = { zodiac: 'your natal chart and today\'s transits', vedic: 'your kundli and current dasha', tarot: 'today\'s cards', numero: 'your numbers', more: 'your Human Design and scans' };
    const askSugs = (CHIPS[s.askCtx] || CHIPS.zodiac).concat(['Will 2027 be a good year for love?']).map((q) => ({ q: q, ask: askQ(q) }));

    const palmScanning = s.palm === 1, faceScanning = s.face === 1;
    const plans = [['annual', '$59.99', 'Per year · $5/mo'], ['monthly', '$9.99', 'Per month']].map((p) => ({ price: p[1], label: p[2], border: s.plan === p[0] ? '2px solid #111' : '1px solid #cfcfca', badge: p[0] === 'annual' ? '1' : '0', pick: () => set({ plan: p[0] }) }));

    return {
      frame: frame, statusColor: s.ask && !s.paywall ? '#f4f4f2' : '#111', homeColor: s.ask && !s.paywall ? '#f4f4f2' : '#111',
      isSplash: onb && step === 0, isForm: onb && step >= 1 && step <= 5, isReveal: onb && step === 6, isSave: onb && step === 7, isNotify: onb && step === 8, isApp: app,
      isStep1: step === 1, isStep2: step === 2, isStep3: step === 3, isStep4: step === 4, isStep5: step === 5,
      progress: (step / 6 * 100) + '%', stepLabel: step + ' of 5', next: next, back: back,
      name: nm, nameRaw: s.name, date: s.date, time: s.time, place: s.place, timeUnknown: s.timeUnknown, timeOpacity: s.timeUnknown ? '.3' : '1',
      timeHelp: s.timeUnknown ? 'We\'ll use 12:00 noon. Your Sun, Moon sign and numbers stay accurate; rising sign and houses will be approximate.' : 'Birth time sets your rising sign, your houses and your dasha timing. A birth certificate is the best source.',
      onName: (e) => set({ name: e.target.value }), onDate: (e) => set({ date: e.target.value }), onTime: (e) => set({ time: e.target.value }), onPlace: (e) => set({ place: e.target.value }),
      toggleUnknown: () => set({ timeUnknown: !s.timeUnknown }), places: places, lensChips: lensChips, tones: tones, toneSample: toneDefs[s.tone][1],
      sun: sun, sidShort: sid, lp: lp, element: element, animal: animal, datePretty: datePretty, cyear: cyr,
      revealRows: [['Sun', sun], ['Moon *', 'Taurus'], ['Rising *', 'Libra'], ['Vedic sun', sid], ['Nakshatra *', 'Rohini'], ['Life path', lp + ' · ' + NUM[lp][0]], ['Chinese', element + ' ' + animal]].map((r) => ({ k: r[0], v: r[1] })),
      enterApp: () => set({ screen: 'app', tab: 'zodiac' }),
      todayLabel: todayLabel, openAsk: () => set({ ask: true, askCtx: tab }), hasSubs: tab !== 'more', subs: subs, nav: nav,
      setScroll: (el) => { this.scrollEl = el; },
      vZToday: app && tab === 'zodiac' && sub === 'today', vZChart: app && tab === 'zodiac' && sub === 'chart', vZFriends: app && tab === 'zodiac' && sub === 'friends',
      vVKundli: app && tab === 'vedic' && sub === 'kundli', vVDasha: app && tab === 'vedic' && sub === 'dasha', vVPanchang: app && tab === 'vedic' && sub === 'panchang', vVMatch: app && tab === 'vedic' && sub === 'match',
      vTDaily: app && tab === 'tarot' && sub === 'daily', vTSpreads: app && tab === 'tarot' && sub === 'spreads', vTJournal: app && tab === 'tarot' && sub === 'journal',
      vNCore: app && tab === 'numero' && sub === 'core', vNName: app && tab === 'numero' && sub === 'name', vNCycles: app && tab === 'numero' && sub === 'cycles',
      vMoreMenu: app && tab === 'more' && !s.more, inMoreSub: app && tab === 'more' && !!s.more, moreBack: () => set({ more: null }),
      vHD: tab === 'more' && s.more === 'hd', vPalm: tab === 'more' && s.more === 'palm', vFace: tab === 'more' && s.more === 'face', vChinese: tab === 'more' && s.more === 'chinese', vSettings: tab === 'more' && s.more === 'settings',
      days: days, dayName: WDL[dSel.getDay()], rd: rd,
      consensus: [['Zodiac', 'Moon square your Mercury', 'Pause before you reply'], ['Vedic', 'Moon in Hasta · Rahu–Mars', 'Finish what you started'], ['Tarot', 'Four of Swords', 'Rest is the work'], ['Numero', 'Personal day ' + pd, 'Reflect, don\'t react']].map((c) => ({ lens: c[0], signal: c[1], verdict: c[2] })),
      friends: friends, invite: () => this.flash('Invite link copied. Send it to a friend to compare charts.'),
      placements: placements, vedicFacts: vedicFacts, dashas: dashas, nowLeft: 'calc(80px + (100% - 168px) * ' + ((now.getFullYear() + now.getMonth() / 12 - span[0]) / (span[1] - span[0])).toFixed(3) + ')', antars: antars,
      vaar: VAAR[now.getDay()], panchang: panchang, kootas: kootas, newMatch: () => this.flash('Add their birth date, time and place to match charts.'),
      cardBack: !s.tarotFlipped, tarotFlipped: s.tarotFlipped, flipCard: () => set({ tarotFlipped: !s.tarotFlipped }),
      spreads: spreads, spreadCards: spreadCards, spreadBtn: s.spreadShown ? 'Shuffle again' : 'Reveal the spread', revealSpread: () => set({ spreadShown: !s.spreadShown }),
      draftJ: s.draftJ, onDraftJ: (e) => set({ draftJ: e.target.value }), journal: s.journal,
      saveJ: () => { if (!s.draftJ.trim()) { this.flash('Write a line first.'); return; } set({ journal: [{ card: 'The Star', date: MON[now.getMonth()] + ' ' + now.getDate(), note: s.draftJ.trim() }].concat(s.journal), draftJ: '' }); },
      lpTitle: NUM[lp][0], lpLine: NUM[lp][1], numCards: numCards, letters: letters, nameNums: nameNums, py: py, cycles: cycles,
      moreItems: moreItems, hdRows: hdRows,
      palmTitle: s.palm === 2 ? 'Your hand, read.' : 'Show us your palm.', palmDash: s.palm === 2 ? '0' : '5 5', palmLines: s.palm === 0 ? '0' : (s.palm === 1 ? '.35' : '1'), palmScanning: palmScanning, palmIntro: s.palm === 0, palmDone: s.palm === 2, palmRows: palmRows,
      scanPalm: () => { set({ palm: 1 }); setTimeout(() => this.setState({ palm: 2 }), 1600); }, resetPalm: () => set({ palm: 0 }),
      faceTitle: s.face === 2 ? 'Your face, read.' : 'Face the camera.', faceDash: s.face === 2 ? '0' : '5 5', faceLines: s.face === 0 ? '0' : (s.face === 1 ? '.35' : '1'), faceScanning: faceScanning, faceIntro: s.face === 0, faceDone: s.face === 2, faceRows: faceRows,
      scanFace: () => { set({ face: 1 }); setTimeout(() => this.setState({ face: 2 }), 1600); }, resetFace: () => set({ face: 0 }),
      animalLine: ALINE[animal], allies: ALLY[animal], settings: settings,
      restart: () => set({ screen: 'onb', step: 0, tab: 'zodiac', more: null, msgs: [], tarotFlipped: false, ask: false, paywall: false }),
      showChips: showChips, chips: chips,
      askOpen: s.ask, closeAsk: () => set({ ask: false, paywall: false }), freeLabel: s.premium ? '∞' : String(s.free), askCtxLabel: CTX[s.askCtx] || CTX.zodiac,
      askEmpty: s.msgs.length === 0 && !s.thinking, askSugs: askSugs, msgs: s.msgs, thinking: s.thinking,
      setAskEl: (el) => { this.askEl = el; }, draft: s.draft, onDraft: (e) => set({ draft: e.target.value }),
      sendDraft: (e) => { e.preventDefault(); const q = (s.draft || '').trim(); if (q) this.ask(q); },
      paywall: s.paywall, closePay: () => set({ paywall: false }), plans: plans,
      perks: ['Unlimited questions to Ask the sky', 'Every spread, including Celtic cross', 'Deep readings in all five lenses', 'Your 2027 year-ahead report', 'Dasha and transit alerts'].map((t) => ({ t: t })),
      planNote: s.plan === 'annual' ? 'Free for 7 days, then $59.99 a year. Cancel anytime.' : 'Free for 7 days, then $9.99 a month. Cancel anytime.',
      subscribe: () => { set({ premium: true, paywall: false }); this.flash('Welcome to Astro+. Your trial has started.'); },
      hasToast: !!s.toast, toast: s.toast
    };
  }
}

(function () {
  var KEY = 'astro-prototype-state';
  var KEEP = ['screen', 'step', 'name', 'date', 'time', 'timeUnknown', 'place', 'lenses', 'tone', 'tab', 'sub', 'dayIdx', 'friendOpen', 'tarotFlipped', 'spread', 'spreadShown', 'journal', 'more', 'free', 'premium', 'plan'];
  var q = new URLSearchParams(location.search);
  var props = { frame: q.get('frame') || 'Deep blue' };
  if (q.get('start')) props.start = q.get('start');

  // Remember where you are, so a refresh (or an update) picks up where you left off.
  class Saved extends Component {
    constructor(p) {
      super(p);
      if (!p.start) {
        try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) Object.assign(this.state, saved); } catch (e) {}
      }
    }
    componentDidUpdate(pp, ps) {
      super.componentDidUpdate(pp, ps);
      var out = {}, st = this.state;
      KEEP.forEach(function (k) { out[k] = st[k]; });
      if (st.screen === 'app' && st.more && (st.more === 'palm' || st.more === 'face')) out.more = st.more;
      try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) {}
    }
  }
  window.astro = DC.mount(document.getElementById('tpl'), Saved, props, document.getElementById('app'));

  // Auto-refresh: when a newer version is pushed, reload into it.
  var current = window.ASTRO_VERSION, pending = null;
  function typing() { var a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA'); }
  function go(v) {
    if (typing()) { pending = v; return; }
    var u = new URLSearchParams(location.search);
    u.set('v', v); u.delete('start');
    location.replace(location.pathname + '?' + u.toString());
  }
  function check() {
    if (document.hidden) return;
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.v && current && j.v !== current) go(j.v); })
      .catch(function () {});
  }
  setInterval(check, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  window.addEventListener('focus', check);
  window.addEventListener('pageshow', check);
  document.addEventListener('focusout', function () { if (pending) setTimeout(function () { if (pending && !typing()) go(pending); }, 300); });
  setTimeout(check, 3000);
})();
