// 시연용 가짜 저장 만들기(선생님 계정·아이 기록 아님). 사용: tsx demo_save.mjs <worktree> <이름>
// 그 커밋의 src/rules.ts newSave로 같은 값의 저장을 만들고 validateSave를 통과해야 쓴다.
import { writeFileSync, mkdirSync } from 'node:fs';
const [dir, name] = process.argv.slice(2);
const R = await import(`${dir}/src/rules.ts`);
const ST = await import(`${dir}/src/stages.ts`);
const s = R.newSave('베리', 0, 3);
s.level = 300; s.berries = 50000;
const W = R.WEAPONS.length, O = R.OUTFITS.length;
const wTop = Math.min(W - 1, 9), oTop = Math.min(O - 1, 9), oBuy = Math.min(O - 1, 6);
s.weapons = {}; for (let i = 0; i <= wTop; i++) s.weapons[i] = Math.min(3, i); s.weapon = wTop;
s.outfits = {}; for (let i = 0; i <= oTop; i++) if (i !== oBuy) s.outfits[i] = 1; s.outfit = oTop;
if (s.discoveries?.outfits) s.discoveries.outfits = Object.keys(s.outfits).map(Number);
if (s.settings) { s.settings.music = false; s.settings.sound = false; }
s.tutorial = { collected: true, battle: true, shop: true };
if (R.PETS?.length && s.pets) { s.pets[0] = true; s.pet = 0; }
for (const k of ['journey','multiplicationJourney','additionJourney','subtractionJourney']) if (s[k]?.maps) { s[k].stage = 0; for (let i = 1; i <= 4; i++) { s[k].maps[i].cleared = true; s[k].maps[i].monsters = Array.from({ length: ST.stageMonsters(i).length }, (_, q) => q); } }
const v = R.validateSave(JSON.parse(JSON.stringify(s)));
mkdirSync('/tmp/v10save', { recursive: true });
writeFileSync(`/tmp/v10save/${name}.json`, JSON.stringify(v));
console.log(name, 'ok version', v.version, 'W', W, 'O', O, '안 산 옷 번호', oBuy, R.OUTFITS[oBuy]?.name, R.OUTFITS[oBuy]?.price);
