// 개발용 미리 보기: 사냥터 몬스터 9종을 한 줄로 세워 실루엣·움직임을 비교해요(게임 빌드에는 들어가지 않아요).
// 주소: /scripts/preview/monster-lineup.html  (?still=1 이면 움직임 멈춤, ?t=초 로 시각 고정)
import * as T from 'three';
import { monsterModel, animateMonster } from '../../src/combat-monsters';

const params = new URLSearchParams(location.search), still = params.has('still'), fixed = params.has('t') ? Number(params.get('t')) : null;
const renderer = new T.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(innerWidth, innerHeight); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.outputColorSpace = T.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const scene = new T.Scene(); scene.background = new T.Color(0xf6eed8);
const camera = new T.PerspectiveCamera(24, innerWidth / innerHeight, .1, 100); camera.position.set(0, 3.2, 17.5); camera.lookAt(0, .95, 0);
scene.add(new T.HemisphereLight(0xfff8e6, 0x8aa06a, 1.6)); const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 9, 6); scene.add(sun);
const ground = new T.Mesh(new T.CircleGeometry(30, 48), new T.MeshStandardMaterial({ color: 0xcfe0a8, roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
const cache = new Map<number, T.Material>();
const kit = { sphere: new T.SphereGeometry(1, 16, 12), cube: new T.BoxGeometry(1, 1, 1), cone: new T.ConeGeometry(1, 1, 9), circle: new T.CircleGeometry(1, 32), material: (c: number) => { let m = cache.get(c); if (!m) { m = new T.MeshStandardMaterial({ color: c, roughness: .84 }); cache.set(c, m); } return m; } };
const colors = [0x8aca83, 0xf1b2a2, 0xc6a1ee, 0xe6b272, 0xffd26e, 0xf19a7f, 0x9ccfe6, 0xf3b9d2, 0xb6d77a];
const names = ['새싹 · 살랑', '버섯 · 말랑', '토끼 · 깡총', '도토리 · 뒤뚱', '꿀벌 · 붕붕', '여우 · 살금', '고양이 · 갸웃', '구름양 · 둥실', '별왕관 · 빙글'];
const monsters = colors.map((color, i) => { const m = monsterModel(i, color, kit); m.position.set((i - 4) * 2.2, 0, 0); m.rotation.y = .35; m.userData.phase = i * 1.7; scene.add(m); return m; });
const labels = (window as unknown as { __names?: string[] }).__names ?? names; document.querySelector('#names')!.innerHTML = labels.map((n, i) => `<span>${i}. ${n}</span>`).join('');
let time = 0, last = performance.now();
function frame(now: number) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time = fixed ?? (still ? 0 : time + dt);
  monsters.forEach((m, i) => animateMonster(m, time + i * .37, dt, still, 'idle', !still && i % 2 === 1));
  renderer.render(scene, camera); requestAnimationFrame(frame);
}
requestAnimationFrame(frame); (window as unknown as { __lineupReady?: boolean }).__lineupReady = true;
