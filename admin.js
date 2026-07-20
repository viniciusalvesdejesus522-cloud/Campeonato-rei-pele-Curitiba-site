/* ============================================================
   Painel Administrativo - Balão flutuante
   Senha padrão: 1234 (será substituída por Firebase Auth)
   ============================================================ */

const ADMIN_PASSWORD = '1234';
const ADMIN_SESSION_KEY = 'reipele_admin_session';

function isLogged() { return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'ok'; }
function setLogged(v) {
  if (v) sessionStorage.setItem(ADMIN_SESSION_KEY, 'ok');
  else sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

function injectAdminUI() {
  if (document.getElementById('adminFab')) return;
  const fab = document.createElement('button');
  fab.id = 'adminFab';
  fab.className = 'admin-fab';
  fab.title = 'Painel administrativo';
  fab.innerHTML = '🔐';
  document.body.appendChild(fab);

  const balloon = document.createElement('div');
  balloon.id = 'adminBalloon';
  balloon.className = 'admin-balloon';
  balloon.innerHTML = `<div class="balloon-header"><h3 id="balloonTitle">🔐 Acesso admin</h3><button class="close" id="balloonClose">×</button></div><div id="balloonBody"></div>`;
  document.body.appendChild(balloon);

  const modal = document.createElement('div');
  modal.id = 'adminModal';
  modal.className = 'modal-backdrop';
  modal.innerHTML = `<div class="modal" id="modalBox"></div>`;
  document.body.appendChild(modal);

  fab.addEventListener('click', () => toggleBalloon());
  document.getElementById('balloonClose').addEventListener('click', closeBalloon);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeBalloon(); closeModal(); } });

  renderBalloonContent();
}

function toggleBalloon() {
  const b = document.getElementById('adminBalloon');
  if (b.classList.contains('open')) closeBalloon(); else openBalloon();
}
function openBalloon() { renderBalloonContent(); document.getElementById('adminBalloon').classList.add('open'); }
function closeBalloon() { document.getElementById('adminBalloon').classList.remove('open'); }

function renderBalloonContent() {
  const title = document.getElementById('balloonTitle');
  const body = document.getElementById('balloonBody');
  if (!isLogged()) {
    title.textContent = '🔐 Acesso admin';
    body.innerHTML = `
      <p style="color:var(--muted);font-size:.9rem;margin-bottom:14px;">Digite a senha para acessar o painel administrativo.</p>
      <form id="loginForm" class="form-grid">
        <input class="input" id="loginPass" type="password" placeholder="Senha" autocomplete="off" autofocus>
        <button class="btn btn-primary" type="submit">Entrar</button>
        <div class="result-msg" id="loginMsg"></div>
      </form>
      <p style="color:var(--muted);font-size:.75rem;margin-top:12px;text-align:center;opacity:.7;">
        Senha padrão: <strong style="color:var(--gold-2);">1234</strong>
      </p>`;
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const pass = document.getElementById('loginPass').value.trim();
      const msg = document.getElementById('loginMsg');
      msg.classList.remove('ok','err','show');
      if (pass === ADMIN_PASSWORD) {
        setLogged(true);
        msg.textContent = '✅ Acesso liberado!';
        msg.classList.add('ok','show');
        setTimeout(renderBalloonContent, 400);
      } else {
        msg.textContent = '❌ Senha incorreta.';
        msg.classList.add('err','show');
      }
    });
  } else {
    title.textContent = '⚙️ Painel administrativo';
    body.innerHTML = `
      <div class="balloon-menu">
        <button class="balloon-btn" data-action="teams"><span class="icon">🛡️</span>Times</button>
        <button class="balloon-btn" data-action="players"><span class="icon">👤</span>Jogadores</button>
        <button class="balloon-btn" data-action="referees"><span class="icon">🟨</span>Árbitros</button>
        <button class="balloon-btn" data-action="matches"><span class="icon">⚽</span>Jogos</button>
        <button class="balloon-btn" data-action="gallery"><span class="icon">📸</span>Galeria</button>
        <button class="balloon-btn" data-action="organizers"><span class="icon">🏢</span>Organização</button>
        <button class="balloon-btn" data-action="sponsors"><span class="icon">🤝</span>Patrocinadores</button>
        <button class="balloon-btn" data-action="prizes"><span class="icon">🥇</span>Premiação</button>
        <button class="balloon-btn" data-action="config"><span class="icon">⚙️</span>Config gerais</button>
        <button class="balloon-btn logout" data-action="logout"><span class="icon">🚪</span>Sair</button>
      </div>`;
    body.querySelectorAll('.balloon-btn').forEach(btn => {
      btn.addEventListener('click', () => handleAction(btn.dataset.action));
    });
  }
}

function handleAction(action) {
  switch(action) {
    case 'teams': openTeamsModal(); break;
    case 'players': openPlayersModal(); break;
    case 'referees': openRefereesModal(); break;
    case 'matches': openMatchesModal(); break;
    case 'gallery': openGalleryModal(); break;
    case 'organizers': openOrganizersModal(); break;
    case 'sponsors': openSponsorsModal(); break;
    case 'prizes': openPrizesModal(); break;
    case 'config': openConfigModal(); break;
    case 'logout': setLogged(false); renderBalloonContent(); break;
  }
}

function openModal(html) {
  document.getElementById('modalBox').innerHTML = html;
  document.getElementById('adminModal').classList.add('open');
  closeBalloon();
}
function closeModal() {
  document.getElementById('adminModal').classList.remove('open');
  document.getElementById('modalBox').innerHTML = '';
}

async function uploadToCloudinary(file, statusEl) {
  if (!file) return '';
  try {
    if (statusEl) statusEl.textContent = '☁️ Enviando para Cloudinary... 0%';
    const result = await Cloudinary.upload(file, (pct) => {
      if (statusEl) statusEl.textContent = `☁️ Enviando... ${pct}%`;
    });
    if (statusEl) statusEl.textContent = '✅ Upload concluído';
    return result.url;
  } catch (err) {
    console.error('Erro Cloudinary:', err);
    throw new Error('Falha no upload: ' + err.message);
  }
}
// Mantido para compatibilidade
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) { resolve(''); return; }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function withLoading(btn, fn) {
  const orig = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="loading"></span> Salvando...';
  try { await fn(); }
  finally { btn.disabled = false; btn.innerHTML = orig; }
}

function showMsg(id, text, ok) {
  const msg = document.getElementById(id);
  if (!msg) return;
  msg.textContent = text;
  msg.className = 'result-msg show ' + (ok ? 'ok' : 'err');
}

// ============ TIMES ============
function openTeamsModal() {
  const teams = DB.getTeams();
  openModal(`
    <div class="modal-header"><h3>🛡️ Gerenciar Times</h3><button class="close" onclick="closeModal()">×</button></div>
    <form id="teamForm" class="form-grid">
      <div class="form-row">
        <div><label>Nome do time *</label><input class="input" id="t-name" required></div>
        <div><label>Responsável</label><input class="input" id="t-resp"></div>
      </div>
      <div class="form-row">
        <div><label>Uniforme principal</label><input class="input" id="t-kit1"></div>
        <div><label>Uniforme reserva</label><input class="input" id="t-kit2"></div>
      </div>
      <div class="form-row">
        <div><label>Brasão (URL)</label><input class="input" id="t-crest-url" placeholder="https://..."></div>
        <div><label>Brasão (upload)</label><input class="input" id="t-crest-file" type="file" accept="image/*"></div>
      </div>
      <button class="btn btn-primary" type="submit" id="t-submit">➕ Adicionar time</button>
      <div class="result-msg" id="t-msg"></div>
    </form>
    <div class="divider"></div>
    <h4 style="font-family:'Montserrat',sans-serif;margin-bottom:10px;">Times (${teams.length})</h4>
    <div class="list-manage">
      ${teams.length === 0 ? '<div class="empty">Nenhum time.</div>' :
        teams.map(t => `
          <div class="list-manage-item">
            <div class="crest small">${t.crest ? `<img src="${t.crest}">` : escapeHTML(getInitials(t.name))}</div>
            <div class="info"><strong>${escapeHTML(t.name)}</strong><span>${escapeHTML(t.responsible||'-')}</span></div>
            <div class="actions"><button class="btn btn-danger btn-sm" onclick="removeTeam('${t.id}')">🗑️</button></div>
          </div>`).join('')}
    </div>`);

  document.getElementById('teamForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('t-submit');
    await withLoading(btn, async () => {
      const file = document.getElementById('t-crest-file').files[0];
      const urlCrest = document.getElementById('t-crest-url').value.trim();
      const crest = file ? await uploadToCloudinary(file) : urlCrest;
      try {
        await DB.addTeam({
          name: document.getElementById('t-name').value.trim(),
          responsible: document.getElementById('t-resp').value.trim(),
          kit1: document.getElementById('t-kit1').value.trim(),
          kit2: document.getElementById('t-kit2').value.trim(),
          crest: crest
        });
        showMsg('t-msg', '✅ Time adicionado!', true);
        setTimeout(openTeamsModal, 500);
      } catch (err) { showMsg('t-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}
window.removeTeam = async function(id) {
  if (confirm('Excluir este time? Todos os jogadores e jogos vinculados também serão removidos.')) {
    await DB.deleteTeam(id);
    openTeamsModal();
  }
};

// ============ JOGADORES ============
function openPlayersModal() {
  const players = DB.getPlayers();
  const teams = DB.getTeams();
  openModal(`
    <div class="modal-header"><h3>👤 Gerenciar Jogadores</h3><button class="close" onclick="closeModal()">×</button></div>
    <form id="playerForm" class="form-grid">
      <div class="form-row">
        <div><label>Nome *</label><input class="input" id="p-name" required></div>
        <div><label>Número da camisa</label><input class="input" id="p-num" type="number" min="1" max="99"></div>
      </div>
      <div class="form-row">
        <div><label>Posição *</label>
          <select class="select" id="p-pos" required>
            <option value="">Selecione...</option>
            <option>Goleiro</option><option>Zagueiro</option><option>Lateral</option>
            <option>Volante</option><option>Meia</option><option>Ponta</option><option>Atacante</option>
          </select>
        </div>
        <div><label>Equipe *</label>
          <select class="select" id="p-team" required>
            <option value="">Selecione...</option>
            ${teams.map(t => `<option value="${t.id}">${escapeHTML(t.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div><label>Foto (URL)</label><input class="input" id="p-photo-url"></div>
        <div><label>Foto (upload)</label><input class="input" id="p-photo-file" type="file" accept="image/*"></div>
      </div>
      <div class="form-row-3">
        <div><label>Gols</label><input class="input" id="p-goals" type="number" min="0" value="0"></div>
        <div><label>Assistências</label><input class="input" id="p-assists" type="number" min="0" value="0"></div>
        <div><label>Jogos</label><input class="input" id="p-matches" type="number" min="0" value="0"></div>
      </div>
      <div class="form-row">
        <div><label>🟨 Amarelos</label><input class="input" id="p-yellow" type="number" min="0" value="0"></div>
        <div><label>🟥 Vermelhos</label><input class="input" id="p-red" type="number" min="0" value="0"></div>
      </div>
      <button class="btn btn-primary" type="submit" id="p-submit">➕ Adicionar jogador</button>
      <div class="result-msg" id="p-msg"></div>
    </form>
    <div class="divider"></div>
    <h4 style="font-family:'Montserrat',sans-serif;margin-bottom:10px;">Jogadores (${players.length})</h4>
    <div class="list-manage">
      ${players.length === 0 ? '<div class="empty">Nenhum jogador.</div>' :
        players.map(p => {
          const t = DB.getTeam(p.teamId);
          return `<div class="list-manage-item">
            <div class="crest small">${p.photo ? `<img src="${p.photo}">` : '👤'}</div>
            <div class="info"><strong>#${p.number||'?'} ${escapeHTML(p.name)}</strong><span>${escapeHTML(p.position)} • ${escapeHTML(t?.name||'-')}</span></div>
            <div class="actions"><button class="btn btn-danger btn-sm" onclick="removePlayer('${p.id}')">🗑️</button></div>
          </div>`;
        }).join('')}
    </div>`);

  document.getElementById('playerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('p-submit');
    await withLoading(btn, async () => {
      const file = document.getElementById('p-photo-file').files[0];
      const urlPhoto = document.getElementById('p-photo-url').value.trim();
      const photo = file ? await uploadToCloudinary(file) : urlPhoto;
      try {
        await DB.addPlayer({
          name: document.getElementById('p-name').value.trim(),
          number: +document.getElementById('p-num').value || 0,
          position: document.getElementById('p-pos').value,
          teamId: document.getElementById('p-team').value,
          photo,
          goals: +document.getElementById('p-goals').value || 0,
          assists: +document.getElementById('p-assists').value || 0,
          yellow: +document.getElementById('p-yellow').value || 0,
          red: +document.getElementById('p-red').value || 0,
          matches: +document.getElementById('p-matches').value || 0
        });
        showMsg('p-msg', '✅ Jogador adicionado!', true);
        setTimeout(openPlayersModal, 500);
      } catch (err) { showMsg('p-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}
window.removePlayer = async function(id) {
  if (confirm('Excluir?')) { await DB.deletePlayer(id); openPlayersModal(); }
};

// ============ ÁRBITROS ============
function openRefereesModal() {
  const refs = DB.getReferees();
  openModal(`
    <div class="modal-header"><h3>🟨 Gerenciar Árbitros</h3><button class="close" onclick="closeModal()">×</button></div>
    <form id="refForm" class="form-grid">
      <div class="form-row">
        <div><label>Nome *</label><input class="input" id="r-name" required></div>
        <div><label>Foto (URL)</label><input class="input" id="r-photo-url"></div>
      </div>
      <div><label>Foto (upload)</label><input class="input" id="r-photo-file" type="file" accept="image/*"></div>
      <div><label>Descrição / observações</label><textarea class="textarea" id="r-desc"></textarea></div>
      <div class="form-row-3">
        <div><label>Jogos</label><input class="input" id="r-matches" type="number" min="0" value="0"></div>
        <div><label>🟨</label><input class="input" id="r-yellow" type="number" min="0" value="0"></div>
        <div><label>🟥</label><input class="input" id="r-red" type="number" min="0" value="0"></div>
      </div>
      <button class="btn btn-primary" type="submit" id="r-submit">➕ Adicionar árbitro</button>
      <div class="result-msg" id="r-msg"></div>
    </form>
    <div class="divider"></div>
    <h4 style="font-family:'Montserrat',sans-serif;margin-bottom:10px;">Árbitros (${refs.length})</h4>
    <div class="list-manage">
      ${refs.length === 0 ? '<div class="empty">Nenhum árbitro.</div>' :
        refs.map(r => `<div class="list-manage-item">
          <div class="crest small">${r.photo ? `<img src="${r.photo}">` : '🟨'}</div>
          <div class="info"><strong>${escapeHTML(r.name)}</strong><span>${r.matches} jogos • ${r.yellow}🟨 ${r.red}🟥</span></div>
          <div class="actions"><button class="btn btn-danger btn-sm" onclick="removeReferee('${r.id}')">🗑️</button></div>
        </div>`).join('')}
    </div>`);

  document.getElementById('refForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('r-submit');
    await withLoading(btn, async () => {
      const file = document.getElementById('r-photo-file').files[0];
      const urlPhoto = document.getElementById('r-photo-url').value.trim();
      const photo = file ? await uploadToCloudinary(file) : urlPhoto;
      try {
        await DB.addReferee({
          name: document.getElementById('r-name').value.trim(),
          description: document.getElementById('r-desc').value.trim(),
          photo,
          matches: +document.getElementById('r-matches').value || 0,
          yellow: +document.getElementById('r-yellow').value || 0,
          red: +document.getElementById('r-red').value || 0
        });
        showMsg('r-msg', '✅ Árbitro adicionado!', true);
        setTimeout(openRefereesModal, 500);
      } catch (err) { showMsg('r-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}
window.removeReferee = async function(id) {
  if (confirm('Excluir?')) { await DB.deleteReferee(id); openRefereesModal(); }
};

// ============ JOGOS ============
function openMatchesModal() {
  const matches = DB.getMatches();
  const teams = DB.getTeams();
  const refs = DB.getReferees();
  openModal(`
    <div class="modal-header"><h3>⚽ Gerenciar Jogos</h3><button class="close" onclick="closeModal()">×</button></div>
    <p style="color:var(--muted);font-size:.88rem;margin-bottom:10px;">Ao cadastrar um jogo com uma data específica, ele aparecerá automaticamente no calendário e na tela inicial.</p>
    <form id="matchForm" class="form-grid">
      <div class="form-row-3">
        <div><label>Rodada *</label><input class="input" id="m-round" type="number" min="1" value="1" required></div>
        <div><label>Data *</label><input class="input" id="m-date" type="date" required></div>
        <div><label>Horário *</label><input class="input" id="m-time" type="time" required value="09:00"></div>
      </div>
      <div class="form-row">
        <div><label>Time mandante *</label>
          <select class="select" id="m-home" required>
            <option value="">Selecione...</option>
            ${teams.map(t => `<option value="${t.id}">${escapeHTML(t.name)}</option>`).join('')}
          </select>
        </div>
        <div><label>Time visitante *</label>
          <select class="select" id="m-away" required>
            <option value="">Selecione...</option>
            ${teams.map(t => `<option value="${t.id}">${escapeHTML(t.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div><label>Campo</label><input class="input" id="m-field" value="Campo Principal"></div>
        <div><label>Árbitro</label>
          <select class="select" id="m-ref">
            <option value="">A definir</option>
            ${refs.map(r => `<option value="${r.id}">${escapeHTML(r.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row-3">
        <div><label>Placar mandante</label><input class="input" id="m-hs" type="number" min="0"></div>
        <div><label>Placar visitante</label><input class="input" id="m-as" type="number" min="0"></div>
        <div><label>Status</label>
          <select class="select" id="m-status">
            <option value="agendado">Agendado</option>
            <option value="encerrado">Encerrado</option>
          </select>
        </div>
      </div>
      <button class="btn btn-primary" type="submit" id="m-submit">➕ Adicionar jogo</button>
      <div class="result-msg" id="m-msg"></div>
    </form>
    <div class="divider"></div>
    <h4 style="font-family:'Montserrat',sans-serif;margin-bottom:10px;">Jogos (${matches.length})</h4>
    <div class="list-manage">
      ${matches.length === 0 ? '<div class="empty">Nenhum jogo cadastrado.</div>' :
        matches.map(m => {
          const h = DB.getTeam(m.homeId), a = DB.getTeam(m.awayId);
          const score = m.status === 'encerrado' && m.homeScore != null
            ? `<strong style="color:var(--gold-2)">${m.homeScore} × ${m.awayScore}</strong>`
            : '<span style="color:var(--muted)">agendado</span>';
          return `<div class="list-manage-item">
            <div class="info"><strong>R${m.round}: ${escapeHTML(h?.name||'?')} ${score} ${escapeHTML(a?.name||'?')}</strong><span>${DB.formatDate(m.date)} (${DB.weekdayFromDate(m.date)}) ${m.time}</span></div>
            <div class="actions"><button class="btn btn-danger btn-sm" onclick="removeMatch('${m.id}')">🗑️</button></div>
          </div>`;
        }).join('')}
    </div>`);

  document.getElementById('matchForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('m-submit');
    const homeId = document.getElementById('m-home').value;
    const awayId = document.getElementById('m-away').value;
    if (homeId === awayId) { alert('Times não podem ser iguais.'); return; }
    await withLoading(btn, async () => {
      try {
        await DB.addMatch({
          round: +document.getElementById('m-round').value,
          date: document.getElementById('m-date').value,
          time: document.getElementById('m-time').value,
          field: document.getElementById('m-field').value.trim() || 'Campo Principal',
          homeId, awayId,
          refereeId: document.getElementById('m-ref').value,
          homeScore: document.getElementById('m-hs').value,
          awayScore: document.getElementById('m-as').value,
          status: document.getElementById('m-status').value
        });
        showMsg('m-msg', '✅ Jogo adicionado! A tela inicial e página de jogos vão exibi-lo automaticamente.', true);
        setTimeout(openMatchesModal, 700);
      } catch (err) { showMsg('m-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}
window.removeMatch = async function(id) {
  if (confirm('Excluir?')) { await DB.deleteMatch(id); openMatchesModal(); }
};

// ============ GALERIA ============
function openGalleryModal() {
  const items = DB.getGallery();
  openModal(`
    <div class="modal-header"><h3>📸 Gerenciar Galeria</h3><button class="close" onclick="closeModal()">×</button></div>
    <form id="galForm" class="form-grid">
      <div class="form-row">
        <div><label>Título *</label><input class="input" id="g-title" required></div>
        <div><label>Categoria</label>
          <select class="select" id="g-cat">
            <option value="rodada-1">Rodada 1</option><option value="rodada-2">Rodada 2</option>
            <option value="rodada-3">Rodada 3</option><option value="fase-grupos">Fase de grupos</option>
            <option value="mata-mata">Mata-mata</option><option value="final">Final</option>
            <option value="destaques">Destaques</option><option value="bastidores">Bastidores</option>
            <option value="premiacao">Premiação</option>
          </select>
        </div>
      </div>
      <div><label>Descrição</label><textarea class="textarea" id="g-desc"></textarea></div>
      <div class="form-row">
        <div><label>Tipo *</label>
          <select class="select" id="g-type">
            <option value="image">Imagem</option>
            <option value="video">Vídeo (URL YouTube ou MP4)</option>
          </select>
        </div>
        <div><label>URL da mídia</label><input class="input" id="g-url" placeholder="https://..."></div>
      </div>
      <div><label>Upload (opcional)</label><input class="input" id="g-file" type="file" accept="image/*,video/*"></div>
      <button class="btn btn-primary" type="submit" id="g-submit">➕ Adicionar</button>
      <div class="result-msg" id="g-msg"></div>
    </form>
    <div class="divider"></div>
    <h4 style="font-family:'Montserrat',sans-serif;margin-bottom:10px;">Itens (${items.length})</h4>
    <div class="list-manage">
      ${items.length === 0 ? '<div class="empty">Galeria vazia.</div>' :
        items.map(g => `<div class="list-manage-item">
          <div class="crest small">${g.type === 'video' ? '🎥' : '📷'}</div>
          <div class="info"><strong>${escapeHTML(g.title)}</strong><span>${escapeHTML(g.category)} • ${g.type}</span></div>
          <div class="actions"><button class="btn btn-danger btn-sm" onclick="removeGallery('${g.id}')">🗑️</button></div>
        </div>`).join('')}
    </div>`);

  document.getElementById('galForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('g-submit');
    await withLoading(btn, async () => {
      const file = document.getElementById('g-file').files[0];
      let url = document.getElementById('g-url').value.trim();
      if (file) url = await uploadToCloudinary(file);
      try {
        await DB.addGalleryItem({
          title: document.getElementById('g-title').value.trim(),
          description: document.getElementById('g-desc').value.trim(),
          category: document.getElementById('g-cat').value,
          type: document.getElementById('g-type').value,
          url
        });
        showMsg('g-msg', '✅ Mídia adicionada!', true);
        setTimeout(openGalleryModal, 500);
      } catch (err) { showMsg('g-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}
window.removeGallery = async function(id) {
  if (confirm('Excluir?')) { await DB.deleteGalleryItem(id); openGalleryModal(); }
};

// ============ ORGANIZADORES ============
function openOrganizersModal() {
  const list = DB.getOrganizers();
  openModal(`
    <div class="modal-header"><h3>🏢 Organização</h3><button class="close" onclick="closeModal()">×</button></div>
    <form id="orgForm" class="form-grid">
      <div class="form-row">
        <div><label>Nome *</label><input class="input" id="o-name" required></div>
        <div><label>Cargo</label><input class="input" id="o-role"></div>
      </div>
      <div><label>Descrição</label><textarea class="textarea" id="o-desc"></textarea></div>
      <div class="form-row">
        <div><label>Foto (URL)</label><input class="input" id="o-photo-url"></div>
        <div><label>Foto (upload)</label><input class="input" id="o-photo-file" type="file" accept="image/*"></div>
      </div>
      <button class="btn btn-primary" type="submit" id="o-submit">➕ Adicionar</button>
      <div class="result-msg" id="o-msg"></div>
    </form>
    <div class="divider"></div>
    <h4 style="font-family:'Montserrat',sans-serif;margin-bottom:10px;">Cadastrados (${list.length})</h4>
    <div class="list-manage">
      ${list.length === 0 ? '<div class="empty">Nenhum.</div>' :
        list.map(o => `<div class="list-manage-item">
          <div class="crest small">${o.photo ? `<img src="${o.photo}">` : escapeHTML(getInitials(o.name))}</div>
          <div class="info"><strong>${escapeHTML(o.name)}</strong><span>${escapeHTML(o.role||'-')}</span></div>
          <div class="actions"><button class="btn btn-danger btn-sm" onclick="removeOrg('${o.id}')">🗑️</button></div>
        </div>`).join('')}
    </div>`);

  document.getElementById('orgForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('o-submit');
    await withLoading(btn, async () => {
      const file = document.getElementById('o-photo-file').files[0];
      const url = document.getElementById('o-photo-url').value.trim();
      const photo = file ? await uploadToCloudinary(file) : url;
      try {
        await DB.addOrganizer({
          name: document.getElementById('o-name').value.trim(),
          role: document.getElementById('o-role').value.trim(),
          description: document.getElementById('o-desc').value.trim(),
          photo
        });
        showMsg('o-msg', '✅ Adicionado!', true);
        setTimeout(openOrganizersModal, 500);
      } catch (err) { showMsg('o-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}
window.removeOrg = async function(id) {
  if (confirm('Excluir?')) { await DB.deleteOrganizer(id); openOrganizersModal(); }
};

// ============ PATROCINADORES ============
function openSponsorsModal() {
  const list = DB.getSponsors();
  openModal(`
    <div class="modal-header"><h3>🤝 Patrocinadores</h3><button class="close" onclick="closeModal()">×</button></div>
    <form id="spForm" class="form-grid">
      <div class="form-row">
        <div><label>Nome *</label><input class="input" id="s-name" required></div>
        <div><label>Link (URL)</label><input class="input" id="s-url"></div>
      </div>
      <div><label>Descrição</label><textarea class="textarea" id="s-desc"></textarea></div>
      <div class="form-row">
        <div><label>Logo (URL)</label><input class="input" id="s-logo-url"></div>
        <div><label>Logo (upload)</label><input class="input" id="s-logo-file" type="file" accept="image/*"></div>
      </div>
      <button class="btn btn-primary" type="submit" id="s-submit">➕ Adicionar</button>
      <div class="result-msg" id="s-msg"></div>
    </form>
    <div class="divider"></div>
    <h4 style="font-family:'Montserrat',sans-serif;margin-bottom:10px;">Cadastrados (${list.length})</h4>
    <div class="list-manage">
      ${list.length === 0 ? '<div class="empty">Nenhum.</div>' :
        list.map(s => `<div class="list-manage-item">
          <div class="crest small">${s.logo ? `<img src="${s.logo}">` : '🤝'}</div>
          <div class="info"><strong>${escapeHTML(s.name)}</strong><span>${escapeHTML(s.description||'-')}</span></div>
          <div class="actions"><button class="btn btn-danger btn-sm" onclick="removeSp('${s.id}')">🗑️</button></div>
        </div>`).join('')}
    </div>`);

  document.getElementById('spForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('s-submit');
    await withLoading(btn, async () => {
      const file = document.getElementById('s-logo-file').files[0];
      const url = document.getElementById('s-logo-url').value.trim();
      const logo = file ? await uploadToCloudinary(file) : url;
      try {
        await DB.addSponsor({
          name: document.getElementById('s-name').value.trim(),
          url: document.getElementById('s-url').value.trim(),
          description: document.getElementById('s-desc').value.trim(),
          logo
        });
        showMsg('s-msg', '✅ Adicionado!', true);
        setTimeout(openSponsorsModal, 500);
      } catch (err) { showMsg('s-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}
window.removeSp = async function(id) {
  if (confirm('Excluir?')) { await DB.deleteSponsor(id); openSponsorsModal(); }
};

// ============ PREMIAÇÃO (editável) ============
function openPrizesModal() {
  const cfg = DB.getConfig();
  const p1 = cfg.prize1 || {}, p2 = cfg.prize2 || {}, p3 = cfg.prize3 || {};
  openModal(`
    <div class="modal-header"><h3>🥇 Editar Premiação</h3><button class="close" onclick="closeModal()">×</button></div>
    <p style="color:var(--muted);font-size:.88rem;margin-bottom:14px;">Edite os prêmios de 1º, 2º e 3º lugar. As alterações aparecem imediatamente na página de Premiação.</p>
    <form id="prizeForm" class="form-grid">
      <fieldset style="border:1px solid rgba(212,175,55,.3);border-radius:14px;padding:16px;">
        <legend style="padding:0 8px;color:var(--gold-2);font-family:'Montserrat',sans-serif;">🥇 1º Lugar</legend>
        <div class="form-row">
          <div><label>Título</label><input class="input" id="pz1-title" value="${escapeHTML(p1.title||'1º Lugar')}"></div>
          <div><label>Valor (R$)</label><input class="input" id="pz1-amount" type="number" min="0" step="0.01" value="${p1.amount||0}"></div>
        </div>
        <div><label>Extras (um por linha)</label><textarea class="textarea" id="pz1-extras">${escapeHTML((p1.extras||[]).join('\n'))}</textarea></div>
      </fieldset>
      <fieldset style="border:1px solid rgba(199,199,199,.25);border-radius:14px;padding:16px;">
        <legend style="padding:0 8px;color:#e5e5e5;font-family:'Montserrat',sans-serif;">🥈 2º Lugar</legend>
        <div class="form-row">
          <div><label>Título</label><input class="input" id="pz2-title" value="${escapeHTML(p2.title||'2º Lugar')}"></div>
          <div><label>Valor (R$)</label><input class="input" id="pz2-amount" type="number" min="0" step="0.01" value="${p2.amount||0}"></div>
        </div>
        <div><label>Extras (um por linha)</label><textarea class="textarea" id="pz2-extras">${escapeHTML((p2.extras||[]).join('\n'))}</textarea></div>
      </fieldset>
      <fieldset style="border:1px solid rgba(177,112,56,.30);border-radius:14px;padding:16px;">
        <legend style="padding:0 8px;color:#d59456;font-family:'Montserrat',sans-serif;">🥉 3º Lugar</legend>
        <div class="form-row">
          <div><label>Título</label><input class="input" id="pz3-title" value="${escapeHTML(p3.title||'3º Lugar')}"></div>
          <div><label>Valor (R$)</label><input class="input" id="pz3-amount" type="number" min="0" step="0.01" value="${p3.amount||0}"></div>
        </div>
        <div><label>Extras (um por linha)</label><textarea class="textarea" id="pz3-extras">${escapeHTML((p3.extras||[]).join('\n'))}</textarea></div>
      </fieldset>
      <button class="btn btn-primary" type="submit" id="pz-submit">💾 Salvar premiação</button>
      <div class="result-msg" id="pz-msg"></div>
    </form>`);

  document.getElementById('prizeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('pz-submit');
    await withLoading(btn, async () => {
      try {
        await DB.updateConfig({
          prize1: {
            title: document.getElementById('pz1-title').value.trim(),
            amount: +document.getElementById('pz1-amount').value || 0,
            extras: document.getElementById('pz1-extras').value.split('\n').map(s=>s.trim()).filter(Boolean)
          },
          prize2: {
            title: document.getElementById('pz2-title').value.trim(),
            amount: +document.getElementById('pz2-amount').value || 0,
            extras: document.getElementById('pz2-extras').value.split('\n').map(s=>s.trim()).filter(Boolean)
          },
          prize3: {
            title: document.getElementById('pz3-title').value.trim(),
            amount: +document.getElementById('pz3-amount').value || 0,
            extras: document.getElementById('pz3-extras').value.split('\n').map(s=>s.trim()).filter(Boolean)
          }
        });
        showMsg('pz-msg', '✅ Premiação salva!', true);
      } catch (err) { showMsg('pz-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}

// ============ CONFIG GERAIS ============
function openConfigModal() {
  const c = DB.getConfig();
  openModal(`
    <div class="modal-header"><h3>⚙️ Configurações gerais</h3><button class="close" onclick="closeModal()">×</button></div>
    <p style="color:var(--muted);font-size:.88rem;margin-bottom:14px;">Edite datas oficiais, taxas, organização e endereço do campeonato.</p>
    <form id="cfgForm" class="form-grid">
      <div class="form-row">
        <div><label>Data de início *</label><input class="input" id="c-start" type="date" value="${c.startDate||''}"></div>
        <div><label>Congresso arbitral *</label><input class="input" id="c-congress" type="date" value="${c.congressDate||''}"></div>
      </div>
      <div class="form-row">
        <div><label>Taxa de inscrição (R$)</label><input class="input" id="c-reg" type="number" min="0" step="0.01" value="${c.registrationFee||0}"></div>
        <div><label>Taxa de arbitragem (R$)</label><input class="input" id="c-ref" type="number" min="0" step="0.01" value="${c.refereeFee||0}"></div>
      </div>
      <div class="form-row">
        <div><label>Total de equipes</label><input class="input" id="c-teams" type="number" min="1" value="${c.totalTeams||16}"></div>
        <div><label>Organização</label><input class="input" id="c-org" value="${escapeHTML(c.organization||'')}"></div>
      </div>
      <div><label>Slogan</label><input class="input" id="c-slogan" value="${escapeHTML(c.slogan||'')}"></div>
      <div><label>Endereço completo</label><input class="input" id="c-addr" value="${escapeHTML(c.address||'')}"></div>
      <div><label>WhatsApp (só números, com DDI+DDD)</label><input class="input" id="c-wa" value="${escapeHTML(c.whatsapp||'')}" placeholder="5541999999999"></div>
      <button class="btn btn-primary" type="submit" id="cfg-submit">💾 Salvar configurações</button>
      <div class="result-msg" id="cfg-msg"></div>
    </form>`);

  document.getElementById('cfgForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('cfg-submit');
    await withLoading(btn, async () => {
      try {
        await DB.updateConfig({
          startDate: document.getElementById('c-start').value,
          congressDate: document.getElementById('c-congress').value,
          registrationFee: +document.getElementById('c-reg').value || 0,
          refereeFee: +document.getElementById('c-ref').value || 0,
          totalTeams: +document.getElementById('c-teams').value || 16,
          organization: document.getElementById('c-org').value.trim(),
          slogan: document.getElementById('c-slogan').value.trim(),
          address: document.getElementById('c-addr').value.trim(),
          whatsapp: document.getElementById('c-wa').value.trim()
        });
        showMsg('cfg-msg', '✅ Configurações salvas!', true);
      } catch (err) { showMsg('cfg-msg', '❌ Erro: ' + err.message, false); }
    });
  });
}

// ============ UTIL ============
function escapeHTML(str) {
  if (str == null) return '';
  return String(str).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}
window.escapeHTML = escapeHTML;
window.getInitials = getInitials;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectAdminUI);
} else {
  injectAdminUI();
}
