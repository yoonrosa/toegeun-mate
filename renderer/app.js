// 퇴근메이트: 설정, 퇴근 상태 계산, 친구 연결(Supabase Realtime), 친구 창 UI
(async function () {
  const api = window.api;
  const stage = document.getElementById('stage');
  const panel = document.getElementById('panel');
  const CFG = window.TGM_CONFIG || {};
  const ONLINE_READY = !!(CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase);

  // ---------- 유틸 ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => new Date().toLocaleDateString('sv');
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const fmt = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  const parseTime = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const dur = (m) => (m >= 60 ? Math.floor(m / 60) + '시간 ' : '') + (m % 60) + '분';
  const ROOM_WORDS = ['PEACH', 'MANGO', 'TOFU', 'BEAN', 'LATTE', 'MOCHI', 'COCOA', 'HONEY'];
  const newRoomCode = () => pick(ROOM_WORDS) + '-' + String(Math.floor(Math.random() * 90) + 10);
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

  function statusOf(off, ot, t) {
    if (t >= 720 && t < 780) return 'lunch';
    if (t < off) return 'work';
    return ot ? 'ot' : 'off';
  }
  const STATUS_LABEL = { work: '근무 중', lunch: '점심', off: '퇴근', ot: '야근 중' };

  // ---------- 설정 ----------
  let S = await api.getSettings();
  const firstRun = !S;
  if (!S) S = { name: '', kind: 'potato', off: 1080, room: newRoomCode(), autostart: true, clientId: uuid() };
  const otToday = () => S.otDate === today();

  // ---------- 가만히 있기 ----------
  async function setCalm(on, fromTray) {
    S.calm = !!on;
    Pet.calm = S.calm;
    if (S.saved) await api.saveSettings(S);
    if (!fromTray) api.setTrayCalm(S.calm);
    const all = [me, ...[...friends.values()].map((f) => f.pet)];
    for (const p of all) p.timer = 0;
    me.say(S.calm ? '조용히 있을게요' : '산책 가요~', 1800);
    if (panelMode === 'friends') renderFriendsPanel();
  }
  Pet.calm = !!S.calm;
  api.setTrayCalm(Pet.calm);

  // ---------- 내 펫 ----------
  const me = new Pet(stage, { id: 'me', name: S.name || '나', kind: S.kind, isMe: true });
  me.onClick = (p) => p.say(pick(LINES.click), 1800);
  me.onDoubleClick = () => openPanel('friends');
  me.sprite.addEventListener('contextmenu', (e) => { e.preventDefault(); setCalm(!Pet.calm); });
  const friends = new Map(); // clientId -> { pet, name, kind, off, ot }

  // 트레이 아이콘을 내 캐릭터로
  async function refreshTray() { api.setTrayIcon(await petPNG(S.kind, 32)); }
  refreshTray();

  // ---------- 마우스: 펫/패널 위에서만 클릭 받기 ----------
  let ignoring = true;
  function setIgnore(want) {
    if (want === ignoring) return;
    ignoring = want;
    api.setIgnore(want);
  }
  window.addEventListener('mousemove', (e) => {
    if (Pet.dragging) { setIgnore(false); return; }
    const t = document.elementFromPoint(e.clientX, e.clientY);
    setIgnore(!(t && t.closest('.sprite, .panel')));
  });

  // ---------- 상태 ----------
  function lineFor(pet, status, off) {
    const t = nowMin();
    if (status === 'work' && off - t <= 30 && off - t > 0) return pick(LINES.pre).replace('{n}', off - t);
    if (status === 'off' && pet.isMe) return pick(LINES.stillHere);
    return pick(LINES[status]);
  }

  // 펫 머리 위 이름표: 이름 + 퇴근까지 남은 시간 (나·친구 공통)
  function tagText(nm, s, off, isMe) {
    const t = nowMin();
    if (s === 'work') return nm + ' · 퇴근까지 ' + dur(off - t);
    if (s === 'lunch') return nm + ' · 점심시간';
    if (s === 'ot') return nm + ' · 야근 ' + dur(Math.max(0, t - off)) + '째';
    return nm + (isMe ? ' · 퇴근 시간 지났어요' : ' · 퇴근');
  }
  const myTag = () => tagText(S.name || '나', me.status, S.off, true);

  let statusesReady = false;
  function updateStatuses() {
    const t = nowMin();
    const ms = statusOf(S.off, otToday(), t);
    if (statusesReady && ms !== me.status) {
      if (ms === 'off') { me.cheer(4000); me.say('퇴근이다~~', 4000); }
      else me.say(lineFor(me, ms, S.off), 3000);
      me.timer = 0.1;
    }
    me.status = ms;
    me.setTag(myTag());

    for (const f of friends.values()) {
      const fs = statusOf(f.off, f.ot, t);
      if (f.pet.status !== fs && f.statusKnown) {
        if (fs === 'off') { f.pet.cheer(3000); f.pet.say('퇴근이다~', 3000); addLog(f.name + ' 님이 퇴근했어요'); }
        else if (fs === 'ot') { f.pet.say('야근이다…', 3000); addLog(f.name + ' 님이 야근을 시작했어요'); }
        else f.pet.say(lineFor(f.pet, fs, f.off), 3000);
        f.pet.timer = 0.1;
      }
      f.pet.status = fs;
      f.statusKnown = true;
      f.pet.setTag(f.busy ? f.name + ' · 회의 중' : tagText(f.name, fs, f.off, false));
    }
    statusesReady = true;
    if (panelMode === 'friends') refreshFriendsPanel();
  }

  // ---------- 친구 연결 ----------
  // 숨김(회의 중) 상태: 친구들 화면에 '회의 중'으로 보이고, 그동안 온 찌르기·한마디는 세어 둠
  let busy = false;
  let missed = { poke: 0, msg: 0 };
  const clip = (s, n) => Array.from(String(s)).slice(0, n).join('');

  let client = null, channel = null, conn = ONLINE_READY ? 'connecting' : 'solo', initialSynced = false;

  function connect() {
    if (!ONLINE_READY || !S.room) return;
    if (!client) client = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
    if (channel) { client.removeChannel(channel); channel = null; }
    for (const f of friends.values()) f.pet.remove();
    friends.clear();
    initialSynced = false;
    conn = 'connecting';
    channel = client.channel('tgm:' + S.room.toUpperCase(), {
      config: { presence: { key: S.clientId }, broadcast: { self: false } },
    });
    channel
      .on('presence', { event: 'sync' }, syncFriends)
      .on('broadcast', { event: 'poke' }, ({ payload }) => onPoke(payload))
      .on('broadcast', { event: 'msg' }, ({ payload }) => onMsg(payload))
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') { conn = 'online'; track(); }
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') conn = 'error';
        else if (status === 'CLOSED') conn = 'connecting';
        if (panelMode === 'friends') refreshFriendsPanel();
      });
  }

  function track() {
    if (channel && conn === 'online') channel.track({ name: S.name || '나', kind: S.kind, off: S.off, ot: otToday(), busy });
  }

  function syncFriends() {
    const state = channel.presenceState();
    const seen = new Set();
    for (const [key, metas] of Object.entries(state)) {
      if (key === S.clientId || !metas.length) continue;
      const m = metas[metas.length - 1];
      const name = String(m.name || '친구').slice(0, 8);
      const kind = BODIES[m.kind] ? m.kind : 'potato';
      seen.add(key);
      let f = friends.get(key);
      if (!f) {
        const pet = new Pet(stage, { id: key, name, kind });
        pet.onClick = (p) => p.say(pick(LINES.click), 1800);
        f = { pet, statusKnown: false };
        friends.set(key, f);
        pet.say(pick(LINES.hello), 2500);
        if (initialSynced) addLog(name + ' 님이 들어왔어요');
      }
      f.name = name;
      f.kind = kind;
      f.off = Number(m.off) || 1080;
      f.ot = !!m.ot;
      const nowBusy = !!m.busy;
      if (f.busy !== undefined && f.busy !== nowBusy) {
        addLog(name + (nowBusy ? ' 님이 회의 중이에요' : ' 님 회의가 끝났어요'));
        if (!nowBusy) f.pet.say('회의 끝~', 2200);
      }
      f.busy = nowBusy;
      f.pet.busy = nowBusy;
      f.pet.timer = 0;
      f.pet.name = name;
      f.pet.setKind(kind);
    }
    for (const [key, f] of friends) {
      if (!seen.has(key)) {
        f.pet.remove();
        friends.delete(key);
        addLog(f.name + ' 님이 나갔어요');
      }
    }
    initialSynced = true;
    updateStatuses();
  }

  function targetPet(id) { return id === S.clientId ? me : friends.get(id)?.pet; }
  function nameOf(id) { return id === S.clientId ? '나' : (friends.get(id)?.name || '친구'); }

  // 말풍선은 '말한 사람' 펫 위에 떠요. 보낸 펫이 받는 펫 옆으로 달려가서 말하고, 받는 펫은 놀라서 뛰어요.
  // 화면에 따라 받는 사람 표시: 내가 받으면 '나에게', 아니면 'OO 님에게'
  const toLabel = (id) => (id === S.clientId ? '나에게' : nameOf(id) + ' 님에게');

  function deliver(fromPet, toPet, line, label, reaction) {
    const run = () => {
      if (fromPet) fromPet.say(line, 4500, label);
      if (toPet) {
        toPet.cheer(1300);
        if (reaction) setTimeout(() => toPet.say(reaction, 2200), 900);
      }
    };
    if (fromPet && toPet && fromPet !== toPet) fromPet.goTo(toPet.x + (fromPet.x < toPet.x ? -62 : 62), run);
    else run();
  }

  function onPoke(p) {
    const toPet = targetPet(p.to);
    const fromPet = targetPet(p.from);
    const from = String(p.fromName || '친구').slice(0, 8);
    if (!toPet && !fromPet) return;
    if (p.to === S.clientId && busy) missed.poke++;
    deliver(fromPet, toPet, '콕', toLabel(p.to), '앗, 찔렸다');
    addLog(p.to === S.clientId ? from + ' 님이 나를 찔렀어요' : from + ' 님이 ' + nameOf(p.to) + ' 님을 찔렀어요');
  }

  function onMsg(p) {
    const toPet = targetPet(p.to);
    const fromPet = targetPet(p.from);
    const from = String(p.fromName || '친구').slice(0, 8);
    const text = clip(p.text || '', 20);
    if (!text || (!toPet && !fromPet)) return;
    if (p.to === S.clientId && busy) missed.msg++;
    deliver(fromPet, toPet, text, toLabel(p.to));
    addLog(from + ' → ' + (p.to === S.clientId ? '나' : nameOf(p.to)) + ': "' + text + '"');
  }

  function sendPoke(id) {
    const f = friends.get(id);
    if (!f) return;
    deliver(me, f.pet, '콕', f.name + ' 님에게', f.busy ? '회의 중이에요…' : '앗, 찔렸다');
    addLog(f.name + ' 님을 찔렀어요' + (f.busy ? ' (회의 중)' : ''));
    channel?.send({ type: 'broadcast', event: 'poke', payload: { from: S.clientId, fromName: S.name, to: id } });
  }

  function sendMsg(id, text) {
    const f = friends.get(id);
    text = clip(text.trim(), 20);
    if (!f || !text) return;
    deliver(me, f.pet, text, f.name + ' 님에게');
    addLog(f.name + ' 님에게: "' + text + '"' + (f.busy ? ' (회의 중)' : ''));
    channel?.send({ type: 'broadcast', event: 'msg', payload: { from: S.clientId, fromName: S.name, to: id, text } });
  }

  // ---------- 소식 ----------
  const logItems = [];
  function addLog(text) {
    logItems.unshift({ t: fmt(nowMin()), text });
    if (logItems.length > 8) logItems.pop();
    if (panelMode === 'friends') refreshFriendsPanel();
  }

  // ---------- 패널 ----------
  let panelMode = null; // 'friends' | 'settings' | null

  function openPanel(mode) {
    panelMode = mode;
    panel.hidden = false;
    if (mode === 'friends') renderFriendsPanel();
    else renderSettingsPanel();
  }
  function closePanel() {
    panelMode = null;
    panel.hidden = true;
    panel.innerHTML = '';
    setIgnore(true);
  }

  function renderFriendsPanel() {
    const connText = { online: '연결됨', connecting: '연결 중', error: '연결 안 됨', solo: '혼자 모드' }[conn];
    panel.innerHTML =
      '<h2>친구 창<span class="sub"><span class="dot" id="pDot"></span><span id="pConn"></span></span></h2>' +
      '<div class="row meline" style="border-bottom:1px solid var(--line)">방 코드 <b id="pRoom"></b><button id="pCopy">복사</button></div>' +
      '<div class="row meline"><span id="pMe"></span><label><input type="checkbox" id="pOT"> 오늘 야근해요</label></div>' +
      '<div id="pList"></div>' +
      '<div class="row send" id="pSend"><select id="pTo" aria-label="받는 친구"></select><input type="text" id="pMsg" maxlength="20" placeholder="한마디 (20자)"><button id="pSendBtn">보내기</button></div>' +
      '<div class="log" id="pLog"></div>' +
      '<div class="foot"><button id="pCalm">' + (Pet.calm ? '다시 돌아다니기' : '가만히 있기') + '</button><button id="pSettings">설정</button><button class="right" id="pClose">닫기</button></div>';
    panel.querySelector('#pCalm').onclick = () => setCalm(!Pet.calm);
    panel.querySelector('#pOT').checked = otToday();
    panel.querySelector('#pOT').onchange = async (e) => {
      S.otDate = e.target.checked ? today() : null;
      await api.saveSettings(S);
      track();
      updateStatuses();
    };
    panel.querySelector('#pCopy').onclick = async (e) => {
      try { await navigator.clipboard.writeText(S.room); e.target.textContent = '복사됨'; } catch { e.target.textContent = '복사 실패'; }
      setTimeout(() => { e.target.textContent = '복사'; }, 1500);
    };
    const msgInput = panel.querySelector('#pMsg');
    msgInput.addEventListener('focus', () => api.focusWindow());
    const doSend = () => { sendMsg(panel.querySelector('#pTo').value, msgInput.value); msgInput.value = ''; };
    panel.querySelector('#pSendBtn').onclick = doSend;
    msgInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSend(); });
    panel.querySelector('#pSettings').onclick = () => openPanel('settings');
    panel.querySelector('#pClose').onclick = closePanel;
    refreshFriendsPanel();
    void connText;
  }

  function refreshFriendsPanel() {
    if (panelMode !== 'friends') return;
    const t = nowMin();
    const connText = { online: '연결됨', connecting: '연결 중', error: '연결 안 됨', solo: '혼자 모드' }[conn];
    panel.querySelector('#pDot').className = 'dot' + (conn === 'online' ? ' on' : '');
    panel.querySelector('#pConn').textContent = connText;
    panel.querySelector('#pRoom').textContent = S.room;
    const ms = me.status;
    panel.querySelector('#pMe').textContent = '내 퇴근 ' + fmt(S.off) + (ms === 'work' ? ' · ' + dur(S.off - t) + ' 남음' : '');

    const list = panel.querySelector('#pList');
    const to = panel.querySelector('#pTo');
    const prevTo = to.value;
    if (!friends.size) {
      list.innerHTML = '<div class="empty">' + (conn === 'solo'
        ? '아직 친구 연결 서버가 설정되지 않아서 혼자 모드예요. 서버를 연결하면 같은 방 코드를 쓰는 친구들 펫이 내 화면에 놀러 와요.'
        : '아직 들어온 친구가 없어요. 방 코드 <b>' + esc(S.room) + '</b>를 친구에게 알려 주세요.') + '</div>';
      panel.querySelector('#pSend').hidden = true;
    } else {
      list.innerHTML = '';
      to.innerHTML = '';
      for (const [id, f] of friends) {
        const s = f.pet.status;
        const meta = s === 'work' ? fmt(f.off) + ' 퇴근 예정 · ' + dur(Math.max(0, f.off - t)) + ' 남음'
          : s === 'lunch' ? '13:00까지 점심'
          : s === 'ot' ? '야근 ' + dur(Math.max(0, t - f.off)) + '째'
          : fmt(f.off) + ' 퇴근 시간 지남';
        const row = document.createElement('div');
        row.className = 'friend';
        row.innerHTML = '<div class="av">' + petSVG(f.kind) + '</div><div><b>' + esc(f.name) + '</b><span class="pill ' + (f.busy ? 'busy' : s) + '">' + (f.busy ? '회의 중' : STATUS_LABEL[s]) + '</span><div class="meta">' + meta + '</div></div>';
        const btn = document.createElement('button');
        btn.textContent = '찌르기';
        btn.onclick = () => sendPoke(id);
        row.appendChild(btn);
        list.appendChild(row);
        const o = document.createElement('option');
        o.value = id;
        o.textContent = f.name + '에게';
        to.appendChild(o);
      }
      if (prevTo && friends.has(prevTo)) to.value = prevTo;
      panel.querySelector('#pSend').hidden = false;
    }
    const log = panel.querySelector('#pLog');
    log.innerHTML = '<h3>소식</h3>' + (logItems.length
      ? logItems.map((l) => '<div><b>' + l.t + '</b>' + esc(l.text) + '</div>').join('')
      : '<div>아직 소식이 없어요</div>');
  }

  function renderSettingsPanel() {
    let kind = S.kind;
    panel.innerHTML =
      '<h2>' + (firstRun && !S.saved ? '퇴근메이트 시작하기' : '설정') + '</h2>' +
      '<div class="form">' +
      (firstRun && !S.saved ? '<p class="intro">바탕화면에서 같이 일할 펫을 골라 주세요. 같은 방 코드를 쓰는 친구들 펫도 내 화면에 놀러 와요.</p>' : '') +
      '<label class="field"><span>닉네임</span><input type="text" id="sName" maxlength="8" placeholder="친구들에게 보일 이름"></label>' +
      '<div class="field"><span>캐릭터</span><div class="kinds" id="sKinds"></div></div>' +
      '<label class="field"><span>퇴근 시간</span><input type="time" id="sOff" step="600"></label>' +
      '<div class="field"><span>방 코드</span><div class="inline"><input type="text" id="sRoom" maxlength="16"><button id="sNewRoom">새로 만들기</button></div>' +
      '<span class="help">친구가 만든 방에 들어가려면 그 코드를 입력하세요.</span></div>' +
      '<label class="check"><input type="checkbox" id="sAuto"> 컴퓨터 켜면 자동으로 실행</label>' +
      '<div class="err" id="sErr"></div>' +
      '</div>' +
      '<div class="foot">' + (S.saved ? '<button id="sCancel">취소</button>' : '<button id="sQuit">종료</button>') + '<button class="right primary" id="sSave">저장</button></div>';
    const $ = (id) => panel.querySelector(id);
    $('#sName').value = S.name || '';
    $('#sOff').value = fmt(S.off);
    $('#sRoom').value = S.room;
    $('#sAuto').checked = !!S.autostart;
    const kinds = $('#sKinds');
    for (const k of Object.keys(BODIES)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = petSVG(k) + '<span>' + BODIES[k].label + '</span>';
      b.className = k === kind ? 'on' : '';
      b.onclick = () => { kind = k; [...kinds.children].forEach((c) => c.classList.remove('on')); b.classList.add('on'); };
      kinds.appendChild(b);
    }
    panel.querySelectorAll('input[type=text], input[type=time]').forEach((i) => i.addEventListener('focus', () => api.focusWindow()));
    $('#sNewRoom').onclick = () => { $('#sRoom').value = newRoomCode(); };
    if ($('#sCancel')) $('#sCancel').onclick = () => openPanel('friends');
    if ($('#sQuit')) $('#sQuit').onclick = () => api.quit();
    $('#sSave').onclick = async () => {
      const name = $('#sName').value.trim();
      const room = $('#sRoom').value.trim().toUpperCase();
      const off = $('#sOff').value;
      if (!name) { $('#sErr').textContent = '닉네임을 입력해 주세요.'; return; }
      if (!/^[A-Z0-9-]{3,16}$/.test(room)) { $('#sErr').textContent = '방 코드는 영문·숫자·하이픈 3~16자로 입력해 주세요.'; return; }
      if (!off) { $('#sErr').textContent = '퇴근 시간을 입력해 주세요.'; return; }
      const roomChanged = room !== S.room;
      const kindChanged = kind !== S.kind;
      Object.assign(S, { name, kind, off: parseTime(off), room, autostart: $('#sAuto').checked, saved: true });
      await api.saveSettings(S);
      me.name = name;
      me.setKind(kind);
      if (kindChanged) refreshTray();
      if (roomChanged || !channel) connect(); else track();
      updateStatuses();
      me.cheer(1000);
      me.say(firstRun ? '잘 부탁해요~' : '저장했어요', 2200);
      openPanel('friends');
    };
  }

  api.onUI((action) => {
    if (action === 'friends') openPanel(panelMode === 'friends' ? 'friends' : (S.saved ? 'friends' : 'settings'));
    else if (action === 'settings') openPanel('settings');
    else if (action === 'calm-on') setCalm(true, true);
    else if (action === 'calm-off') setCalm(false, true);
    else if (action === 'hide') {
      busy = true;
      missed = { poke: 0, msg: 0 };
      track();
    } else if (action === 'show') {
      busy = false;
      track();
      me.cheer(800);
      const parts = [];
      if (missed.poke) parts.push('찌르기 ' + missed.poke + '번');
      if (missed.msg) parts.push('한마디 ' + missed.msg + '개');
      if (parts.length) me.say(parts.join(', ') + ' 왔어요', 5000, '없는 동안');
      else me.say('다녀왔어요~', 2000);
    }
  });

  // ---------- 루프 ----------
  let last = performance.now(), acc = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += dt;
    me.step(dt, now);
    for (const f of friends.values()) f.pet.step(dt, now);
    if (acc >= 1) {
      acc = 0;
      const all = [me, ...[...friends.values()].map((f) => f.pet)];
      for (const p of all) {
        p.tickSecond();
        const silent = (p.status === 'off' && !p.isMe) || p.busy;
        if (!silent && !Pet.calm && now > p.bubbleUntil + 4000 && Math.random() < 0.012) {
          const off = p.isMe ? S.off : friends.get(p.id)?.off ?? 1080;
          p.say(lineFor(p, p.status, off));
        }
      }
    }
    requestAnimationFrame(frame);
  }

  updateStatuses();
  setInterval(updateStatuses, 15000);
  // 날짜가 바뀌면 야근 표시 초기화되도록 주기적으로 다시 알림
  setInterval(track, 5 * 60000);
  requestAnimationFrame(frame);

  if (!S.saved) openPanel('settings');
  else {
    connect();
    const v = await api.getVersion();
    if (S.lastVersion && S.lastVersion !== v) { me.cheer(1500); me.say('새 버전으로 바뀌었어요', 4000, 'v' + v); }
    else me.say(pick(LINES.hello), 2500);
    if (S.lastVersion !== v) { S.lastVersion = v; api.saveSettings(S); }
  }
})();
