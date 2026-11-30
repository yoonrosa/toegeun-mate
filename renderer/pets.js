// 펫 한 마리의 움직임·말풍선·드래그
const PW = 56;
const GRAVITY = 1400;

class Pet {
  constructor(stage, { id, name, kind, isMe }) {
    this.id = id;
    this.name = name;
    this.kind = kind;
    this.isMe = !!isMe;
    this.el = document.createElement('div');
    this.el.className = 'pet idle';
    this.el.innerHTML = '<div class="bubble"></div><div class="tag"></div><div class="sprite"><div class="body-wrap"></div></div><span class="zz">z z</span>';
    this.bubble = this.el.querySelector('.bubble');
    this.tagEl = this.el.querySelector('.tag');
    this.sprite = this.el.querySelector('.sprite');
    this.bodyWrap = this.el.querySelector('.body-wrap');
    this.bodyWrap.innerHTML = petSVG(kind);
    stage.appendChild(this.el);

    this.x = Math.random() * Math.max(0, window.innerWidth - PW);
    this.y = window.innerHeight * 0.4; // 처음엔 위에서 톡 떨어지며 등장
    this.vx = 0;
    this.vy = 0;
    this.dir = Math.random() < 0.5 ? 1 : -1;
    this.action = 'idle';
    this.timer = 1 + Math.random() * 3;
    this.held = false;
    this.falling = false;
    this.bubbleUntil = 0;
    this.cheerUntil = 0;
    this.status = 'work';
    this.tagText = '';
    this.onClick = null;
    this.setTag(name);
    this.bindDrag();
  }

  setKind(kind) {
    if (kind === this.kind) return;
    this.kind = kind;
    this.bodyWrap.innerHTML = petSVG(kind);
  }

  setTag(text) {
    if (text === this.tagText) return;
    this.tagText = text;
    this.tagEl.textContent = text;
  }

  say(text, ms = 2800, from) {
    this.bubble.textContent = '';
    if (from) {
      const s = document.createElement('small');
      s.textContent = from;
      this.bubble.appendChild(s);
    }
    this.bubble.appendChild(document.createTextNode(text));
    this.bubble.classList.add('show');
    this.bubbleUntil = performance.now() + ms;
  }

  isTalking(now) { return now < this.bubbleUntil; }

  cheer(ms = 1200) { this.cheerUntil = performance.now() + ms; }

  // 목표 위치까지 뛰어간 뒤 cb 실행 (최대 4초)
  goTo(x, cb) {
    this.goal = Math.max(0, Math.min(window.innerWidth - PW, x));
    this.goalCb = cb;
    this.goalUntil = performance.now() + 4000;
  }

  remove() { this.el.remove(); }

  chooseAction() {
    const s = this.status;
    const r = Math.random();
    if (s === 'off' && !this.isMe) { this.action = 'sleep'; this.timer = 8; return; }
    if (this.busy) { this.action = 'idle'; this.timer = 10; return; }
    if (Pet.calm) { this.action = r < 0.8 ? 'idle' : 'sleep'; this.timer = 5 + Math.random() * 8; return; }
    if (s === 'ot') {
      this.action = r < 0.45 ? 'walk' : r < 0.8 ? 'idle' : 'sleep';
      this.timer = 3 + Math.random() * 5;
    } else {
      this.action = r < 0.5 ? 'walk' : r < 0.9 ? 'idle' : 'sleep';
      this.timer = 2 + Math.random() * 6;
    }
    if (this.action === 'walk' && Math.random() < 0.4) this.dir *= -1;
  }

  tickSecond() {
    this.timer -= 1;
    if (this.timer <= 0 && !this.held) this.chooseAction();
  }

  step(dt, now) {
    const W = window.innerWidth;
    if (!this.held) {
      if (this.y > 0 || this.vy > 0) {
        this.vy -= GRAVITY * dt;
        this.y += this.vy * dt;
        this.x += this.vx * dt;
        if (this.x < 0) { this.x = 0; this.vx = -this.vx * 0.5; }
        if (this.x > W - PW) { this.x = W - PW; this.vx = -this.vx * 0.5; }
        if (this.y <= 0) {
          this.y = 0; this.vy = 0; this.vx = 0;
          if (this.falling) { this.falling = false; this.say(pick(LINES.drop), 1600); }
        }
      } else if (this.goal != null) {
        const dx = this.goal - this.x;
        if (Math.abs(dx) < 8 || now > this.goalUntil) {
          const cb = this.goalCb;
          this.goal = null;
          this.goalCb = null;
          if (cb) cb();
        } else {
          this.dir = dx > 0 ? 1 : -1;
          this.x += this.dir * Math.min(Math.abs(dx), 160 * dt);
        }
      } else if (this.action === 'walk' && now >= this.cheerUntil) {
        this.x += this.dir * (this.status === 'ot' ? 16 : 38) * dt;
        if (this.x < 0) { this.x = 0; this.dir = 1; }
        if (this.x > W - PW) { this.x = W - PW; this.dir = -1; }
      }
    }
    this.el.style.transform = 'translate(' + this.x.toFixed(1) + 'px,' + (-this.y).toFixed(1) + 'px)';
    this.sprite.classList.toggle('flip', this.dir < 0);
    this.bubble.classList.toggle('left', this.x < 80);
    this.bubble.classList.toggle('right', this.x > W - PW - 80);
    if (now > this.bubbleUntil) this.bubble.classList.remove('show');

    const cheering = now < this.cheerUntil;
    const cls = 'pet ' + (this.goal != null ? 'walk' : cheering ? 'cheer' : this.action) +
      (this.isMe ? ' me' : '') +
      (this.busy ? ' busy' : '') +
      (this.status === 'ot' ? ' slump' : '') +
      (this.status === 'off' && !this.isMe && !cheering ? ' gone' : '') +
      (this.held ? ' held' : '');
    if (this.el.className !== cls) this.el.className = cls;
  }

  bindDrag() {
    let sx = 0, sy = 0, moved = false, lastX = 0, lastY = 0, lastT = 0;
    this.sprite.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.sprite.setPointerCapture(e.pointerId);
      this.held = true;
      Pet.dragging = true;
      moved = false;
      sx = lastX = e.clientX;
      sy = lastY = e.clientY;
      lastT = performance.now();
    });
    this.sprite.addEventListener('pointermove', (e) => {
      if (!this.held) return;
      if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) moved = true;
      if (!moved) return;
      this.x = Math.max(0, Math.min(window.innerWidth - PW, e.clientX - PW / 2));
      this.y = Math.max(0, Math.min(window.innerHeight - 90, window.innerHeight - e.clientY - 30));
      const now = performance.now();
      const dtMs = Math.max(1, now - lastT);
      this.vx = (e.clientX - lastX) / dtMs * 1000;
      this.vy = -(e.clientY - lastY) / dtMs * 1000;
      lastX = e.clientX; lastY = e.clientY; lastT = now;
    });
    const release = () => {
      if (!this.held) return;
      this.held = false;
      Pet.dragging = false;
      if (!moved) {
        this.cheer(700);
        if (this.onClick) this.onClick(this);
      } else {
        this.vx = Math.max(-900, Math.min(900, this.vx));
        this.vy = Math.max(-200, Math.min(500, this.vy));
        this.falling = this.y > 20;
      }
    };
    this.sprite.addEventListener('pointerup', release);
    this.sprite.addEventListener('pointercancel', release);
    this.sprite.addEventListener('dblclick', () => { if (this.onDoubleClick) this.onDoubleClick(this); });
  }
}
Pet.dragging = false;
Pet.calm = false; // 가만히 있기: 안 돌아다니고 혼잣말도 안 함 (퇴근·찌르기·한마디는 그대로)

const LINES = {
  work: ['일하는 중이에요', '집중 모드', '커피 한 잔 더?', '오늘 저녁 뭐 먹지', '퇴근하고 싶다…', '메일이 또 왔어요', '물 마셨어요?', '스트레칭 한 번'],
  lunch: ['점심이다~', '밥 먹고 올게요', '배불러…', '산책 갈 사람'],
  pre: ['퇴근 {n}분 전…', '가방 챙길까', '조금만 버티자'],
  off: ['퇴근이다~~', '집에 가자~', '오늘도 수고했어요'],
  stillHere: ['퇴근 안 해요?', '컴퓨터 끄고 가요~', '집에 가자~', '아직 있어요?'],
  ot: ['야근이다…', '배고파…', '막차는 타야지', '내일의 나에게 맡길까', '야식 뭐 먹지'],
  click: ['간지러워요', '왜 불러요~', '쓰담 좋아', '힝', '일하세요~', '헤헤'],
  drop: ['으악', '살려줘요', '어지러워…', '아야'],
  hello: ['안녕하세요~', '왔어요~', '같이 일해요'],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
