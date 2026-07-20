/* ============================================================
   Campeonato Rei Pelé Curitiba
   Banco de Dados - Firebase Firestore + Cache local
   ============================================================ */

const DEFAULT_CONFIG = {
  startDate: '2026-09-13',
  congressDate: '2026-09-09',
  registrationFee: 550,
  refereeFee: 320,
  totalTeams: 16,
  organization: 'PK & HF',
  slogan: 'A Lenda Inspira, O Futebol Move!',
  address: 'R. Aquelino Orestes Baglioli, 132–350 • Prado Velho – Curitiba/PR • CEP 80215-080',
  whatsapp: '5500000000000',
  prize1: { amount: 3500, title: '1º Lugar', extras: ['Troféu Oficial', 'Medalhas para todos os atletas', 'Campeão da 1ª edição'] },
  prize2: { amount: 1500, title: '2º Lugar', extras: ['Troféu de vice-campeão', 'Medalhas para todos os atletas', 'Destaque no portal'] },
  prize3: { amount: 1000, title: '3º Lugar', extras: ['Troféu de terceiro colocado', 'Medalhas para todos os atletas', 'Reconhecimento oficial'] }
};

const DB = {
  data: {
    teams: [], players: [], referees: [], matches: [],
    gallery: [], organizers: [], sponsors: [],
    config: { ...DEFAULT_CONFIG }
  },
  ready: false,
  listeners: [],

  // ============ FIREBASE ============
  async init() {
    if (!window.FB) {
      console.warn('Firebase ainda não pronto, aguardando...');
      await new Promise(r => window.addEventListener('firebase-ready', r, { once: true }));
    }
    this.showStatus('🔥 Conectando ao Firebase...', false);
    try {
      await this.loadAll();
      this.setupRealtimeListeners();
      this.ready = true;
      this.showStatus('🔥 Firebase conectado', true);
      setTimeout(() => this.hideStatus(), 2500);
      this.notify();
    } catch (e) {
      console.error('Erro Firebase:', e);
      this.showStatus('⚠️ Firebase offline — usando dados padrão', false);
      this.loadDefaults();
      this.ready = true;
      this.notify();
    }
  },

  showStatus(text, ok) {
    let el = document.getElementById('fbStatus');
    if (!el) {
      el = document.createElement('div');
      el.id = 'fbStatus';
      el.className = 'fb-status';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.className = 'fb-status show ' + (ok ? 'connected' : '');
  },
  hideStatus() {
    const el = document.getElementById('fbStatus');
    if (el) el.classList.add('fade');
  },

  loadDefaults() {
    this.data = {
      teams: [
        { id: 't1', name: 'Leões do Prado', crest: '', kit1: 'Preto/Dourado', kit2: 'Branco', responsible: 'Marcelo Alves' },
        { id: 't2', name: 'União Pelé FC', crest: '', kit1: 'Azul/Branco', kit2: 'Amarelo', responsible: 'Ricardo Souza' },
        { id: 't3', name: 'Atlético Dourado', crest: '', kit1: 'Branco/Dourado', kit2: 'Preto', responsible: 'Paulo Nunes' },
        { id: 't4', name: 'Real Curitiba', crest: '', kit1: 'Vermelho', kit2: 'Branco', responsible: 'Fernando Dias' }
      ],
      players: [], referees: [], matches: [], gallery: [], organizers: [], sponsors: [],
      config: { ...DEFAULT_CONFIG }
    };
  },

  async loadAll() {
    const { db, collection, getDocs, getDoc, doc } = window.FB;
    const collections = ['teams', 'players', 'referees', 'matches', 'gallery', 'organizers', 'sponsors'];
    for (const c of collections) {
      const snap = await getDocs(collection(db, c));
      this.data[c] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    // Config (documento único)
    const cfgSnap = await getDoc(doc(db, 'config', 'main'));
    if (cfgSnap.exists()) {
      this.data.config = { ...DEFAULT_CONFIG, ...cfgSnap.data() };
    } else {
      // cria doc de config inicial
      const { setDoc } = window.FB;
      await setDoc(doc(db, 'config', 'main'), DEFAULT_CONFIG);
      this.data.config = { ...DEFAULT_CONFIG };
    }
  },

  setupRealtimeListeners() {
    const { db, collection, onSnapshot, doc } = window.FB;
    const collections = ['teams', 'players', 'referees', 'matches', 'gallery', 'organizers', 'sponsors'];
    collections.forEach(c => {
      onSnapshot(collection(db, c), snap => {
        this.data[c] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        this.notify();
      });
    });
    onSnapshot(doc(db, 'config', 'main'), snap => {
      if (snap.exists()) {
        this.data.config = { ...DEFAULT_CONFIG, ...snap.data() };
        this.notify();
      }
    });
  },

  onChange(fn) { this.listeners.push(fn); },
  notify() { this.listeners.forEach(fn => { try { fn(); } catch(e){ console.error(e); } }); },

  // ============ CRUD Genérico ============
  async _add(col, data) {
    const { db, collection, addDoc } = window.FB;
    const ref = await addDoc(collection(db, col), data);
    return { id: ref.id, ...data };
  },
  async _update(col, id, patch) {
    const { db, doc, updateDoc } = window.FB;
    await updateDoc(doc(db, col, id), patch);
  },
  async _delete(col, id) {
    const { db, doc, deleteDoc } = window.FB;
    await deleteDoc(doc(db, col, id));
  },

  // ============ TEAMS ============
  getTeams() { return this.data.teams; },
  getTeam(id) { return this.data.teams.find(t => t.id === id); },
  async addTeam(team) { return await this._add('teams', team); },
  async updateTeam(id, patch) { await this._update('teams', id, patch); },
  async deleteTeam(id) {
    // remove jogadores e jogos vinculados
    const players = this.data.players.filter(p => p.teamId === id);
    const matches = this.data.matches.filter(m => m.homeId === id || m.awayId === id);
    await this._delete('teams', id);
    for (const p of players) await this._delete('players', p.id);
    for (const m of matches) await this._delete('matches', m.id);
  },

  // ============ PLAYERS ============
  getPlayers() { return this.data.players; },
  getPlayer(id) { return this.data.players.find(p => p.id === id); },
  getPlayersByTeam(tid) { return this.data.players.filter(p => p.teamId === tid); },
  async addPlayer(p) {
    p.goals = +p.goals || 0; p.assists = +p.assists || 0;
    p.yellow = +p.yellow || 0; p.red = +p.red || 0; p.matches = +p.matches || 0;
    return await this._add('players', p);
  },
  async updatePlayer(id, patch) { await this._update('players', id, patch); },
  async deletePlayer(id) { await this._delete('players', id); },

  // ============ REFEREES ============
  getReferees() { return this.data.referees; },
  getReferee(id) { return this.data.referees.find(r => r.id === id); },
  async addReferee(r) {
    r.matches = +r.matches || 0; r.yellow = +r.yellow || 0; r.red = +r.red || 0;
    return await this._add('referees', r);
  },
  async deleteReferee(id) { await this._delete('referees', id); },

  // ============ MATCHES ============
  getMatches() {
    return this.data.matches.slice().sort((a, b) => {
      const d = (a.date||'').localeCompare(b.date||'');
      return d !== 0 ? d : (a.time||'').localeCompare(b.time||'');
    });
  },
  getMatch(id) { return this.data.matches.find(m => m.id === id); },
  async addMatch(m) {
    m.round = +m.round || 1;
    m.status = m.status || 'agendado';
    m.homeScore = m.homeScore === '' || m.homeScore == null ? null : +m.homeScore;
    m.awayScore = m.awayScore === '' || m.awayScore == null ? null : +m.awayScore;
    return await this._add('matches', m);
  },
  async updateMatch(id, patch) {
    if (patch.homeScore !== undefined) patch.homeScore = patch.homeScore === '' || patch.homeScore == null ? null : +patch.homeScore;
    if (patch.awayScore !== undefined) patch.awayScore = patch.awayScore === '' || patch.awayScore == null ? null : +patch.awayScore;
    await this._update('matches', id, patch);
  },
  async deleteMatch(id) { await this._delete('matches', id); },

  // ============ GALLERY ============
  getGallery() { return this.data.gallery; },
  async addGalleryItem(g) { return await this._add('gallery', g); },
  async deleteGalleryItem(id) { await this._delete('gallery', id); },

  // ============ ORGANIZERS ============
  getOrganizers() { return this.data.organizers; },
  async addOrganizer(o) { return await this._add('organizers', o); },
  async deleteOrganizer(id) { await this._delete('organizers', id); },

  // ============ SPONSORS ============
  getSponsors() { return this.data.sponsors; },
  async addSponsor(s) { return await this._add('sponsors', s); },
  async deleteSponsor(id) { await this._delete('sponsors', id); },

  // ============ CONFIG (dados gerais + premiação) ============
  getConfig() { return this.data.config; },
  async updateConfig(patch) {
    const { db, doc, updateDoc } = window.FB;
    await updateDoc(doc(db, 'config', 'main'), patch);
  },

  // ============ CLASSIFICAÇÃO ============
  getStandings() {
    const table = {};
    this.data.teams.forEach(t => {
      table[t.id] = { teamId: t.id, name: t.name, crest: t.crest, J: 0, V: 0, E: 0, D: 0, GP: 0, GC: 0, SG: 0, PTS: 0 };
    });
    this.data.matches.forEach(m => {
      if (m.status !== 'encerrado' || m.homeScore == null || m.awayScore == null) return;
      const h = table[m.homeId], a = table[m.awayId];
      if (!h || !a) return;
      h.J++; a.J++;
      h.GP += m.homeScore; h.GC += m.awayScore;
      a.GP += m.awayScore; a.GC += m.homeScore;
      if (m.homeScore > m.awayScore) { h.V++; h.PTS += 3; a.D++; }
      else if (m.homeScore < m.awayScore) { a.V++; a.PTS += 3; h.D++; }
      else { h.E++; a.E++; h.PTS += 1; a.PTS += 1; }
      h.SG = h.GP - h.GC; a.SG = a.GP - a.GC;
    });
    return Object.values(table).sort((x, y) =>
      y.PTS - x.PTS || y.V - x.V || y.SG - x.SG || y.GP - x.GP || x.name.localeCompare(y.name)
    );
  },

  formatDate(d) {
    if (!d) return '-';
    const [y, m, dd] = d.split('-');
    return `${dd}/${m}/${y}`;
  },
  weekdayFromDate(d) {
    if (!d) return '';
    const dt = new Date(d + 'T12:00:00');
    return ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][dt.getDay()];
  },
  formatMoney(n) {
    return 'R$ ' + Number(n||0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
};

// Inicializa quando Firebase estiver pronto
if (window.FB) DB.init();
else window.addEventListener('firebase-ready', () => DB.init(), { once: true });
