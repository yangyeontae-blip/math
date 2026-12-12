export type Mood = 'day' | 'night';
/** 지금 시각(0~23)에 어울리는 분위기: 낮과 별빛 밤. */
export function moodForHour(hour: number): Mood { return hour >= 6 && hour < 20 ? 'day' : 'night'; }

/** 배경음악이 바뀌는 장소: 마을, 네 숲, 시합. */
export type Scene = 'village' | 'addition' | 'subtraction' | 'multiplication' | 'division';
type Melody = { notes: number[]; bass: number[]; every: number; volume: number };

// 장소마다 선율, 빠르기, 밝기가 달라요. 모두 잔잔한 숲속 멜로디예요.
const DAY: Record<Scene, Melody> = {
  // 12/4 선생님 "너무 짧은 게 계속 반복돼 아쉽다": 원래 첫 소절(A)을 살려 A·A'·B·B'·A'' 80박으로 늘렸어요.
  village: {
    notes: [
      523, 659, 784, 659, 587, 659, 523, 0, 440, 523, 659, 587, 523, 392, 440, 0, // A (원래 선율)
      523, 659, 784, 880, 784, 659, 587, 0, 587, 659, 698, 659, 587, 494, 523, 0, // A'
      784, 0, 880, 784, 698, 659, 587, 0, 659, 0, 698, 659, 587, 523, 494, 0, // B
      880, 784, 698, 659, 698, 784, 880, 0, 784, 659, 587, 659, 587, 523, 494, 587, // B'
      523, 659, 784, 659, 587, 659, 523, 0, 440, 523, 659, 587, 494, 587, 523, 0, // A'' (끝맺음)
    ],
    bass: [131, 175, 147, 196, 131, 110, 175, 196, 175, 131, 147, 196, 175, 131, 196, 196, 131, 175, 147, 131],
    every: 470, volume: .022,
  },
  addition: { notes: [587, 740, 880, 740, 659, 740, 587, 0, 494, 587, 740, 659, 587, 440, 494, 0], bass: [147, 196, 165, 220], every: 420, volume: .021 },
  subtraction: { notes: [440, 523, 659, 587, 523, 440, 392, 0, 349, 440, 523, 494, 440, 330, 392, 0], bass: [110, 147, 131, 165], every: 560, volume: .02 },
  multiplication: { notes: [659, 784, 988, 784, 880, 784, 659, 0, 587, 659, 784, 880, 784, 659, 587, 0], bass: [165, 220, 196, 247], every: 380, volume: .019 },
  division: { notes: [494, 0, 587, 659, 587, 0, 494, 440, 392, 0, 494, 587, 494, 440, 392, 0], bass: [123, 165, 147, 196], every: 500, volume: .021 },
};
// 크리스마스 베리의 숲(12/25까지 마을 낮): 새로 지은 64박 캐럴풍 선율 + 종소리·썰매 방울(christmasLayer)
const XMAS: Melody = {
  notes: [
    784, 784, 880, 784, 659, 0, 523, 0, 587, 659, 698, 659, 587, 0, 523, 0,
    659, 659, 698, 659, 587, 0, 494, 0, 523, 587, 659, 587, 523, 0, 392, 0,
    880, 0, 880, 784, 698, 784, 880, 0, 784, 0, 784, 698, 659, 698, 784, 0,
    1047, 880, 784, 659, 698, 659, 587, 0, 523, 659, 587, 494, 523, 0, 0, 0,
  ],
  bass: [131, 196, 147, 196, 131, 196, 131, 196, 175, 131, 196, 131, 175, 131, 196, 131],
  every: 400, volume: .021,
};
const NIGHT: Melody = { notes: [392, 0, 494, 0, 440, 0, 392, 0, 330, 0, 392, 440, 392, 0, 294, 0], bass: [98, 131, 110, 147], every: 700, volume: .017 };
const BATTLE: Melody = { notes: [659, 784, 880, 784, 659, 587, 659, 0, 523, 587, 659, 784, 659, 587, 523, 0], bass: [165, 196, 147, 196], every: 260, volume: .018 };

export class Sound {
  private ctx?: AudioContext;
  private timer?: ReturnType<typeof setInterval>;
  music = true; effects = true; private christmas = false; private noise?: AudioBuffer; private step = 0; private mood: Mood = 'day'; private scene: Scene = 'village'; private battle = false; private watching = false;
  start() {
    this.ctx ??= new AudioContext(); void this.ctx.resume(); this.restartTimer();
    // 앱을 내렸다 다시 열면(특히 iOS) 소리가 멈춰 있을 수 있어서 다시 깨워요.
    if (!this.watching) { this.watching = true; document.addEventListener('visibilitychange', () => { if (!document.hidden) void this.ctx?.resume(); }); }
  }
  setMood(mood: Mood) { if (mood === this.mood) return; this.mood = mood; this.step = 0; if (this.timer) this.restartTimer(); }
  setScene(scene: Scene) { if (scene === this.scene) return; this.scene = scene; this.step = 0; if (this.timer) this.restartTimer(); }
  /** 크리스마스 이벤트(12/25까지): 원래 베리의 숲 멜로디에 종소리와 썰매 방울을 얹어요. 끝나면 원래 소리로 돌아가요. */
  setChristmas(on: boolean) { if (on === this.christmas) return; this.christmas = on; this.step = 0; if (this.timer) this.restartTimer(); }
  get isChristmas() { return this.christmas; }
  setBattle(battle: boolean) { if (battle === this.battle) return; this.battle = battle; this.step = 0; if (this.timer) this.restartTimer(); }
  private get melody(): Melody { return this.battle ? BATTLE : this.mood === 'night' ? NIGHT : this.christmas && this.scene === 'village' ? XMAS : DAY[this.scene]; }
  private restartTimer() { if (this.timer) clearInterval(this.timer); this.timer = setInterval(() => this.background(), this.melody.every); }
  private note(freq: number, length: number, volume: number, delay = 0, type: OscillatorType = 'sine') {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const at = this.ctx.currentTime + delay, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type; osc.frequency.value = freq; gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(volume, at + .02); gain.gain.exponentialRampToValueAtTime(.001, at + length);
    osc.connect(gain); gain.connect(this.ctx.destination); osc.start(at); osc.stop(at + length + .02);
  }
  private background() {
    if (!this.music || document.hidden) return;
    const m = this.melody, i = this.step % m.notes.length, n = m.notes[this.step++ % m.notes.length]; if (n) this.note(n, this.battle ? .4 : .8, m.volume, 0, this.battle ? 'triangle' : 'sine');
    if (!this.battle) this.arrange(n, i, m);
    if (this.christmas) this.christmasLayer(n, m);
    if (this.step % 4 === 0) this.note(m.bass[Math.floor(this.step / 4) % m.bass.length], this.battle ? .8 : 1.6, m.volume + .003);
  }
  // 12/4 "조금만 더 손봐 줘": 화음(3도 아래)·베이스 펼침(5도·옥타브)·쉼표의 반짝 메아리·살랑 셰이커 — 선율은 그대로 두고 풍성하게
  private last = 0;
  private arrange(n: number, i: number, m: Melody) {
    const bar = Math.floor(i / 16), half = i >= m.notes.length / 2;
    if (n && i % 2 === 0 && (bar % 2 === 1 || half)) this.note(n * .8, .7, m.volume * .35, .01, 'sine'); // 둘째·뒷부분 소절에 3도 화음
    const b = m.bass[Math.floor(i / 4) % m.bass.length];
    if (i % 4 === 1) this.note(b * 1.5, .35, m.volume * .45, 0, 'triangle'); // 5도
    if (i % 4 === 2) this.note(b * 2, .35, m.volume * .4, 0, 'triangle'); // 옥타브
    if (!n && this.last) this.note(this.last * 2, .45, m.volume * .25, .05, 'sine'); // 쉼표에 작은 메아리
    if (n) this.last = n;
    if (this.mood === 'day' && i % 2 === 1) this.sleighBell(m.volume * (this.christmas ? .2 : .28)); // 살랑 셰이커(아주 작게)
  }
  /** 크리스마스 편곡: 한 옥타브 위 글로켄슈필 종소리 + 박자마다 썰매 방울(짤랑). 멜로디·빠르기는 원래 그대로예요. */
  private christmasLayer(n: number, m: Melody) {
    if (n) { this.note(n * 2, .5, m.volume * .45, 0, 'sine'); this.note(n * 3, .18, m.volume * .12, 0, 'sine'); }
    const beat = this.step % 2 === 1;
    this.sleighBell(beat ? m.volume * 1.1 : m.volume * .5);
    if (beat && this.step % 4 === 1) this.sleighBell(m.volume * .6, m.every / 2000);
  }
  private sleighBell(volume: number, delay = 0) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!this.noise) { const b = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * .2), this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = b; }
    const at = this.ctx.currentTime + delay, src = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter(), gain = this.ctx.createGain();
    src.buffer = this.noise; filter.type = 'bandpass'; filter.frequency.value = 7200; filter.Q.value = 1.4;
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(volume, at + .005); gain.gain.exponentialRampToValueAtTime(.0005, at + .16);
    src.connect(filter); filter.connect(gain); gain.connect(this.ctx.destination); src.start(at); src.stop(at + .2);
  }
  /** 말풍선에서 글자가 나올 때 나는 작은 '뽀로롱' 소리 (높이를 조금씩 바꿔요). */
  talk(seed: number) {
    if (!this.effects) return;
    this.note([392, 440, 494, 523, 587][Math.abs(seed) % 5], .09, .018, 0, 'triangle');
  }
  /** 정답으로 몬스터를 맞힐 때: 연속 정답일수록 조금씩 높아져요. */
  hit(streak: number) {
    if (!this.effects) return; const lift = Math.min(streak, 6) * 40;
    this.note(196, .12, .05, 0, 'square'); this.note(660 + lift, .18, .03, .05, 'triangle'); if (streak >= 3) this.note(990 + lift, .22, .02, .12);
  }
  play(kind: 'berry' | 'correct' | 'wrong' | 'level' | 'buy' | 'jump' | 'swing' | 'chop' | 'victory') {
    if (!this.effects) return;
    if (kind === 'correct') { [523, 659, 784, 1047].forEach((n, i) => { this.note(n, .45, .04, i * .09, 'triangle'); this.note(n * 2, .3, .012, i * .09 + .01); }); return; }
    if (kind === 'victory') { [[523, 0], [659, .12], [784, .24], [1047, .36], [784, .56], [1047, .68]].forEach(([n, t]) => { this.note(n, .5, .04, t, 'triangle'); this.note(n / 2, .5, .015, t); }); return; }
    if (kind === 'wrong') { [330, 262].forEach((n, i) => this.note(n, .32, .03, i * .14, 'triangle')); return; }
    const notes = { berry: [880, 1175], level: [523, 659, 784, 1047], buy: [659, 880], jump: [392, 523], swing: [260], chop: [180, 240] }[kind];
    notes.forEach((n, i) => this.note(n, .28, .05, i * .1));
  }
}
