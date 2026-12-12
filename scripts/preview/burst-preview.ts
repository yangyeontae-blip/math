// 개발용 미리 보기: 몬스터 셋에게 타격 → 치명타 → 처치 도트 효과를 차례로 보여 줘요(게임 빌드에는 들어가지 않아요).
import * as T from 'three';
import { monsterModel, animateMonster } from '../../src/combat-monsters';
import { PixelBursts } from '../../src/vfx/pixel-burst';

const renderer = new T.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
const scene = new T.Scene(); scene.background = new T.Color(0xf6eed8);
const aspect = innerWidth / innerHeight, size = 3.2, camera = new T.OrthographicCamera(-size * aspect, size * aspect, size, -size, .1, 100);
camera.position.set(9, 9, 12); camera.lookAt(0, .6, 0);
scene.add(new T.HemisphereLight(0xfff8e6, 0x8aa06a, 1.6)); const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 9, 6); scene.add(sun);
const ground = new T.Mesh(new T.CircleGeometry(30, 48), new T.MeshStandardMaterial({ color: 0x9cc46e, roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
const cache = new Map<number, T.Material>();
const kit = { sphere: new T.SphereGeometry(1, 16, 12), cube: new T.BoxGeometry(1, 1, 1), cone: new T.ConeGeometry(1, 1, 9), circle: new T.CircleGeometry(1, 32), material: (c: number) => { let m = cache.get(c); if (!m) { m = new T.MeshStandardMaterial({ color: c, roughness: .84 }); cache.set(c, m); } return m; } };
const spots = [{ x: -3.4, z: 0, type: 1, color: 0xf1b2a2 }, { x: 0, z: 0, type: 2, color: 0xc6a1ee }, { x: 3.4, z: 0, type: 0, color: 0x8aca83 }];
const monsters = spots.map(s => { const m = monsterModel(s.type, s.color, kit); m.position.set(s.x, 0, s.z); m.rotation.y = .5; scene.add(m); return m; });
const bursts = new PixelBursts(); scene.add(bursts.root);
const cap = document.querySelector('#cap')!;
// 0.0 타격 · 0.9 치명타 · 1.8 처치(가운데) · 3.0 왼쪽 처치 · 3.6 오른쪽 치명타 · 4.2 오른쪽 처치
const plan: [number, 'hitPop' | 'critBurst' | 'defeatSparkle', number, string][] = [[.15, 'hitPop', 1, '타격 팝'], [.5, 'hitPop', 0, '타격 팝'], [1.0, 'critBurst', 1, '치명타'], [1.9, 'defeatSparkle', 1, '처치 — 별가루·잎·열매'], [3.0, 'critBurst', 2, '치명타'], [3.7, 'defeatSparkle', 2, '처치'], [4.2, 'defeatSparkle', 0, '처치']];
const dead = new Map<number, number>();
let time = 0, last = performance.now(), step = 0;
function frame(now: number) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  while (step < plan.length && time >= plan[step][0]) {
    const [, kind, i, label] = plan[step++]; bursts.spawn(kind, spots[i], { flip: i === 0 }); cap.textContent = label;
    if (kind === 'defeatSparkle') dead.set(i, time); else monsters[i].userData.hitLife = .225;
  }
  monsters.forEach((m, i) => {
    animateMonster(m, time + i, dt, false);
    const d = dead.get(i); if (d !== undefined) { const k = Math.max(0, 1 - (time - d) / .24); m.scale.setScalar(k); m.visible = k > 0; }
  });
  bursts.update(dt); renderer.render(scene, camera); requestAnimationFrame(frame);
}
requestAnimationFrame(frame); (window as unknown as { __burstReady?: boolean }).__burstReady = true;
