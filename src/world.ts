import {farmDay} from './farm';
import {burningNow} from './burning';
import {gardenObjects,completed,colors,guests} from './home-plus';
import { graphics, renderPixelRatio } from './graphics';
import { bindCharacterShoulders, applyCharacterMotion, characterAttack, EMOTE_DURATION, type CharacterEmote, type CharacterEmoteKind } from './character-motion';
import { bindCrayonLight, setLook, mountSky, classic, applyWatercolorScene, paperLayer, paintFloor, forestTint, nightPalette, edgeMist, setWatercolorTime, type Ground } from './watercolor';
import { setToonRimStrength } from './equipment-style';
import {toonCompanion,createInventoryWeapon,addInventoryOutfit,styleEquipment,updateEquipmentEffects} from './equipment-models';
import {ChampionStatue} from './champion-statue';
import {CHAMPION_SPOT,type ChampionEntry} from './champion';
import {OUTFIT_ART} from './equipment-art';
import {itemRarity,ITEM_RARITIES} from './item-rarity';
import { COMBAT_ART, attackStyle, type AttackStyle } from './combat-art';
import { CombatVfx } from './combat-vfx';
import { monsterModel, animateMonster } from './combat-monsters';
import {paintWeapon,paintOutfit,paintRide,paintPet} from './v2-art';
import {V2_START} from './v2-collection';
import {createDawnWeapon,createDawnOutfit,createDawnPet,createDawnRide} from './dawn-art';
import {operatorAccess} from './operator-access';
import {safeLanding} from './safe-landing';
import {animateSkywardTree,createSkywardWeapon,createSkywardOutfit,createSkywardPet,createSkywardRide,type SkywardKit} from './skyward-art';
import {ASTRAL_FORESTS,type AstralLocation} from './astral-study';
import {PLANET_THEMES,planetThemeIndex,planetaryTerrain,worldTwoGateway,updatePlanetaryScenery,disposePlanetaryScenery} from './world-two-planet';
import {PlazaWorld,mergePlazaAvatar} from './plaza-world';
import {type PlazaProfile,type PlazaPlayer,type PlazaEmote} from './plaza-protocol';
import {worldTwoEquipmentModel} from './world-two-models';
import {WORLD_TWO_REGIONS,WORLD_TWO_BEACONS,WORLD_TWO_GATE,worldTwoBoss,canEnterWorldTwo,type WorldTwoLocation} from './world-two';
import {roomAction,ROOM_BOOK_PAGES,type RoomActionKind} from './room-life';
import {type SupplyUseResult,huntingSupply} from './hunt-supplies';
import { HOME_PLAZA_EXIT, homeExitInReach } from './home-exit';
import { SkillRuntime, trialComplete, isSkill, type SkillId, type JobId } from './academy';
import { HuntingRuntime, type HuntEvent, type HuntSnapshot } from './hunting';
import { advanceHuntCharge, autoHuntTarget, HuntingWorld, HUNT_THEMES, huntingScenery } from './hunting-world';
import { huntingPower, huntingCompanionStats, PPOJJAK_PET_ID } from './rules';
import {createPpojjakiPet,createPpojjakiAura,animatePpojjakiPet,animatePpojjakiAura,disposePpojjakiAssets} from './legendary-pet';
import {salonHairModel,salonFaceModel,disposeSalonMaterials} from './salon-models';
import { AVATAR_ART, tailorAvatar, animatePreviewAvatar } from './remaster/avatar-art';
import { HUNT_ZONES, HUNT_CAMP } from './hunting';
import { financeStallModel, PLAZA_BENCHES, MARKET_BENCHES, donationBoxModel, postboxModel, potionWorkshopModel, seafoodShopModel, mathForestGateway, academyBuilding, academyInterior, skillEffectModel, VILLAGE_ART, PLAZA_BERRY_TREES, berryTreeModel, plazaGarden, fountainModel, cottageModel, marketGarden, homesteadGarden, stoneLane, districtBorder, flowerBed } from './village-art';
import { shopSignText, shopInteraction } from './shop-signs';
import { showEntityLabel } from './navigation';
import { FINANCE_STALLS, POTION_WORKSHOP_SPOT, MARKET_SCALE, MARKET_RADIUS, MARKET_DOOR_OFFSET, MARKET_SHOPS, VILLAGE_SPOTS, HALL_GUIDE_SPOT, POSTBOX_SPOT, DONATION_SPOT, villageWelcomeClear, villageTreeSpot, villageMonsterSpot } from './village-layout';
import { guestModel,homeScenery } from './homestead-models';
import { CATALOG as HOME_ITEMS, objectCells, visitorTargets, homeRoute, homeReachable, type HomeObject } from './homestead';
import { HOME_EXIT, HOME_PROJECT_SPOTS, HOME_VISITORS, atHomeExit } from './home-experience';
import { discoveryHere, discoveryInfo, discoverySpot, discoveryId } from './exploration';
import { fieldHere, fieldSpec, FIELD_INFO, FIELD_SPOTS } from './forest-activities';
import { trailHere, trailPair, TRAIL_SEEDS, TRAIL_LAMPS } from './forest-trail';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CHARACTERS, MONSTERS, OUTFITS, PETS, RIDES, WEAPONS, PLAYER_MOVE_SPEED, HERO_BREAD_PET_ID, berryWithinReach, petChaseSpeed, riderHeight, journeyFor, roomFurniturePosition, type ForestKind, type Save } from './rules';
import { STAGES, stageBerries, stageMonsters, stagePlatforms, stageTrees, stageSize, isVillagePond, VILLAGE_POND } from './stages';
import { farmGateModel, lotusLake } from './village-art';
import { addGrandFountain, gateCrown } from './remaster/village-details';
import { createHomeExterior, createRoomShell, roomFurnitureModel } from './remaster/home-art';
import { EXPEDITION_STAR_SPOTS, expeditionLayout } from './expedition';
import { storyHere, storySpot } from './story';
import { activitySpec, type StoryActivity } from './story-activities';
import type { PetReaction } from './pet-care';
import { VILLAGE_PROJECTS, projectSpec } from './adventure';
import { VILLAGE_THEMES, villageThemeId, type VillageTheme } from './villages';
import type { AmbienceScene } from './ambience';
import { STORYBOOK_LIGHTING, storybookMaterial, seasonalParticleAt, applyStorybookSurface, makeStorybookEnv, setStorybookEnvMap } from './storybook-art';
import { StorybookScene, leafMaterial } from './storybook-scene';
import { winterLamp } from "./winter-scenery";
import { ChristmasOverlay, SIGN_SPOT } from './christmas-overlay';

type Entity = { id: string; name: string; x: number; z: number; mesh: T.Group; label: HTMLDivElement };
export type GuideKind = 'village' | 'roomExit' | 'academyExit' | 'astralQuestion' | 'astralNext' | 'astralExit' | 'world2Gate' | 'world2Beacon' | 'huntingGate' | 'huntingExit' | 'academyGate' | 'academyBook' | 'guide' | 'marketExit' | 'noticeBoard' | 'homesteadGate' | 'shopStreet' | 'homeEditor' | 'homeExit' | 'homeVisitor' | 'discovery' | 'forestWork' | 'trailSeed' | 'trailLamp' | 'berry' | 'monster' | 'shop' | 'journey' | 'next' | 'star' | 'expMonster' | 'roomExit' | 'storyClue' | 'storyPuzzle' | 'storyMailbox' | 'village' | 'villageProject0' | 'villageProject1' | 'villageProject2';
export type TrainingOptions = { job?: JobId | null; mode: 'single' | 'multi' | 'attacking'; skills: readonly SkillId[]; trialRank?: 1 | 2 | 3 | 4 | 5; skill?: SkillId | null };
export const PLAZA_COMBAT_GATES = { hunting: { x: -18, z: -3 }, market: { x: -18, z: 5.5 } } as const;
const mat = (color: number, roughness = .86) => applyStorybookSurface(new T.MeshStandardMaterial({ color, roughness }), color);
const materials = new Map<number, T.MeshStandardMaterial>();
const sharedGeometries = new Set<T.BufferGeometry>();
const CAMERA_OFFSET = new T.Vector3(18, 25, 24);
const ROOM_CAMERA_OFFSET = new T.Vector3(10, 18, 15);
const sphereGeometry = new T.SphereGeometry(1, 12, 8); sharedGeometries.add(sphereGeometry);
// 펫·탈것은 가까이서 크게 보이므로 매끈한 공을 써요. 숲·마을의 수많은 공은 가벼운 공을 그대로 써요.
const smoothSphereGeometry = new T.SphereGeometry(1, 28, 20); sharedGeometries.add(smoothSphereGeometry);
let activeSphere = sphereGeometry;
const monsterShadowGeometry = new T.CircleGeometry(1, 24); sharedGeometries.add(monsterShadowGeometry);
const particleGeometry = new T.OctahedronGeometry(.09); sharedGeometries.add(particleGeometry);
const expeditionStarGeometry = new T.OctahedronGeometry(.42); sharedGeometries.add(expeditionStarGeometry);
const boxGeometries = new Map<string, T.BoxGeometry>(), cylinderGeometries = new Map<string, T.CylinderGeometry>();
function cachedBox(w: number, h: number, d: number) { const key = `${w},${h},${d}`; if (!boxGeometries.has(key)) { const geo = new T.BoxGeometry(w, h, d); boxGeometries.set(key, geo); sharedGeometries.add(geo); } return boxGeometries.get(key)!; }
function cachedCylinder(top: number, bottom: number, h: number, sides: number) { const key = `${top},${bottom},${h},${sides}`; if (!cylinderGeometries.has(key)) { const geo = new T.CylinderGeometry(top, bottom, h, sides); cylinderGeometries.set(key, geo); sharedGeometries.add(geo); } return cylinderGeometries.get(key)!; }
function material(color: number) { if (!materials.has(color)) materials.set(color, mat(color)); return materials.get(color)!; }
const twoSidedMaterials = new Map<number, T.MeshStandardMaterial>();
function twoSided(color: number) { if (!twoSidedMaterials.has(color)) { const m = mat(color); m.side = T.DoubleSide; twoSidedMaterials.set(color, m); } return twoSidedMaterials.get(color)!; }
/** 매끈한 공으로 모델을 만들고, 날개·망토 같은 얇은 판은 뒤에서 봐도 보이게 양면으로 바꿔요. */
function smoothModel<A extends unknown[]>(build: (...args: A) => T.Group) {
  return (...args: A) => {
    activeSphere = smoothSphereGeometry;
    try {
      const model = build(...args);
      model.traverse(o => { if (o instanceof T.Mesh && (o.geometry.type === 'CircleGeometry' || o.geometry.type === 'ShapeGeometry') && o.material instanceof T.MeshStandardMaterial && !o.material.transparent) o.material = twoSided(o.material.color.getHex()); });
      return model;
    } finally { activeSphere = sphereGeometry; }
  };
}
function mesh(geo: T.BufferGeometry, color: number, x = 0, y = 0, z = 0, parent?: T.Object3D) {
  const m = new T.Mesh(geo, material(color)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m;
}
function ball(p: T.Object3D, color: number, x: number, y: number, z: number, sx = 1, sy = sx, sz = sx) {
  const m = mesh(activeSphere, color, x, y, z, p); m.scale.set(sx, sy, sz); return m;
}
function box(p: T.Object3D, color: number, x: number, y: number, z: number, w: number, h: number, d: number, kind?: Ground) {
  const floor = mesh(cachedBox(w, h, d), color, x, y, z, p);
  if (kind) paintFloor(floor,kind,w,d);
  if (kind && h >= .8 && y >= -.55 && p instanceof T.Scene) edgeMist(p,w,d,z,y-h/2-.12);
  return floor;
}
function cylinder(p: T.Object3D, color: number, x: number, y: number, z: number, top: number, bottom: number, h: number, sides = 16) { return mesh(cachedCylinder(top, bottom, h, sides), color, x, y, z, p); }

const skywardKit:SkywardKit={ball,box,cylinder,mesh};

const teacherOrbMaterial = mat(0x85ebd1);
teacherOrbMaterial.emissive.setHex(0x368f78);

// 광장 카메라를 바라보고 챙을 들어 올려 멀리서도 눈이 보이게 한다.
function makeTeacherWizard() {
  const model = new T.Group(), body = new T.Group(), hat = new T.Group();
  model.add(body);
  model.userData.body = body;
  model.rotation.y = Math.atan2(CAMERA_OFFSET.x, CAMERA_OFFSET.z);
  const robe = 0x546b87, slate = 0x68788c, pine = 0x236454, gold = 0xefca80;
  const skin = 0xffceab, silver = 0xd4dfeb, snow = 0xfffaf0, wood = 0x855334;
  cylinder(body, robe, 0, .67, 0, .31, .56, .94);
  cylinder(body, pine, 0, .23, 0, .55, .58, .13);
  cylinder(body, gold, 0, .3, 0, .55, .56, .035);
  ball(body, silver, 0, 1.52, -.14, .57, .58, .46);
  ball(body, skin, 0, 1.51, .04, .53, .52, .46);
  ball(body, silver, 0, 1.09, .33, .46, .39, .28);
  ball(body, snow, 0, .94, .48, .25, .48, .18);
  for (const side of [-1, 1]) {
    ball(body, 0x594538, side*.2, .15, .17, .19, .15, .29);
    cylinder(body, slate, side*.47, .87, .04, .16, .22, .59, 12).rotation.z = side*.5;
    ball(body, skin, side*.62, .62, .16, .15);
    ball(body, silver, side*.46, 1.43, .1, .14, .4, .21);
    ball(body, 0xe8eef5, side*.23, 1.02, .41, .17, .37, .16).rotation.z = -side*.36;
    ball(body, 0x403644, side*.2, 1.55, .46, .054, .079, .035);
    ball(body, snow, side*.2-.012, 1.58, .491, .017);
    ball(body, 0x666376, side*.21, 1.69, .44, .128, .041, .044).rotation.z = -side*.2;
    ball(body, 0xf49b83, side*.33, 1.43, .39, .077, .04, .026);
    ball(body, snow, side*.14, 1.29, .59, .176, .078, .079).rotation.z = -side*.32;
  }
  ball(body, 0x914e47, 0, 1.21, .643, .068, .042, .024);
  ball(body, 0xffb38c, 0, 1.39, .53, .092, .075, .09);

  body.add(hat);
  hat.name = 'teacher-wizard-hat';
  hat.position.y = 1.96;
  hat.rotation.x = -.38;
  cylinder(hat, slate, 0, 0, 0, .78, .84, .078, 24);
  cylinder(hat, slate, 0, .25, 0, .26, .54, .49);
  cylinder(hat, pine, 0, .104, 0, .461, .536, .13);
  mesh(new T.ConeGeometry(.27, .59, 16), slate, -.105, .72, 0, hat).rotation.z = .4;
  ball(hat, gold, -.24, .12, .45, .12, .12, .065);
  ball(hat, 0xc63850, -.24, .12, .5, .085);

  const staff = new T.Group();
  body.add(staff);
  staff.position.set(.65, .63, .24);
  staff.rotation.z = -.16;
  cylinder(staff, wood, 0, .19, 0, .062, .041, 1.63, 8);
  cylinder(staff, gold, 0, .96, 0, .09, .07, .09, 8);
  for (const side of [-1, 1])
    cylinder(staff, wood, side*.1, 1.1, 0, .032, .066, .32, 7).rotation.z = -side*.61;
  const orb = ball(staff, 0x85ebd1, 0, 1.26, 0, .165);
  orb.material = teacherOrbMaterial;
  ball(staff, snow, -.05, 1.33, .13, .037);
  return model;
}

export function makeCharacter(character: number, outfit: number, weapon: number, outfitLevel = 0, weaponLevel = 0, hairstyle = 0, face = 0) {
  const g = new T.Group(), c = CHARACTERS[character], o = OUTFITS[outfit];
  const body = new T.Group(); g.add(body); g.userData.body = body;
  // Short, rounded chibi proportions. All costumes are visible 3D geometry.
  const left = ball(body, 0x574840, -.19, .18, .05, .19, .2, .28), right = ball(body, 0x574840, .19, .18, .05, .19, .2, .28);
  g.userData.feet = [left, right];g.userData.arms=[];g.userData.hands=[];
  const longCoat=['robe','wizard','dress','hanbok','queen','bard','cloak'].includes(OUTFIT_ART[outfit]);
  cylinder(body, o.color, 0, longCoat?.67:.79, 0, .31, longCoat?.53:.36, longCoat?.88:.61);
  if(!longCoat)for(const side of [-1,1])cylinder(body,0x514058,side*.18,.33,0,.17,.16,.32,8);
  if (!AVATAR_ART) { box(body, o.accent, 0, .81, .32, .63, .12, .1);
  const collar = box(body, o.accent, -.06, 1, .27, .12, .45, .07); collar.rotation.z = -.45;
  ball(body, o.accent, .19, .8, .4, .1, .12, .05); }
  for (const sign of [-1, 1]) {
    const arm = cylinder(body, outfit === 1 && sign < 0 ? 0xffd27f : o.color, sign * .4, .85, 0, .17, .2, .55); arm.rotation.z = sign * .3;g.userData.arms.push(arm);
    const hand=ball(body, c.skin, sign * .49, .57, .02, .16);g.userData.hands.push(hand);
  }
  if (outfit === 2 || outfit === 5) { const cape = cylinder(body, o.color, 0, .73, -.2, .25, .64, 1, 12); cape.scale.z = .6; }
  const head = ball(body, c.skin, 0, 1.5, 0, .53, .52, .46);
  for(const side of [-1,1])ball(body,c.skin,side*.51,1.47,0,.1,.14,.12);
  body.add(salonHairModel(hairstyle,c.hair,o.accent));const faceModel=salonFaceModel(face);body.add(faceModel);g.userData.eyes=faceModel.userData.eyes;
  if (outfit === 5) { cylinder(body, o.color, 0, 1.97, 0, .65, .65, .08); mesh(new T.ConeGeometry(.46, .75, 12), o.color, 0, 2.32, 0, body); }
  if (outfit === 7) { cylinder(body, o.accent, 0, 2.02, 0, .33, .35, .2, 6); ball(body, 0xe781a5, 0, 2.15, .28, .13); }
  if (outfitLevel >= 1) {
    const border = mesh(new T.TorusGeometry(outfit > 2 ? .5 : .4, .045, 5, 24), o.accent, 0, .25, 0, body); border.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) ball(body, o.accent, -.2 + i * .2, .59, .37, .045);
  }
  if (outfitLevel >= 2) {
    const halo = new T.Group(); body.add(halo); g.userData.sparkles = halo;
    for (let i = 0; i < 7; i++) mesh(new T.OctahedronGeometry(.065), o.accent, Math.cos(i * .9) * .8, .6 + (i % 3) * .45, Math.sin(i * .9) * .8, halo);
  }
  const w = new T.Group(); w.position.set(.62, .63, .12); w.rotation.z = -.28; body.add(w);
  g.userData.weapon = w; g.userData.weaponId = weapon;
  if(weapon>=0&&weapon<=26)w.add(createInventoryWeapon(weapon,skywardKit));
  if (weapon >= 27 && weapon < 36) w.add(worldTwoEquipmentModel('weapon',weapon,WEAPONS[weapon].color));
  if(weapon>=36&&weapon<39){w.clear();w.add(createSkywardWeapon(weapon,skywardKit));}
  if(weapon>=39&&weapon<42){w.clear();const c=WEAPONS[weapon].color;cylinder(w,0x775c44,0,.55,0,.05,.06,.85,8);
   if(weapon===39){box(w,c,0,1,0,.68,.3,.3);for(const side of [-1,1])box(w,0xffe3a3,side*.23,1,0,.07,.34,.34);mesh(new T.OctahedronGeometry(.11),0xffffff,0,1.24,0,w);}
   if(weapon===40){const arc=mesh(new T.TorusGeometry(.4,.07,6,18,Math.PI*1.4),c,.15,1.02,0,w);arc.rotation.z=-.5;mesh(new T.ConeGeometry(.11,.36,6),0xe8f9dd,.5,.81,0,w).rotation.z=2.4;}
   if(weapon===41){for(const side of [-1,1]){const cover=box(w,c,side*.18,1,0,.34,.46,.1);cover.rotation.y=side*-.3;box(w,0xfff1d4,side*.18,1,.06,.3,.4,.05);}mesh(new T.OctahedronGeometry(.14),0xbfeef9,0,1.33,.05,w);}
  }
  if(weapon>=V2_START.weapon) w.add(paintWeapon(weapon,skywardKit));
  else if(weapon>=42){w.clear();w.add(createDawnWeapon(weapon,skywardKit));}
  if(outfit>=V2_START.outfit) body.add(paintOutfit(outfit,skywardKit));
  else if(outfit>=32)body.add(createDawnOutfit(outfit,skywardKit,o.color,o.accent));
  if (outfit >= 26 && outfit < 29) body.add(worldTwoEquipmentModel('outfit',outfit,o.color,o.accent));
  if(outfit>=29&&outfit<32)body.add(createSkywardOutfit(outfit,skywardKit,o.color,o.accent));
  if (outfit === 8) { box(body, 0xf55f74, 0, .82, .39, .3, .34, .08); for (const side of [-1, 1]) box(body, 0xf8d9a0, side * .18, .98, .36, .06, .42, .04); }
  if (outfit === 9) { const brim = cylinder(body, o.accent, 0, 1.98, 0, .57, .57, .08); ball(body, o.color, 0, 2.12, 0, .38, .25, .34); }
  if (outfit === 10) { for (const side of [-1, 1]) { const ear = ball(body, o.accent, side * .27, 2.26, 0, .17, .55, .15); ear.rotation.z = side * -.16; } ball(body, 0xffffff, 0, .77, -.38, .22); }
  if (outfit === 11) { mesh(new T.SphereGeometry(.45, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), o.color, 0, 1.94, 0, body); ball(body, o.accent, 0, 2.23, 0, .16); box(body, o.accent, 0, .87, -.42, .52, .58, .18); }
  if (outfit === 12) { for (const side of [-1, 1]) { const ear = mesh(new T.ConeGeometry(.16, .43, 5), o.color, side * .3, 2.12, 0, body); ear.rotation.z = side * -.2; } ball(body, o.accent, 0, .72, .38, .2, .14, .05); }
  if (outfit === 13) { for (const side of [-1, 1]) ball(body, 0xffffff, side * .28, 2.05, 0, .25, .3, .22); for (let i = 0; i < 3; i++) ball(body, 0xffffff, -.22 + i * .22, .72, .4, .09); }
  if (outfit === 14) { for (const side of [-1, 1]) ball(body, 0xeef397, side * .25, 2.02, .03, .28, .18, .18); const cape = mesh(new T.CircleGeometry(.65, 16), 0x78bf70, 0, .82, -.31, body); cape.rotation.x = -.2; }
  if (outfit === 15) { for (const side of [-1, 1]) { const wing = mesh(new T.CircleGeometry(.38, 12), side < 0 ? 0xf7b6dc : 0xaedcf4, side * .42, 1, -.25, body); wing.scale.y = 1.5; } for (let i = 0; i < 3; i++) mesh(new T.OctahedronGeometry(.08), o.accent, -.2 + i * .2, .72, .41, body); }
  if (outfit === 16) { // 해바라기 원피스: 꽃잎 모자와 잎사귀 리본
    for (let i = 0; i < 10; i++) ball(body, i % 2 ? o.color : 0xffd84f, Math.cos(i * Math.PI / 5) * .36, 2.04 + Math.sin(i * Math.PI / 5) * .32, .02, .095, .14, .07);
    ball(body, 0x865b36, 0, 2.04, .04, .17); for (const side of [-1, 1]) { const leaf = mesh(new T.CircleGeometry(.2, 10), o.accent, side * .34, .8, -.28, body); leaf.scale.y = 1.7; leaf.rotation.z = side * -.55; }
  }
  if (outfit === 17) { // 꿀벌 후드: 줄무늬 후드, 더듬이와 투명 날개
    for (const y of [.57, .78, .99]) box(body, y === .78 ? o.accent : o.color, 0, y, .36, .58, .11, .05);
    for (const side of [-1, 1]) { const antenna = cylinder(body, o.accent, side * .17, 2.2, .02, .018, .026, .34, 6); antenna.rotation.z = side * -.3; ball(body, 0xffdf72, side * .22, 2.38, .02, .075); const wing = mesh(new T.CircleGeometry(.3, 12), 0xffefbd, side * .39, .93, -.25, body); wing.scale.y = 1.45; wing.rotation.z = side * -.48; }
  }
  if (outfit === 18) { // 살구빛 구름옷: 구름 소매와 복숭아빛 방울
    for (const side of [-1, 1]) { for (let i = 0; i < 3; i++) ball(body, 0xffead3, side * (.42 + i * .08), .72 + i * .13, -.03, .14 - i * .015); ball(body, o.color, side * .33, 2.05, .02, .2, .13, .11); }
    for (let i = 0; i < 5; i++) ball(body, 0xffead3, -.34 + i * .17, .29, .28, .12, .08, .06); ball(body, 0xf39b74, 0, .76, .4, .12, .14, .05);
  }
  if (outfit === 19) { // 곱셈별 예복: 햇살 왕관과 숫자별 망토
    const cape = mesh(new T.CircleGeometry(.66, 18), o.color, 0, .86, -.32, body); cape.rotation.x = -.16;
    for (let i = 0; i < 7; i++) { const star = mesh(new T.OctahedronGeometry(.075), i % 2 ? o.accent : 0xfff2b0, -.33 + i * .11, .58 + (i % 3) * .2, -.38, body); star.rotation.z = i * .4; }
    for (let i = 0; i < 5; i++) { const ray = mesh(new T.ConeGeometry(.09, .3, 5), o.accent, -.28 + i * .14, 2.18 + Math.abs(i - 2) * .05, .02, body); ray.rotation.z = (i - 2) * -.16; }
  }
  if (outfit === 20) { // 송하나의 별고양이 갑옷: 고양이 투구, 어깨 갑옷, 별 방패
    box(body, 0x6f5c97, 0, .83, .37, .58, .58, .09); box(body, o.accent, 0, .85, .43, .42, .42, .035);
    for (const side of [-1, 1]) {
      ball(body, o.color, side * .43, 1.1, .01, .24, .2, .24); ball(body, o.accent, side * .43, 1.11, .2, .13, .11, .05);
      const ear = mesh(new T.ConeGeometry(.17, .42, 5), o.color, side * .27, 2.16, .01, body); ear.rotation.z = side * -.16;
      const inner = mesh(new T.ConeGeometry(.08, .23, 5), 0xf6b2c5, side * .25, 2.15, .12, body); inner.rotation.z = side * -.16;
    }
    const shield = cylinder(body, 0x6f5c97, -.48, .83, -.2, .43, .43, .12, 8); shield.rotation.z = Math.PI / 2;
    mesh(new T.OctahedronGeometry(.2), o.accent, -.53, .84, -.31, body);
    for (let i = 0; i < 8; i++) ball(body, i % 2 ? 0xffe89b : 0xffffff, Math.cos(i * Math.PI / 4) * .27, .83 + Math.sin(i * Math.PI / 4) * .25, .46, .045, .07, .025);
    ball(body, 0xf4d460, 0, .83, .48, .12); ball(body, 0x7b5a34, 0, .83, .53, .055);
  }
  if (outfit >= 21 && outfit <= 25) { // 새 의상: 꽃·별·리본 장식으로 실루엣도 구분해요.
    const crownColor = [0xb58aca, 0x9bcdf2, 0xef8399, 0xdfefff, 0x78b8a8][outfit - 21];
    for (let i = 0; i < 5; i++) ball(body, i % 2 ? o.accent : crownColor, -.24 + i * .12, 2.1 + Math.sin(i) * .07, .03, .08);
    const cape = mesh(new T.CircleGeometry(.56, 14), o.color, 0, .86, -.32, body); cape.rotation.x = -.16;
    if (outfit === 23) { ball(body, 0xffe7b6, 0, .82, .43, .16); for (const side of [-1, 1]) ball(body, 0xef8399, side * .28, .82, .42, .13); }
    if (outfit === 24) for (const side of [-1, 1]) { const ear = ball(body, o.accent, side * .27, 2.27, .02, .14, .43, .13); ear.rotation.z = side * -.16; }
    if (outfit === 25) for (const side of [-1, 1]) { const wing = mesh(new T.CircleGeometry(.32, 10), side < 0 ? 0xa9e0dd : 0xd5b6ef, side * .42, 1.04, -.25, body); wing.scale.y = 1.45; }
  }
  if (weaponLevel) for (let i = 0; i < weaponLevel; i++) ball(w, 0xffe891, 0, .3 + i * .16, .08, .06);
  const outfitRank=ITEM_RARITIES.indexOf(itemRarity('outfit',outfit,o.price));
  const outfitDetails=addInventoryOutfit(body,outfit,skywardKit);
  styleEquipment(outfitDetails,outfitRank,o.accent);
  if (AVATAR_ART) tailorAvatar(g, body, { character, skin: c.skin, hair: c.hair, color: o.color, accent: o.accent, rank: outfitRank, art: OUTFIT_ART[outfit], longCoat, face, head });
  // Colour-selected cloth parts keep skin, hair, face and animation anchors intact.
  for(const part of [...body.children])if(part instanceof T.Mesh&&part.material instanceof T.MeshStandardMaterial&&(part.material.color.getHex()===o.color||part.material.color.getHex()===o.accent))styleEquipment(part,0,o.accent);
  if(weapon>=0&&WEAPONS[weapon]){
    const rank=ITEM_RARITIES.indexOf(itemRarity('weapon',weapon,WEAPONS[weapon].price));
    const swing=new T.Group();
    swing.add(...w.children.slice());w.add(swing);g.userData.weaponSwing=swing;
    w.scale.setScalar(weapon<27?1.08:1.02);styleEquipment(w,rank,0xffe59c);
  }else w.visible=false;
  g.userData.headMesh = head;
  bindCharacterShoulders(g);
  return g;
}

export function makeMonster(type: number) {
  return monsterModel(type, MONSTERS[type].color, { sphere: smoothSphereGeometry, cube: cachedBox(1,1,1), cone: cachedCylinder(0,1,1,12), circle: monsterShadowGeometry, material });
}

// A friendly original village captain: warm bread-like round face, rosy cheeks and a tiny red cape.
function makeYeontae() {
  const g = new T.Group();
  cylinder(g, 0xd9464c, 0, .66, -.18, .5, .67, 1.15); // little cape
  cylinder(g, 0xf2d596, 0, .68, 0, .46, .58, .9);
  ball(g, 0xf0bd78, 0, 1.54, 0, .68, .62, .55);
  for (const side of [-1, 1]) { ball(g, 0xffffff, side * .22, 1.62, .49, .105, .125, .04); ball(g, 0x423d37, side * .22, 1.62, .535, .045, .06, .02); ball(g, 0xec7880, side * .42, 1.4, .48, .13, .07, .03); }
  const smile = mesh(new T.TorusGeometry(.085, .015, 5, 10, Math.PI), 0x8d5a4e, 0, 1.38, .53, g); smile.rotation.z = Math.PI;
  ball(g, 0xefd363, 0, 2.18, 0, .25, .13, .2); // cute star badge
  for (const side of [-1, 1]) { cylinder(g, 0xe5bc7f, side * .5, .7, 0, .13, .15, .55); ball(g, 0xf0bd78, side * .57, .45, .06, .14); }
  return g;
}

const makeRide = smoothModel((id:number)=>toonCompanion(buildRide(id)));
function buildRide(id: number) {
  if(id>=V2_START.ride) return paintRide(id,skywardKit);
  else if(id>=24)return createDawnRide(id,skywardKit);
  if(id>=19)return createSkywardRide(id,skywardKit);
  const g = new T.Group(), ride = RIDES[id]; g.userData.rideModel = true;
  // 동물 탈것 공통 부품: 눈, 다리, 깃털 날개, 안장. 머리는 목을 세워 앞쪽 위에 두어 탄 사람에게 가려지지 않게 해요.
  const eyes = (y: number, z: number, spread: number, color = 0x2f2a3a) => { for (const side of [-1, 1]) { ball(g, color, side * spread, y, z, .05, .068, .03); ball(g, 0xffffff, side * spread - .015, y + .025, z + .022, .016, .02, .01); } };
  const leg = (x: number, z: number, color: number, hoof: number, h: number) => { cylinder(g, color, x, h / 2 + .06, z, .07, .085, h, 10); ball(g, hoof, x, .07, z, .1, .07, .12); };
  const featherWing = (side: number, colors: readonly number[], x: number, y: number, z: number, size: number) => { colors.forEach((color, i) => { const plume = mesh(new T.CircleGeometry(size * (1 - i * .17), 16), color, side * (x + i * size * .32), y - i * size * .18, z - i * .05, g); plume.scale.set(.62, 1.5, 1); plume.rotation.set(-.35, 0, side * -.7); plume.userData.rideWing = side; }); };
  const saddle = (y: number, color = 0x8d6046) => { box(g, color, 0, y, -.05, .52, .1, .5); ball(g, 0xffd978, 0, y + .06, .2, .08); };
  const neckHead = (body: number, light: number, neckY: number, headY: number, headZ: number) => {
    const neck = ball(g, body, 0, neckY, headZ - .32, .2, .36, .2); neck.rotation.x = -.55;
    ball(g, body, 0, headY, headZ, .25, .23, .3); ball(g, light, 0, headY - .07, headZ + .26, .16, .13, .14);
  };
  if (id === 0) {
    box(g, 0x73b7a3, 0, .34, 0, 1.25, .16, .58); cylinder(g, 0xf39a58, 0, .55, .1, .16, .3, .72, 10).rotation.z = Math.PI / 2;
    for (const side of [-1, 1]) { const wheel = cylinder(g, 0x554b47, side * .48, .22, .08, .23, .23, .15, 12); wheel.rotation.z = Math.PI / 2; ball(g, 0xffd56c, side * .48, .22, .08, .08); ball(g, 0xfff1b0, side * .3, .39, .31, .08, .07, .035); }
  } else if (id === 1) { // 구름양 포포: 몽실 구름 몸, 앞으로 내민 얼굴, 짧은 다리
    for (let i = 0; i < 7; i++) ball(g, 0xf5fbff, (i % 4 - 1.5) * .26, .58 + (i % 2) * .14, (Math.floor(i / 4) - .5) * .5, .36, .32, .4);
    for (const side of [-1, 1]) for (const z of [-.35, .35]) leg(side * .3, z, 0x9a8b84, 0x6c605b, .34);
    ball(g, 0xe6d9cf, 0, .9, .78, .3, .27, .27); for (const x of [-.12, 0, .12]) ball(g, 0xffffff, x, 1.12, .72, .12);
    eyes(.96, 1.02, .11); ball(g, 0xc98f8f, 0, .84, 1.04, .05, .03, .02);
    for (const side of [-1, 1]) { const ear = ball(g, 0xe6d9cf, side * .32, .95, .72, .14, .05, .08); ear.rotation.z = side * -.3; ball(g, 0xf3a6b5, side * .22, .86, 1.0, .06, .04, .02); }
    ball(g, 0xffffff, 0, .72, -.62, .14); saddle(.92);
  } else if (id === 2) { // 도토리 붕붕이: 도토리 차체와 네 바퀴
    ball(g, 0x9a653d, 0, .63, 0, .68, .48, .62); cylinder(g, 0x6d4835, 0, 1.05, 0, .52, .62, .22, 12);
    box(g, 0xf2daa0, 0, .78, .04, .56, .08, .42);
    for (const side of [-1, 1]) for (const front of [-1, 1]) { const wheel = cylinder(g, 0x4c4650, side * .54, .25, front * .42, .19, .19, .16, 10); wheel.rotation.z = Math.PI / 2; ball(g, 0xffdc6c, side * .55, .25, front * .42, .065); }
    for (const side of [-1, 1]) ball(g, 0x493c35, side * .17, 1.04, .54, .045, .06, .025);
    const sprout = cylinder(g, 0x70a85b, 0, 1.38, 0, .035, .045, .35, 7); sprout.rotation.z = -.24; ball(g, 0x8acb75, -.13, 1.49, 0, .17, .08, .09);
  } else if (id === 3) { // 무지개 사슴: 긴 다리, 세운 목, 가지 뿔, 무지개 점박이
    ball(g, 0x82cfb2, 0, .62, 0, .42, .34, .7);
    for (const side of [-1, 1]) for (const z of [-.42, .42]) leg(side * .26, z, 0x6a9f79, 0x5b5149, .52);
    neckHead(0x82cfb2, 0xbfeee0, 1.0, 1.32, .82); ball(g, 0x3d3a3a, 0, 1.28, 1.12, .045, .035, .025); eyes(1.38, 1.04, .15, 0x3a4440);
    for (const side of [-1, 1]) {
      const ear = ball(g, 0xc1a5ee, side * .26, 1.47, .78, .1, .2, .06); ear.rotation.z = side * -.9;
      const antler = cylinder(g, 0xffd77d, side * .12, 1.68, .76, .025, .035, .4, 6); antler.rotation.z = side * -.3;
      const branch = cylinder(g, 0xffd77d, side * .2, 1.7, .8, .02, .025, .2, 6); branch.rotation.z = side * -1.1; ball(g, 0xffe9a8, side * .2, 1.87, .76, .04);
    }
    for (let i = 0; i < 5; i++) ball(g, [0xffe17a, 0xf4a6cd, 0xa9def0, 0xc6f0a8, 0xd9c2f5][i], Math.sin(i * 2.4) * .22, .9 + (i % 2) * .04, -.45 + i * .14, .06, .03, .06);
    ball(g, 0xff8fb4, 0, .8, -.7, .12, .14, .16); saddle(.97);
  } else if (id === 4) { // 별빛 페가수스: 말 몸, 세운 목과 갈기, 세 겹 깃털 날개, 금빛 발굽
    ball(g, 0xd9cefa, 0, .78, 0, .44, .36, .74);
    for (const side of [-1, 1]) for (const z of [-.42, .42]) leg(side * .26, z, 0xc9b5ef, 0xffd76a, .62);
    neckHead(0xd9cefa, 0xf2ecff, 1.16, 1.5, .86); ball(g, 0x6b5a8f, 0, 1.45, 1.15, .05, .03, .025); eyes(1.56, 1.08, .15, 0x45405e);
    for (const side of [-1, 1]) { const ear = mesh(new T.ConeGeometry(.06, .18, 8), 0xf7e9ff, side * .1, 1.78, .78, g); ear.rotation.z = side * -.25; featherWing(side, [0xffffff, 0xf7d3ee, 0xc6e5ff], .42, 1.18, -.05, .46); }
    for (let i = 0; i < 6; i++) ball(g, i % 2 ? 0xffe898 : 0xf7c6ec, 0, 1.72 - i * .11, .62 - i * .1, .09, .1, .08);
    for (let i = 0; i < 4; i++) ball(g, i % 2 ? 0xffe898 : 0xf7c6ec, 0, .86 - i * .1, -.78 - i * .14, .13 - i * .018);
    saddle(1.13, 0x7c68b4);
  } else if (id === 5) { // 솜사탕 열기구: 머리 위 줄무늬 풍선, 밧줄, 탄 사람이 서 있는 바구니
    box(g, 0xa8754e, 0, 1.08, 0, .84, .56, .74); box(g, 0xd4a06a, 0, 1.38, 0, .9, .06, .8);
    for (let i = 0; i < 3; i++) box(g, 0x8d5f3e, 0, .92 + i * .14, .375, .86, .025, .01);
    ball(g, 0xf2a9cf, 0, 3.75, 0, .78, .86, .78); ball(g, 0xffd9e9, 0, 4.55, 0, .26, .1, .26);
    for (let i = 0; i < 4; i++) { const stripe = mesh(new T.TorusGeometry(.79, .035, 8, 32), [0xffe6a0, 0xc5e9ff, 0xfff4c9, 0xd9c6ff][i], 0, 3.75, 0, g); stripe.scale.set(1, 1.09, 1); stripe.rotation.y = i * Math.PI / 4; }
    cylinder(g, 0xf7c9dd, 0, 2.92, 0, .3, .2, .14, 16);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const rope = cylinder(g, 0xf4e2b2, sx * .33, 2.17, sz * .28, .018, .018, 1.6, 6); rope.rotation.set(sz * -.05, 0, sx * .05); }
    const flame = mesh(new T.ConeGeometry(.09, .26, 10), 0xffb84d, 0, 2.72, 0, g); flame.rotation.x = Math.PI;
  } else if (id === 6) { // 달빛 아기용: 세운 목, 뒤로 누운 뿔, 박쥐 날개, 등 가시, 긴 꼬리
    ball(g, 0x7898d8, 0, .78, 0, .48, .4, .76);
    for (const side of [-1, 1]) for (const z of [-.4, .4]) leg(side * .3, z, 0x6a87c8, 0x3f4f86, .5);
    neckHead(0x7898d8, 0xb9cbf2, 1.16, 1.5, .86); for (const side of [-1, 1]) ball(g, 0x2c3560, side * .06, 1.47, 1.15, .025, .018, .012); eyes(1.58, 1.06, .15, 0x343c62);
    const wingShape = new T.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(.2, .34); wingShape.lineTo(.56, .44); wingShape.quadraticCurveTo(.48, .3, .54, .14); wingShape.quadraticCurveTo(.42, .17, .37, .02); wingShape.quadraticCurveTo(.27, .08, .21, -.07); wingShape.quadraticCurveTo(.1, -.02, 0, 0);
    for (const side of [-1, 1]) {
      const horn = mesh(new T.ConeGeometry(.06, .3, 8), 0xffe69a, side * .13, 1.76, .74, g); horn.rotation.set(-.6, 0, side * -.25);
      const wing = mesh(new T.ShapeGeometry(wingShape, 10), 0xaed0f0, side * .34, 1.12, -.05, g); wing.scale.set(side * 1.7, 1.7, 1); wing.rotation.x = -.3; wing.userData.rideWing = side;
    }
    for (let i = 0; i < 5; i++) { const spike = mesh(new T.ConeGeometry(.07, .2, 6), 0xffe69a, 0, 1.15 - Math.abs(i - 1) * .02, -.25 - i * .14, g); spike.rotation.x = -.5; }
    for (let i = 0; i < 6; i++) ball(g, 0x9fc9f0, 0, .82 - i * .04, -.78 - i * .2, .16 - i * .02, .13 - i * .015, .18);
    saddle(1.13, 0x3f4f86);
  } else if (id === 7) { // 오로라 고래: 둥근 지느러미와 물결 꼬리
    ball(g, 0x65b9d8, 0, .82, 0, .94, .55, .72); ball(g, 0x89d7e6, 0, 1.02, .62, .5, .44, .44); ball(g, 0xe8f9ff, 0, .72, .5, .33, .22, .1);
    for (const side of [-1, 1]) { const fin = ball(g, 0x86d5e7, side * .8, .67, -.05, .42, .13, .34); fin.rotation.z = side * .48; ball(g, 0x354662, side * .18, 1.1, .94, .045, .065, .025); const tail = ball(g, 0x9fe6e5, side * .3, .88, -.78, .28, .1, .34); tail.rotation.z = side * .48; }
    for (let i = 0; i < 3; i++) ball(g, 0xb1f2db, -.18 + i * .18, 1.43 + Math.sin(i) * .06, .02, .08, .2, .07);
    for (let i = 0; i < 3; i++) ball(g, 0xe7fbff, .86, 1.05 + i * .2, -.3 + i * .12, .07, .07, .07);
  } else if (id === 8) { // 해바라기 사자: 해바라기 갈기, 꽃잎 날개, 꼬리 술
    ball(g, 0xe4a24d, 0, .78, 0, .48, .38, .72);
    for (const side of [-1, 1]) for (const z of [-.4, .4]) leg(side * .3, z, 0xd9953f, 0xf4d9a8, .5);
    neckHead(0xe4a24d, 0xfbe1b0, 1.12, 1.45, .86);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const petal = ball(g, i % 2 ? 0xf4c947 : 0xe89b3e, Math.cos(a) * .36, 1.45 + Math.sin(a) * .36, .76, .1, .2, .06); petal.rotation.z = a - Math.PI / 2; }
    ball(g, 0x6b4a2e, 0, 1.39, 1.15, .06, .045, .03); eyes(1.52, 1.12, .14, 0x493b32);
    for (const side of [-1, 1]) { ball(g, 0xe4a24d, side * .2, 1.68, .82, .08); featherWing(side, [0xfff2b8, 0xffe08a, 0xf4c947], .42, 1.18, -.05, .42); }
    for (let i = 0; i < 4; i++) ball(g, 0xe4a24d, 0, .82 + i * .06, -.78 - i * .13, .055); ball(g, 0x9a5a2a, 0, 1.08, -1.3, .12);
    saddle(1.14);
  } else if (id === 9) { // 꿀벌 하늘마차: 탄 사람이 앉는 꿀단지 마차와 앞에서 끄는 꿀벌
    cylinder(g, 0xf3c43f, 0, 1.0, 0, .56, .46, .62, 20); const rim = mesh(new T.TorusGeometry(.56, .06, 8, 24), 0xf9df8a, 0, 1.31, 0, g); rim.rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ball(g, 0xffd25c, Math.cos(a) * .5, 1.18, Math.sin(a) * .5, .07, .14, .07); }
    for (const side of [-1, 1]) box(g, 0x8a6a3c, side * .3, 1.12, .75, .04, .04, .7);
    ball(g, 0xf0bd38, 0, 1.25, 1.35, .4, .34, .48); for (const z of [1.15, 1.38, 1.6]) { const f = Math.sqrt(Math.max(.05, 1 - ((z - 1.35) / .48) ** 2)) * 1.03; ball(g, 0x4f4338, 0, 1.25, z, .4 * f, .34 * f, .04); }
    ball(g, 0xf6d95e, 0, 1.42, 1.82, .26, .24, .22); eyes(1.47, 2.0, .1, 0x3d3733); ball(g, 0xf1a6a0, .17, 1.38, 1.98, .05, .03, .02); ball(g, 0xf1a6a0, -.17, 1.38, 1.98, .05, .03, .02);
    for (const side of [-1, 1]) { const antenna = cylinder(g, 0x4f4338, side * .1, 1.74, 1.86, .02, .025, .28, 6); antenna.rotation.z = side * -.3; ball(g, 0x4f4338, side * .15, 1.87, 1.86, .05); featherWing(side, [0xfff2c5, 0xd9f3ed], .32, 1.55, 1.25, .34); }
    const stinger = mesh(new T.ConeGeometry(.06, .2, 8), 0x4f4338, 0, 1.25, .82, g); stinger.rotation.x = -Math.PI / 2;
  } else if (id === 10) { // 반짝 킥보드: 낮은 발판, 긴 손잡이, 작은 바퀴 두 개
    box(g, 0x67c7f2, 0, .2, 0, .42, .08, 1.15); box(g, 0xffffff, 0, .25, 0, .18, .02, .9);
    for (const z of [-.5, .56]) { const wheel = cylinder(g, 0x4b4750, 0, .13, z, .13, .13, .1, 12); wheel.rotation.z = Math.PI / 2; ball(g, 0xffd56c, 0, .13, z, .04, .04, .06); }
    const pole = cylinder(g, 0xe9eef2, 0, .58, .54, .026, .03, .86, 8); pole.rotation.x = -.12; box(g, 0x3f8fc2, 0, 1.0, .5, .56, .045, .045);
    for (const side of [-1, 1]) ball(g, 0xff9a6c, side * .3, 1, .5, .055, .055, .09); ball(g, 0xfff1b0, 0, .88, .62, .06, .05, .03);
  } else if (id === 11) { // 바람 자전거: 두 바퀴, 가는 프레임, 안장, 바구니
    for (const z of [-.52, .52]) { const wheel = mesh(new T.TorusGeometry(.33, .035, 6, 20), 0x3c4a42, 0, .37, z, g); wheel.rotation.y = Math.PI / 2; ball(g, 0xdfe7e3, 0, .37, z, .05, .05, .05); }
    box(g, 0x7ccf88, 0, .52, .06, .06, .06, .95); const down = box(g, 0x62b872, 0, .45, -.12, .05, .05, .62); down.rotation.x = .55;
    box(g, 0x7ccf88, 0, .6, -.3, .05, .3, .05); box(g, 0x7ccf88, 0, .6, .5, .05, .46, .05).rotation.x = -.18;
    box(g, 0x8d6046, 0, .79, -.3, .24, .07, .32); box(g, 0x3c4a42, 0, .86, .5, .56, .05, .05);
    for (const side of [-1, 1]) ball(g, 0xffd978, side * .3, .86, .5, .05, .05, .08);
    box(g, 0xe7c88c, 0, .66, .72, .34, .2, .22); ball(g, 0xff7f8e, 0, .8, .72, .08);
  } else if (id === 12) { // 번개 오토바이: 굵은 바퀴, 연료통, 전조등, 배기관
    for (const z of [-.66, .66]) { const wheel = cylinder(g, 0x2f2c33, 0, .36, z, .36, .36, .2, 14); wheel.rotation.z = Math.PI / 2; const hub = cylinder(g, 0xd7dadf, 0, .36, z, .17, .17, .24, 10); hub.rotation.z = Math.PI / 2; }
    box(g, 0x3b3b44, 0, .52, .02, .34, .3, 1.0); ball(g, 0xe0524e, 0, .82, .2, .22, .17, .34); ball(g, 0xf06a63, 0, .86, .3, .12, .06, .18);
    box(g, 0x2a2a31, 0, .76, -.32, .3, .1, .55); box(g, 0xe0524e, 0, .62, -.7, .28, .05, .3);
    const fork = box(g, 0xc7ccd3, 0, .6, .56, .08, .62, .08); fork.rotation.x = -.35; cylinder(g, 0x2a2a31, 0, 1.0, .46, .03, .03, .78, 8).rotation.z = Math.PI / 2;
    ball(g, 0xfff4b0, 0, .92, .72, .12, .12, .08); const exhaust = cylinder(g, 0xb8bdc6, .24, .3, -.4, .06, .08, .7, 8); exhaust.rotation.x = Math.PI / 2;
    for (const side of [-1, 1]) ball(g, 0xffffff, side * .38, 1, .46, .05, .05, .08);
  } else if (id === 13) { // 황금별 스포츠카: 낮은 차체, 오픈 운전석, 황금 줄무늬, 날개, 네 바퀴
    box(g, 0x2b3a67, 0, .34, 0, 1.2, .32, 2.2); box(g, 0x34477c, 0, .54, .78, 1.1, .16, .66); box(g, 0x34477c, 0, .54, -.88, 1.1, .16, .42);
    for (const side of [-1, 1]) { box(g, 0x2b3a67, side * .56, .62, -.1, .08, .3, 1.1); box(g, 0xf3c43f, side * .6, .45, 0, .03, .05, 2.05); }
    box(g, 0xf3c43f, 0, .64, .78, .16, .02, .66); box(g, 0xf3c43f, 0, .64, -.88, .16, .02, .42);
    box(g, 0xefe3c4, 0, .5, -.28, .72, .2, .5); const glass = box(g, 0xbfe6ff, 0, .74, .86, 1.0, .2, .035); glass.rotation.x = -.5;
    for (const side of [-1, 1]) box(g, 0xf3c43f, side * .5, .68, .86, .04, .22, .04); ball(g, 0xf3c43f, 0, .65, 1.02, .07, .07, .03);
    box(g, 0xf3c43f, 0, .56, 1.1, .8, .06, .05); for (const side of [-1, 1]) ball(g, 0xfff4b0, side * .38, .54, 1.1, .1, .08, .05);
    for (const side of [-1, 1]) ball(g, 0xff5f6d, side * .4, .56, -1.1, .09, .07, .04);
    for (const side of [-1, 1]) for (const z of [-.7, .72]) { const wheel = cylinder(g, 0x2b2830, side * .62, .31, z, .31, .31, .24, 16); wheel.rotation.z = Math.PI / 2; const hub = cylinder(g, 0xf3c43f, side * .64, .31, z, .16, .16, .26, 10); hub.rotation.z = Math.PI / 2; }
    box(g, 0x1f2a4c, 0, 1.0, -1.08, 1.1, .05, .3); for (const side of [-1, 1]) box(g, 0xf3c43f, side * .4, .84, -1.0, .05, .3, .05);
    const wheelRing = mesh(new T.TorusGeometry(.17, .025, 6, 14), 0x1f1f25, 0, .86, .3, g); wheelRing.rotation.x = -.8; ball(g, 0xf3c43f, 0, .86, .3, .045, .045, .03);
  } else if (id === 14) { // 빨간판다 롤러스케이트: 앞코에 빨간판다 얼굴, 뒤꿈치에 줄무늬 꼬리
    for (const side of [-1, 1]) {
      box(g, 0xe97762, side * .26, .3, 0, .3, .18, .72); box(g, 0xfff1e4, side * .26, .4, 0, .32, .03, .74);
      for (const z of [-.25, .25]) { const wheel = cylinder(g, 0x4e5360, side * .26, .12, z, .11, .11, .12, 14); wheel.rotation.z = Math.PI / 2; ball(g, 0xffd56c, side * .26, .12, z, .04, .04, .07); }
      ball(g, 0xd9653f, side * .26, .36, .4, .15, .13, .12); ball(g, 0xfff1e4, side * .26, .33, .5, .08, .06, .05); ball(g, 0x2e2420, side * .26, .35, .55, .025);
      for (const e of [-1, 1]) { ball(g, 0x2e2420, side * .26 + e * .06, .41, .5, .022, .03, .015); ball(g, 0xfff1e4, side * .26 + e * .06, .45, .49, .03, .015, .01); ball(g, 0xd9653f, side * .26 + e * .1, .48, .38, .05, .05, .03); }
      for (let i = 0; i < 4; i++) ball(g, i % 2 ? 0x6b3a2a : 0xd9653f, side * .26, .34 + i * .02, -.42 - i * .09, .07 - i * .008);
    }
  } else if (id === 15) { // 민들레 글라이더: 머리 위 민들레 솜털 낙하산, 줄기, 씨앗 의자
    ball(g, 0x9a6b3c, 0, .86, 0, .32, .14, .3); ball(g, 0xc99562, 0, .95, 0, .26, .05, .24);
    cylinder(g, 0x8fbf6a, 0, 2.05, -.36, .03, .035, 2.3, 8);
    ball(g, 0xfffdf4, 0, 3.32, -.36, .88, .42, .88); ball(g, 0xf7efd8, 0, 3.18, -.36, .82, .2, .82); ball(g, 0xf0c85b, 0, 3.12, -.36, .14, .08, .14);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ball(g, i % 2 ? 0xffffff : 0xfff6dc, Math.cos(a) * .86, 3.22 + (i % 2) * .05, -.36 + Math.sin(a) * .86, .17, .14, .17); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .3; ball(g, 0xffffff, Math.cos(a) * .42, 3.66, -.36 + Math.sin(a) * .42, .16, .12, .16); }
    for (let i = 0; i < 5; i++) { const seed = ball(g, 0xfffaf0, Math.cos(i * 1.26) * 1.05, 3.0 - (i % 2) * .15, -.36 + Math.sin(i * 1.26) * 1.05, .05, .07, .05); seed.userData.rideGlow = true; }
  } else if (id === 16) { // 별토끼 로켓: 눕힌 로켓 몸, 토끼 귀가 달린 앞코, 둥근 창, 꼬리 불꽃
    const hull = cylinder(g, 0xa88de0, 0, .66, -.05, .36, .36, 1.3, 20); hull.rotation.x = Math.PI / 2;
    const nose = mesh(new T.ConeGeometry(.36, .55, 20), 0xffc4dc, 0, .66, .875, g); nose.rotation.x = Math.PI / 2;
    for (const side of [-1, 1]) { const ear = ball(g, 0xffffff, side * .12, 1.08, .78, .07, .26, .05); ear.rotation.set(-.4, 0, side * -.2); ball(g, 0xffb3cf, side * .12, 1.08, .81, .035, .18, .02).rotation.set(-.4, 0, side * -.2); }
    const window1 = mesh(new T.TorusGeometry(.13, .03, 8, 20), 0xffe37c, .36, .7, .2, g); window1.rotation.y = Math.PI / 2; ball(g, 0xdff4ff, .35, .7, .2, .02, .11, .11);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + Math.PI / 2, fin = mesh(new T.ConeGeometry(.2, .42, 3), 0xffc4dc, Math.cos(a) * .4, .66 + Math.sin(a) * .4, -.6, g); fin.rotation.set(Math.PI / 2, 0, a - Math.PI / 2); }
    const ringBand = mesh(new T.TorusGeometry(.37, .035, 8, 24), 0xffe37c, 0, .66, .3, g); ringBand.rotation.y = 0;
    for (let i = 0; i < 3; i++) { const fire = mesh(new T.ConeGeometry(.26 - i * .07, .4 + i * .15, 12), [0xff8a5c, 0xffb84d, 0xffe37c][i], 0, .66, -.9 - i * .12, g); fire.rotation.x = -Math.PI / 2; }
    for (let i = 0; i < 4; i++) { const star = mesh(new T.OctahedronGeometry(.05), 0xffffff, Math.sin(i * 1.7) * .25, .4 + i * .15, -1.3 - i * .15, g); star.userData.rideGlow = true; }
  } else if (id === 17) { // 구름버스 보송이: 둥근 버스 몸, 창문, 얼굴, 구름 바퀴, 지붕 위 자리
    box(g, 0xcfeafa, 0, .62, 0, .96, .66, 1.7); for (const z of [-.85, .85]) { const cap = cylinder(g, 0xcfeafa, 0, .62, z, .33, .33, .96, 16); cap.rotation.z = Math.PI / 2; cap.scale.set(1, 1, 1); }
    box(g, 0xffffff, 0, .97, 0, 1.0, .06, 1.8);
    for (const side of [-1, 1]) for (let i = -1; i <= 1; i++) { box(g, 0x8fc3e6, side * .485, .72, i * .45, .02, .26, .32); box(g, 0xffffff, side * .49, .72, i * .45, .015, .3, .03); }
    eyes(.74, 1.2, .2, 0x2f3a46); ball(g, 0xf3a6b5, .32, .6, 1.17, .07, .045, .02); ball(g, 0xf3a6b5, -.32, .6, 1.17, .07, .045, .02); const smile = mesh(new T.TorusGeometry(.06, .015, 6, 12, Math.PI), 0x2f3a46, 0, .62, 1.2, g); smile.rotation.z = Math.PI;
    for (const side of [-1, 1]) for (const z of [-.6, .6]) { ball(g, 0xffffff, side * .45, .22, z, .22); ball(g, 0xf0f8ff, side * .5, .2, z + .1, .14); }
    for (const z of [-.7, -.2, .3, .75]) for (const side of [-1, 1]) ball(g, 0xffffff, side * .46, 1.0, z, .13);
  } else if (id === 18) { // 베리혜성 썰매: 말려 올라간 금빛 썰매 날, 의자 등받이, 앞의 큰 베리, 긴 혜성 꼬리
    box(g, 0xea7192, 0, .62, 0, .78, .16, 1.3); box(g, 0xffd6df, 0, .72, -.05, .66, .06, 1.1); box(g, 0xea7192, 0, .95, -.6, .78, .5, .1);
    for (const side of [-1, 1]) { box(g, 0xffe5a0, side * .34, .3, 0, .06, .05, 1.5); const curl = mesh(new T.TorusGeometry(.2, .03, 8, 18, Math.PI), 0xffe5a0, side * .34, .5, .75, g); curl.rotation.y = Math.PI / 2; for (const z of [-.4, .4]) box(g, 0xffe5a0, side * .34, .45, z, .04, .3, .04); }
    ball(g, 0xe0405e, 0, .95, .66, .2, .2, .18); for (let i = 0; i < 6; i++) ball(g, 0xffe9a2, Math.cos(i) * .12, .95 + Math.sin(i * 1.3) * .12, .82, .022); for (const side of [-1, 1]) { const leaf = mesh(new T.CircleGeometry(.07, 10), 0x72ad67, side * .06, 1.16, .66, g); leaf.scale.y = 1.6; leaf.rotation.z = side * .6; }
    for (let i = 0; i < 8; i++) { const glow = ball(g, [0xffe690, 0xffd0dc, 0xffffff][i % 3], Math.sin(i * 1.3) * .06 * i, .7 + Math.sin(i * .8) * .08, -.85 - i * .2, .2 - i * .02); if (i % 3 === 2) glow.userData.rideGlow = true; }
  }
  // 안장은 동물 탈것마다 등 높이에 맞춰 위에서 따로 얹어요. 씽씽카·붕붕이·고래는 여기서 기본 안장을 받아요.
  if (id === 0 || id === 2 || id === 7) { box(g, 0x8d6046, 0, .92, -.05, .5, .12, .42); ball(g, 0xffd978, 0, .98, .12, .09); }
  if (ride.flying) { const glow = mesh(new T.TorusGeometry(.42, .025, 5, 16), 0xffec9f, 0, .25, 0, g); glow.rotation.x = Math.PI / 2; glow.userData.rideGlow = true; }
  return g;
}

const makePet = smoothModel((id:number)=>toonCompanion(buildPet(id)));
function buildPet(id: number) {
  if(id>=V2_START.pet) return paintPet(id,skywardKit);
  else if(id>=24)return createDawnPet(id,skywardKit);
  if(id>=21)return createSkywardPet(id,skywardKit);
  if(id===PPOJJAK_PET_ID)return createPpojjakiPet();
  const g = new T.Group(), pet = PETS[id];
  const body = new T.Group(); g.add(body);
  const eye = (side: number, x: number, y: number, z: number, color = 0x35423e, scale = 1) => {
    ball(body, color, side * x, y, z, .04 * scale, .058 * scale, .024).userData.petEye = true;
    ball(body, 0xffffff, side * (x - .012), y + .023 * scale, z + .018, .012 * scale, .016 * scale, .008).userData.petEye = true;
  };
  const cheek = (side: number, x: number, y: number, z: number, color = 0xf3a6b5) => ball(body, color, side * x, y, z, .065, .032, .018);
  const paw = (side: number, color: number, x = .21, y = .16, z = .22) => {
    const foot = ball(body, color, side * x, y, z, .13, .1, .18); foot.userData.petPaw = side; return foot;
  };
  const tailRoot = new T.Group(); tailRoot.position.set(0, .34, -.2); tailRoot.userData.petTail = id * .7 + 1; body.add(tailRoot);
  // 박쥐 날개: 뼈대 세 줄과 물결 모양 막. 어깨에 붙어 펄럭여요.
  const batWing = (side: number, bone: number, skin: number, x: number, y: number, z: number, size: number) => {
    const wing = new T.Group(); wing.position.set(side * x, y, z); wing.rotation.y = side * -.55; wing.userData.petWing = side; body.add(wing);
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.2, .34); s.lineTo(.56, .44); s.quadraticCurveTo(.48, .3, .54, .14); s.quadraticCurveTo(.42, .17, .37, .02); s.quadraticCurveTo(.27, .08, .21, -.07); s.quadraticCurveTo(.1, -.02, 0, 0);
    const skinMesh = mesh(new T.ShapeGeometry(s, 10), skin, 0, 0, 0, wing); skinMesh.scale.set(side * size, size, 1);
    for (const [bx, by, len] of [[.28, .39, .3], [.27, .19, .28], [.18, .08, .2]] as const) { const rod = ball(wing, bone, side * bx * size * .55, by * size * .55, .01, len * size * .55, .022, .022); rod.rotation.z = side * Math.atan2(by, bx); }
    ball(wing, bone, 0, 0, 0, .05);
    return wing;
  };
  // 아기용 공통 몸: 앞으로 나온 주둥이, 뒤로 누운 뿔, 등 가시, 배 비늘, 박쥐 날개
  const dragon = (main: number, head: number, belly: number, horn: number, wingSkin: number) => {
    ball(body, main, 0, .34, -.02, .38, .32, .42); ball(body, head, 0, .68, .16, .3, .27, .27);
    ball(body, belly, 0, .32, .34, .2, .25, .07); for (let i = 0; i < 4; i++) ball(body, horn, 0, .2 + i * .1, .39 - Math.abs(i - 1.5) * .02, .13 - i * .015, .03, .025);
    ball(body, head, 0, .58, .38, .17, .12, .14); ball(body, belly, 0, .53, .44, .12, .05, .08);
    for (const side of [-1, 1]) {
      ball(body, 0x3d4a3f, side * .06, .62, .51, .022, .016, .012);
      eye(side, .12, .75, .38, 0x2f3a46, 1.15); cheek(side, .2, .6, .4, 0xf1a8b4); paw(side, belly);
      const hornMesh = mesh(new T.ConeGeometry(.06, .26, 8), horn, side * .13, .93, .06, body); hornMesh.rotation.set(-.55, 0, side * -.28);
      const fin = mesh(new T.ConeGeometry(.05, .14, 6), horn, side * .27, .76, .1, body); fin.rotation.z = side * -1.1;
      batWing(side, main, wingSkin, .26, .5, -.14, .95);
    }
    for (let i = 0; i < 5; i++) { const a = Math.PI * (.62 + i * .1), spike = mesh(new T.ConeGeometry(.05, .14, 6), horn, 0, .34 + Math.sin(a) * .3, -.02 + Math.cos(a) * .4, body); spike.rotation.x = -(a - Math.PI / 2) * .9; }
    for (let i = 0; i < 5; i++) { ball(tailRoot, main, 0, .03 + i * .025, -.22 - i * .12, .14 - i * .018, .11 - i * .012, .15); mesh(new T.ConeGeometry(.04 - i * .004, .12, 6), horn, 0, .15 - i * .01, -.22 - i * .12, tailRoot); }
    const tip = mesh(new T.ConeGeometry(.08, .16, 4), horn, 0, .1, -.86, tailRoot); tip.rotation.x = -Math.PI / 2;
  };

  if (id === 0) { // 딸기 햄찌: 통통한 볼, 등 줄무늬, 딸기 배낭
    ball(body, pet.color, 0, .33, 0, .38, .32, .39); ball(body, 0xe7b27d, 0, .59, .18, .3, .27, .27);
    ball(body, 0xffeee1, 0, .33, .34, .24, .21, .08); ball(body, 0xffd2bd, 0, .56, .43, .075, .055, .032);
    for (const side of [-1, 1]) { eye(side, .11, .63, .42); cheek(side, .22, .52, .4); paw(side, 0xffe8d5); ball(body, 0xffd3a0, side * .2, .79, .1, .12); ball(body, 0xfff0d9, side * .18, .79, .18, .06, .075, .025); }
    for (let i = -1; i <= 1; i++) box(body, 0x9b714d, i * .095, .39, -.37, .045, .37, .025);
    ball(tailRoot, 0xf0c092, -.27, .08, -.12, .12, .12, .16);
    ball(body, 0xe95e74, .29, .68, .1, .15, .14, .1); for (let i = 0; i < 4; i++) ball(body, 0xffe9a2, .24 + (i % 2) * .08, .65 + Math.floor(i / 2) * .08, .2, .018);
    for (const side of [-1, 1]) { const leaf = mesh(new T.CircleGeometry(.08, 8), 0x72ad67, .29 + side * .055, .82, .11, body); leaf.scale.y = 1.4; leaf.rotation.z = side * .6; }
  } else if (id === 1) { // 구름 토끼콩: 긴 귀, 구름 털, 리본
    ball(body, pet.color, 0, .34, 0, .33, .34, .37); ball(body, 0xf8f2f5, 0, .62, .18, .29, .28, .26);
    for (let i = 0; i < 5; i++) ball(body, 0xffffff, -.2 + i * .1, .34 + (i % 2) * .08, -.31, .14);
    ball(body, 0xfff7f2, 0, .51, .39, .16, .14, .055); ball(body, 0xf4b9c6, 0, .55, .435, .055, .04, .025);
    for (const side of [-1, 1]) { eye(side, .11, .65, .4, 0x4e5264, 1.08); cheek(side, .21, .54, .38, 0xf2b6c6); paw(side, 0xffffff, .2, .15, .22); const ear = ball(body, pet.color, side * .13, 1.03, .12, .1, .42, .1); ear.rotation.z = side * -.12; ear.userData.petEar = side; const inner = ball(body, 0xffcbd8, side * .13, 1.04, .2, .046, .3, .025); inner.rotation.z = side * -.12; inner.userData.petEar = side; }
    ball(tailRoot, 0xffffff, 0, .06, -.25, .19); ball(body, 0x8fcde4, -.1, .43, .4, .11, .08, .05); ball(body, 0x8fcde4, .1, .43, .4, .11, .08, .05); ball(body, 0xffe6a8, 0, .43, .43, .05);
  } else if (id === 2) { // 숲냥이 모리: 줄무늬 꼬리, 흰 양말, 수염과 방울
    ball(body, pet.color, 0, .34, -.02, .35, .31, .41); ball(body, pet.color, 0, .61, .19, .29, .27, .27);
    ball(body, 0xfff0df, 0, .5, .4, .17, .14, .06); ball(body, 0xd98f90, 0, .54, .445, .052, .035, .024);
    for (const side of [-1, 1]) { eye(side, .105, .66, .42, 0x35574a, 1.04); cheek(side, .21, .54, .39); paw(side, 0xfff0df); const ear = mesh(new T.ConeGeometry(.12, .32, 5), pet.color, side * .17, .91, .13, body); ear.rotation.z = side * -.15; ear.userData.petEar = side; const inner = mesh(new T.ConeGeometry(.055, .18, 5), 0xf5c3c5, side * .15, .88, .21, body); inner.rotation.z = side * -.15; inner.userData.petEar = side; for (const y of [.49, .56]) { const whisker = box(body, 0x8e7569, side * .24, y, .44, .2, .012, .012); whisker.rotation.z = side * (y < .52 ? .12 : -.12); } }
    for (let i = 0; i < 5; i++) { const segment = ball(tailRoot, i % 2 ? 0x8a6654 : pet.color, .04, .03 + i * .035, -.18 - i * .13, .105 - i * .009, .1, .14); segment.rotation.x = -.08 * i; }
    for (const side of [-1, 1]) box(body, 0x795c4e, side * .12, .78, .28, .045, .19, .025).rotation.z = side * -.22;
    const collar = mesh(new T.TorusGeometry(.2, .024, 5, 16), 0x7cc5ac, 0, .47, .19, body); collar.rotation.x = Math.PI / 2; ball(body, 0xffd96a, 0, .39, .42, .065).userData.petCharm = true;
  } else if (id === 3) { // 별부엉이 루루: 목 없는 알 몸, 큰 얼굴 원반과 금빛 눈테, 몸에 붙은 날개, 깃털 귀
    ball(body, pet.color, 0, .48, 0, .4, .46, .36); ball(body, 0xe9def7, 0, .33, .17, .27, .27, .2);
    for (let row = 0; row < 3; row++) for (let i = -1; i <= 1; i++) { const v = ball(body, 0xb9a6d6, i * .09, .42 - row * .085, .35 - row * .01, .04, .018, .014); v.rotation.z = i * .5; }
    for (const side of [-1, 1]) {
      ball(body, 0xf6efff, side * .13, .67, .26, .17, .17, .11); ball(body, 0xf1c867, side * .13, .68, .35, .1, .1, .03); eye(side, .13, .68, .375, 0x2f2640, 1.5);
      const brow = ball(body, 0x806aa4, side * .14, .82, .31, .11, .025, .03); brow.rotation.z = side * .35;
      const tuft = new T.Group(); tuft.position.set(side * .22, .88, .04); tuft.userData.petEar = side; body.add(tuft); const feather = ball(tuft, 0x806aa4, side * .04, .08, 0, .06, .15, .045); feather.rotation.z = side * -.5;
      const wing = new T.Group(); wing.position.set(side * .34, .64, -.02); wing.userData.petWing = side; body.add(wing);
      ball(wing, 0xa08cc1, side * .03, -.17, 0, .1, .25, .17); ball(wing, 0x806aa4, side * .04, -.35, -.04, .07, .11, .11); for (let i = 0; i < 3; i++) ball(wing, 0xd9ccef, side * .1, -.1 - i * .09, .06, .02, .035, .02);
      for (let toe = 0; toe < 3; toe++) ball(body, 0xf2a94e, side * .12 + (toe - 1) * .045, .05, .27, .028, .025, .06);
    }
    const beak = mesh(new T.ConeGeometry(.05, .13, 8), 0xf2a94e, 0, .57, .4, body); beak.rotation.x = Math.PI - .35;
    ball(tailRoot, 0x806aa4, 0, .02, -.16, .16, .07, .14);
    const moon = mesh(new T.TorusGeometry(.12, .032, 6, 16, Math.PI * 1.45), 0xffe789, .27, 1.0, .1, body); moon.rotation.z = -.4; moon.userData.petCharm = true;
  } else if (id === 4) { // 아기용 베리링: 초록 아기용, 머리 위 베리 장식
    dragon(pet.color, 0x82cba0, 0xd8f2bf, 0xf3d77a, 0xbdeccf);
    ball(body, 0xe95e74, .2, .95, .12, .07); ball(body, 0x72ad67, .2, 1.02, .12, .04, .02, .04);
  } else if (id === 5) { // 꿀벌 몽이: 줄무늬 몸, 네 장 날개, 꽃 왕관
    ball(body, 0xf2c94c, 0, .38, -.05, .38, .31, .44); ball(body, 0xf6d95e, 0, .67, .21, .28, .25, .25);
    for (const z of [-.28, -.04, .18]) { const f = Math.sqrt(1 - ((z + .05) / .44) ** 2) * 1.03; ball(body, 0x51463d, 0, .38, z, .38 * f, .31 * f, .045); } // 몸을 감싸는 둥근 줄무늬
    ball(body, 0xffe4a1, 0, .57, .42, .16, .12, .055); ball(body, 0x6f4a31, 0, .58, .465, .05, .035, .025);
    for (const side of [-1, 1]) { eye(side, .105, .71, .42, 0x443a35, 1.08); cheek(side, .2, .58, .39, 0xf1a6a0); const antenna = cylinder(body, 0x4b4036, side * .1, .94, .12, .018, .025, .28, 5); antenna.rotation.z = side * -.28; antenna.userData.petEar = side; ball(body, 0x4b4036, side * .16, 1.05, .12, .05); for (let wingIndex = 0; wingIndex < 2; wingIndex++) { const wing = mesh(new T.CircleGeometry(wingIndex ? .16 : .23, 10), wingIndex ? 0xd9f3ed : 0xfff2c5, side * (.27 + wingIndex * .09), .53 - wingIndex * .18, -.09, body); wing.scale.y = wingIndex ? 1.25 : 1.5; wing.rotation.z = side * (.5 + wingIndex * .12); wing.userData.petWing = side; } for (let leg = 0; leg < 3; leg++) { const tinyLeg = cylinder(body, 0x5a4a3f, side * (.2 + leg * .04), .2 + leg * .06, .02 - leg * .11, .012, .015, .22, 5); tinyLeg.rotation.z = side * -.62; } }
    const stinger = mesh(new T.ConeGeometry(.06, .2, 5), 0x51463d, 0, .34, -.48, body); stinger.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 5; i++) ball(body, i % 2 ? 0xffffff : 0xffdf64, Math.cos(i * 1.26) * .18, .91 + Math.sin(i * 1.26) * .14, .08, .055); ball(body, 0x9a6d42, 0, .91, .09, .06);
  } else if (id === 6) { // 해바라기 여우: 큰 꽃꼬리, 흰 가슴털, 검은 발끝
    ball(body, pet.color, 0, .34, -.02, .37, .31, .42); ball(body, 0xedae68, 0, .65, .19, .3, .27, .29);
    ball(body, 0xffedda, 0, .5, .41, .18, .14, .06); ball(body, 0x4d4138, 0, .54, .465, .055, .04, .025); ball(body, 0xffedda, 0, .3, .38, .16, .22, .05);
    for (const side of [-1, 1]) { eye(side, .11, .7, .43, 0x44392f, 1.08); cheek(side, .22, .57, .4, 0xf2a3a0); paw(side, 0x55473c); const ear = mesh(new T.ConeGeometry(.14, .4, 5), pet.color, side * .18, .97, .12, body); ear.rotation.z = side * -.18; ear.userData.petEar = side; const inner = mesh(new T.ConeGeometry(.065, .23, 5), 0xf4b0a1, side * .16, .93, .2, body); inner.rotation.z = side * -.18; inner.userData.petEar = side; }
    for (let i = 0; i < 6; i++) ball(tailRoot, i < 4 ? pet.color : 0xffedda, .08 * Math.sin(i * .55), .03 + i * .06, -.18 - i * .14, .2 - i * .012, .18, .2);
    ball(body, 0x8c6744, .23, .88, .16, .12); for (let i = 0; i < 10; i++) ball(body, i % 2 ? 0xffdf55 : 0xf6bd3f, .23 + Math.cos(i * Math.PI / 5) * .18, .88 + Math.sin(i * Math.PI / 5) * .18, .14, .055, .09, .04);
    for (let i = 0; i < 5; i++) ball(body, i % 2 ? 0xf6cb45 : 0xe5a344, Math.cos(i * 1.26) * .22, .38 + Math.sin(i * 1.26) * .19, -.37, .1, .13, .08);
  } else if (id === 7) { // 도토리 다람쥐 콩이: 도토리 모자, 볼주머니, 크게 말린 복슬 꼬리, 도토리 안은 앞발
    ball(body, pet.color, 0, .33, -.02, .36, .32, .4); ball(body, pet.color, 0, .62, .18, .29, .27, .27); ball(body, 0xffe9c9, 0, .3, .37, .2, .22, .05);
    ball(body, 0xffe9c9, 0, .5, .4, .16, .13, .06); ball(body, 0x4d3a2e, 0, .54, .445, .05, .036, .024);
    for (const side of [-1, 1]) {
      eye(side, .105, .67, .41, 0x3d2f27, 1.08); cheek(side, .22, .55, .38, 0xf2a3a0); ball(body, 0xe0a56e, side * .2, .5, .3, .1, .09, .09); paw(side, 0xffe9c9, .15, .27, .38);
      const ear = mesh(new T.ConeGeometry(.095, .26, 5), pet.color, side * .2, .91, .08, body); ear.rotation.z = side * -.2; ear.userData.petEar = side;
      const tuft = mesh(new T.ConeGeometry(.03, .1, 5), 0x7a4a2b, side * .21, 1.06, .08, body); tuft.rotation.z = side * -.2; tuft.userData.petEar = side;
    }
    ball(body, 0x8a5a36, 0, .93, .14, .24, .1, .24); ball(body, 0xc99562, 0, .86, .14, .2, .06, .2); cylinder(body, 0x6b4a2d, 0, 1.03, .14, .012, .018, .09, 5);
    ball(body, 0x9a6a3c, 0, .28, .44, .07, .09, .07);
    for (let i = 0; i < 6; i++) ball(tailRoot, i < 4 ? pet.color : 0xffe2b8, 0, .08 + i * .12, -.1 - Math.sin(i * .5) * .2, .2 - i * .005, .17, .2);
  } else if (id === 8) { // 신비의 별: 반짝이는 금빛 별 몸통, 졸린 듯 귀여운 얼굴, 별가루와 빛 고리
    const k = .6, cy = .6;
    const outline = new T.Shape();
    for (let i = 0; i < 10; i++) { const radius = (i % 2 ? .3 : .68) * k, angle = Math.PI / 2 + i * Math.PI / 5, x = Math.cos(angle) * radius, y = Math.sin(angle) * radius; if (i === 0) outline.moveTo(x, y); else outline.lineTo(x, y); }
    outline.closePath();
    mesh(new T.ExtrudeGeometry(outline, { depth: .2, bevelEnabled: true, bevelThickness: .05, bevelSize: .045, bevelSegments: 2 }), pet.color, 0, cy, -.1, body);
    ball(body, 0xffe27a, 0, cy, 0, .2, .2, .13); ball(body, 0xfffbe0, -.13, cy + .24, .16, .06, .03, .015);
    for (const side of [-1, 1]) { eye(side, .08, cy + .04, .17, 0x6b4a1f, .95); cheek(side, .16, cy - .07, .165, 0xff9f8a); }
    ball(body, 0x8a5a24, 0, cy - .09, .175, .035, .018, .012);
    mesh(new T.TorusGeometry(.62, .012, 6, 40), 0xfff3b0, 0, cy, -.2, body);
    for (let i = 0; i < 6; i++) { const sparkle = ball(body, i % 2 ? 0xffffff : 0xfff0a8, Math.cos(i * 1.05 + .4) * .6, cy + Math.sin(i * 1.05 + .4) * .52, -.1, .035); sparkle.userData.petCharm = true; }
  } else if (id === 9) { // 달빛 수달 모모: 넓은 꼬리, 반달 가방, 물방울 장식
    ball(body, pet.color, 0, .34, -.03, .4, .27, .46); ball(body, pet.color, 0, .67, .2, .3, .27, .29);
    ball(body, 0xffedcf, 0, .33, .39, .22, .19, .055); ball(body, 0xffedcf, 0, .57, .42, .18, .13, .055); ball(body, 0x5a4035, 0, .6, .475, .052, .035, .025);
    for (const side of [-1, 1]) { eye(side, .105, .72, .43, 0x263e48, 1.08); cheek(side, .21, .59, .405, 0xf2a6a4); paw(side, 0x9fd3d7, .22, .18, .22); ball(body, pet.color, side * .23, .88, .12, .105); ball(body, 0xe8c6ad, side * .23, .88, .19, .055); }
    for (let i = 0; i < 6; i++) { const tail = ball(tailRoot, i < 4 ? 0x5f9eaa : 0xa8d9df, 0, .02 + i * .025, -.2 - i * .14, .17 - i * .01, .1, .2); tail.rotation.x = -.05 * i; }
    const moon = mesh(new T.TorusGeometry(.13, .035, 5, 16, Math.PI * 1.5), 0xffe58a, -.25, .79, .2, body); moon.rotation.z = -.55; moon.userData.petCharm = true;
    for (let i = 0; i < 3; i++) { const drop = ball(body, 0xbcecff, .32 + i * .08, .47 + i * .12, -.12, .05 - i * .008); drop.userData.petCharm = true; }
  } else if (id === 10) { // 무지개 알파카 포포: 겨울 목, 구름 털, 색동 안장
    ball(body, 0xece2d2, 0, .35, -.04, .43, .32, .47); for (const x of [-.25, 0, .25]) for (const y of [.27, .48]) ball(body, x === 0 && y > .4 ? 0xffffff : pet.color, x, y, -.25, .22);
    ball(body, 0xead9c4, 0, .66, .02, .17, .36, .18); ball(body, pet.color, 0, .93, .18, .3, .28, .28); ball(body, 0xfff0dc, 0, .82, .42, .17, .13, .06); ball(body, 0xb98177, 0, .85, .475, .05, .035, .025);
    for (const side of [-1, 1]) { eye(side, .105, .98, .43, 0x493c46, 1.12); cheek(side, .21, .84, .4, 0xf4aeba); const ear = mesh(new T.ConeGeometry(.095, .28, 5), 0xd8c3aa, side * .2, 1.22, .11, body); ear.rotation.z = side * -.32; ear.userData.petEar = side; paw(side, side < 0 ? 0xe89d9d : 0x79c9c4, .23, .13, .18); }
    for (let i = 0; i < 5; i++) ball(body, [0xef8b91, 0xf4c45d, 0x79c9c4, 0x82a9df, 0xb38ad7][i], -.28 + i * .14, .5, .37, .09, .045, .03);
    for (let i = 0; i < 5; i++) { const tuft = ball(body, i % 2 ? 0xffffff : 0xf4ecdf, -.18 + i * .09, 1.18 + (i % 2) * .07, .16, .115); tuft.userData.petCharm = true; }
    for (let i = 0; i < 3; i++) ball(tailRoot, 0xffffff, 0, .08 + i * .05, -.18 - i * .09, .15 - i * .025);
  } else if (id === HERO_BREAD_PET_ID) { // 호빵 별용사 팡팡: 독자적인 빵 영웅, 산호빛 볼과 남색 별망토
    ball(body, 0x3e436f, 0, .39, -.08, .34, .34, .3); // 영웅복
    ball(body, pet.color, 0, .78, .18, .43, .42, .3); ball(body, 0xefc28d, 0, .81, .31, .34, .33, .13); // 두 겹의 호빵 얼굴
    for (const side of [-1, 1]) {
      eye(side, .13, .88, .46, 0x3b2a2a, 1.18); ball(body, 0xf06f67, side * .25, .73, .42, .12, .095, .045);
      const glove = ball(body, 0xffd85d, side * .38, .42, .15, .14, .13, .15); glove.userData.petPaw = side;
      const boot = ball(body, 0x75d8cc, side * .17, .12, .08, .15, .1, .2); boot.rotation.z = side * .12; boot.userData.petPaw = side;
      const cape = mesh(new T.CircleGeometry(.36, 8), 0x564077, side * .22, .46, -.3, body); cape.scale.set(.75, 1.25, 1); cape.rotation.z = side * .22; cape.userData.petWing = side;
    }
    ball(body, 0xe85b58, 0, .79, .47, .1, .085, .05); const smile = mesh(new T.TorusGeometry(.095, .018, 5, 16, Math.PI), 0x7c3d45, 0, .67, .47, body); smile.rotation.z = Math.PI;
    const badge = mesh(new T.OctahedronGeometry(.11), 0xffe376, 0, .43, .28, body); badge.scale.y = 1.18; badge.userData.petCharm = true;
    const belt = box(body, 0xf1c75d, 0, .3, .18, .6, .075, .06); belt.rotation.x = -.08; box(body, 0xffffff, 0, .3, .225, .11, .1, .035);
    const halo = mesh(new T.TorusGeometry(.31, .028, 6, 24), 0xffef9a, 0, 1.25, .03, body); halo.rotation.x = Math.PI / 2; halo.userData.petCharm = true;
    for (let i = 0; i < 5; i++) { const star = mesh(new T.OctahedronGeometry(.055), i % 2 ? 0xffffff : 0xffde6b, Math.cos(i * 1.26) * .5, .72 + Math.sin(i * 1.26) * .45, -.15, body); star.userData.petCharm = true; }
  } else if (id === 12) { // 별구름 아기새 루미: 구름 몸, 겹날개, 별 깃털
    for (let i = 0; i < 5; i++) ball(body, i % 2 ? 0xffffff : pet.color, -.2 + i * .1, .43 + (i % 2) * .08, -.04, .22, .19, .22);
    ball(body, 0xf5f9ff, 0, .72, .2, .29, .27, .27); ball(body, 0xffd57a, 0, .63, .47, .075, .055, .12);
    for (const side of [-1, 1]) {
      eye(side, .105, .76, .43, 0x39455d, 1.12); cheek(side, .2, .65, .4, 0xf1aebe);
      const wing = new T.Group(); wing.position.set(side * .3, .48, -.04); wing.rotation.z = side * .38; wing.userData.petWing = side; body.add(wing);
      for (let feather = 0; feather < 3; feather++) { const plume = mesh(new T.CircleGeometry(.2 - feather * .025, 12), [0xffffff, 0xc8e4ff, 0x9fc7f2][feather], side * feather * .08, -.08 * feather, 0, wing); plume.scale.y = 1.55; plume.rotation.z = side * .22; }
      const tuft = mesh(new T.ConeGeometry(.06, .21, 5), 0xc4dcfa, side * .1, 1.0, .1, body); tuft.rotation.z = side * -.28;
    }
    for (let i = -1; i <= 1; i++) { const feather = mesh(new T.ConeGeometry(.09, .34, 5), i === 0 ? 0xa9d2f3 : 0xeaf5ff, i * .12, .35, -.36, body); feather.rotation.x = -1.08; }
    const star = mesh(new T.OctahedronGeometry(.11), 0xffdf6f, .26, .94, .12, body); star.userData.petCharm = true;
  } else if (id === 13) { // 달빛 아기용 세라: 보랏빛 아기용, 달빛 날개와 초승달 장식
    dragon(pet.color, 0xa998e1, 0xe7ddff, 0xffe8a6, 0xd6ccff);
    const moon = mesh(new T.TorusGeometry(.13, .036, 6, 18, Math.PI * 1.5), 0xffe990, .26, 1.02, .16, body); moon.rotation.z = -.55; moon.userData.petCharm = true;
  } else if (id === 14) { // 오로라 날개고양이 나비: 고양이 얼굴과 무지개 세 겹 날개
    ball(body, pet.color, 0, .37, -.02, .38, .32, .42); ball(body, 0x9ce3d6, 0, .69, .2, .3, .28, .29); ball(body, 0xf1fff9, 0, .56, .42, .17, .14, .06);
    for (const side of [-1, 1]) {
      eye(side, .11, .76, .43, 0x2f4c55, 1.13); cheek(side, .22, .61, .4, 0xf2a6be); paw(side, 0xf1fff9);
      const ear = mesh(new T.ConeGeometry(.14, .4, 5), pet.color, side * .19, 1.02, .12, body); ear.rotation.z = side * -.17;
      const inner = mesh(new T.ConeGeometry(.065, .22, 5), 0xf5bad2, side * .17, .98, .21, body); inner.rotation.z = side * -.17;
      const wing = new T.Group(); wing.position.set(side * .35, .53, -.14); wing.rotation.z = side * .4; wing.userData.petWing = side; body.add(wing);
      const colors = [0xffb7d3, 0xbccaff, 0x9ce7da];
      for (let feather = 0; feather < 3; feather++) { const plume = mesh(new T.CircleGeometry(.26 - feather * .025, 14), colors[feather], side * feather * .11, -.1 * feather, 0, wing); plume.scale.y = 1.65; plume.rotation.z = side * .3; }
    }
    for (let i = 0; i < 6; i++) ball(tailRoot, [0x86d7cf, 0xa8dce8, 0xcabef1][i % 3], .08 * Math.sin(i * .6), .04 + i * .065, -.18 - i * .13, .18 - i * .01, .15, .19);
    const crown = mesh(new T.TorusGeometry(.22, .025, 5, 22), 0xffea96, 0, 1.18, .05, body); crown.rotation.x = Math.PI / 2; crown.userData.petCharm = true;
    for (let i = 0; i < 5; i++) { const sparkle = mesh(new T.OctahedronGeometry(.045), i % 2 ? 0xffffff : 0xffe47d, Math.cos(i * 1.257) * .48, .72 + Math.sin(i * 1.257) * .4, -.12, body); sparkle.userData.petCharm = true; }
  } else if (id === 15) { // 복숭아 너구리 보보: 눈가 가면 무늬, 둥근 귀, 고리 무늬 꼬리, 복숭아 주머니
    ball(body, pet.color, 0, .34, -.02, .38, .32, .4); ball(body, pet.color, 0, .65, .18, .32, .27, .28); ball(body, 0xfff1e4, 0, .3, .35, .2, .2, .06);
    ball(body, 0xfff1e4, 0, .56, .4, .17, .12, .08); ball(body, 0x3d302c, 0, .59, .48, .055, .038, .026);
    for (const side of [-1, 1]) {
      const mask = ball(body, 0x5a4440, side * .12, .68, .38, .12, .075, .04); mask.rotation.z = side * -.28; eye(side, .12, .685, .42, 0x1f1a19, 1.1);
      ball(body, 0xfff1e4, side * .13, .78, .36, .08, .03, .03); cheek(side, .23, .56, .37); paw(side, 0x5a4440);
      const ear = new T.Group(); ear.position.set(side * .21, .87, .08); ear.userData.petEar = side; body.add(ear); ball(ear, pet.color, 0, 0, 0, .1, .11, .06); ball(ear, 0x5a4440, 0, 0, .04, .055, .06, .03);
    }
    for (let i = 0; i < 6; i++) ball(tailRoot, i % 2 ? 0x5a4440 : pet.color, 0, .06 + i * .05, -.16 - i * .11, .17 - i * .008, .16, .13);
    const strap = box(body, 0xc77b5f, 0, .46, .35, .045, .62, .02); strap.rotation.z = .75;
    ball(body, 0xffb3a0, -.3, .27, .2, .13, .12, .12); ball(body, 0xff8f86, -.3, .27, .28, .06, .1, .05); const leaf = mesh(new T.CircleGeometry(.06, 10), 0x72ad67, -.27, .4, .22, body); leaf.scale.y = 1.6; leaf.rotation.z = -.7;
  } else if (id === 16) { // 민들레 강아지 단추: 늘어진 귀, 혀, 눈가 얼룩, 민들레 솜털 꼬리
    ball(body, pet.color, 0, .34, -.02, .37, .31, .41); ball(body, pet.color, 0, .65, .18, .3, .27, .27); ball(body, 0xfff3df, 0, .3, .35, .19, .21, .06);
    ball(body, 0xfff3df, 0, .55, .4, .17, .12, .1); ball(body, 0x3a2c28, 0, .6, .5, .06, .045, .03); ball(body, 0xf28a95, 0, .47, .46, .045, .055, .02);
    ball(body, 0xc99a55, .12, .7, .37, .1, .09, .05);
    for (const side of [-1, 1]) {
      eye(side, .11, .7, .42, 0x2d2622, 1.12); cheek(side, .21, .57, .39); paw(side, 0xfff3df);
      const ear = ball(body, 0xc99a55, side * .29, .66, .14, .09, .2, .11); ear.rotation.z = side * .3;
    }
    cylinder(tailRoot, pet.color, 0, .14, -.12, .04, .05, .26, 8).rotation.x = -.6;
    ball(tailRoot, 0xffffff, 0, .3, -.26, .16); for (let i = 0; i < 8; i++) { const seed = ball(tailRoot, 0xfffbe9, Math.cos(i * .785) * .16, .3 + Math.sin(i * .785) * .16, -.26, .035); seed.userData.petCharm = true; }
    for (let i = 0; i < 8; i++) ball(body, 0xf4d35c, .19 + Math.cos(i * .785) * .07, .9 + Math.sin(i * .785) * .07, .2, .04, .04, .02); ball(body, 0xe0a52c, .19, .9, .21, .035);
  } else if (id === 17) { // 구름양 아기 메에: 몽실 털뭉치 몸, 크림색 얼굴, 옆으로 난 귀, 말린 뿔
    ball(body, pet.color, 0, .38, -.04, .36, .3, .38);
    for (const [x, y, z] of [[-.25, .42, .02], [.25, .42, .02], [0, .6, -.1], [-.18, .56, -.22], [.18, .56, -.22], [0, .42, -.32], [-.27, .3, -.18], [.27, .3, -.18], [0, .62, .1]] as const) ball(body, 0xffffff, x, y, z, .19);
    ball(body, 0xf6dcc8, 0, .62, .3, .21, .2, .19);
    for (const [x, y] of [[-.11, .82], [0, .86], [.11, .82]] as const) ball(body, 0xffffff, x, y, .26, .1);
    ball(body, 0xc98f8f, 0, .56, .48, .04, .025, .02);
    for (const side of [-1, 1]) {
      eye(side, .08, .66, .46, 0x3a3238, 1.05); cheek(side, .14, .57, .44);
      const ear = new T.Group(); ear.position.set(side * .25, .66, .24); ear.userData.petEar = side; body.add(ear); const flap = ball(ear, 0xf6dcc8, side * .04, 0, 0, .12, .05, .07); flap.rotation.z = side * -.3; ball(ear, 0xf3b9c0, side * .05, 0, .03, .07, .025, .04);
      const horn = mesh(new T.TorusGeometry(.065, .026, 8, 14, Math.PI * 1.5), 0xf5d38a, side * .19, .8, .24, body); horn.rotation.set(0, side * .4, side > 0 ? 0 : Math.PI);
      paw(side, 0xb59a8a, .19, .1, .2);
    }
    ball(tailRoot, 0xffffff, 0, .06, -.2, .12);
  } else if (id === 18) { // 무지개 해파리 젤리: 반구 갓, 무지개 테두리, 흔들리는 촉수
    const glow = new T.MeshStandardMaterial({ color: pet.color, roughness: .3, emissive: pet.color, emissiveIntensity: .18 });
    const bell = new T.Mesh(new T.SphereGeometry(.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glow); bell.position.set(0, .52, 0); bell.castShadow = true; body.add(bell);
    const under = mesh(new T.CircleGeometry(.41, 32), 0xc8f0f4, 0, .515, 0, body); under.rotation.x = Math.PI / 2;
    const rainbow = [0xffb3c7, 0xffd98a, 0xbdf0a8, 0x9fdcf5, 0xc9b6f2];
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ball(body, rainbow[i % 5], Math.cos(a) * .4, .5, Math.sin(a) * .4, .075, .05, .075); }
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + .5; ball(body, 0xe9fbff, Math.cos(a) * .18, .86 + (i % 2) * .02, Math.sin(a) * .18 - .05, .06, .035, .06); }
    ball(body, 0xfffbe8, -.14, .82, .22, .07, .035, .035);
    for (const side of [-1, 1]) { eye(side, .11, .68, .38, 0x2b3b48, 1.15); cheek(side, .2, .62, .36, 0xf6a9c0); }
    const smile = mesh(new T.TorusGeometry(.04, .012, 6, 12, Math.PI), 0x2b3b48, 0, .62, .395, body); smile.rotation.z = Math.PI;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3, strand = new T.Group(); strand.position.set(Math.cos(a) * .22, .48, Math.sin(a) * .22); strand.userData.petEar = i % 2 ? 1 : -1; body.add(strand); for (let k = 0; k < 4; k++) ball(strand, rainbow[(i + k) % 5], Math.sin(k * 1.4 + i) * .035, -.08 - k * .1, 0, .045 - k * .006, .065, .045 - k * .006); }
  } else if (id === 19) { // 별꼬리 여우 라온: 밤하늘색 여우, 금빛 별이 달린 큰 꼬리, 별가루 날개
    ball(body, pet.color, 0, .36, -.02, .37, .31, .42); ball(body, 0x9aa2e6, 0, .67, .19, .3, .27, .29);
    ball(body, 0xf4f1ff, 0, .52, .41, .18, .14, .07); ball(body, 0x2e2a4a, 0, .56, .47, .055, .04, .025); ball(body, 0xf4f1ff, 0, .32, .36, .16, .22, .06);
    for (const side of [-1, 1]) {
      eye(side, .11, .72, .43, 0x262244, 1.1); cheek(side, .22, .59, .4, 0xf2a6c8); paw(side, 0x3c3770);
      const ear = mesh(new T.ConeGeometry(.14, .4, 8), pet.color, side * .18, .99, .12, body); ear.rotation.z = side * -.18; ear.userData.petEar = side;
      const inner = mesh(new T.ConeGeometry(.065, .23, 8), 0xd9c9ff, side * .16, .95, .2, body); inner.rotation.z = side * -.18; inner.userData.petEar = side;
      const wing = new T.Group(); wing.position.set(side * .3, .5, -.12); wing.userData.petWing = side; body.add(wing);
      for (let feather = 0; feather < 3; feather++) { const plume = mesh(new T.CircleGeometry(.18 - feather * .03, 14), [0xe3e6ff, 0xb9c1f5, 0x8c95e0][feather], side * feather * .09, -.07 * feather, 0, wing); plume.scale.y = 1.5; plume.rotation.z = side * .3; }
    }
    for (let i = 0; i < 6; i++) ball(tailRoot, i < 4 ? pet.color : 0xb8bff2, .06 * Math.sin(i * .6), .05 + i * .075, -.16 - i * .12, .19 - i * .012, .17, .19);
    const star = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .07 : .16, a = Math.PI / 2 + i * Math.PI / 5; if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r); else star.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    const tipStar = mesh(new T.ExtrudeGeometry(star, { depth: .06, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }), 0xffd75e, 0, .58, -.86, tailRoot); tipStar.userData.petCharm = true;
    for (let i = 0; i < 5; i++) { const dust = mesh(new T.OctahedronGeometry(.035), i % 2 ? 0xffffff : 0xffe58a, Math.cos(i * 1.26) * .45, .65 + Math.sin(i * 1.26) * .35, -.1, body); dust.userData.petCharm = true; }
  } else { // 예비: 새 펫을 추가하면 기본 몸으로 보여요
    ball(body, pet.color, 0, .35, -.02, .4, .34, .32); ball(body, pet.color, 0, .68, .2, .3, .28, .28);
    ball(body, 0xffefdc, 0, .55, .42, .17, .14, .06); ball(body, 0x5a4541, 0, .58, .47, .052, .035, .025);
    for (const side of [-1, 1]) { eye(side, .11, .74, .43, 0x38424a, 1.12); cheek(side, .22, .61, .4); paw(side, pet.color); }
  }
  // 빛나는 목걸이와 이름표는 펫들의 공통 모험 장비예요. (몸 자체가 장식인 펫은 제외)
  if (![2, 3, 8, 18, HERO_BREAD_PET_ID].includes(id)) { const collar = mesh(new T.TorusGeometry(.2, .024, 5, 16), id > 2 ? 0xbbeeff : 0xf4d478, 0, .48, .18, body); collar.rotation.x = Math.PI / 2; }
  if (![2, 8, 18, HERO_BREAD_PET_ID].includes(id)) { const charm = mesh(new T.OctahedronGeometry(.065), id > 2 ? 0xbbeeff : 0xffd788, 0, .38, .44, body); charm.userData.petCharm = true; }
  g.position.set(-1.05, .02, -.7); g.userData.petModel = true; g.userData.petBody = body; return g;
}

function makeHeroPetAura(ride: number) {
  const aura = new T.Group(); aura.position.y = ride >= 0 ? riderHeight(ride) : 0; aura.userData.heroPetAura = true;
  const floorRing = mesh(new T.TorusGeometry(.75, .035, 6, 30), 0xffd75e, 0, .12, 0, aura); floorRing.rotation.x = Math.PI / 2; floorRing.userData.heroAuraRing = 1;
  const skyRing = mesh(new T.TorusGeometry(.58, .025, 6, 26), 0xfff5bd, 0, 1.12, 0, aura); skyRing.rotation.x = Math.PI / 2; skyRing.userData.heroAuraRing = -1;
  for (let i = 0; i < 8; i++) {
    const sparkle = mesh(new T.OctahedronGeometry(i % 2 ? .055 : .075), i % 2 ? 0xffffff : 0xffdf6f, Math.cos(i * Math.PI / 4) * .82, .58 + (i % 3) * .3, Math.sin(i * Math.PI / 4) * .82, aura);
    sparkle.userData.heroAuraSparkle = i;
  }
  return aura;
}

const FOREST_PALETTES: Partial<Record<ForestKind, { sky: number; ground: number; accent: number; foliage: number }>> = {
  multiplication: { sky: 0xffe7b8, ground: 0xe7d99b, accent: 0xf2bd72, foliage: 0x8dbb65 },
  addition: { sky: 0xfdf0c8, ground: 0xdbe8a4, accent: 0xea9a86, foliage: 0x7dbd5d },
  subtraction: { sky: 0xf8dcc0, ground: 0xe6c993, accent: 0xd9894a, foliage: 0xd98a44 },
};
const FOREST_GATES: Record<ForestKind, number> = { division: 0xc087d2, multiplication: 0xe5a743, addition: 0xe86f68, subtraction: 0xd98a44 };

export class World {
  scene = new T.Scene(); renderer: T.WebGLRenderer; camera: T.OrthographicCamera;
  player = new T.Group(); private entities: Entity[] = []; private coins: { mesh: T.Group; id: number; y: number }[] = []; private stars: { mesh: T.Group; id: number; y: number; label: HTMLDivElement }[] = [];
  private colliders: { x: number; z: number; r: number; id?: string }[] = []; private platforms = stagePlatforms(0); stage = 0; forest: ForestKind = 'division';
  private keys = new Set<string>(); private stick = { x: 0, z: 0 }; private clock = new T.Clock(); private time = 0; private vy = 0; private grounded = true;
  private particles: { mesh: T.Mesh; v: T.Vector3; life: number }[] = []; private lastSafe = new T.Vector3(0, 0, 8); private follow = new T.Vector3(0, 0, 1);
  private weatherKind: 'none' | 'rain' | 'snow' | 'leaves' | 'fireflies' = 'none';
  private winterLights: T.Vector3[] = [];
  private christmas: ChristmasOverlay | null = null;
  private ambienceScene: AmbienceScene | null = null;
  private lowQuality = false;
  private storybook = new StorybookScene();
  private walkBlend = 0;
  private motionSpeed = 0;
  /** 칭호 이동 속도 보너스(1.00~1.02). main.ts가 장착 칭호에서 계산해 넣어요. */
  titleMoveSpeed = 1;
  private characterHitAt = -Infinity;
  private shadowFloor = 0;
  private weatherMesh: T.InstancedMesh | null = null;
  private weatherDrops: { x: number; y: number; z: number; speed: number; sway: number; phase: number }[] = [];
  private weatherDummy = new T.Object3D();
  private sun: T.DirectionalLight; private envArt: { texture: T.Texture; dispose: () => void } | null = null; private shadowHalf = 0; private labelLayer: HTMLDivElement; private selectedId: string | null = null;
  private plazaVisual: PlazaWorld;
  private championStatue: ChampionStatue | null = null;
  private championEntries: ChampionEntry[] = [];
  private championCached = true;
  private planetVisual:T.Group|null=null;private astralGateway:T.Group|null=null;
  private guideTarget: { object: T.Object3D; name: string; arrivalDistance: number } | null = null; private guideElement: HTMLDivElement;
  private attackMotion: { style: AttackStyle; elapsed: number; from: number[] } | null = null;
  private poseStop = 0; private shakeLife = 0; private shakeReady = 0;
  private combatVfx: CombatVfx | null = null; private rideIndex = -1; private petIndex = -1; private petModel: T.Group | null = null; private petTargetId: number | null = null; private animationRunning = false;
  private rideAnimated: T.Object3D[] = []; private butterflies: T.Object3D[] = []; private furnitureRoot: T.Group | null = null;
  private trailScenery: T.Group | null = null; private trailNext = 0;
  private storyScenery: T.Group | null = null; private restoredBridge = false;
  private storyActivityRoot: T.Group | null = null; private activityMarkers: { at: T.Vector3; label: HTMLDivElement }[] = [];
  private storyActivityFocus: T.Vector3 | null = null; private craftAnimated: T.Object3D[] = [];
  private petIdle = 0; private petWalk = 0; private petMotion = false; private petEating = false;
  private petReaction: PetReaction | null = null; private petReactUntil = 0; private petCharm: T.Group | null = null;
  private petAnimated: T.Object3D[] = [];
  onPetWalk = (_distance: number) => {};
  private shadowSweep = 0; private tempScale = new T.Vector3(); private tempSphere = new T.Sphere();
  private tempProjection = new T.Vector3(); private tempTarget = new T.Vector3(); private tempWorld = new T.Vector3(); private cameraTarget = new T.Vector3();
  inMarket=false; /** 금융의 숲은 2026-12-14에 닫혔어요. 옛 검사식과 맞추려고 늘 false로 남겨요. */ readonly inFinanceForest=false; private signResources:{texture:T.Texture;material:T.Material;geometry:T.BufferGeometry}[]=[];
  private signFontReady: Promise<unknown> | null = null;
  /** 폰(짧은 변 600px 이하) 화면인지. resize()가 정해요. */
  private compactView = false;
  /** 작은 표지판(운영자 소식·명예의 전당·우체통·기부함처럼 폭 4 이하). 폰에서는 가장 가까운 하나만 또렷하게 보여요. */
  private smallSigns: T.Object3D[] = [];
  private focusSign: T.Object3D | null = null;
  private focusSignFrame = -1;
  private nearestSmallSign() {
    const frame = this.renderer.info.render.frame;
    if (this.focusSignFrame === frame) return this.focusSign;
    this.focusSignFrame = frame; this.focusSign = null;
    let best = 7; const at = new T.Vector3();
    for (const sign of this.smallSigns) {
      if (!sign.parent) continue;
      let shown = true; sign.traverseAncestors(a => { if (!a.visible) shown = false; }); if (!shown) continue;
      sign.getWorldPosition(at); const d = Math.hypot(at.x - this.player.position.x, at.z - this.player.position.z);
      if (d < best) { best = d; this.focusSign = sign; }
    }
    return this.focusSign;
  }
  inAcademy=false; readonly skillRuntime=new SkillRuntime(); private skillModels=new Map<SkillId,T.Group>(); private skillGuide=false; private trial:{id:SkillId;started:number;distance:number;last:T.Vector3}|null=null; onAcademyTrial=(_id:SkillId)=>{};
  inAstralStudy:AstralLocation|null=null;private astralSave:Save|null=null;
  inHunting=false; inTraining=false; inWorldTwo:WorldTwoLocation|null=null;
  private combatRuntime: HuntingRuntime | null = null; private combatWorld: HuntingWorld | null = null;
  private huntCooldownUntil: Partial<Record<SkillId, number>> = {};
  private combatProfile: { job: JobId | null; learned: readonly SkillId[]; loadout: readonly (SkillId | null)[];upgrades?:Partial<Record<SkillId,number>> } = { job: null, learned: [], loadout: [] };
  private huntTarget: string | null = null; private combatSave: Save | null = null;
  private combatAimUntil = 0; private combatAimAngle = 0;
  private chargeMotion: { remaining: number; direction: { x: number; z: number } } | null = null;
  private trainingOptions: TrainingOptions | null = null;
  private trainingStats = { mode: 'single' as TrainingOptions['mode'], skill: null as SkillId | null, damage: 0, hits: 0, casts: 0, targetsHit: 0, elapsed: 0, complete: false, blocked: 0, rooted: 0 };
  private trainingTargets = new Set<string>(); private trainingHitSkills = new Set<SkillId>();
  private trainingEffects = new Map<SkillId, Set<string>>(); private trainingSkillTargets = new Map<SkillId, Set<string>>();
  private trainingCastAt: Partial<Record<SkillId, number>> = {}; private trainingWindDistance = 0; private trainingLast = new T.Vector3();
  onHuntEvent = (_event: HuntEvent) => {};
  inHomestead=false; private homeRoot:T.Group|null=null; private homeSave:Save|null=null; private homeTargets:ReturnType<typeof visitorTargets>=[]; private discoveryRoot:T.Group|null=null;
  private homeVisitors:{entity:Entity;cell:number;path:number[];pause:number;turn:number;kind:number}[]=[];
  hallGuideDog: T.Group | null = null;
  active = false; paused = true; inRoom = false; onCollect = (_id: number) => {}; onStar = (_id: number) => {}; onInteract = (_id: string) => {}; onAttack = (_id: string | null) => {}; onNear = (_name: string | null, _id: string | null) => {}; onJump = () => {}; onRescue = () => {}; onStageLoaded = (_stage: number) => {};
  private roomActivity:{id:number;kind:RoomActionKind;stand:T.Vector3;book:T.Group|null;page:number;bench?:string;lie?:boolean}|null=null;
  private roomActivityPanel!:HTMLDivElement;
  constructor(private container: HTMLElement, initialLow=false, private tier=initialLow?1:3) {
    this.lowQuality=initialLow;
    mountSky(this.scene,container);
    applyWatercolorScene(this.scene, 0xd0eade, 58, 112);
    const touchDevice = matchMedia('(pointer: coarse)').matches;
    this.renderer = new T.WebGLRenderer({ antialias: this.tier >= 3, alpha: true, powerPreference: 'high-performance' }); // 12/16: 셰이더 오류 검사(getProgramInfoLog 등)는 컴파일을 동기로 기다리게 해 느린 그래픽(소프트웨어 렌더)에서 첫 화면이 수십 초 멈췄어요. 개발 판에서만 켜요.
    this.renderer.debug.checkShaderErrors = !!(import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV; this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = touchDevice ? T.PCFShadowMap : T.PCFSoftShadowMap; /* 태블릿·휴대폰은 가벼운 그림자 */ this.renderer.outputColorSpace = T.SRGBColorSpace; this.renderer.toneMapping = T.ACESFilmicToneMapping; this.renderer.toneMappingExposure = STORYBOOK_LIGHTING.exposure; container.append(this.renderer.domElement);
    this.envArt = makeStorybookEnv(this.renderer);
    setStorybookEnvMap(!initialLow && this.tier >= 2 ? (this.envArt?.texture ?? null) : null);
    paperLayer(this.scene,container,initialLow);
    this.camera = new T.OrthographicCamera(-18, 18, 14, -14, .1, 140);
    this.scene.add(new T.HemisphereLight(STORYBOOK_LIGHTING.sky, STORYBOOK_LIGHTING.ground, STORYBOOK_LIGHTING.hemisphereIntensity)); this.sun = new T.DirectionalLight(STORYBOOK_LIGHTING.sun, STORYBOOK_LIGHTING.sunIntensity); this.sun.position.set(-15, 22, 15); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); Object.assign(this.sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 2, far: 85 }); this.sun.shadow.radius = 2.4; this.sun.shadow.normalBias = .026; this.sun.shadow.bias = -.0002; this.scene.add(this.sun); this.scene.add(this.sun.target); this.rim.position.set(11, 10, -14); this.scene.add(this.rim);
    bindCrayonLight(this.scene,this.container,this.sun);
    const fill = new T.DirectionalLight(0xaedfff, .36); fill.position.set(18, 12, -14); this.scene.add(fill);
    this.labelLayer = document.createElement('div'); this.labelLayer.className = 'world-labels'; container.append(this.labelLayer);
    this.plazaVisual = new PlazaWorld(this.scene,this.labelLayer,p=>{
      const root=new T.Group(),avatar=makeCharacter(p.character,p.outfit,p.weapon,p.outfitLevel,p.weaponLevel,p.hairstyle,p.face);root.add(avatar);
      const body=avatar.userData.body as T.Group;
      if(p.ride>=0){const height=riderHeight(p.ride);body.position.y=height;body.userData.plazaRideHeight=height;avatar.add(makeRide(p.ride));}
      updateEquipmentEffects(avatar,0,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches);
      const compact=mergePlazaAvatar(avatar);const pet=p.pet>=0?makePet(p.pet):null;if(pet)root.add(pet);
      return {root,avatar,pet,dispose:()=>{compact();this.disposeModel(root);}};
    },p=>({body:OUTFITS[p.outfit].color,hair:CHARACTERS[p.character].hair,skin:CHARACTERS[p.character].skin}));
    this.guideElement = document.createElement('div'); this.guideElement.className = 'navigation-guide'; this.guideElement.hidden = true; this.guideElement.innerHTML = '<span aria-hidden="true">➜</span><div><b></b><small></small></div>'; container.append(this.guideElement);
    this.roomActivityPanel=document.createElement('div');this.roomActivityPanel.className='room-activity-panel';this.roomActivityPanel.hidden=true;container.append(this.roomActivityPanel);this.roomActivityPanel.addEventListener('click',event=>{const action=(event.target as HTMLElement).closest<HTMLElement>('[data-room-life]')?.dataset.roomLife;if(action==='stop')this.stopRoomActivity();else if(action==='next'&&this.roomActivity){this.roomActivity.page=(this.roomActivity.page+1)%ROOM_BOOK_PAGES.length;this.renderRoomActivity();}});
    this.buildVillage(); this.mergeStaticScenery(); this.setAvatar(0, 0, 0); this.player.position.set(0, 0, 8); this.scene.add(this.player);
    window.addEventListener('resize', () => { this.resize(); this.renderOnce(); }); this.resize();
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.clearInput(); this.syncAnimation(); });
    // 한글 입력 상태에서는 W가 'ㅈ'으로 들어와요. 글자(e.key) 대신 자판 위치(e.code)로 읽어 한/영 상태와 상관없이 움직여요.
    const keyOf = (e: KeyboardEvent) => ({ KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyE: 'e', KeyF: 'f', ArrowUp: 'arrowup', ArrowDown: 'arrowdown', ArrowLeft: 'arrowleft', ArrowRight: 'arrowright', Space: ' ' } as Record<string, string>)[e.code] ?? e.key.toLowerCase();
    window.addEventListener('keydown', e => { if (!this.active || this.paused || this.textInputFocus || this.storyActivityFocus || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return; const key = keyOf(e); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault(); this.keys.add(key); if (!e.repeat && key === ' ') this.jump(); if (!e.repeat && key === 'e') this.interact(); if (!e.repeat && key === 'f') this.attack(); });
    window.addEventListener('keyup', e => this.keys.delete(keyOf(e))); window.addEventListener('blur', () => this.clearInput()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.clearInput(); });
    let combatPointer: { x: number; y: number; id: number } | null = null;
    this.renderer.domElement.addEventListener('pointerdown', e => { combatPointer = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
    this.renderer.domElement.addEventListener('pointerup', e => { const from = combatPointer; combatPointer = null; if (!from || from.id !== e.pointerId || Math.hypot(from.x - e.clientX, from.y - e.clientY) > 12 || !this.active || this.paused || this.textInputFocus || this.storyActivityFocus) return; const rect = this.renderer.domElement.getBoundingClientRect(); if(this.inHomestead&&this.homeRoot){
      const ray=new T.Raycaster();
      ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),this.camera);
      for(const hit of ray.intersectObject(this.homeRoot,true)){
        if(hit.object.userData.guestId!==undefined){this.onInteract('gardenGuest'+hit.object.userData.guestId);break}
        const uid=hit.object.userData.homeUid??(hit.object as T.Mesh).geometry?.attributes.homeUid?.getX(hit.face?.a??0);
        if(uid){this.onInteract('homeObject'+uid);break}
      }
      return;
    }
    if(this.isPublicPlaza&&this.championStatue){this.championStatue.root.updateWorldMatrix(true,true);const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),this.camera);if(ray.intersectObject(this.championStatue.root,true).some(hit=>hit.object.visible)){this.onInteract('championStatue');return;}}if(!this.combatWorld)return; this.selectHuntTarget(this.combatWorld.pick(new T.Vector2((e.clientX - rect.left) / rect.width * 2 - 1, -(e.clientY - rect.top) / rect.height * 2 + 1), this.camera)); });
    this.renderOnce();
  }
  private sign(parent:T.Object3D,text:string,x:number,y:number,z:number,width=3.4,color='#416e62',foreground=false,mounted=false) {
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=288;
    const ctx=canvas.getContext('2d')!;
    const paint=()=>{
      ctx.clearRect(0,0,1024,288);
      ctx.fillStyle='#b68b58';ctx.beginPath();ctx.roundRect(12,20,1000,256,48);ctx.fill();
      ctx.fillStyle='#fff6df';ctx.beginPath();ctx.roundRect(12,10,1000,250,48);ctx.fill();
      ctx.strokeStyle='#dfc89b';ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(23,21,978,228,39);ctx.stroke();
      for(const side of [-1,1]){
        const cx=512+side*445;ctx.fillStyle='#8daa75';ctx.beginPath();ctx.ellipse(cx-7,134,10,21,-.55,0,Math.PI*2);ctx.ellipse(cx+10,145,9,18,.65,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#e7bd6d';ctx.beginPath();ctx.arc(cx,101,6,0,Math.PI*2);ctx.fill();
      }
      let size=116;const font=()=>`400 ${size}px "Berry Pen", "Malgun Gothic", sans-serif`;ctx.font=font();
      while(size>52&&ctx.measureText(text).width>834){size-=2;ctx.font=font();}
      ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,512,143);
    };
    paint();
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    // 비스듬히 보는 표지판도 작은 화면에서 또렷하게(밉맵 + 비등방성 필터).
    texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());
    const small=!mounted&&width<=4;
    const material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,toneMapped:false,fog:false,depthTest:!foreground,depthWrite:!foreground});const SIGN_BOOST=1.3; /* 12/18 선생님: 표지판 글씨가 작음 */ const geometry=new T.PlaneGeometry(width*SIGN_BOOST,width*SIGN_BOOST*288/1024);
    const plaque=new T.Mesh(geometry,material);plaque.position.set(x,y,z);plaque.renderOrder=foreground?20:0;plaque.userData.sign=true;plaque.name=`표지판: ${text}`;parent.add(plaque);this.signResources.push({texture,material,geometry});if(small)this.smallSigns.push(plaque);
    // Orthographic camera-facing boards stay legible when the portal gently turns.
    const parentRotation=new T.Quaternion();
    // 멀리 있는 간판은 흐리게 해서 첫 화면이 이름표로 가득 차지 않게 해요. 가까이 가면(13칸 안) 또렷해져요.
    const signAt=new T.Vector3();
    plaque.onBeforeRender=()=>{if(mounted)return;parent.getWorldQuaternion(parentRotation);plaque.quaternion.copy(parentRotation.invert().multiply(this.camera.quaternion));plaque.updateMatrixWorld(true);plaque.getWorldPosition(signAt);const far=Math.hypot(signAt.x-this.player.position.x,signAt.z-this.player.position.z);material.opacity=far<13?1:Math.max(.16,1-(far-13)/7);
      // 12/18 선생님 폰 캡처: 작은 표지판 넷이 겹쳐 어지러웠어요. 폰에서는 가장 가까운 작은 표지판만 또렷하게, 나머지는 옅게, 멀면 거의 숨겨요.
      // 그 물건 앞에 서서 이름표(말 걸기 대상)가 뜨면 같은 글자의 표지판은 옅게 해 겹치지 않게 해요.
      if(this.compactView){if(small){const focus=this.nearestSmallSign()===plaque;material.opacity=focus?(far<7?1:far<14?Math.max(.35,1-(far-7)/5):.1):(far<7?.3:Math.max(.1,.3-(far-7)*.04));}if(this.selectedId&&this.entities.find(e=>e.id===this.selectedId)?.mesh===parent)material.opacity=Math.min(material.opacity,.22);}if(this.combatWorld?.monsterNear(signAt.x,signAt.z,width/2))material.opacity=Math.min(material.opacity,.3);};
    if(document.fonts){
      // 간판 글꼴은 글자 묶음별로 나눠 받아요. 이 간판에 쓰인 글자 묶음을 모두 받은 뒤 다시 그려야 글꼴이 섞이지 않아요.
      void document.fonts.load('400 116px "Berry Pen"',text).catch(()=>null).then(()=>{if(!this.signResources.some(r=>r.texture===texture))return;paint();texture.needsUpdate=true;this.renderOnce();});
    }
    // Seasonal signs can be removed repeatedly without retaining canvas/GPU resources.
    return () => {
      plaque.removeFromParent();
      this.signResources = this.signResources.filter(r => r.texture !== texture);
      this.smallSigns = this.smallSigns.filter(sign => sign !== plaque);
      texture.dispose(); material.dispose(); geometry.dispose();
    };
  }
  private buildVillage(theme: VillageTheme = VILLAGE_THEMES.division) {
    applyWatercolorScene(this.scene, theme.sky, 58, 112);
    box(this.scene,theme.ground,0,-.55,0,51,1.1,41, 'grass');box(this.scene,theme.groundDeep,0,-1.3,0,50,.5,40, 'dirt');
    box(this.scene,theme.path,0,.02,5,4,.06,29, 'path');box(this.scene,theme.path,-7,.025,2,14,.07,4, 'path');box(this.scene,theme.path,12,.025,-2,25,.07,4, 'path');
    stoneLane(this.scene,0,6,4.4,27);stoneLane(this.scene,-7,2,14,4);stoneLane(this.scene,12,-2,24,4);
    for (const end of Object.values(PLAZA_COMBAT_GATES)) { const dx = end.x + 11, dz = end.z - 2, path = box(this.scene, theme.path, (-11 + end.x) / 2, .04, (2 + end.z) / 2, 3.8, .08, Math.hypot(dx, dz), 'path'); path.rotation.y = Math.atan2(dx, dz); }
    this.scene.add(plazaGarden());districtBorder(this.scene,49,39);
    this.championStatue = new ChampionStatue(a=>makeCharacter(a.character,a.outfit,a.weapon,a.outfitLevel,a.weaponLevel,a.hairstyle,a.face),source=>this.disposeModel(source),this.labelLayer,()=>this.onInteract('championStatue'),this.lowQuality);
    this.championStatue.setEntries(this.championEntries,this.championCached);
    this.addEntity('championStatue','1등의 동상 · 명예의 전당',CHAMPION_SPOT.x,CHAMPION_SPOT.z,this.championStatue.root);
    this.colliders.push({x:CHAMPION_SPOT.x,z:CHAMPION_SPOT.z,r:CHAMPION_SPOT.radius});
    PLAZA_BENCHES.forEach(([x,z,r],i)=>this.addBenchSeat('benchPlaza'+i,x,z,r));
    addGrandFountain(this.scene,-3,0);this.colliders.push({x:-3,z:0,r:1.95});
    for(const [index,at] of PLAZA_BERRY_TREES.entries()){const tree=berryTreeModel(index%3);tree.position.set(at.x,0,at.z);tree.scale.setScalar(at.scale);this.scene.add(tree);this.colliders.push({x:at.x,z:at.z,r:.48});}
    this.addEntity('guide','연태쌤 · 마을 안내',0,3,makeTeacherWizard());
    const arena=VILLAGE_SPOTS.arena;
    cylinder(this.scene,0xf1deb4,arena.x,.08,arena.z,2.4,2.4,.1,32);
    this.addEntity('arena','호두 · 수학 시합',arena.x,arena.z,makeCharacter(3,8,4));
    // 광장 연못 서쪽 선착장 옆 낚시터: 낚싯대 거치대, 미끼 바구니, 작은 간판. 수학자 카드를 다 모으면 황금 낚싯대와 명패가 생겨요.
    {const dock=new T.Group();box(dock,0x9a7650,0,.08,0,1.5,.16,1.1, 'wood');cylinder(dock,0x7b5a3e,-.55,.6,-.35,.06,.07,1.1,8);cylinder(dock,0x7b5a3e,.55,.6,-.35,.06,.07,1.1,8);box(dock,0x8a6448,0,1.12,-.35,1.3,.08,.1);
     const rod=new T.Group();rod.position.set(.15,.55,.1);rod.rotation.z=-.9;cylinder(rod,0x6b4a2f,0,0,0,.025,.035,1.9,6);rod.userData.fishingRod=true;dock.add(rod);
     const gold=new T.Group();gold.position.set(-.35,.55,.1);gold.rotation.z=.9;cylinder(gold,0xf2c14e,0,0,0,.03,.045,1.9,6);ball(gold,0xffe08a,0,.95,0,.07);box(gold,0xe0a832,0,-.95,0,.12,.12,.12);gold.visible=this.fishingTrophyOn;gold.userData.goldenRod=true;dock.add(gold);
     const plaque=box(dock,0xe8b84a,.55,.42,.42,.5,.3,.05);plaque.visible=this.fishingTrophyOn;plaque.userData.goldenRod=true;
     cylinder(dock,0xc9a26b,-.45,.28,.3,.2,.16,.3,10);ball(dock,0x8fbf7a,-.45,.46,.3,.14,.08,.14);
     dock.rotation.y=Math.PI/2;dock.scale.setScalar(1.6);this.fishingDock=dock;this.addEntity('fishingDock','연못 낚시터 · 수학자 카드',14.4,8,dock);this.sign(dock,'연못 낚시터',0,2.2,-.35,2.8,'#2f6f8f',true);}
    this.sign(this.scene,'시합장',arena.x,5.2,arena.z,5.4,'#675282');
    const school=academyBuilding();school.position.set(0,0,-12);this.scene.add(school);this.colliders.push({x:0,z:-12,r:4});this.sign(this.scene,'베리의 숲 모험학교',0,7.4,-9.4,5.4,'#173f30',true);this.addEntity('academyGate','🏛 모험학교 · 스킬 배우러 들어가기',0,-7,new T.Group());for(const x of [-4.8,4.8])this.colliders.push({x,z:-12,r:2.1});
    const exit=(id:string,name:string,x:number,z:number,color:number,crown?:'hunting'|'market')=>{const g=this.gate(color);if(crown)gateCrown(g,crown);this.addEntity(id,name,x,z,g);this.sign(g,name.split(' · ')[0],0,crown==='hunting'?6.35:crown==='market'?5.95:4.8,0,6);};
    const gateway=this.astralGateway=worldTwoGateway();this.addEntity('world2Gate','별너머 군도 · 세계 2',WORLD_TWO_GATE.x,WORLD_TWO_GATE.z,gateway);this.sign(gateway,'별너머 군도',0,4.15,0,5.4,'#585282',true);const approachStart={x:15,z:-2},dx=WORLD_TWO_GATE.x-approachStart.x,dz=WORLD_TWO_GATE.z-approachStart.z;const skyPath=box(this.scene,theme.path,(approachStart.x+WORLD_TWO_GATE.x)/2,.035,(approachStart.z+WORLD_TWO_GATE.z)/2,2.8,.07,Math.hypot(dx,dz));skyPath.rotation.y=Math.atan2(dx,dz);skyPath.name='world2-fitted-approach';
    exit('huntingGate','가시덩굴숲 · 왼쪽 위 사냥터',PLAZA_COMBAT_GATES.hunting.x,PLAZA_COMBAT_GATES.hunting.z,0x6d9563,'hunting');
    exit('shopStreet','상점거리 · 왼쪽 아래 길',PLAZA_COMBAT_GATES.market.x,PLAZA_COMBAT_GATES.market.z,0xd69aa9,'market');const mathGate=mathForestGateway();this.addEntity('journey','수학숲으로 모험하기 · 아래쪽 메인 입구',0,16,mathGate);this.sign(mathGate,'수학숲으로 모험하기',0,6.5,0,7.8,'#235c3d',true);this.sign(mathGate,'정답마다 베리·경험치 듬뿍!',0,3.55,0,5.4,'#6c552c',true);
    for(const [x,z]of [[-17,-13],[-12,-15],[11,-15],[17,-13],[-19,14],[18,16],[-23,-5],[23,-6]])this.tree(x,z,1.05,false,theme.foliage);
    stageTrees(0).forEach(({x,z},id)=>{const at=villageTreeSpot(id,x,z);this.addChoppableTree(id,at.x,at.z,1,false,theme.foliage);});
    // Keep the earned story pond and bridge exactly where earlier saves expect them.
    {const lake=lotusLake(VILLAGE_POND.halfX,VILLAGE_POND.halfZ,VILLAGE_POND.corner);lake.position.set(VILLAGE_POND.x,0,VILLAGE_POND.z);this.scene.add(lake);}
    const board=new T.Group();
    for(const x of [-.85,.85])cylinder(board,0x886445,x,.9,0,.08,.1,1.8,7);
    box(board,0xc99062,0,1.5,0,2.5,1.35,.2);
    box(board,0xfff6df,-.55,1.55,.12,.65,.8,.03);
    box(board,0xffe1a3,.4,1.5,.12,.65,.65,.03);
    // Keep the camera-facing title above the wooden board: a plaque embedded in
    // its face intersects the wood as it turns toward the angled camera.
    this.sign(board,'운영자 소식',0,2.75,.25,3.8,'#173f30',true);
    this.addEntity('noticeBoard','운영자 소식 · 공지 읽기',VILLAGE_SPOTS.notice.x,VILLAGE_SPOTS.notice.z,board);
    // 명예의 전당 안내는 전설 펫과 같은 살구빛 곱슬털 강아지 뽀짝이가 맡아요. 광장에서 잘 보이게 조금 크게 세워요.
    const hallGuide=new T.Group(),hallDog=createPpojjakiPet();hallDog.scale.setScalar(1.7);hallGuide.add(hallDog);this.hallGuideDog=hallDog;
    this.sign(hallGuide,'명예의 전당',0,2.3,0,3.4,'#8a6418',true);
    this.addEntity('hallGuide','뽀짝이 · 명예의 전당 보기',HALL_GUIDE_SPOT.x,HALL_GUIDE_SPOT.z,hallGuide);
    const postbox=postboxModel();postbox.scale.setScalar(1.55);this.sign(postbox,'베리숲 우체통',0,2.65,0,2.4,'#9a3b2e',true);
    this.addEntity('postbox','베리숲 우체통 · 의견 편지 쓰기',POSTBOX_SPOT.x,POSTBOX_SPOT.z,postbox);
    const donation=donationBoxModel();donation.scale.setScalar(1.4);this.donationBox=donation;this.applyDonationGoals();this.sign(donation,'작은 기부함',0,2.55,0,2.2,'#a8264e',true);
    this.addEntity('donationBox','작은 기부함 · 모두 함께 베리 모으기',DONATION_SPOT.x,DONATION_SPOT.z,donation);
    this.addBerries();
  }
  enterMarket(s:Save) {
    this.clearInput();this.clearMap();this.inMarket=true;this.inRoom=false;s.room.inside=false;s.homestead.inside=false;this.stage=0;this.forest=s.forest;this.platforms=[];
    applyWatercolorScene(this.scene, 0xd4e9df, 58, 112);
    box(this.scene,VILLAGE_ART.grass,0,-.55,0,51,1.1,41, 'grass');box(this.scene,VILLAGE_ART.earth,0,-1.3,0,50,.5,40, 'dirt');this.buildMarket();this.scene.add(marketGarden());MARKET_BENCHES.forEach(([x,z,r],i)=>this.addBenchSeat('benchMarket'+i,x,z,r));
    this.addEntity('weapon', '단단이 · ' + shopInteraction(0), MARKET_SHOPS[0].x, MARKET_SHOPS[0].z+MARKET_DOOR_OFFSET, makeCharacter(1, 6, 1));
    this.addEntity('outfit', '고운이 · ' + shopInteraction(1), MARKET_SHOPS[1].x, MARKET_SHOPS[1].z+MARKET_DOOR_OFFSET, makeCharacter(2, 4, 2));
    this.addEntity('ride', '바람이 · ' + shopInteraction(3), MARKET_SHOPS[3].x, MARKET_SHOPS[3].z+MARKET_DOOR_OFFSET, makeCharacter(0, 10, 6));
    this.addEntity('pet', '몽실이 · ' + shopInteraction(2), MARKET_SHOPS[2].x, MARKET_SHOPS[2].z+MARKET_DOOR_OFFSET, makeCharacter(1, 12, 10));
    this.addEntity('fishMerchant', '쑥이 · ' + shopInteraction(5), MARKET_SHOPS[5].x, MARKET_SHOPS[5].z+MARKET_DOOR_OFFSET, makeCharacter(0, 16, 12));
    this.addEntity('beauty', '꽃단이 · ' + shopInteraction(4), MARKET_SHOPS[4].x, MARKET_SHOPS[4].z+MARKET_DOOR_OFFSET, makeCharacter(2, 15, 2));

    const merchant = makeCharacter(3, 15, 0, 0, 0, 10, 14);
    this.addEntity('secretMerchant', '비밀상인 · 닉네임 변경', 6, -7.4, merchant);
    const stall = new T.Group();
    stall.position.set(6, 0, -9.8);
    box(stall, 0x80614d, 0, .45, 0, 2.65, .9, 1.1);
    box(stall, 0xe2bd8b, 0, .96, 0, 2.8, .12, 1.22);
    for (const x of [-1.18, 1.18]) cylinder(stall, 0x725447, x, 1.3, -.42, .075, .09, 2.6, 8);
    box(stall, 0x4f496f, 0, 2.56, -.24, 2.9, .14, 1.45);
    ball(stall, 0xffd180, .88, 2.21, .52, .17);
    this.scene.add(stall);
    // 베리 풍차는 2026-11-18 팀장 결정으로 광장에서 뺐어요. 이미 올린 단계의 보상 배율은 그대로 유지돼요.

    this.sign(stall, '비밀상인', 0, 3.15, .52, 3.3, '#55426e', true);
    const workshop=potionWorkshopModel();workshop.position.set(POTION_WORKSHOP_SPOT.x,0,POTION_WORKSHOP_SPOT.z);workshop.scale.setScalar(MARKET_SCALE);this.scene.add(workshop);
    this.colliders.push({x:POTION_WORKSHOP_SPOT.x,z:POTION_WORKSHOP_SPOT.z,r:POTION_WORKSHOP_SPOT.radius});
    // 다른 가게와 같은 높이·크기의 지붕 위 이름표(2026-12-18).
    this.sign(this.scene,'🧪 물약 공방',POTION_WORKSHOP_SPOT.x,7.5,POTION_WORKSHOP_SPOT.z+3.2*MARKET_SCALE,6.5,'#173f30',true);
    this.addEntity('potionWorkshop','방울이 · 물약 공방',POTION_WORKSHOP_SPOT.keeper.x,POTION_WORKSHOP_SPOT.keeper.z,makeCharacter(1, 14, 3));
    for(const [kind,spot] of Object.entries(FINANCE_STALLS)){
      const bank=kind==='bank',model=financeStallModel(bank);model.position.set(spot.x,0,spot.z);this.scene.add(model);this.colliders.push({x:spot.x,z:spot.z,r:spot.r});
      this.sign(model,bank?'베리 은행':'숲속 주식 거래소',0,bank?3.63:4.08,2.2,bank?3.45:4.05,'#36543d',false,true);
      this.addEntity(bank?'berryBank':'stockExchange',bank?'베리 은행 · 예금과 적금':'숲속 주식 거래소 · 가게의 꿈 응원하기',spot.x,spot.doorZ,makeCharacter(bank?1:3,bank?14:15,bank?3:0));
    }
    // 2026-12-14 선생님 지시로 금융의 숲 입구를 없앴어요(돈 공부는 베리 인생길에서). 은행·주식 거래소 건물은 아이들 예금을 위해 남겨요.
    const exit=this.gate(0x91b9a1);this.addEntity('marketExit','중앙 광장 · 돌아가기',0,11,exit);this.sign(exit,'중앙 광장',0,4.6,0,4.5);
    stoneLane(this.scene,0,8,4,18);
    for(const x of [-23,23])for(const z of [-16,-5,7]){this.tree(x,z,.75,false,0x7fad78);cylinder(this.scene,0x8b6e52,x*.9,.9,z+3,.07,.09,1.8,8);ball(this.scene,0xffe9af,x*.9,1.9,z+3,.2);}
    this.mergeStaticScenery();this.player.position.set(0,0,5.5);this.placePetNearPlayer();this.lastSafe.copy(this.player.position);this.follow.copy(this.player.position);this.onStageLoaded(0);
  }
  /** Different silhouettes and generous lanes make each merchant easy to recognise and approach. */
  private buildMarket() {
    const wood=0x886348,cream=0xf7e7c8,stone=0x9eaa9b;
    box(this.scene,0xe3d2ad,0,.045,-8,43,.07,20, 'sand');
    // Two simple streets with no overhead flags, flower crates or repeated signs.
    for(const z of [.4,-9.8])box(this.scene,0xf0e5ce,0,.095,z,43,.025,3.4, 'path');
    for(const {x,z,kind}of MARKET_SHOPS){
      const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(MARKET_SCALE);this.scene.add(g);
      const accent=[0x638e8b,0xda9da7,0x8cae77,0xc6a272,0xb29ac9,0x729a91][kind];
      // Shared stone plinth, window garden and small paved doorstep unify the district.
      box(g,VILLAGE_ART.edge,0,.1,0,4.6,.2,4.2,'wood');
      flowerBed(g,-2.3,-1.4,1.4,Math.PI/2);
      flowerBed(g,2.3,-1.4,1.4,Math.PI/2);
      const block=(color:number,px:number,y:number,pz:number,w:number,h:number,d:number)=>box(g,color,px,y,pz,w,h,d);
      const roof=(color:number,y:number)=>{for(const side of [-1,1]){const half=block(color,0,y,side*.95,4.7,.22,2.2);half.rotation.x=side*.35;}block(wood,0,y+.38,0,4.8,.14,.15);};
      const door=()=>{block(wood,0,1.02,1.77,.9,1.95,.13);ball(g,0xf2ce78,.28,1,1.88,.07);block(0xd9c7a1,0,.16,2.1,1.6,.24,.7);};
      const window=(px:number)=>{block(wood,px,1.65,1.8,.84,1,.12);block(0xc0dce0,px,1.65,1.88,.65,.8,.04);block(cream,px,1.65,1.92,.06,.8,.04);block(cream,px,1.65,1.92,.65,.06,.04);};
      if(kind===0){ // Stone and timber forge, with a broad chimney and an anvil.
        block(stone,0,1.3,0,4,2.6,3.5);for(const side of [-1,1])block(wood,side*1.94,1.5,1.76,.14,2.95,.16);roof(accent,3.1);door();window(-1.2);
        block(0x869188,1.3,3.4,-.7,.75,2.7,.7);block(0xb1b6a6,1.3,4.82,-.7,.95,.16,.85);
        block(wood,1.25,.38,2,.8,.65,.6);block(0x697e7f,1.25,.88,2,1.1,.25,.45);block(0x697e7f,1.25,.69,2,.38,.5,.32);
        const blade=block(0xc7d8d2,-.3,2.55,1.82,.12,.86,.1);blade.rotation.z=-.6;block(0xe2ba6c,-.53,2.22,1.88,.48,.1,.14);
      }else if(kind===1){ // A tall little fashion boutique, not a market tent.
        block(cream,0,1.6,0,3.8,3.2,3.5);roof(accent,3.7);door();window(-1.2);window(1.2);
        ball(g,0xf5d2d0,0,3.53,1.2,.4,.4,.08);ball(g,0xb6d2d5,0,3.53,1.29,.28,.28,.04);
        const awning=block(accent,0,2.4,2.03,3.4,.16,.85);awning.rotation.x=.17;
        block(wood,1.6,.5,2.2,.07,1,.07);ball(g,0xe3a8b7,1.6,1.07,2.2,.29,.4,.22);block(cream,1.6,.96,2.44,.54,.08,.05);
      }else if(kind===2){ // Round woodland pet cottage and a tiny kennel.
        cylinder(g,0xdfcc9e,0,1.23,0,1.9,1.95,2.45,12);const r=mesh(new T.ConeGeometry(2.5,1.8,10),accent,0,3.2,0,g);r.rotation.y=.3;door();window(-1.05);window(1.05);
        ball(g,0xe8ca8c,0,2.55,1.8,.26,.2,.07);for(const px of [-.3,0,.3])ball(g,0xe8ca8c,px,2.85,1.8,.1,.12,.06);
        block(wood,1.42,.35,2.2,.9,.7,.85);const kennel=block(accent,1.42,.8,2.2,1.15,.13,1.1);kennel.rotation.z=.15;ball(g,0x675141,1.42,.28,2.65,.21,.27,.03);
      }else if(kind===3){ // Open stable, visible beams, hay bales and a saddle rail.
        for(const px of [-1.9,1.9])for(const pz of [-1.6,1.6])block(wood,px,1.4,pz,.19,2.8,.2);
        block(0xc5a67d,0,1.1,-1.65,4,2.2,.18);roof(0xc2a16d,3.05);
        for(const px of [-1.15,1.15]){block(wood,px,.72,1.65,1.55,.13,.15);block(wood,px,1.23,1.65,1.55,.13,.15);block(wood,px,.8,1.65,.12,1.45,.15);}
        for(let i=0;i<3;i++){block(0xe0c375,-1+i*.85,.35,-.8,.75,.65,.7);block(0xac955e,-1+i*.85,.35,-.42,.07,.65,.04);}
        block(wood,1.1,.8,2.25,1.4,.13,.12);for(const px of [.6,1.6])block(wood,px,.4,2.25,.1,.8,.1);ball(g,0x88aebc,1.1,.93,2.25,.38,.18,.3);
      }else if(kind===4){ // Lavender salon, curved roof, big mirror and barber pole.
        block(0xf0dfdf,0,1.4,0,3.8,2.8,3.4);const dome=cylinder(g,accent,0,3.12,0,1.25,2.4,1,12);dome.scale.z=.9;door();window(-1.15);
        ball(g,0xc5a477,1.2,1.63,1.8,.48,.7,.08);ball(g,0xc3e4e7,1.2,1.63,1.89,.36,.55,.04);ball(g,0xffffff,1.08,1.85,1.95,.04,.18,.01);
        for(let i=0;i<8;i++)cylinder(g,i%2?cream:accent,-1.83,.65+i*.18,2,.16,.16,.18,10);ball(g,0xe6c887,-1.83,2.12,2,.19);
      }else{ // 농수산물 가게(2026-12-18 다시 만듦): 바다빛 판자벽·줄무늬 차양·얼음 상자·물고기 간판·나무 부두 마루.
        g.add(seafoodShopModel());
      }
      // 기능이 바로 보이는 이름을 지붕 위에 두고, 앞줄 차양에도 가리지 않게 해요.
      this.sign(this.scene,shopSignText(kind),x,7.5,z+3.2*MARKET_SCALE,6.5,'#173f30',true);
      if(kind===1){ // Real hanger rail, two dresses and folded textiles.
        for(const px of [-3.1,-1.1])block(wood,px,.9,1.8,.08,1.8,.08);block(wood,-2.1,1.8,1.8,2.2,.08,.08);
        for(const [px,c]of [[-2.65,0xe5a6b6],[-1.6,0x9bbdc9]]){ball(g,0xe5c48c,px,1.7,1.8,.12);const dress=mesh(new T.ConeGeometry(.44,.9,6),c,px,1.05,1.8,g);dress.rotation.y=.5;block(c,px,1.5,1.8,.55,.35,.2);}
        for(let i=0;i<3;i++)block([0xe5bbab,0x9fbfc7,0xc5b6dc][i],2.6,.42+i*.16,1.6,.85,.14,.65);
      }else if(kind===4){ // Scissors over the roof, salon chair and standing mirror.
        for(const side of [-1,1]){const ring=mesh(new T.TorusGeometry(.23,.055,8,20),0xe1bc67,side*.3,3.8,1,g);const blade=block(0xc8e0dd,side*.18,4.35,1,.09,.9,.08);blade.rotation.z=side*.45;}
        block(0x9a6e8e,2.7,.75,1.4,.75,.16,.8);block(0x9a6e8e,2.7,1.1,1.05,.75,.7,.12);cylinder(g,0x9aabac,2.7,.36,1.4,.14,.14,.7,8);cylinder(g,0x9aabac,2.7,.06,1.4,.4,.4,.1,12);
        ball(g,0xe2c485,-2.7,1.2,1.6,.5,.9,.08);ball(g,0xbadadd,-2.7,1.2,1.7,.39,.77,.04);
      }else if(kind===2){ball(g,0xa8c883,-2.6,.4,1.7,.65,.25,.6);for(const px of [-2.9,-2.3])ball(g,0xf1d88a,px,.7,1.7,.16);}
      else if(kind===3){const pony=buildRide(0);pony.scale.setScalar(.6);pony.position.set(-2.8,0,1.4);g.add(pony);}
      else if(kind===0){for(let i=0;i<3;i++){const sword=block(0xc7d9da,-2.9+i*.35,1.4,1.7,.1,1.4,.12);sword.rotation.z=-.2;block(0xe1bb73,-2.9+i*.35,.95,1.7,.4,.09,.16);}}
      this.colliders.push({x,z,r:MARKET_RADIUS});
    }
  }
  // 숲마다 다른 분위기를 만드는 장식. 걷는 길과 상점 앞은 비워 둬요.
  private villageDecor(theme: VillageTheme) {
    const free = (x: number, z: number) => !villageWelcomeClear(x, z) && Math.abs(x) >= 3 && !(z < -2 && z > -11) && !(x > 5 && z > 2 && z < 14) && Math.hypot(x + 10, z - 9.5) > 3 && Math.hypot(x - 10.5, z - 13.5) > 6 && Math.hypot(x - 18.5, z + 3.5) > 6 && Math.abs(x) < 24 && Math.abs(z) < 19;
    const spots = (count: number, a: number, b: number, make: (x: number, z: number, i: number) => void) => { let made = 0; for (let i = 0; made < count && i < count * 4; i++) { const x = Math.sin(i * a) * 23, z = Math.cos(i * b) * 18; if (!free(x, z)) continue; make(x, z, made++); } };
    if (theme.deco === 'sunflower') spots(22, 4.31, 2.71, (x, z, i) => { cylinder(this.scene, 0x5d934b, x, .45, z, .04, .06, .85, 6); ball(this.scene, 0x6e512f, x, .93, z, .14); for (let p = 0; p < 8; p++) ball(this.scene, 0xf6cb42, x + Math.cos(p * Math.PI / 4) * .25, .93 + Math.sin(p * Math.PI / 4) * .25, z, .11, .15, .06); if (i % 4 === 0) { const bee = new T.Group(); bee.position.set(x + .45, 1.4, z); ball(bee, 0xf2c340, 0, 0, 0, .15, .11, .12); box(bee, 0x4b4036, 0, 0, .08, .3, .06, .08); this.scene.add(bee); this.butterflies.push(bee); } });
    else if (theme.deco === 'leaves') spots(70, 3.91, 2.17, (x, z, i) => { ball(this.scene, [0xd9822f, 0xc0592a, 0xe9b04a, 0x9a5a2a][i % 4], x, .05, z, .26, .025, .17); if (i % 9 === 0) for (let k = 0; k < 5; k++) ball(this.scene, [0xd9822f, 0xe9b04a][k % 2], x + Math.cos(k * 1.3) * .25, .1 + k * .04, z + Math.sin(k * 1.3) * .2, .26, .03, .17); });
    else if (theme.deco === 'shapes') spots(20, 3.63, 2.51, (x, z, i) => { const colors = [0x62b4d6, 0xf0a36a, 0xe67f92]; if (i % 3 === 0) box(this.scene, colors[i % 3], x, .32, z, .62, .62, .22); else if (i % 3 === 1) cylinder(this.scene, colors[i % 3], x, .3, z, .34, .34, .6, 3); else cylinder(this.scene, colors[i % 3], x, .3, z, .32, .32, .6, 16); });
    else if (theme.deco === 'clock') spots(16, 3.47, 2.29, (x, z, i) => { cylinder(this.scene, 0x9b7654, x, .6, z, .08, .1, 1.2, 7); const face = cylinder(this.scene, 0xfff3cf, x, 1.45, z, .5, .5, .12, 24); face.rotation.x = Math.PI / 2; box(this.scene, 0x6b665d, x, 1.46, z + .08, .04, .35, .04); box(this.scene, 0xd47d69, x + .12, 1.46, z + .09, .25, .04, .04); if (i % 4 === 0) box(this.scene, 0xe2c38f, x + .9, .12, z, 1.2, .24, .28); });
    else if (theme.deco === 'decimal') spots(20, 3.23, 2.73, (x, z, i) => { for (let cell = 0; cell < 10; cell++) box(this.scene, cell < (i % 9) + 1 ? 0xb98ade : 0xffefd9, x - .72 + cell * .16, .08, z, .14, .1, .32); if (i % 4 === 0) ball(this.scene, 0xffcf6e, x, .62, z, .22); });
    else if (theme.deco === 'moon') spots(16, 3.37, 2.83, (x, z, i) => { const ring = mesh(new T.TorusGeometry(.7 + (i % 3) * .35, .05, 6, 32), [0xe9e2f8, 0xc9d6f2, 0xf3eaff][i % 3], x, .06, z, this.scene); ring.rotation.x = Math.PI / 2; if (i % 4 === 0) { cylinder(this.scene, 0x8c93b8, x, .7, z, .05, .07, 1.4, 6); ball(this.scene, 0xfff1b8, x, 1.55, z, .26); } });
    else if (theme.deco === 'cake') spots(14, 3.13, 2.57, (x, z, i) => { cylinder(this.scene, [0xf6b7c8, 0xf9d9a8, 0xcde8c0][i % 3], x, .22, z, .62, .62, .44, 18); cylinder(this.scene, 0xfffaf0, x, .5, z, .5, .5, .14, 18); ball(this.scene, 0xe84a5f, x, .68, z, .1); if (i % 3 === 0) { cylinder(this.scene, 0xf4f0e8, x + 1.2, .5, z, .05, .05, 1, 6); ball(this.scene, [0xf6a7bc, 0xf5d37b][i % 2], x + 1.2, 1.1, z, .22); } });
    else if (theme.deco === 'scales') spots(16, 3.51, 2.43, (x, z, i) => { if (i % 4 === 0) { box(this.scene, 0xcdbd95, x, .08, z, 1.3, .16, .6); cylinder(this.scene, 0x9a8a62, x, .7, z, .04, .05, 1.2, 6); box(this.scene, 0x9a8a62, x, 1.28, z, 1.5, .06, .06); for (const side of [-1, 1]) cylinder(this.scene, 0xe9d8a0, x + side * .68, 1.05, z, .3, .3, .05, 14); } else { cylinder(this.scene, [0x8fd3e0, 0xf3c4d8, 0xbfe6a8][i % 3], x, .3, z, .25, .3, .6, 10); cylinder(this.scene, 0xeaf6f6, x, .72, z, .1, .12, .24, 8); ball(this.scene, 0xc9a77a, x, .88, z, .08); } });
    else if (theme.deco === 'stars') spots(20, 3.29, 2.61, (x, z, i) => { if (i % 5 === 0) { cylinder(this.scene, 0x7a7fa8, x, .55, z, .06, .09, 1.1, 6); cylinder(this.scene, 0x9fa6d2, x, 1.25, z, .22, .12, .75, 8).rotation.x = -.7; } else { const star = new T.Group(); star.position.set(x, 1.1 + (i % 3) * .3, z); mesh(new T.OctahedronGeometry(.28), [0xffe27a, 0xfff3b0, 0xf5c0ff][i % 3], 0, 0, 0, star); this.scene.add(star); this.butterflies.push(star); } });
  }
  private gate(color = 0x9e78c9) {
    const g = new T.Group(), glow = new T.MeshBasicMaterial({ color: 0xf7ddff, transparent: true, opacity: .65 });
    const runeMat = new T.MeshBasicMaterial({ color: 0xffe5a3, transparent: true, opacity: .72, depthWrite: false });
    const auraMat = new T.MeshBasicMaterial({ color, transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide });
    const aura = new T.Mesh(new T.CircleGeometry(2.5, 48), auraMat); aura.rotation.x = -Math.PI / 2; aura.position.y = .035; aura.userData.gatePulse = true; g.add(aura);
    const rune = new T.Mesh(new T.TorusGeometry(2.18, .055, 8, 64), runeMat); rune.rotation.x = Math.PI / 2; rune.position.y = .085; rune.userData.gateRing = .38; g.add(rune);
    const runeInner = new T.Mesh(new T.TorusGeometry(1.72, .035, 8, 48), new T.MeshBasicMaterial({ color: 0xf7c5f1, transparent: true, opacity: .78, depthWrite: false })); runeInner.rotation.x = Math.PI / 2; runeInner.position.y = .095; runeInner.userData.gateRing = -.56; g.add(runeInner);
    cylinder(g, 0xd6bc80, 0, .04, 0, 1.85, 1.85, .08, 24);
    for (const side of [-1, 1]) {
      cylinder(g, 0xe5c99c, side * 1.35, 1.35, 0, .27, .35, 2.7, 8); cylinder(g, color, side * 1.35, 2.7, 0, .36, .43, .2, 8); ball(g, 0xffdd91, side * 1.35, 3.02, 0, .25);
      for (let i = 0; i < 3; i++) ball(g, [0xf3a9ca, 0xb7db9b, 0xb5d8ec][i], side * (1.65 + i * .11), .25 + i * .18, .05, .16, .08, .13);
    }
    const arch = mesh(new T.TorusGeometry(1.34, .19, 8, 24, Math.PI), color, 0, 2.66, 0, g); arch.rotation.z = 0;
    const inner = new T.Mesh(new T.CircleGeometry(1.17, 30), glow); inner.position.set(0, 1.46, -.04); g.add(inner);
    const halo = new T.Mesh(new T.TorusGeometry(1.02, .045, 8, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .78, depthWrite: false })); halo.position.set(0, 1.46, .02); halo.userData.gateHalo = true; g.add(halo);
    const beam = new T.Mesh(new T.CylinderGeometry(.72, 1.12, 2.7, 24, 1, true), new T.MeshBasicMaterial({ color: 0xecc9ff, transparent: true, opacity: .12, side: T.DoubleSide, depthWrite: false })); beam.position.y = 1.4; beam.userData.gateBeam = true; g.add(beam);
    const star = mesh(new T.OctahedronGeometry(.3), 0xffe18a, 0, 3.72, 0, g); star.rotation.z = .4;
    for (let i = 0; i < 7; i++) { const a = i * .89; const sparkle = mesh(new T.OctahedronGeometry(.075 + (i % 2) * .035), i % 2 ? 0xffdc91 : 0xf8c8e9, Math.cos(a) * 1.75, 1.1 + (i % 3) * .62, Math.sin(a) * .25, g); sparkle.userData.sparkle = true; }
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, orb = ball(g, [0xffe49b, 0xf7b7dc, 0xaedcf1][i % 3], Math.cos(a) * 2.05, .35 + i % 4 * .52, Math.sin(a) * .42, .065 + i % 2 * .025); Object.assign(orb.userData, { gateOrb: true, gateAngle: a, gateRadius: 1.72 + i % 3 * .2, gateBaseY: .35 + i % 4 * .52, gateSpeed: .48 + i % 4 * .09 }); }
    const light = new T.PointLight(0xe6c8ff, 6, 7); light.position.set(0, 1.7, .4); g.add(light);
    g.userData.magicGate = true; return g;
  }
  private addBerries() { stageBerries(this.stage).forEach(({ x, z }, id) => { if(this.stage===0&&[...MARKET_SHOPS,POTION_WORKSHOP_SPOT].some(shop=>Math.hypot(x-shop.x,z-shop.z)<2.5))z=2.2; const p = this.platforms.find(t => Math.abs(t.x - x) < 1 && Math.abs(t.z - z) < 1); const g = new T.Group(); ball(g, 0xf77591, -.09, 0, 0, .21, .24, .19); ball(g, 0xdd496f, .1, .015, 0, .2, .23, .19); const leaf = ball(g, 0x4a9853, 0, .26, 0, .18, .055, .09); leaf.rotation.z = .45; const y = (p?.h ?? 0) + .68; g.position.set(x, y, z); this.scene.add(g); this.coins.push({ mesh: g, id, y }); }); }
  private addExpeditionObjects(s: Save) {
    const active = s.expedition.active;
    if (!active) return;
    const layout = expeditionLayout(s.expedition.completed);
    for (const id of layout.stars) {
      const spot = EXPEDITION_STAR_SPOTS[id], g = new T.Group();
      mesh(expeditionStarGeometry, 0xffd36f, 0, 0, 0, g); ball(g, 0xfff8ce, 0, .12, 0, .16);
      g.position.set(spot.x, .95, spot.z); g.visible = !active.stars.includes(id); this.scene.add(g);
      const label = document.createElement('div'); label.className = 'entity-label star-label'; label.textContent = '✦ 별빛 표식'; this.labelLayer.append(label);
      this.stars.push({ mesh: g, id, y: .95, label });
    }
    for (const id of layout.monsters) {
      const monster = stageMonsters(this.stage)[id], model = makeMonster(monster.type); model.userData.monsterType = monster.type;
      this.addEntity(`expMonster${id}`, `별빛 시합 · ${MONSTERS[monster.type].name}`, monster.x, monster.z, model);
      const entity = this.entities[this.entities.length - 1]; entity.mesh.visible = !active.monsters.includes(id); entity.label.classList.add('monster-label');
    }
    const gate = this.entities.find(e => e.id === 'next');
    if (gate) { gate.name = '별빛 원정 출구'; gate.label.textContent = gate.name; }
  }
  private buildHunt(stage: number) {
    const base = STAGES[stage - 1], palette = FOREST_PALETTES[this.forest], spec = palette ? { ...base, ...palette } : base, size = stageSize(stage); this.platforms = stagePlatforms(stage); applyWatercolorScene(this.scene, spec.sky, 55, 120);
    const surface = spec.sky === 0xd9e9f4 ? 'snow' : 'grass';
    const ground = classic ? spec.ground : forestTint(this.forest,spec.ground);
    box(this.scene, ground, 0, -.55, 0, size.x * 2, 1.1, size.z * 2, surface); box(this.scene, 0x708f71, 0, -1.3, 0, size.x * 2 - 1, .5, size.z * 2 - 1, 'dirt');
    // 수채 원경이 울타리 너머로 보이도록 외곽 잔디만 좁혀요.
    const fringe = classic ? 80 : 3;
    box(this.scene, new T.Color(ground).multiplyScalar(.85).getHex(), 0, -.62, 0, size.x * 2 + fringe, 1.1, size.z * 2 + fringe, surface);
    for (let x = -size.x; x <= size.x; x += 2.6) for (const z of [-size.z + .4, size.z - .4]) ball(this.scene, spec.foliage, x, .4, z, 1.15, .8, 1.15);
    for (let z = -size.z + 2.6; z < size.z; z += 2.6) for (const x of [-size.x + .4, size.x - .4]) ball(this.scene, spec.foliage, x, .4, z, 1.15, .8, 1.15);
    box(this.scene, spec.accent, 0, .02, 0, 3.8, .06, size.z * 2 - 5, 'path'); for (const z of [14, 0, -15]) box(this.scene, spec.accent, 0, .025, z, size.x * 2 - 10, .06, 2.6, 'path');
    this.platforms.forEach(p => { box(this.scene, 0xa8a88c, p.x, p.h / 2, p.z, p.w, p.h, p.d); box(this.scene, spec.accent, p.x, p.h + .02, p.z, p.w + .05, .08, p.d + .05, 'path'); });
    this.addEntity('village', '베리숲 마을로 돌아가기', 0, size.z - 5, this.gate(0x6eb7a1)); this.addEntity('next', stage === 10 ? (this.forest === 'multiplication' ? '구구단 햇살문' : this.forest === 'division' ? '마지막 축하문' : '완주 축하문') : `다음 길 · ${STAGES[stage].name}`, 0, -size.z + 5, this.gate(FOREST_GATES[this.forest]));
    // 숲·단계마다 몬스터 배치를 뒤집거나 돌려서 어느 숲이나 똑같아 보이지 않게 해요(번호와 보상은 그대로).
    const variant = (Math.max(0, ['addition', 'subtraction', 'multiplication', 'division'].indexOf(this.forest)) * 3 + stage) % 8, choppable = stageTrees(stage);
    const place = (x: number, z: number) => { let px = variant & 4 ? z * size.x / size.z : x, pz = variant & 4 ? x * size.z / size.x : z; if (variant & 1) px = -px; if (variant & 2) pz = -pz; if (choppable.some(t => Math.hypot(t.x - px, t.z - pz) < 2.6)) px += px > 0 ? -3 : 3; return { x: T.MathUtils.clamp(px, -size.x + 3, size.x - 3), z: T.MathUtils.clamp(pz, -size.z + 3, size.z - 3) }; };
    const bossId = stage === 10 ? stageMonsters(stage).length - 1 : -1; // 10단계 마지막 몬스터는 숲의 대왕
    stageMonsters(stage).forEach((m, i) => { const at = place(m.x, m.z), model = makeMonster(m.type); if (i === bossId) model.scale.multiplyScalar(1.8); this.addEntity(`monster${i}`, i === bossId ? `👑 ${MONSTERS[m.type].name} 대왕` : `${MONSTERS[m.type].name} · ${i + 1}`, at.x, at.z, model); });
    for (let i = 0; i < 55; i++) { const x = Math.sin(i * 2.399 + stage) * (size.x - 4), z = Math.cos(i * 1.73 + stage) * (size.z - 4); if (Math.abs(x) < 4 || [14, 0, -15].some(v => Math.abs(z - v) < 2.5)) continue; this.tree(x, z, .8 + i % 3 * .2, spec.theme === 'blossom', spec.foliage); }
    stageTrees(stage).forEach(({ x, z }, i) => this.addChoppableTree(i, x, z, .92 + (i % 3) * .08, spec.theme === 'blossom', spec.foliage));
    for (const z of [20, 6, -9, -23]) { box(this.scene, 0xb98d58, -3.4, .65, z, .12, 1.25, .12); box(this.scene, 0xe6ca8f, -2.8, 1.05, z, 1.35, .56, .12); ball(this.scene, 0xffe98d, -3.35, 1.36, z, .1); }
    for (let i = 0; i < 30; i++) { const x = Math.sin(i * 5.7 + stage) * (size.x - 7), z = Math.cos(i * 3.3 + stage) * (size.z - 8); cylinder(this.scene, 0x5c9a59, x, .12, z, .025, .025, .24, 5); ball(this.scene, [0xffb3c7, 0xffdf82, 0xc5b2ef, 0xa9dfe1][i % 4], x, .29, z, .1, .08, .1); }
    if (this.forest === 'multiplication') for (let i = 0; i < 18; i++) { const x = Math.sin(i * 4.31 + stage) * (size.x - 7), z = Math.cos(i * 2.71 + stage) * (size.z - 8); cylinder(this.scene, 0x5d934b, x, .45, z, .04, .06, .85, 6); ball(this.scene, 0x6e512f, x, .93, z, .14); for (let p = 0; p < 8; p++) ball(this.scene, 0xf6cb42, x + Math.cos(p * Math.PI / 4) * .25, .93 + Math.sin(p * Math.PI / 4) * .25, z, .11, .15, .06); if (i % 3 === 0) { const bee = new T.Group(); bee.position.set(x + .45, 1.4, z); ball(bee, 0xf2c340, 0, 0, 0, .15, .11, .12); box(bee, 0x4b4036, 0, 0, .08, .3, .06, .08); this.scene.add(bee); this.butterflies.push(bee); } }
    if (this.forest === 'subtraction') for (let i = 0; i < 46; i++) { const x = Math.sin(i * 3.91 + stage) * (size.x - 6), z = Math.cos(i * 2.17 + stage) * (size.z - 7); ball(this.scene, [0xd9822f, 0xc0592a, 0xe9b04a, 0x9a5a2a][i % 4], x, .05, z, .26, .025, .17); }
    for (let i = 0; i < 14; i++) { const g = new T.Group(); g.position.set((i % 2 ? 1 : -1) * (size.x - 5), 0, size.z - 7 - Math.floor(i / 2) * 8); this.scene.add(g); if (spec.theme === 'crystal') { for (let j = 0; j < 3; j++) { const m = mesh(new T.OctahedronGeometry(.65), [0x9bade6, 0xc3a0df, 0x9bd6d4][j], j * .55 - .55, 1.3, 0, g); m.scale.y = 2 + j * .3; } } else if (spec.theme === 'mushroom') { cylinder(g, 0xf4e4cb, 0, .9, 0, .4, .6, 1.8); ball(g, 0xda8e9a, 0, 2, 0, 1.8, .65, 1.5); } else { for (let j = 0; j < 5; j++) ball(g, spec.foliage, Math.cos(j * 1.26), .7, Math.sin(j * 1.26), .4, .14, .4); } }
    this.addBerries();
  }
  private clearMap() {
    this.setChristmas(false);
    this.championStatue?.dispose();this.championStatue=null;
    this.combatVfx?.dispose(); this.combatVfx = null; this.attackMotion = null; this.poseStop = this.shakeLife = 0;
    const combatBody = this.player.userData.body as T.Group | undefined; if (combatBody) combatBody.rotation.x = combatBody.rotation.y = 0;
    if(this.astralSave)this.astralSave.astralStudy.location=null;this.astralSave=null;this.inAstralStudy=null;
    this.plazaVisual.detach();this.planetVisual=null;this.astralGateway=null;
    this.stopRoomActivity();
    this.chargeMotion = null;
    const combatAvatar = this.combatSave;
    this.syncPersistentHuntCooldowns();
    this.combatWorld?.dispose(); this.combatWorld = null; this.combatRuntime = null; this.inHunting = this.inTraining = false; this.inWorldTwo=null; this.huntTarget = null; this.combatSave = null; this.trainingOptions = null;
    if (combatAvatar) this.setAvatar(combatAvatar.character, combatAvatar.outfit, combatAvatar.weapon, combatAvatar.outfits[combatAvatar.outfit], combatAvatar.weapons[combatAvatar.weapon], combatAvatar.ride, combatAvatar.pet, combatAvatar.hairstyle, combatAvatar.face);
    this.shadowFloor=0;
    this.storybook.clear(this.scene);
    this.inAcademy=false;this.trial=null;this.skillRuntime.clear();this.skillGuide=false;for(const id of [...this.skillModels.keys()])this.removeSkillModel(id);
    this.inMarket=false;this.signResources.forEach(r=>{r.texture.dispose();r.material.dispose();r.geometry.dispose();});this.signResources=[];this.smallSigns=[];this.focusSign=null;
    this.endStoryActivity();
    if(this.discoveryRoot)this.disposeModel(this.discoveryRoot);this.discoveryRoot=null;this.homeTargets=[];this.homeVisitors.forEach(v=>this.disposeModel(v.entity.mesh));
    if(this.homeRoot)this.disposeModel(this.homeRoot);this.homeRoot=null;this.homeVisitors=[];this.homeSave=null;this.inHomestead=false;
    if (this.trailScenery) this.disposeModel(this.trailScenery); this.trailScenery = null;
    if (this.storyScenery) this.disposeModel(this.storyScenery);
    this.storyScenery = null; this.craftAnimated = []; this.restoredBridge = false; this.butterflies = []; this.particles = [];
    this.stopRoomActivity();
    this.clearGuide(); this.selectedId = null; this.petTargetId = null; this.onNear(null, null); this.entities.forEach(e => e.label.remove()); this.stars.forEach(star => star.label.remove()); this.entities = []; this.coins = []; this.stars = []; this.colliders = [];
    for (const child of [...this.scene.children]) if (child !== this.player && child !== this.petModel && child !== this.weatherMesh && !(child instanceof T.Light)) { this.scene.remove(child);disposePlanetaryScenery(child);disposeSalonMaterials(child);disposePpojjakiAssets(child);child.traverse(o=>{if(o instanceof T.Mesh){if(!sharedGeometries.has(o.geometry)&&!o.geometry.userData.sharedSalonAsset&&!o.geometry.userData.ppoDisposed&&!o.geometry.userData.sharedStorybookAsset&&!o.geometry.userData.planetDisposed)o.geometry.dispose();if(o instanceof T.InstancedMesh)o.dispose();}}); }
    this.furnitureRoot = null;
  }
  /**
   * 움직이지 않는 바닥 장식(길·울타리·꽃·돌 등)을 같은 색끼리 하나로 합쳐 그리기 횟수를 줄여요.
   * 게임이 나중에 움직이거나 숨기는 것(베리·나무·몬스터·별·애니메이션 표시가 있는 조각)은 그대로 둬요.
   */
  private mergeStaticScenery() {
    this.storybook.prepare(this.scene,this.inRoom||this.inAcademy,this.inMarket||this.inFinanceForest,this.stage>0,VILLAGE_THEMES[this.forest].foliage??0x75a669);
    this.storybook.quality(this.lowQuality,this.tier);
    const mist = this.scene.getObjectByName('wc-edge-mist');
    if (mist) mist.visible = !this.lowQuality;
    this.trimSmallShadows();
    const keep = new Set<T.Object3D>();
    const note = (value: unknown) => { if (value instanceof T.Object3D) keep.add(value); else if (value && typeof value === 'object' && 'mesh' in value && (value as { mesh: unknown }).mesh instanceof T.Object3D) keep.add((value as { mesh: T.Object3D }).mesh); };
    for (const value of Object.values(this)) { if (Array.isArray(value)) value.forEach(note); else note(value); }
    const flagged = (o: T.Object3D) => Object.keys(o.userData).some(k => k !== 'shadowChecked'); // 그림자 정리 표시는 움직임과 상관없어요
    const mergeable = (m: T.Mesh) => !(m instanceof T.InstancedMesh) && m.material instanceof T.MeshStandardMaterial && !m.material.transparent && m.visible;
    // 통째로 합칠 수 있는 맨 위 조각: 혼자 놓인 장식, 또는 게임이 건드리지 않는 장식 묶음(가게·집·울타리 등)
    const tops: T.Object3D[] = [];
    for (const child of this.scene.children) {
      if (keep.has(child) || flagged(child) || !child.visible || child instanceof T.Light) continue;
      if (child instanceof T.Mesh) { if (mergeable(child)) tops.push(child); continue; }
      if (child.type !== 'Group') continue;
      let ok = true; child.traverse(o => { if (o === child || o instanceof T.InstancedMesh) return; if (keep.has(o) || flagged(o) || !o.visible || (o instanceof T.Mesh && !mergeable(o)) || (!(o instanceof T.Mesh) && o.type !== 'Group')) ok = false; });
      if (ok) tops.push(child);
    }
    this.scene.updateMatrixWorld(true);
    // Window centres are lost once static scenery is merged by material.
    this.winterLights = [];
    if (this.stage === 0 && !this.inRoom && !this.inAcademy) this.scene.traverse(o => {
      if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial && winterLamp(o.material.color.getHex()))
        this.winterLights.push(new T.Vector3().setFromMatrixPosition(o.matrixWorld));
    });
    const groups = new Map<string, T.Mesh[]>();
    for (const top of tops) top.traverse(o => {
      if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh) return;
      const m = o.material as T.MeshStandardMaterial, g = o.geometry, attrs = Object.keys(g.attributes).sort().join(',');
      const key = `${m.uuid}|${o.castShadow}|${o.receiveShadow}|${g.index ? 'i' : 'n'}|${attrs}`;
      (groups.get(key) ?? groups.set(key, []).get(key)!).push(o);
    });
    const merged = new Set<T.Mesh>();
    for (const list of groups.values()) {
      if (list.length < 2) continue;
      const parts = list.map(o => o.geometry.clone().applyMatrix4(o.matrixWorld));
      const geometry = mergeGeometries(parts); parts.forEach(p => p.dispose()); if (!geometry) continue;
      const out = new T.Mesh(geometry, list[0].material); out.castShadow = list[0].castShadow; out.receiveShadow = list[0].receiveShadow; out.userData.mergedScenery = true; out.userData.shadowChecked = true;
      this.scene.add(out); list.forEach(o => merged.add(o));
    }
    // 모든 조각이 합쳐진 맨 위 조각만 치워요. 하나라도 남았으면 그 묶음은 그대로 둬요(합친 조각만 숨김).
    for (const top of tops) {
      const meshes: T.Mesh[] = []; top.traverse(o => { if (o instanceof T.Mesh) meshes.push(o); });
      if (meshes.every(m => merged.has(m))) { this.scene.remove(top); meshes.forEach(m => { if (!sharedGeometries.has(m.geometry)&&!m.geometry.userData.sharedSalonAsset&&!m.geometry.userData.ppoDisposed) m.geometry.dispose(); }); }
      else meshes.forEach(m => { if (merged.has(m)) m.visible = false; });
    }
  }
  loadStage(s: Save, fresh = false) {
    this.clearInput(); this.clearMap(); this.inRoom = false; s.room.inside = false; s.homestead.inside=false; this.forest = s.forest; const journey = journeyFor(s); this.stage = journey.stage;
    this.platforms = this.stage===0 ? [] : stagePlatforms(this.stage);
    if (this.stage === 0) this.buildVillage(VILLAGE_THEMES[villageThemeId(s)]); else this.buildHunt(this.stage);
    if (this.stage === 0) { this.updateStoryVillage(s); const gate=this.gate(0xd7b06c);this.sign(gate,'나의 집',0,4.8,0,6);this.addEntity('homesteadGate','🏡 나의 집 · 오른쪽 길',VILLAGE_SPOTS.home.x,VILLAGE_SPOTS.home.z,gate); }
    this.mergeStaticScenery();
    if (trailHere(s)) this.buildForestTrail(s);
    if (fieldHere(s)) this.buildForestWork(s);
    if (discoveryHere(s)) this.buildDiscovery(s);
    if (this.stage > 0 && storyHere(s)) {
      for (let clue = 0; clue < 3; clue++) {
        const spot = storySpot(s.story.active!.chapter, clue), model = new T.Group();
        box(model, 0xfff6cf, 0, .75, 0, .74, .5, .09); ball(model, 0xf3a9bb, .31, 1, .05, .13);
        this.addEntity(`storyClue${clue}`, `✉️ 편지 단서 ${clue + 1}/3`, spot.x, spot.z, model);
      }
      const spot = storySpot(s.story.active!.chapter, 2), puzzle = new T.Group();
      cylinder(puzzle, 0xa0b7d9, 0, .12, 0, .9, .9, .22, 12); mesh(expeditionStarGeometry, 0xffde8b, 0, 1.1, 0, puzzle);
      this.addEntity('storyPuzzle', '✦ 편지 속 수학 문제', spot.x, spot.z, puzzle);
      this.refreshStoryObjects(s);
    }
    const map = journey.maps[this.stage], expedition = s.forest === 'division' && !!s.expedition.active && s.expedition.active.stage === this.stage;
    this.coins.forEach(c => c.mesh.visible = !expedition && !map.berries.includes(c.id));
    this.entities.forEach(e => { if (e.id.startsWith('monster')) e.mesh.visible = !expedition && (map.cleared || !map.monsters.includes(Number(e.id.slice(7)))); if (e.id.startsWith('tree')) e.mesh.visible = !expedition && !map.trees.includes(Number(e.id.slice(4))); });
    if (expedition) this.addExpeditionObjects(s);
    const spawn = this.stage === 0 ? { x: 0, z: 8 } : { x: 0, z: stageSize(this.stage).z - 9 }; const p = fresh ? spawn : s.position; this.player.position.set(p.x, 0, p.z); this.landSafely();
    this.onStageLoaded(this.stage);
  }
  enterAcademy(s:Save){
    this.clearInput();this.clearMap();this.inAcademy=true;this.inRoom=false;s.room.inside=false;s.homestead.inside=false;this.stage=0;this.platforms=[];
    applyWatercolorScene(this.scene, 0xe9dfc5, 42, 90);this.scene.add(academyInterior());
    this.addEntity('academyTeacher','모험학교 선생님 · 스킬 배우기',-1,-4,makeCharacter(0,6,0));
    this.addEntity('academyBook','배움의 서가 · 스킬 배우기',-4,-2,new T.Group());
    this.addEntity('academyPractice','수련 마당 · 스킬 연습하기',4,-1,new T.Group());
    this.addEntity('academyRecords','모험 기록실 · 수련 기록',5,4,new T.Group());
    this.addEntity('academyExit','중앙 광장 · 학교 나가기',0,5.8,new T.Group());
    this.sign(this.scene,'스킬 배우기',-4,2.9,-2,3.2,'#284f41',true);this.sign(this.scene,'수련 마당',4,2.8,-1,3.0,'#284f41',true);this.sign(this.scene,'모험 기록',5,2.1,4,2.8,'#284f41',true);
    this.colliders.push({x:-4,z:-2,r:1},{x:4,z:-1,r:.65});
    this.mergeStaticScenery();this.vy=0;this.grounded=true;this.player.position.set(0,0,3.7);this.placePetNearPlayer();this.lastSafe.copy(this.player.position);this.follow.copy(this.player.position);this.onStageLoaded(0);this.resize();this.renderOnce();
  }
  configureCombat(profile: { job?: JobId | null; learned: readonly SkillId[]; loadout: readonly (SkillId | null)[];upgrades?:Partial<Record<SkillId,number>> }) {
    this.combatProfile = { job: profile.job ?? null, learned: [...profile.learned], loadout: [...profile.loadout],upgrades:{...profile.upgrades} };
    if (this.inHunting && this.combatRuntime && this.combatSave) this.combatRuntime.updateProfile({ level: this.combatSave.level, power: huntingPower(this.combatSave), ...huntingCompanionStats(this.combatSave), ...this.combatProfile });
  }
  get huntingStatus(): (HuntSnapshot & { targetId: string | null; safe: boolean; player: { x: number; z: number } }) | null { const snapshot = this.combatRuntime?.snapshot(); return snapshot ? { ...snapshot, targetId: this.huntTarget, safe: this.inHunting && Math.hypot(this.player.position.x - HUNT_CAMP.x, this.player.position.z - HUNT_CAMP.z) < 3, player: { x: this.player.position.x, z: this.player.position.z } } : null; }
  get selectedHuntTarget() { return this.huntTarget; }
  get trainingSkills(): readonly SkillId[] { return this.trainingOptions ? [...this.trainingOptions.skills] : []; }
  get trainingStatus() { return this.inTraining ? { ...this.trainingStats } : null; }
  private placeAt(x: number, z: number) { this.chargeMotion = null; this.player.position.set(x, 0, z); this.vy = 0; this.grounded = true; this.lastSafe.copy(this.player.position); this.follow.copy(this.player.position); this.placePetNearPlayer(); this.resize(); this.renderOnce(); }
  exitMarket(s: Save) { this.loadStage(s, true); this.placeAt(PLAZA_COMBAT_GATES.market.x + 2.8, PLAZA_COMBAT_GATES.market.z); }
  exitHunting(s: Save) { const destination=this.inWorldTwo?WORLD_TWO_GATE:PLAZA_COMBAT_GATES.hunting;this.loadStage(s, true); this.placeAt(destination.x+(destination.x>0?-2.8:2.8),destination.z); }
  exitTraining(s: Save) { this.enterAcademy(s); }
  enterWorldTwo(s:Save,region:number,boss=false){return this.enterHunting(s,0,{region,boss});}
  refreshWorldTwoBeacons(s:Save){if(!this.inWorldTwo||this.inWorldTwo.boss)return;const next=WORLD_TWO_BEACONS.findIndex((_,i)=>!s.world2.regions[this.inWorldTwo!.region].beacons.includes(i));const target=this.entities.find(e=>e.id==='world2Beacon'+next);if(target){this.guideTarget={object:target.mesh,name:'다음 별등불',arrivalDistance:2};this.guideElement.querySelector('b')!.textContent='다음 별등불';this.guideElement.hidden=false;}else{this.guideTarget=null;this.guideElement.hidden=true;}for(let i=0;i<3;i++){const e=this.entities.find(e=>e.id==='world2Beacon'+i);if(e){const lit=s.world2.regions[this.inWorldTwo.region].beacons.includes(i);e.mesh.scale.setScalar(lit?1.16:1);const light=e.mesh.userData.worldTwoLight as T.Mesh|undefined;if(light){const material=light.material as T.MeshStandardMaterial;material.color.setHex(lit?0xffdc84:0x718c9f);material.emissive.setHex(lit?0x6d4d12:0);material.emissiveIntensity=.45;}e.name=(lit?'✓ 켜진 등불 ':'꺼진 등불 ')+(i+1);e.label.textContent=e.name;if(this.selectedId===e.id)this.onNear(e.name,e.id);}}}
  enterHunting(s: Save, zone = 0,world2?:WorldTwoLocation) {
    if (!Number.isInteger(zone) || !HUNT_ZONES[zone] || !operatorAccess() && s.level < HUNT_ZONES[zone].level ||world2&&!canEnterWorldTwo(s.world2,s.level,world2.region,world2.boss,operatorAccess())) return false;
    this.clearMap(); this.inHunting = true; this.inWorldTwo=world2??null;this.combatSave = s; this.stage = 0; this.platforms = []; s.room.inside = s.homestead.inside = false;
    // 구역마다 다른 하늘·안개·바닥과 장식. 야영지(아래쪽 모래밭)는 밝게 남겨 안전한 곳임을 보여 줘요.
    const visualZone=world2?4+planetThemeIndex(world2.region,world2.boss):zone;const theme = HUNT_THEMES[visualZone]; applyWatercolorScene(this.scene, world2 ? PLANET_THEMES[visualZone-4].sky : theme.sky, 48, 95, theme.fog);
    if(world2){this.planetVisual=planetaryTerrain(world2.region,world2.boss);this.scene.add(this.planetVisual);}else{
    const night = !classic && zone >= 2 ? nightPalette(theme.ground) : undefined;
    box(this.scene, night?.floor ?? theme.ground, 0, -.5, -3, 43, 1, 49, zone === 1 ? 'sand' : zone === 0 ? 'grass' : 'dirt');
    box(this.scene, night?.camp ?? 0xe3d0a4, 0, .025, 8.5, 35, .05, 9, 'sand'); box(this.scene, night?.path ?? theme.path, 0, .03, -8, 4.4, .06, 30, 'path');
    for (let i = 0; i < 12; i++) box(this.scene, new T.Color(night?.path ?? theme.path).multiplyScalar(1.18).getHex(), (i % 2 ? .9 : -.9), .07, -21.5 + i * 2.4, 1.5, .03, 1.2);
    for (const side of [-1, 1]) for (let i = 0; i < 7; i++) this.tree(side * (18 + i % 2), -21 + i * 6, 1.1, false, theme.foliage);
    this.scene.add(huntingScenery(visualZone));
    const tent = new T.Group(); tent.position.set(-11, 0, 10); const roof = mesh(new T.ConeGeometry(2.3, 3.2, 4), 0xd2ad72, 0, 1.7, 0, tent); roof.rotation.y = Math.PI / 4; box(tent, 0x5c6951, 0, .65, 1.25, 1.2, 1.2, .1); this.scene.add(tent);
    cylinder(this.scene, 0x9f7a51, 10, .4, 10, 1, 1, .7, 8); ball(this.scene, 0xf3ca79, 10, .9, 10, .45, .5, .45);
    }
    this.sign(this.scene, '안전 야영지 · 쉬면 체력 회복', 0, 3.3, 12, 7, '#254b35', true);
    const gate = world2?worldTwoGateway():this.gate(0x8ca980); this.addEntity('huntingExit', '중앙 광장 · 사냥터 나가기', 0, 15.5, gate); this.sign(gate, '마을로 돌아가기', 0, 4.6, 0, 5, '#254b35', true);
    if(world2){this.addEntity('world2Board','군도 지도 · 다음 모험',-7,8,new T.Group());this.sign(this.scene,'군도 지도 · 다음 모험',-7,2.5,8,4.5,'#365842',true);if(!world2.boss)for(let i=0;i<3;i++){const p=WORLD_TWO_BEACONS[i],lantern=new T.Group();cylinder(lantern,0xb8a378,0,.6,0,.28,.4,1.2,8);lantern.userData.worldTwoLight=ball(lantern,0x718c9f,0,1.35,0,.48,.6,.48);const ring=mesh(new T.TorusGeometry(.7,.065,6,24),0xffe5a2,0,.08,0,lantern);ring.rotation.x=-Math.PI/2;this.addEntity('world2Beacon'+i,'꺼진 등불 '+(i+1),p.x,p.z,lantern);}}
    else for (const area of HUNT_ZONES) { const x = -12 + area.id * 8; this.addEntity(`huntingZone${area.id}`, `${area.name} · 레벨 ${area.level}`, x, 5.5, new T.Group()); this.sign(this.scene, `${area.name} Lv.${area.level}`, x, 2.4, 5.5, 4.5, s.level >= area.level ? '#365842' : '#8b7866', true); }
    this.sign(this.scene, world2?(world2.boss?worldTwoBoss(world2.region)!.name:WORLD_TWO_REGIONS[world2.region].name):HUNT_ZONES[zone].name, 0,world2?5:3.2,world2?-23:-17,6, '#365842', true);
    this.combatRuntime = new HuntingRuntime({ ...(world2?{encounter:{id:'world2-'+world2.region+(world2.boss?'-boss':''),hp:world2.boss?worldTwoBoss(world2.region)!.hp:WORLD_TWO_REGIONS[world2.region].hp,damage:world2.boss?worldTwoBoss(world2.region)!.damage:WORLD_TWO_REGIONS[world2.region].damage,boss:world2.boss}}:{}),zone, level: s.level, power: huntingPower(s), ...huntingCompanionStats(s), ...this.combatProfile, initialCooldowns: this.activePersistentHuntCooldowns() });
    this.combatWorld = new HuntingWorld(false, visualZone, {tier:this.tier,lowQuality:s.settings.lowQuality,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,boss:!!world2?.boss}); this.scene.add(this.combatWorld.root); this.mergeStaticScenery();
    this.setAvatar(s.character, s.outfit, s.weapon, s.outfits[s.outfit], s.weapons[s.weapon], -1, s.pet, s.hairstyle, s.face); this.placeAt(HUNT_CAMP.x, HUNT_CAMP.z); this.refreshWorldTwoBeacons(s);this.onStageLoaded(0); return true;
  }
  enterAstralStudy(s:Save,location:AstralLocation){
    const l={...location};this.clearInput();this.clearMap();this.inAstralStudy=l;this.astralSave=s;s.astralStudy.location=l;this.inRoom=false;this.stage=0;this.forest=s.forest;this.platforms=[];s.room.inside=s.homestead.inside=false;
    this.planetVisual=planetaryTerrain(l.forest);this.scene.add(this.planetVisual);applyWatercolorScene(this.scene, PLANET_THEMES[l.forest].sky);
    const book=new T.Group();cylinder(book,0x859eaa,0,.3,0,1.1,1.3,.6,10);for(const side of [-1,1]){const cover=box(book,0xc3a768,side*.45,1.3,0,.85,.12,1.2);cover.rotation.z=side*-.2;const page=box(book,0xffecc2,side*.42,1.4,0,.75,.08,1.05);page.rotation.z=side*-.2;}ball(book,0xd9f1c0,0,2.05,0,.18,.18,.18);this.addEntity('astralQuestion','별문제 책 · '+(l.stage+1)+'단계 문제 풀기',0,-4,book);this.sign(book,'내 학년 심화 · 5문제',0,3.4,0,5.5,'#335b56',true);
    const next=this.astralGateway=worldTwoGateway();this.addEntity('astralNext',l.stage===9?'수학숲 완주 · 군도 지도':'다음 단계 · 문제를 풀어 길 열기',0,-17.5,next);this.sign(next,l.stage===9?'별길 완주':'다음 별길',0,4.1,0,5,'#585282',true);
    const exit=worldTwoGateway();this.addEntity('astralExit','중앙 광장으로 돌아가기',0,15.5,exit);this.sign(exit,'광장으로 돌아가기',0,4.1,0,5,'#335b56',true);this.sign(this.scene,ASTRAL_FORESTS[l.forest].name+' · '+(l.stage+1)+'/10단계',0,5.4,-21,7,'#335b56',true);
    this.mergeStaticScenery();this.placeAt(0,8);this.onStageLoaded(0);
  }
  enterTraining(s: Save, options: TrainingOptions) {
    if (options.skill === 'shield' || options.skill === 'guardian' || options.job === 'knight' && options.trialRank === 3) options = { ...options, mode: 'attacking' };
    else if (options.skill === 'pierce' || options.job === 'ranger' && options.trialRank === 1) options = { ...options, mode: 'multi' };
    this.clearMap(); this.inTraining = this.inAcademy = true; this.combatSave = s; this.trainingOptions = options; this.stage = 0; this.platforms = []; s.room.inside = s.homestead.inside = false;
    this.trainingStats = { mode: options.mode, skill: options.skill ?? null, damage: 0, hits: 0, casts: 0, targetsHit: 0, elapsed: 0, complete: false, blocked: 0, rooted: 0 }; this.trainingTargets.clear(); this.trainingHitSkills.clear();
    const practiceSpawn = options.job === 'ranger' && options.mode === 'multi' ? { x: -5, z: 0 } : { x: 0, z: 2.2 };
    this.trainingEffects.clear(); this.trainingSkillTargets.clear(); this.trainingCastAt = {}; this.trainingWindDistance = 0; this.trainingLast.set(practiceSpawn.x, 0, practiceSpawn.z);
    applyWatercolorScene(this.scene, 0xe4ddc2); box(this.scene, 0xd7c99f, 0, -.4, 0, 19, .8, 20, 'sand'); box(this.scene, 0x86a985, 0, .02, -1, 14, .04, 9, 'grass');
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) cylinder(this.scene, 0x9a7957, side * 8.7, .6, -7 + i * 4, .09, .12, 1.2, 8);
    this.sign(this.scene, options.mode === 'single' ? '하나씩 맞혀 보는 연습' : options.mode === 'multi' ? '여러 허수아비 함께 맞히기' : '예고 공격 피하고 막기', 0, 4, -5, 7, '#345641', true);
    this.addEntity('trainingExit', '배움의 홀 · 수련 마치기', 0, 6, new T.Group()); this.sign(this.scene, '배움의 홀로 돌아가기', 0, 2.5, 6, 5, '#345641', true);
    const skills = [...new Set(options.skills)]; this.combatRuntime = new HuntingRuntime({ zone: 0, level: s.level, power: Math.min(huntingPower({...s,pet:-1}), 15), job: options.job ?? this.combatProfile.job, learned: skills, loadout: skills, practice: true, practiceMode: options.mode });
    this.combatWorld = new HuntingWorld(true, 0, {tier:this.tier,lowQuality:s.settings.lowQuality,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches}); this.scene.add(this.combatWorld.root); this.mergeStaticScenery(); this.setAvatar(s.character, s.outfit, s.weapon, s.outfits[s.outfit], s.weapons[s.weapon], -1, s.pet, s.hairstyle, s.face); this.placeAt(practiceSpawn.x, practiceSpawn.z); this.onStageLoaded(0);
  }
  selectHuntTarget(id: string | null) { if (id !== null && !this.combatRuntime?.snapshot().enemies.some(enemy => enemy.id === id && enemy.hp > 0)) return; this.huntTarget = id; }
  private combatFacing(range = 12) { const target = autoHuntTarget(this.combatRuntime?.snapshot().enemies ?? [], this.player.position, range, this.huntTarget); this.huntTarget = target?.id ?? null; if (!target) return { x: Math.sin(this.player.rotation.y), z: Math.cos(this.player.rotation.y) }; const facing = { x: target.x - this.player.position.x, z: target.z - this.player.position.z }; if (Math.hypot(facing.x, facing.z) < .001) { facing.x = Math.sin(this.player.rotation.y); facing.z = Math.cos(this.player.rotation.y); } this.combatAimUntil = this.time + .35; this.combatAimAngle = Math.atan2(facing.x, facing.z); return facing; }
  useHuntSupply(id:number):SupplyUseResult{if(!this.combatRuntime||!this.inHunting||this.inTraining||!this.active||this.paused)return {used:false,reason:'location'};const result=this.combatRuntime.consumeSupply(id);if(result.used)this.burst(this.player.position,huntingSupply(id)?.kind==='food'?0xf0bf70:0x81d7a0);return result;}
  huntAttack() { if (!this.combatRuntime || this.paused || !this.active) return false; const job = this.trainingOptions?.job ?? this.combatProfile.job, range = job === 'mage' || job === 'bard' ? 8 : job === 'ranger' ? 10 : 2.8; const events = this.combatRuntime.attack(this.player.position, this.combatFacing(range), this.huntTarget); if (events.length) this.beginAttack(); this.handleHuntEvents(events); return events.length > 0; }
  useHuntSkill(id: SkillId) { if (!this.combatRuntime || this.paused || !this.active) return false; const range = id==='moonArrow'?14:id==='vinePull'?8:id==='dawnSlash'?7:['starbolt','arrow','pierce','lantern','leafOrb','thunderChain','comet','galeShot','tripleShot','vortex','starfall','storm'].includes(id)?12:id==='charge'?7:id==='trap'?8:6, facing = this.combatFacing(range); const events = this.combatRuntime.cast(id, this.player.position, facing); this.handleHuntEvents(events); const cast = events.some(event => event.type === 'cast'); if (cast) { this.syncPersistentHuntCooldowns(); this.beginAttack(id); } if (cast && id === 'charge') { this.chargeMotion = { remaining: .2, direction: facing }; } if (cast && id === 'lantern') { const enemy = this.combatRuntime.snapshot().enemies.filter(enemy => enemy.hp > 0).sort((a, b) => Math.hypot(a.x - this.player.position.x, a.z - this.player.position.z) - Math.hypot(b.x - this.player.position.x, b.z - this.player.position.z))[0]; const object = enemy && this.combatWorld?.targetObject(enemy.id); if (object) { this.guideTarget = { object, name: this.inTraining ? '수련 허수아비' : '다음 사냥 대상', arrivalDistance: 2.5 }; this.guideElement.querySelector('b')!.textContent = this.guideTarget.name; this.guideElement.hidden = false; } } return cast; }
  private handleHuntEvents(events: HuntEvent[]) {
    if (!this.combatRuntime) return; const snapshot = this.combatRuntime.snapshot();
    for (const event of events) {
      this.combatWorld?.onEvent(event, snapshot, {x:this.player.position.x,z:this.player.position.z,job:this.trainingOptions?.job??this.combatProfile.job});
      if (event.type === 'hit' && this.time >= this.shakeReady && !matchMedia('(prefers-reduced-motion: reduce)').matches) { this.poseStop = .035; this.shakeLife = .12; this.shakeReady = this.time + .12; }
      if (event.type === 'playerHit') this.characterHitAt = this.time;
      if (event.type === 'retreat') this.placeAt(event.x, event.z);
      if (this.inTraining) {
        if (event.type === 'hit') { this.trainingStats.damage += event.damage; this.trainingStats.hits++; this.trainingTargets.add(event.enemyId); this.trainingStats.targetsHit = this.trainingTargets.size; if (event.skill !== 'basic') this.trainingHitSkills.add(event.skill); }
        if (event.type === 'cast') { this.trainingStats.casts++; this.trainingCastAt[event.skill] = snapshot.time; if (event.skill === 'wind') this.trainingWindDistance = 0; }
        if (event.type === 'playerHit' && snapshot.effects.some(effect => effect.skill === 'shield' || effect.skill === 'guardian')) this.trainingStats.blocked++;
        if (event.type === 'practiceEffect') { const effects = this.trainingEffects.get(event.skill) ?? new Set<string>(); effects.add(event.kind); this.trainingEffects.set(event.skill, effects); const targets = this.trainingSkillTargets.get(event.skill) ?? new Set<string>(); for (const id of event.enemyIds ?? []) targets.add(id); this.trainingSkillTargets.set(event.skill, targets); }
      }
      this.onHuntEvent(event);
    }
  }
  private updateCombat(dt: number) {
    if (!this.combatRuntime) return;
    this.handleHuntEvents(this.combatRuntime.step(dt, this.player.position));
    if (this.keys.has('f')) this.huntAttack();
    const snapshot = this.combatRuntime.snapshot(); this.combatWorld?.update(snapshot, this.camera, this.huntTarget, dt, {x:this.player.position.x,z:this.player.position.z});
    if (this.inTraining) {
      this.trainingStats.elapsed = snapshot.time; this.trainingStats.rooted = Math.max(this.trainingStats.rooted, snapshot.enemies.filter(enemy => enemy.state === 'rooted').length);
      const distance = this.trainingLast.distanceTo(this.player.position); if (distance < 2 && snapshot.effects.some(effect => effect.skill === 'wind')) this.trainingWindDistance += distance; this.trainingLast.copy(this.player.position);
      const passed = (id: SkillId) => { const effects = this.trainingEffects.get(id); if (id === 'shield') return !!effects?.has('block') && snapshot.time - (this.trainingCastAt[id] ?? Infinity) >= 3; if (id === 'wind') return this.trainingWindDistance >= 3; if (id === 'lantern') return !!effects?.has('reveal'); if (id === 'guardian') return !!effects?.has('block') && !!effects?.has('hit'); if (id === 'roots' || id === 'frost' || id === 'trap') return !!effects?.has('root'); if (id === 'pierce') return (this.trainingSkillTargets.get(id)?.size ?? 0) >= 2; return !!effects?.has('hit'); };
      const requested = this.trainingOptions?.skill ? [this.trainingOptions.skill] : this.trainingOptions?.trialRank ? this.trainingOptions.skills : [];
      const complete = requested.length > 0 ? requested.every(passed) : this.trainingStats.hits >= 3 || [...this.trainingEffects.keys()].some(passed);
      this.trainingStats.complete ||= complete;
    }
  }
  private syncPersistentHuntCooldowns(now = Date.now()) {
    if (!this.combatRuntime || this.inTraining) return;
    const snap = this.combatRuntime.snapshot();
    for (const [id, remaining] of Object.entries(snap.cooldowns)) {
      if (!isSkill(id) || typeof remaining !== 'number') continue;
      if (remaining > 0.05) this.huntCooldownUntil[id] = Math.max(this.huntCooldownUntil[id] ?? 0, now + remaining * 1000);
      else if ((this.huntCooldownUntil[id] ?? 0) <= now) delete this.huntCooldownUntil[id];
    }
  }
  private activePersistentHuntCooldowns(now = Date.now()): Partial<Record<SkillId, number>> {
    const out: Partial<Record<SkillId, number>> = {};
    for (const [id, until] of Object.entries(this.huntCooldownUntil)) {
      if (!isSkill(id) || typeof until !== 'number') continue;
      const rem = (until - now) / 1000;
      if (rem > 0.05) out[id] = rem;
      else delete this.huntCooldownUntil[id];
    }
    return out;
  }
  resetSkills(){this.skillRuntime.reset();this.huntCooldownUntil={};this.trial=null;for(const id of [...this.skillModels.keys()])this.removeSkillModel(id);}
  skillState(id:SkillId){const status=this.combatRuntime?.snapshot();return status?{active:status.effects.some(effect=>effect.skill===id),cooldown:Math.ceil(status.cooldowns[id]??0)}:{active:this.skillRuntime.active(id,this.time),cooldown:Math.ceil(this.skillRuntime.remaining(id,this.time))};}
  get trialSkill(){return this.trial?.id??null;}
  useSkill(id:SkillId,learned:readonly SkillId[]){
    if (this.combatRuntime) return this.useHuntSkill(id);
    if(!this.active||this.paused||this.storyActivityFocus||!this.skillRuntime.use(id,this.time,learned))return false;
    this.combatVfx ??= new CombatVfx({tier:this.tier,lowQuality:this.lowQuality,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches}); if(!this.combatVfx.root.parent)this.scene.add(this.combatVfx.root);this.combatVfx.cast(id,this.player.position,this.player.position);this.beginAttack(id);
    this.removeSkillModel(id);const effect=skillEffectModel(id==='wind'||id==='lantern'?id:'shield');effect.userData.academyEffect=true;this.scene.add(effect);this.skillModels.set(id,effect);
    if(this.inAcademy)this.trial={id,started:this.time,distance:0,last:this.player.position.clone()};
    if(id==='lantern'){
      const target=this.inAcademy?'academyBook':this.inMarket?'marketExit':this.inHomestead?'homeExit':this.inRoom?'roomExit':this.stage===0?'academyGate':this.entities.some(e=>e.id==='discovery'&&e.name.includes('발자국'))?'discovery':this.stars.some(s=>s.mesh.visible)?'star':this.entities.some(e=>e.id.startsWith('monster')&&e.mesh.visible)?'monster':'next';
      this.guideTo(target as GuideKind);this.skillGuide=true;
    }
    return true;
  }
  private removeSkillModel(id:SkillId){const g=this.skillModels.get(id);if(!g)return;this.scene.remove(g);const materials=new Set<T.Material>();g.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();const m=o.material;for(const item of Array.isArray(m)?m:[m])materials.add(item);}});materials.forEach(m=>m.dispose());this.skillModels.delete(id);}
  private updateSkills(dt:number){
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    for(const [id,g]of this.skillModels){if(!this.skillRuntime.active(id,this.time)){this.removeSkillModel(id);continue;}g.position.copy(this.player.position);if(!reduced)g.rotation.y+=dt*(id==='wind'?3:.7);}
    if(this.skillGuide&&!this.skillRuntime.active('lantern',this.time)){this.clearGuide();this.skillGuide=false;}
    if(this.trial){const t=this.trial;if(!this.inAcademy||!this.skillRuntime.active(t.id,this.time)){this.trial=null;return;}const d=t.last.distanceTo(this.player.position);if(d<2)t.distance+=d;t.last.copy(this.player.position);if(trialComplete(t.id,this.time-t.started,t.distance,Math.hypot(this.player.position.x+4,this.player.position.z+2)<2.8)){this.trial=null;this.onAcademyTrial(t.id);}}
  }
  enterHomestead(s:Save,preserve=false){
    const pos=preserve?s.homestead.position:{x:0,z:12};this.clearInput();this.clearMap();this.inRoom=false;this.inHomestead=true;s.room.inside=false;s.homestead.inside=true;this.stage=0;this.platforms=[];this.homeSave=s;
    applyWatercolorScene(this.scene, 0xd5eddb, 40, 85);
    box(this.scene,VILLAGE_ART.grass,0,-.5,8,29,1,43, 'grass');this.scene.add(homesteadGarden());box(this.scene,0xe5d0a5,0,.02,20,3.8,.04,16, 'path');box(this.scene,0xe5d0a5,0,.02,12,4,.04,2, 'path');box(this.scene,0x8daf76,0,.2,-12.7,26,.4,.5);for(const side of [-1,1]){box(this.scene,0x8daf76,side*12.7,.2,0,.5,.4,26);box(this.scene,0x8daf76,side*8,.2,12.7,10,.4,.5);}

    const built=homeScenery(gardenObjects(s));this.homeRoot=built.root;this.scene.add(built.root);this.craftAnimated.push(...built.rotors);
    for(const o of gardenObjects(s)){const item=HOME_ITEMS[o.kind],cells=objectCells(o),w=o.rotation%2?item.h:item.w,h=o.rotation%2?item.w:item.h,x=(o.column+(w-1)/2-5.5)*2,z=(o.row+(h-1)/2-5.5)*2;
      if(item.solid)cells.forEach(c=>this.colliders.push({x:(c.column-5.5)*2,z:(c.row-5.5)*2,r:.72}));
      this.addEntity(`homeObject${o.uid}`,item.name,x,z,new T.Group());
    }
    const editor=new T.Group();cylinder(editor,0xb98a62,0,.55,0,.6,.6,1.1,8);box(editor,0xf8ebbe,0,1.2,0,1.4,.12,1);this.addEntity('homeEditor','📐 마을 꾸미기 책상',-3,12,editor);
    {const home=createHomeExterior(colors[s.homePlus?.paint[2]??-1]);home.root.position.set(-8,0,16.7);home.fx.position.set(-8,0,16.7);this.scene.add(home.root,home.fx);this.colliders.push({x:-8,z:16.7,r:2.7});}box(this.scene,0xe5d0a5,-4,0.04,20,9,.06,1.8, 'path');this.addEntity('room','🏠 나의 집 · 집 안으로',-8,19.8,new T.Group());
    const projects=new T.Group();projects.position.z=10;this.scene.add(projects);this.storyScenery=projects;this.buildVillageProjects(projects,s,10);
    // 내 농장 문: 나의 집 맞은편 길 끝에 있어요. 울타리 문을 지나면 농장 화면이 열려요.
    box(this.scene,0xe5d0a5,5.6,.04,21.3,8,.06,1.6,'path');{const farm=farmGateModel();farm.rotation.y=.45;this.sign(farm,'내 농장',0,5.7,0,4.6);this.addEntity('farmGate','🌳 내 농장',9.6,20.6,farm);}
    this.addEntity('homeExit','🚪 길 끝 · 마을로 돌아가기',HOME_EXIT.x,HOME_EXIT.z,this.gate(0x739e91));
    this.sign(this.scene,'마을로 돌아가기',HOME_EXIT.x,4.4,HOME_EXIT.z,6);
    for (const z of [16,20,24]) { const arrow=mesh(new T.ConeGeometry(.38,.75,3),0xfff4d4,0,.09,z,this.scene);arrow.rotation.x=Math.PI/2; }
    this.homeTargets=visitorTargets(s);
    if(!this.homeTargets.length)this.homeTargets=[{uid:0,kind:-1,cell:125},{uid:0,kind:-1,cell:126}];
    const guest=s.homePlus?.seen.at(-1);
    if(guest!==undefined&&s.homePlus?.day===farmDay(burningNow())){
      const model=guestModel(guest);this.addEntity('gardenGuest'+guest,guests[guest][0],2.8,12.5,model);
      model.traverse(o=>o.userData.guestId=guest);this.homeRoot?.attach(model);
    }
    const visitorCells=[...new Set([137,138,...homeReachable(gardenObjects(s))])];
    for(let i=0;i<Math.min(3,visitorCells.length);i++){const model=i===0?makePet(16):makeCharacter(i, i===1?4:7,0),cell=visitorCells[i];this.addEntity(`homeVisitor${i}`,`${HOME_VISITORS[i]} · 정원 구경`,(cell%12-5.5)*2,(Math.floor(cell/12)-5.5)*2,model);const entity=this.entities[this.entities.length-1];entity.mesh.visible=i<(s.settings.lowQuality?2:3);this.homeVisitors.push({entity,cell,path:[],pause:i+1,turn:i,kind:-1});}
    this.mergeStaticScenery();this.player.position.set(pos.x,0,pos.z);this.placePetNearPlayer();this.lastSafe.set(0,0,12);this.follow.copy(this.player.position);this.quality(s.settings.lowQuality);
  }
  private animateHomeVisitors(dt:number){
    const s=this.homeSave;if(!s)return;const targets=this.homeTargets;
    for(const visitor of this.homeVisitors){if(!visitor.entity.mesh.visible)continue;const model=visitor.entity.mesh;
      if(visitor.pause>0){visitor.pause-=dt;continue;}
      if(!visitor.path.length){const turn=visitor.turn++,target=s.homestead.memories.includes(3)&&turn%3===0?targets.filter(t=>t.kind===14)[turn%Math.max(1,targets.filter(t=>t.kind===14).length)]??targets[turn%targets.length]:targets[turn%targets.length];if(!target)continue;visitor.kind=target.kind;visitor.path=homeRoute(gardenObjects(s),visitor.cell,target.cell).slice(1);if(!visitor.path.length){visitor.pause=s.homestead.memories.length?6:4;model.scale.y=1;}continue;}
      model.scale.y=1;const next=visitor.path[0],x=(next%12-5.5)*2,z=(Math.floor(next/12)-5.5)*2,dx=x-model.position.x,dz=z-model.position.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*1.65);
      if(d>.01){model.position.x+=dx/d*step;model.position.z+=dz/d*step;model.rotation.y=Math.atan2(dx,dz);}visitor.entity.x=model.position.x;visitor.entity.z=model.position.z;
      model.traverse(o=>{if(o.userData.petTail)o.rotation.y=Math.sin(this.time*7)*.25;if(o.userData.petPaw)o.rotation.x=Math.sin(this.time*10+Number(o.userData.petPaw)*Math.PI/2)*.22;});
      if(d<.05){visitor.cell=next;visitor.path.shift();if(!visitor.path.length){visitor.pause=s.homestead.memories.length?6:4;model.scale.y=1;visitor.entity.name=HOME_VISITORS[Number(visitor.entity.id.slice(11))]+' · '+(visitor.kind===18||visitor.kind===13?'잠깐 쉬는 중':visitor.kind===14?'소풍 자리 구경':visitor.kind===15?'펫 놀이터 구경':visitor.kind<0?'산책 중':'정원 구경');visitor.entity.label.textContent=visitor.entity.name;if(visitor.kind===15&&s.homestead.memories.includes(4)&&this.petIndex>=0)this.reactPet('spin');}}
    }
  }
  private buildDiscovery(s:Save){
    const stage=journeyFor(s).stage,spot=discoverySpot(stage),info=discoveryInfo(s.forest,stage),g=new T.Group();
    cylinder(g,0xc1a478,0,.55,0,.08,.1,1.1,7);box(g,0xf6e6ba,0,1.2,0,1.4,.7,.15);ball(g,0xf2c878,0,1.9,0,.25);this.addEntity('discovery',`${info.icon} ${info.name} · 발자국의 끝`,spot.x,spot.z,g);
    for(let i=0;i<8;i++){const t=(i+1)/9,x=spot.x*t,z=22+(spot.z-22)*t;for(const side of [-1,1])cylinder(g,0xd9bc8e,x-spot.x+side*.16,.03,z-spot.z,.09,.1,.04,6);}
    const scenery=new T.Group();scenery.position.set(spot.x,0,spot.z-3);this.scene.add(scenery);this.discoveryRoot=scenery;
    const restored=new T.Group();restored.name='discoveryRestored';scenery.add(restored);
    if(stage%3===0){for(const x of [-1.5,1.5]){cylinder(scenery,0xc1b89a,x,.8,0,.22,.28,1.6,8);ball(restored,0xffdb89,x,1.8,0,.25);}box(restored,0xd4c59f,0,1.9,0,3.5,.25,.4);}
    else if(stage%3===1){box(scenery,0xaf8b62,0,.02,0,3,.04,2);for(let i=0;i<6;i++){const x=(i%3-1)*.85,z=Math.floor(i/3)*.7-.35;cylinder(restored,0x7ba96d,x,.4,z,.03,.04,.8,6);ball(restored,[0xf0a9bf,0xf1cf79,0xb8add8][i%3],x,.85,z,.22);}}
    else {box(scenery,0xad8a60,0,.45,0,2.8,.2,.8);for(const x of [-1.1,1.1])cylinder(scenery,0x977552,x,.2,0,.08,.1,.4,6);for(const x of [-1.4,1.4])cylinder(restored,0x88af76,x,1.1,-.6,.12,.15,2.2,8);box(restored,0xb7cd91,0,2.2,-.6,3.2,.22,1.8);}
    const dormant=new T.Group();dormant.name='discoveryDormant';for(let i=0;i<3;i++)ball(dormant,0xa1a28b,-1+i,.18,.5,.25);scenery.add(dormant);
    this.refreshDiscovery(s);
  }
  refreshDiscovery(s:Save){const entity=this.entities.find(e=>e.id==='discovery');if(!entity)return;const done=s.exploration.solved.includes(discoveryId(s.forest,journeyFor(s).stage));entity.mesh.traverse(o=>{if(o instanceof T.Mesh&&(o.geometry instanceof T.SphereGeometry))o.material=material(done?0x94bd7b:0xf2c878);});entity.name=`${discoveryInfo(s.forest,journeyFor(s).stage).name} · ${done?'되살린 장소':'발자국의 끝'}`;entity.label.textContent=entity.name;this.discoveryRoot?.children.forEach(o=>{if(o.name==='discoveryRestored')o.visible=done;if(o.name==='discoveryDormant')o.visible=!done;});}
  private buildForestWork(s: Save) {
    if (!fieldHere(s)) return;
    const forest = s.forest, info = FIELD_INFO[forest], scenery = new T.Group();
    scenery.userData.forestWork = true; this.scene.add(scenery); this.trailScenery = scenery;
    FIELD_SPOTS.forEach((spot, step) => {
      const g = new T.Group(), { a, b } = fieldSpec(forest,s.grade,step);
      cylinder(g, forest === 'division' ? 0x81bccc : 0x9fa578, 0,.08,0, .85,.9,.16,12);
      const sign = new T.Group(); cylinder(sign,0xa38359,-1.8,.7,0,.07,.1,1.4,7); ball(sign,forest === 'division' ? 0x8ed9ed : forest === 'multiplication' ? 0xf8c980 : 0x9bbc75,-1.8,1.5,0,.36); g.add(sign);
      if (forest === 'subtraction') {
        for (let i=0;i<a;i++) { const thorn = new T.Group(); thorn.userData.fieldSlot=i;
          box(thorn,0x87664f,0,.38,0,.65,.12,.12).rotation.z=.4;
          box(thorn,0xa38b65,0,.55,0,.12,.44,.12).rotation.z=-.35;
          thorn.position.set((i%6-2.5)*.65,0,-1-Math.floor(i/6)*.65); g.add(thorn);
        }
      } else if (forest === 'multiplication') {
        for (let row=0;row<a;row++) { const flowers = new T.Group(); flowers.userData.fieldSlot=row; flowers.position.z=-1.2-row*1.25;
          box(flowers,0xcbb58a,0,.1,0,b*.65+.3,.2,.9);
          for(let col=0;col<b;col++) { const x=(col-(b-1)/2)*.65; cylinder(flowers,0x7da968,x,.4,0,.035,.04,.6,6); ball(flowers,0xffd67d,x,.75,0,.23); ball(flowers,0xf1acb7,x,.76,.12,.11); }
          g.add(flowers);
        }
      } else {
        for(let channel=0;channel<b;channel++) { const x=(channel-(b-1)/2)*1.05;
          box(g,0xc8b895,x,.15,-1,.9,.3,2.6); const water=box(g,0x71c5e2,x,.4,-1,.65,.4,2.35); water.userData.fieldWater=channel;
          box(g,0x9bd3e3,x,.04,-3,.18,.08,1.5);
        }
      }
      this.addEntity(`forestWork${step}`,`${info.icon} ${step+1}번 ${info.place} · ${info.verb}`,spot.x,spot.z,g);
      for(let n=0;n<7;n++) { const stone=new T.Group(); stone.userData.fieldStep=step; stone.name='fieldPath'; cylinder(stone,forest === 'division' ? 0x8acddc : 0xb6cc85,0,.06,spot.z-n*1.2,.52,.6,.12,8); scenery.add(stone); }
    });
    const final=new T.Group(); final.name='fieldFinal'; final.position.z=-16;
    if(forest === 'division') {
      box(final,0xbcb398,0,.4,0,4,.8,2.8); box(final,0x71c5e2,0,.83,0,3.5,.12,2.3);
      const wheel=new T.Group(); wheel.position.set(0,1.7,-.4); wheel.userData.fieldWheel=true; final.add(wheel); this.craftAnimated.push(wheel);
      for(let i=0;i<8;i++) { const paddle=box(wheel,0x9a7852,Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4),0,.65,.22,.3); paddle.rotation.z=i*Math.PI/4; }
      box(final,0x72c6dc,-1.65,1.5,0,.22,2.4,.3);
    } else {
      for(const x of [-1.8,1.8]) cylinder(final,0x9a8060,x,1.1,0,.15,.2,2.2,8);
      for(let i=0;i<9;i++) ball(final,forest === 'multiplication' ? [0xf2b3ca,0xffd67d,0xc1b4e7][i%3] : 0xa7c779,-1.8+i*.45,2.3+Math.sin(i/8*Math.PI)*.5,0,.36);
      box(final,0xd2b991,0,.28,1,2.8,.3,.8);
    }
    scenery.add(final); this.refreshForestWork(s);
  }
  refreshForestWork(s: Save) {
    if(!fieldHere(s)) return;
    const forest=s.forest, work=s.forestActivities[forest], info=FIELD_INFO[forest]; this.trailNext=Math.min(2,work.done.length);
    for(const entity of this.entities) if(entity.id.startsWith('forestWork')) {
      const step=Number(entity.id.slice(10)), values=work.values[step], done=work.done.includes(step), {a,b}=fieldSpec(forest,s.grade,step);
      entity.name=`${info.icon} ${step+1}번 ${info.place} · ${done ? '완성했어요!' : step === work.done.length ? info.verb : '앞 장소부터 해 봐요'}`; entity.label.textContent=entity.name;
      entity.mesh.children.forEach(part => {
        if(typeof part.userData.fieldSlot === 'number') {
          const slot=part.userData.fieldSlot;
          if(forest === 'subtraction') { part.visible=!values.includes(slot); if(done) part.position.set(slot%2 ? 2.6 : -2.6,0,-1-Math.floor(slot/2)*.35); }
          if(forest === 'multiplication') part.visible=values.includes(slot);
        }
        if(typeof part.userData.fieldWater === 'number') { const count=values[part.userData.fieldWater]; part.visible=count>0; part.scale.y=Math.min(1.5,Math.max(.08,count/(a/b))); }
      });
      if(this.selectedId===entity.id) this.onNear(entity.name,entity.id);
    }
    this.trailScenery?.children.forEach(part => { if(part.name==='fieldPath') part.visible=work.done.includes(part.userData.fieldStep); if(part.name==='fieldFinal') part.visible=work.done.length===3; });
  }
  private buildForestTrail(s: Save) {
    const scenery = new T.Group(); scenery.userData.forestTrail = true; this.scene.add(scenery); this.trailScenery = scenery;
    TRAIL_SEEDS.forEach((spot, id) => {
      const g = new T.Group(); cylinder(g, 0x91ad65, 0, .1, 0, .6, .65, .2, 8);
      mesh(expeditionStarGeometry, 0xffdf7c, 0, .95, 0, g); ball(g, 0xfff7c9, 0, 1.45, 0, .16);
      this.addEntity(`trailSeed${id}`, `✦ 빛씨앗 ${trailPair(s.grade, Math.floor(id / 2))[id % 2]}개 · 등불 ${Math.floor(id / 2) + 1}`, spot.x, spot.z, g);
    });
    TRAIL_LAMPS.forEach((spot, id) => {
      const g = new T.Group(); cylinder(g, 0x9a7852, 0, .65, 0, .22, .3, 1.3, 8);
      ball(g, 0x8d9c80, 0, 1.7, 0, .75).name = 'trailGlow';
      this.addEntity(`trailLamp${id}`, `🌳 ${id + 1}번 나무 등불 · 빛 합치기`, spot.x, spot.z, g);
      for (let n = 0; n < 6; n++) {
        const stone = new T.Group(); stone.userData.trailSegment = id;
        const z = spot.z - n * 1.45; cylinder(stone, 0x9fa58c, Math.sin(n) * .35, .08, z, .65, .72, .16, 8).name = 'trailGlow'; scenery.add(stone);
      }
    });
    const tree = new T.Group(); tree.userData.trailSegment = 2;
    cylinder(tree, 0x8b6c50, 0, 1.3, -16, .4, .6, 2.6, 9);
    for (const [x, y, z] of [[0, 3.7, -16], [-1, 2.9, -16], [1, 2.9, -16]]) ball(tree, 0x8d9c80, x, y, z, 1.25).name = 'trailGlow';
    scenery.add(tree); this.refreshForestTrail(s);
  }
  refreshForestTrail(s: Save) {
    if (!trailHere(s)) return;
    this.trailNext = Math.min(2, s.forestTrail.lit.length);
    for (const entity of this.entities) {
      if (entity.id.startsWith('trailSeed')) entity.mesh.visible = !s.forestTrail.seeds.includes(Number(entity.id.slice(9)));
      if (entity.id.startsWith('trailLamp')) {
        const id = Number(entity.id.slice(9)), lit = s.forestTrail.lit.includes(id);
        entity.name = `🌳 ${id + 1}번 나무 등불 · ${lit ? '밝아졌어요!' : id === s.forestTrail.lit.length ? '빛 합치기' : '앞 등불부터 밝혀요'}`;
        entity.label.textContent = entity.name;
        if (this.selectedId === entity.id) this.onNear(entity.name, entity.id);
        entity.mesh.traverse(o => { if (o instanceof T.Mesh && o.name === 'trailGlow') o.material = material(lit ? 0xffdd78 : 0x8d9c80); });
      }
    }
    this.trailScenery?.children.forEach(child => child.traverse(o => { if (o instanceof T.Mesh && o.name === 'trailGlow') o.material = material(s.forestTrail.lit.includes(child.userData.trailSegment) ? 0xffdd78 : 0x9fa58c); }));
  }
  refreshStoryObjects(s: Save) {
    const a = s.story.active;
    for (const e of this.entities) {
      if (!e.id.startsWith('storyClue') && e.id !== 'storyPuzzle') continue;
      const visible = !!a && storyHere(s) && (e.id === 'storyPuzzle' ? a.found.length === 3 && !a.solved : Number(e.id.slice('storyClue'.length)) === a.found.length);
      e.mesh.visible = visible; e.label.hidden = !visible;
      if (!visible && this.selectedId === e.id) { this.selectedId = null; this.onNear(null, null); }
    }
    this.clearGuide(); this.renderOnce();
  }
  updateStoryVillage(s: Save) {
    if (this.stage !== 0 || this.inHunting || this.inAcademy || this.inRoom || this.inMarket || this.inFinanceForest) return;
    if (this.inHomestead) { const position={x:this.player.position.x,z:this.player.position.z};s.homestead.position=position;this.enterHomestead(s,true);return; }
    if (this.storyScenery) { this.scene.remove(this.storyScenery); this.disposeModel(this.storyScenery); }
    this.craftAnimated = []; this.restoredBridge = s.story.completed.includes(1);
    const oldFriend = this.entities.find(e => e.id === 'storyFriend');
    if (oldFriend) { oldFriend.label.remove(); this.scene.remove(oldFriend.mesh); this.disposeModel(oldFriend.mesh); this.entities = this.entities.filter(e => e !== oldFriend); }
    const g = new T.Group(); g.userData.storyScenery = true; this.scene.add(g); this.storyScenery = g;
    // Shared garden activities now live beside the personal garden.
    if (s.story.completed.includes(0)) {
      const friend = makePet(1); friend.scale.setScalar(1.4);
      this.addEntity('storyFriend', '달래 · 편지 친구', -4.2, -3, friend);
      for (const side of [-1, 1]) { cylinder(g, 0xbb8f62, -4.2 + side * .9, .25, -3, .3, .35, .5); ball(g, 0xf4b6cd, -4.2 + side * .9, .7, -3, .4); }
    }
    if (this.restoredBridge) {
      this.buildCraftBridge(g, 19, 8, 9.5);
      const wheel = this.buildCraftWheel(g, 21.5, 4.5); this.craftAnimated.push(wheel);
      box(g, 0xf6e4c1, 22.5, .55, 4.5, 1.3, 1.1, 1.4);
      const roof = cylinder(g, 0xcd8d79, 22.5, 1.5, 4.5, 0, 1.2, .9, 4); roof.rotation.y = Math.PI / 4;
    }
    if (s.story.completed.includes(2)) {
      cylinder(g, 0xd8c9a6, -13, .05, 8.5, 3, 3, .1, 24);
      cylinder(g, 0x8f7059, -13, 1.1, 8.5, .22, .38, 2.2, 8);
      for (const [x, y, z] of [[0, 2.8, 0], [-.8, 2.4, .2], [.8, 2.5, -.2]]) ball(g, 0xa2cbaa, -13 + x, y, 8.5 + z, 1.15, .85, .9);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const light = mesh(particleGeometry, 0xffd980, -13 + Math.cos(a) * 1.2, 2.4 + Math.sin(a) * .6, 8.8 + Math.sin(a) * .5, g); light.scale.setScalar(1.6); light.userData.storySparkle = i; this.craftAnimated.push(light); }
      for (const x of [-15, -11]) { box(g, 0xbe9568, x, .42, 10, 1.6, .18, .7); for (const side of [-1, 1]) box(g, 0x8e7352, x + side * .5, .2, 10, .12, .4, .45); }
      cylinder(g, 0xecd2b1, -13, .55, 11, .8, .8, .16); cylinder(g, 0xae8a62, -13, .27, 11, .1, .22, .55);
    }
    this.renderOnce();
  }
  private buildCraftBridge(g: T.Group, x: number, z: number, length: number) {
    for (let i = 0; i < 14; i++) box(g, i % 2 ? 0xc79862 : 0xd9b17d, x - length / 2 + (i + .5) * length / 14, .1, z, length / 14 - .035, .16, 2.1);
    for (const side of [-1, 1]) { box(g, 0xba9066, x, .72, z + side, length, .12, .13); for (let i = 0; i < 5; i++) cylinder(g, 0xa47c53, x - length / 2 + i * length / 4, .4, z + side, .065, .085, .8, 6); }
  }
  private buildVillageProjects(g: T.Group, s: Save, offsetZ=0) {
    for (const e of this.entities.filter(entity => entity.id.startsWith('villageProject'))) {
      e.label.remove(); this.scene.remove(e.mesh); this.disposeModel(e.mesh);
    }
    this.entities = this.entities.filter(entity => !entity.id.startsWith('villageProject'));
    const positions = HOME_PROJECT_SPOTS;
    VILLAGE_PROJECTS.forEach((project, id) => {
      const done = s.adventure.completed.includes(id), marker = new T.Group();

      this.addEntity(`villageProject${id}`, `${project.icon} ${project.name} · ${done ? '완성한 장소' : '함께 만들기'}`, positions[id][0], positions[id][1]+offsetZ, marker);
      const active = s.adventure.active?.project === id ? s.adventure.active : null;
      if (!done && !active) {
        const [x,z]=positions[id];
        if(id===0){box(g,0x956e49,x,.18,z,3.2,.3,2.2);box(g,0x72573e,x,.35,z,2.8,.05,1.8);for(let i=0;i<3;i++)ball(g,0x5a4835,x-.8+i*.8,.39,z,.15,.03,.15);}
        else if(id===1){for(let i=0;i<3;i++)cylinder(g,0xc6bda0,x-.8+i*.8,.08,z,.3,.36,.13,7);}
        else{box(g,0xd4c4a2,x,.06,z,2.6,.08,1.6);cylinder(g,0xae895d,x+.6,.3,z,.3,.24,.5,9);}
        return;
      }
      const design = s.adventure.active?.project === id ? s.adventure.active.design : s.adventure.designs[id];
      const spec = projectSpec(id, design.grade);
      if (id === 0) { spec.rows = design.rows; spec.columns = spec.target / design.rows; }
      if (id === 2) { spec.groups = design.baskets; spec.target = spec.max / design.baskets; }
      if (id === 0) {
        box(g, 0x916849, -8, .035, 13, spec.columns * .65 + .3, .07, spec.rows * .65 + .3);
        for (let row = 0; row < spec.rows; row++) for (let column = 0; column < spec.columns; column++) {
          if (active && row * spec.columns + column >= active.values[0]) continue;
          const x = -8 + (column - (spec.columns - 1) / 2) * .65, z = 13 + (row - (spec.rows - 1) / 2) * .65;
          cylinder(g, 0x608f46, x, .2, z, .03, .03, .4, 5);
          for (let petal = 0; petal < 5; petal++) { const a = petal * Math.PI * 2 / 5; ball(g, [0xeeb0c6, 0xe8ca6f, 0xc0afd9][design.color], x + Math.cos(a) * .1, .42, z + Math.sin(a) * .1, .1, .06, .1); }
          ball(g, 0xf7e5a3, x, .46, z, .07);
        }
      } else if (id === 1) {
        for (let i = 0; i < (active ? active.values[0] : spec.target); i++) cylinder(g, i % 2 ? 0xcac4af : 0xdbd0b5, positions[1][0]-4 + i * 8 / spec.target, .05, 15.7 + (design.curved ? Math.sin(i * Math.PI / spec.target) * .6 : 0), .27, .32, .1, 7);
      } else {
        box(g, 0xbd9268, 5, .75, 16.3, 3, .18, 1.5);
        for (const x of [3.9, 6.1]) for (const z of [15.8, 16.8]) box(g, 0x97704d, x, .35, z, .13, .7, .13);
        for (let basket = 0; basket < spec.groups; basket++) {
          const x = 4 + basket * 2 / Math.max(1, spec.groups - 1);
          cylinder(g, 0xd1ae72, x, .97, 16.3, .28, .2, .3, 8);
          for (let fruit = 0; fruit < (active ? active.values[basket] : spec.target); fruit++) ball(g, fruit % 2 ? 0xe8be64 : 0xd98076, x + Math.cos(fruit * 2.4) * .12, 1.15, 16.3 + Math.sin(fruit * 2.4) * .12, .085);
        }
        for (const x of [3.2, 6.8]) cylinder(g, 0xae8d62, x, 1.5, 16.6, .04, .05, 3, 6);
        for (let i = 0; i < 7; i++) box(g, [0xe6b8cb, 0xd3dca0, 0xb9c9e0][i % 3], 3.3 + i * .56, 2.75, 16.6, .3, .28, .06);
      }
    });
  }
  private buildCraftWheel(parent: T.Group, x: number, z: number) {
    const wheel = new T.Group(); wheel.position.set(x, 1.1, z); parent.add(wheel); wheel.userData.storyWheel = true;
    const rim = mesh(new T.TorusGeometry(.8, .09, 6, 20), 0xa47851, 0, 0, 0, wheel);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, spoke = box(wheel, 0xc49c6b, Math.cos(a) * .4, Math.sin(a) * .4, 0, .85, .08, .1); spoke.rotation.z = a; const paddle = box(wheel, 0xcca671, Math.cos(a) * .8, Math.sin(a) * .8, 0, .3, .14, .5); paddle.rotation.z = a; }
    rim.castShadow = false; return wheel;
  }
  beginStoryActivity(s: Save) {
    const active = s.story.active; if (!active?.activity || !storyHere(s)) return;
    this.clearInput(); this.clearGuide(); this.selectedId = null; this.onNear(null, null);
    const spot = storySpot(active.chapter, 2); this.storyActivityFocus = new T.Vector3(spot.x, .5, spot.z);
    const sign = this.entities.find(e => e.id === 'storyPuzzle'); if (sign) sign.mesh.visible = false;
    this.renderStoryActivity(s); this.resize();
  }
  renderStoryActivity(s: Save) {
    const a = s.story.active; if (!a?.activity || !this.storyActivityFocus) return;
    if (this.storyActivityRoot) { this.scene.remove(this.storyActivityRoot); this.disposeModel(this.storyActivityRoot); }
    this.activityMarkers.forEach(m => m.label.remove()); this.activityMarkers = [];
    const spec = activitySpec(a.chapter, a.activity.grade), values = a.activity.values;
    const g = new T.Group(); g.position.copy(this.storyActivityFocus); g.position.y = .1; g.userData.storyActivity = true; g.userData.waterSolved = a.solved; this.scene.add(g); this.storyActivityRoot = g;
    box(g, 0xf5e7c8, 0, -.04, 0, 8.8, .14, 4.5);
    const colors = [0xe8a296, 0x95c4a1, 0x94bad6, 0xc4a3d1];
    if (spec.kind === 'water') {
      const tankHeight = 2.5, fraction = values[0] / spec.total;
      box(g, 0xa4c8b9, -1.3, .08, 0, 2.5, .15, 1.8);
      box(g, 0xb6d9d2, -1.3, tankHeight / 2, -.82, 2.5, tankHeight, .12);
      for (const side of [-1, 1]) box(g, 0xd0e6d5, -1.3 + side * 1.2, tankHeight / 2, 0, .1, tankHeight, 1.8);
      if (fraction > 0) box(g, 0x6cbfd0, -1.3, fraction * tankHeight / 2 + .1, 0, 2.25, fraction * tankHeight, 1.6);
      for (let n = 0; n <= spec.total; n += spec.step) box(g, n === spec.target ? 0xd57f5c : 0xfaf6da, -2.28, .1 + n / spec.total * tankHeight, .88, n === spec.target ? .65 : .3, .04, .05);
      this.buildCraftWheel(g, 2.1, 0);
      this.activityMarker(g, -1.3, 3.2, 0, `${values[0]} ${spec.unit} / 목표 ${spec.target} ${spec.unit}`);
      cylinder(g, 0xe9bc77, .6, .4, 1.1, .32, .25, .7, 12);
    } else {
      const positions = Array.from({ length: spec.groups }, (_, i) => (i - (spec.groups - 1) / 2) * 2);
      for (let i = 0; i < spec.groups; i++) {
        const x = positions[i]; cylinder(g, colors[i], x, .1, .3, .8, .8, .15, 16);
        if (spec.kind === 'bridge') {
          for (let p = 0; p < values[i]; p++) box(g, p % 2 ? 0xc9965e : 0xe4b87d, x, .25 + p * .13, .3, 1.15, .11, .45);
        } else {
          for (let p = 0; p < values[i]; p++) { const angle = p * Math.PI * 2 / spec.total; const slice = new T.CylinderGeometry(.65, .65, .28, 12, 1, false, angle, Math.PI * 2 / spec.total - .04); mesh(slice, 0xf3b0c3, x, .34, .3, g); }
          const friend = makePet([0, 1, 16][i]); friend.position.set(x, 0, -1.4); friend.scale.setScalar(.8); g.add(friend);
        }
        this.activityMarker(g, x, spec.kind === 'bridge' ? 2.2 : 1.5, .3, `${i + 1}번 · ${values[i]}${spec.unit}`);
      }
      if (a.solved && spec.kind === 'bridge') this.buildCraftBridge(g, 0, -1.3, 7.7);
    }
    if (a.solved) { this.burst(g.position, 0xffd67d, 12); this.reactPet('happy'); }
    this.renderOnce();
  }
  private activityMarker(g: T.Group, x: number, y: number, z: number, text: string) {
    const label = document.createElement('div'); label.className = 'activity-marker'; label.textContent = text; this.labelLayer.append(label);
    this.activityMarkers.push({ at: g.position.clone().add(new T.Vector3(x, y, z)), label });
  }
  endStoryActivity() {
    this.storyActivityFocus = null;
    if (this.storyActivityRoot) { this.scene.remove(this.storyActivityRoot); this.disposeModel(this.storyActivityRoot); this.storyActivityRoot = null; }
    this.activityMarkers.forEach(m => m.label.remove()); this.activityMarkers = []; this.clearInput(); this.resize();
  }
  enterRoom(s: Save, preservePosition = false) {
    const roomPosition = preservePosition ? this.player.position.clone() : new T.Vector3(0, 0, 2.7);
    this.clearInput(); this.clearMap(); this.inRoom = true; s.room.inside = true; this.stage = 0; this.platforms = [];
    applyWatercolorScene(this.scene, 0xf1dfc5, 35, 65);
    // 베리숲 2.0: 아치창·창밖 숲·커튼·꽃잎 러그·햇살(크기와 문 자리는 이전과 같아요).
    const paint=s.homePlus?.paint??[];
    createRoomShell(this.scene,colors[paint[0]],colors[paint[1]]);
    completed(s).forEach((ok,i)=>{
      if(!ok)return;
      for(let j=0;j<(s.settings.lowQuality?2:7);j++){
        const spark=box(this.scene,i===2?0xffed90:colors[i],0,4,-3+j*.7,i===2?.8:.14,.12,.12);
        spark.userData.theme=i;spark.userData.phase=j*1.73+i;
        this.craftAnimated.push(spark);
      }
    });
    this.addEntity('roomExit', '내 정원으로 돌아가기', 0, 4.2, this.gate(0x6eb7a1));
    const sign = new T.Group(); box(sign, 0x9a754f, 0, 1, 0, 1.8, 1.5, .25); box(sign, 0xf2dfac, 0, 1.05, .16, 1.45, 1.1, .08); this.addEntity('roomDecor', '내 방 꾸미기', 5.65, 4.05, sign);
    this.furnitureRoot = new T.Group(); this.scene.add(this.furnitureRoot);
    this.updateRoomFurniture(s, false);
    this.player.position.copy(roomPosition); this.placePetNearPlayer(); this.lastSafe.copy(this.player.position); this.follow.copy(this.player.position);
    this.camera.position.copy(this.follow).add(ROOM_CAMERA_OFFSET); this.camera.lookAt(this.follow); this.renderOnce();
  }
  get roomActivityStatus(){return this.roomActivity?{id:this.roomActivity.id,kind:this.roomActivity.kind,page:this.roomActivity.page}:null;}
  /** 광장·상점거리 벤치: 보이지 않는 자리 표시를 두고, 가까이 가서 '앉기'를 누르면 앉아요. */
  private benchTurn=new Map<string,number>();
  private addBenchSeat(id:string,x:number,z:number,turn:number){const seat=new T.Group();seat.name='bench-seat';this.benchTurn.set(id,turn);this.addEntity(id,'벤치 · 앉아 쉬기',x,z,seat);}
  /** 벤치에 앉기. 다시 누르거나 움직이거나 점프하면 일어나요. 앉은 동안은 집 안 의자와 같은 자세를 써요. */
  homeResponse='';
  playHome(o:HomeObject){
    const k=o.kind,id='homeObject'+o.uid,e=this.entities.find(x=>x.id===id);if(!e)return;
    const form=k>=24&&k<60?k%6:-1;
    this.homeResponse=['흙먼지가 퐁!','자갈이 또르르','발끝으로 톡톡','꽃잎이 살랑','나무를 똑똑','문 앞에서 인사해요','딸기향 따라 나비가 왔어!','해바라기 위로 나비가 팔랑','향기를 따라 나비가 왔어!','버섯 포자가 폴폴','나뭇잎 비가 내려요','열매가 툭툭','물장구를 쳐요','그늘에서 쉬어요','소풍 시간이야!','같이 뛰자!','새싹이 반짝','물살이 빨라져요','나란히 앉아요','등불을 켜요','편지가 도착했어!','이쪽으로 가요','바람이 분다!','꽃비가 내려요'][k]??['불이 켜졌어요','앉아서 쉬어요','물결이 퍼져요','책을 펼쳐요','하늘까지 흔들흔들','낮잠 시간'][form]??'친구의 선물이 반짝!';
    const sit=k===18||form===1||form===5;
    if(form===4){const seat=this.craftAnimated.find(m=>m.name==='swing'&&m.userData.homeUid===o.uid);if(seat)seat.userData.start=this.time}
    if(sit&&Math.hypot(this.player.position.x-e.x,this.player.position.z-e.z)>3.2){this.homeResponse='가까이 다가가서 한 번 더 눌러요.';return}
    if(sit){this.benchTurn.set(id,o.rotation*Math.PI/2);this.sitOnBench(id);if(form===5&&this.roomActivity){this.roomActivity.lie=true;this.renderRoomActivity()}}
    this.reactPet(form===5?'sleep':sit?'sit':k===15?'spin':'happy');
    if(k===15)this.jump();
    const water=k===12||k===17||form===2;
    this.burst(new T.Vector3(e.x,water?1.5:.85,e.z),water?0x68dfff:colors[k%6],8+k%8);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const fx=new T.Group();fx.position.set(e.x,1.8,e.z);this.homeRoot?.add(fx);
    const wings=k>=6&&k<=8,book=form===3;
    if(wings||book)for(const side of [-1,1])box(fx,book?0xfff4ce:0xff9ada,side*.24,0,0,.48,.09,.52);
    else if(k===19||form===0)box(fx,0xffec77,0,.22,0,.65,.65,.65);
    else if(k===22||k===17)for(const m of this.craftAnimated)if(m.userData.homeRotor&&Math.hypot(m.position.x-e.x,m.position.z-e.z)<1.6)m.userData.fast=this.time+3;
    if(!fx.children.length&&k!==22&&k!==17){
      const count=this.lowQuality?3:6;
      if(k===20||k===21){
        box(fx,0xffedcd,0,0,0,1,.68,.08);
        for(const side of [-1,1])box(fx,0xcc7569,.22*side,.12,.055,.57,.06,.04).rotation.z=.55*side;
      }else for(let j=0;j<count;j++){
        const shade=water?0x7dd9fa:k===11?0xd95262:k===10||k===16?0x88c66c:colors[(j+k)%6];
        const drop=box(fx,shade,0,0,0,k<3?.32:.15,water?.25:.1,.16);
        drop.userData.petal=j/count;
      }
    }
    const start=this.time;
    const tick=()=>{
      const t=this.time-start;
      if(t>2.8||fx.parent!==this.homeRoot||!this.active){fx.removeFromParent();this.disposeModel(fx);return}
      fx.position.y=1.9+.2*Math.sin(t*4);
      if(wings)fx.position.x=e.x+Math.sin(t*3);
      fx.children.forEach((m,i)=>{
        if(m.userData.petal!==undefined){
          const a=m.userData.petal*6.28,phase=(t*(.55+.1*(k%5))+m.userData.petal)%1;
          if(k<3)m.position.set((i%2?1:-1)*.22,-1.72+phase*.35,phase*1.7-.85);
          else if(water)m.position.set(Math.cos(a)*phase*1.5,-.9+5*phase*(1-phase),Math.sin(a)*phase*1.5);
          else if([3,10,11,23].includes(k))m.position.set(Math.cos(a+t),1.8-3.3*phase,Math.sin(a+t));
          else m.position.set(Math.cos(a+t)*.85,phase*2-1,Math.sin(a+t)*.85);
          m.rotation.z=t*(1+k%4);m.scale.setScalar(Math.sin(phase*Math.PI));
        }else if(wings||book)m.rotation.z=(i?1:-1)*(wings?Math.sin(t*17):Math.max(.2,1.5-t*2));
      });
      requestAnimationFrame(tick);
    };tick();
  }
  sitOnBench(id:string){const entity=this.entities.find(e=>e.id===id),turn=this.benchTurn.get(id);if(!entity||turn===undefined||!this.active||this.paused||Math.hypot(this.player.position.x-entity.x,this.player.position.z-entity.z)>3.2)return false;if(this.roomActivity?.bench===id){this.stopRoomActivity();return true;}this.stopRoomActivity();const stand=this.player.position.clone();this.clearInput();this.player.position.set(entity.x+Math.sin(turn)*.12,0,entity.z+Math.cos(turn)*.12);this.player.rotation.y=turn;this.roomActivity={id:-1,kind:'sit',stand,book:null,page:0,bench:id};this.renderRoomActivity();this.applyRoomActivityPose();this.renderOnce();return true;}
  beginRoomActivity(id:number){const action=roomAction(id),entity=this.entities.find(e=>e.id==='roomUse'+id);if(!this.inRoom||!action||!entity||!this.active||this.paused||Math.hypot(this.player.position.x-entity.x,this.player.position.z-entity.z)>3)return false;if(this.roomActivity?.id===id){this.stopRoomActivity();return true;}this.stopRoomActivity();const stand=this.player.position.clone();this.clearInput();this.player.position.set(entity.x,0,entity.z+(action.kind==='read'?1.15:0));this.player.rotation.y=0;let book:T.Group|null=null;if(action.kind==='read'){book=new T.Group();book.name='room-reading-book';for(const side of [-1,1]){const cover=box(book,0x769c86,side*.2,.79,.5,.44,.045,.47);cover.rotation.z=side*.2;const page=box(book,0xfff1cd,side*.2,.83,.5,.4,.035,.43);page.rotation.z=side*.2;}this.player.userData.body.add(book);}this.roomActivity={id,kind:action.kind,stand,book,page:0};this.renderRoomActivity();this.applyRoomActivityPose();this.renderOnce();return true;}
  stopRoomActivity(){const activity=this.roomActivity;if(!activity)return;this.roomActivity=null;this.roomActivityPanel.hidden=true;if(activity.book){activity.book.removeFromParent();this.disposeModel(activity.book);}const body=this.player.userData.body as T.Group|undefined;if(body){body.position.y=0;body.rotation.x=body.rotation.z=0;body.scale.y=1;}for(const foot of (this.player.userData.feet??[]) as T.Mesh[]){foot.position.y=.18;foot.position.z=.05;}for(const arm of (this.player.userData.arms??[]) as T.Mesh[])arm.rotation.x=0;for(const hand of (this.player.userData.hands??[]) as T.Mesh[]){hand.position.y=.57-1.1;hand.position.z=.02;}const weapon=this.player.userData.weapon as T.Group|undefined;if(weapon)weapon.visible=true;this.player.position.copy(activity.stand);this.clearInput();this.renderOnce();}
  private renderRoomActivity(){const activity=this.roomActivity;if(!activity)return;this.roomActivityPanel.hidden=false;if(activity.kind==='sit'){this.roomActivityPanel.innerHTML='<strong>'+(activity.lie?'낮잠 자는 중':activity.bench?'앉아서 쉬는 중':'버섯 의자에서 쉬는 중')+'</strong><p>이동하거나 E를 누르면 일어나요.</p><button data-room-life="stop">일어나기</button>';return;}const page=ROOM_BOOK_PAGES[activity.page];this.roomActivityPanel.innerHTML='<small>모험 책장 · '+(activity.page+1)+' / '+ROOM_BOOK_PAGES.length+'</small><h3>'+page.title+'</h3><p>'+page.text+'</p><div><button data-room-life="next">다음 장 읽기</button><button data-room-life="stop">책 덮기</button></div>';}
  private applyRoomActivityPose(){const activity=this.roomActivity;if(!activity)return;const body=this.player.userData.body as T.Group;for(const shoulder of (this.player.userData.shoulders??[]) as T.Group[]){shoulder.rotation.set(0,0,0);shoulder.position.y=1.1;}if(activity.lie){body.rotation.z=1.55;body.position.y=1.18;}else if(activity.kind==='sit'){body.position.y=.48;body.scale.y=.78;body.rotation.z=0;for(const foot of this.player.userData.feet as T.Mesh[]){foot.position.y=-.3;foot.position.z=.58;}}else{body.rotation.x=.07;for(const arm of this.player.userData.arms as T.Mesh[])arm.rotation.x=-.7;for(const hand of this.player.userData.hands as T.Mesh[]){hand.position.y=.8-1.1;hand.position.z=.4;}}const weapon=this.player.userData.weapon as T.Group|undefined;if(weapon)weapon.visible=false;}
  updateRoomFurniture(s: Save, render = true) {
    if (!this.inRoom || !this.furnitureRoot) return;
    this.stopRoomActivity();
    for(const entity of this.entities.filter(e=>e.id.startsWith('roomUse'))){this.scene.remove(entity.mesh);this.disposeModel(entity.mesh);entity.label.remove();}this.entities=this.entities.filter(e=>!e.id.startsWith('roomUse'));
    for (const child of [...this.furnitureRoot.children]) { this.furnitureRoot.remove(child); this.disposeModel(child as T.Group); }
    for (const id of s.room.furniture) {
      const position = roomFurniturePosition(s, id);
      const x = (position.column - 2) * 2.55, z = -3.65 + position.row * 2.05;
      const g = new T.Group(); g.position.set(x, 0, z); this.furnitureRoot.add(g);
      g.add(roomFurnitureModel(id));
      const action=roomAction(id);if(action){this.furnitureRoot.remove(g);g.position.set(0,0,0);this.addEntity('roomUse'+id,action.name,x,z,g);}
    }
    if (render) this.renderOnce();
  }
  private house(x: number, z: number, roof: number, wall: number) {
    const g=cottageModel(roof,wall);g.position.set(x,0,z);this.scene.add(g);
    this.colliders.push({x,z,r:2.7});
  }
  private tree(x: number, z: number, scale: number, pink: boolean, foliage?: number) {
    const g = this.forestTree(pink,foliage,x+z);g.position.set(x,0,z);g.scale.setScalar(scale);g.rotation.y=x*.31+z*.12;this.scene.add(g);this.colliders.push({x,z,r:.5});
  }
  private forestTree(pink:boolean,foliage:number|undefined,phase:number) {
    const g=new T.Group(),base=foliage??(pink?0xe6a2ad:0x63a56b);
    const trunk=cylinder(g,this.forest==='addition'?0xc6bfa1:0x94724e,0,1,0,.19,.32,2,8);trunk.material=storybookMaterial('wood',this.forest==='addition'?0xc6bfa1:0x94724e);
    for(const side of [-1,1]){const b=cylinder(g,0x94724e,side*.24,1.68,0,.07,.12,.8,6);b.rotation.z=side*-.6;}
    const shades=[base,new T.Color(base).lerp(new T.Color(0xc5d89c),.17).getHex(),new T.Color(base).multiplyScalar(.88).getHex()];
    if(this.forest==='division'&&!pink){
      for(let i=0;i<3;i++){const cone=mesh(cachedCylinder(.12,1.55-i*.33,1.65,9),base,0,2.2+i*.75,0,g);cone.material=leafMaterial(shades[i]);cone.rotation.y=phase*.17+i*.4;}
    } else {
      // 2026-11-21 Codex 나무 시안: 뭉게뭉게 겹친 둥근 수관(아래는 진하게, 위는 밝게), 꽃나무는 크림빛 꽃송이.
      const wide=this.forest==='subtraction'?1.12:this.forest==='multiplication'?.92:1;
      const puffs:[number,number,number,number][]=[[0,2.5,0,1.32],[.72,2.35,.25,.95],[-.7,2.4,-.2,.98],[.15,2.45,-.68,.9],[-.2,2.35,.7,.9],[.1,3.35,.05,1.02],[-.45,3.1,.4,.72]];
      puffs.forEach(([px,py,pz,r],i)=>{const a=phase*.3,c=Math.cos(a),s=Math.sin(a),shade=py>3?shades[1]:i===0?shades[0]:shades[(i%2)?2:0];const leaf=ball(g,shade,px*c-pz*s,py,px*s+pz*c,r*wide,r*.92,r);leaf.material=leafMaterial(shade);});
      if(pink)for(let i=0;i<7;i++){const a=i*0.9+phase,y=2.4+(i%3)*.45;ball(g,0xfde2c7,Math.cos(a)*1.05,y,Math.sin(a)*1.05,.16,.12,.16);}
    }
    // 뿌리와 이끼 받침
    for(let i=0;i<3;i++){const a=i*2.1+phase,root=cylinder(g,0x8a6743,Math.cos(a)*.3,.12,Math.sin(a)*.3,.06,.13,.45,6);root.rotation.z=Math.cos(a)*.9;root.rotation.x=-Math.sin(a)*.9;}
    ball(g,0xa9b04a,.25,.1,.2,.32,.12,.26);
    return g;
  }
  private addChoppableTree(id: number, x: number, z: number, scale: number, pink: boolean, foliage?: number) {
    const g = this.forestTree(pink,foliage,id);g.scale.setScalar(scale);
    g.userData.hp = 7; this.addEntity(`tree${id}`, '베리나무 · 베기', x, z, g); this.colliders.push({ x, z, r: .5, id: `tree${id}` });
  }
  // 틀린 개념을 다시 만나는 "그림자 몬스터". 마을에만 최대 3마리가 나타나고, 다시 풀면 사라져요.
  setShadows(shadows: { id: string; name: string; type: number }[]) {
    const keep: Entity[] = [];
    for (const e of this.entities) { if (e.id.startsWith('shadow')) { this.scene.remove(e.mesh); this.disposeShadow(e.mesh); e.label.remove(); } else keep.push(e); }
    this.entities = keep;
    if (this.selectedId?.startsWith('shadow')) { this.selectedId = null; this.onNear(null, null); }
    if (this.inHunting || this.inAcademy || this.inRoom || this.inHomestead || this.inMarket || this.inFinanceForest || this.stage !== 0) return;
    const spots = [[-6.5, 7.5], [3.5, 10.5], [-12, 2.5]] as const, dark = new T.Color(0x3b2f5c);
    shadows.slice(0, spots.length).forEach((shadow, i) => {
      const model = makeMonster(shadow.type);
      // 재질은 색마다 공유되므로, 복제해서 칠해야 다른 몬스터가 같이 어두워지지 않아요.
      model.traverse(o => { if (o instanceof T.Mesh) { const m = (o.material as T.MeshStandardMaterial).clone(); m.color.lerp(dark, .72); m.transparent = true; m.opacity = .82; o.material = m; o.userData.ownMaterial = true; } });
      this.addEntity(shadow.id, shadow.name, spots[i][0], spots[i][1], model);
      this.entities[this.entities.length - 1].label.classList.add('monster-label');
    });
    this.renderOnce();
  }
  private disposeShadow(g: T.Group) { g.traverse(o => { if (o instanceof T.Mesh && o.userData.ownMaterial) (o.material as T.Material).dispose(); }); }
  private addEntity(id: string, name: string, x: number, z: number, model: T.Group) {
    model.position.set(x, 0, z); this.scene.add(model);
    const label = document.createElement('div'); label.className = `entity-label ${id.startsWith('monster') ? 'monster-label' : ''}`; label.textContent = name; this.labelLayer.append(label);
    this.entities.push({ id, name, x, z, mesh: model, label });
  }
  setAvatar(character: number, outfit: number, weapon: number, outfitLevel = 0, weaponLevel = 0, ride = -1, pet = -1, hairstyle = 0, face = 0) {
    this.stopRoomActivity();
    if (this.inHunting || this.inTraining) ride = -1;
    const wasFlying=this.rideIndex>=0&&!!RIDES[this.rideIndex]?.flying; const position = this.player.position.clone(), rotation = this.player.rotation.y;
    this.scene.remove(this.player); this.disposeModel(this.player); this.player = makeCharacter(character, outfit, weapon, outfitLevel, weaponLevel, hairstyle, face); this.player.position.copy(position); this.player.rotation.y = rotation; this.player.scale.setScalar(matchMedia('(max-width: 600px)').matches ? 1.08 : 1); this.scene.add(this.player); updateEquipmentEffects(this.player,this.time,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches); this.addXray();
    if (this.petModel) { this.scene.remove(this.petModel); this.disposeModel(this.petModel); }
    this.rideIndex = ride; if(wasFlying&&!(ride>=0&&RIDES[ride]?.flying))this.landSafely(); this.petIndex = pet; this.petModel = null; this.petTargetId = null; this.rideAnimated = []; this.petAnimated = []; this.petIdle = 0; this.petReaction = null; this.petCharm = null;
    if (ride >= 0 && RIDES[ride]) { const body = this.player.userData.body as T.Group; body.position.y = riderHeight(ride); const rideModel = makeRide(ride); rideModel.traverse(o => { if (o.userData.rideWing || o.userData.ridePropeller || o.userData.rideGlow) this.rideAnimated.push(o); }); this.player.add(rideModel); }
    if(pet===PPOJJAK_PET_ID){const aura=createPpojjakiAura();aura.position.y=ride>=0?riderHeight(ride):0;this.player.add(aura);this.player.userData.ppoAura=aura;}
    if (pet === HERO_BREAD_PET_ID) { const aura = makeHeroPetAura(ride); this.player.add(aura); this.player.userData.heroPetAura = aura; }
    if (pet >= 0 && PETS[pet]) {
      this.petModel = makePet(pet); this.scene.add(this.petModel); this.placePetNearPlayer();
      this.petModel.traverse(o => { if (Object.keys(o.userData).some(k => ['petEye', 'petWing', 'petEar', 'petTail', 'petPaw', 'petCharm'].includes(k))) { o.userData.restRotation = o.rotation.clone(); o.userData.restScale = o.scale.clone(); this.petAnimated.push(o); } });
      this.petCharm = new T.Group(); const ribbon = box(this.petCharm, 0xf19eb7, 0, .7, .48, .2, .1, .04); ribbon.rotation.z = .2; ball(this.petCharm, 0xffd888, 0, .63, .5, .06); this.petCharm.visible = false; ((this.petModel.userData.petBody as T.Group | undefined) ?? this.petModel).add(this.petCharm); // 몸통 표시가 없는 펫이라도 숲이 멈추지 않게 해요.
    }
  }
  dressPet(show: boolean) { if (this.petCharm) this.petCharm.visible = show; }
  reactPet(reaction: PetReaction) {
    if (!this.petModel) return;
    this.petReaction = reaction; this.petReactUntil = this.time + (reaction === 'sleep' ? 8 : reaction === 'sit' ? 5 : 2.6); this.petIdle = 0;
    if (reaction === 'happy' || reaction === 'discover') this.burst(this.petModel.position, 0xf4a3bc, 5);
  }
  private placePetNearPlayer() { if (this.petModel) this.petModel.position.set(this.player.position.x - 1.05, this.player.position.y + .02, this.player.position.z - .7); }
  /** 나무·가게 뒤에 숨으면 가려진 부분만 실루엣으로 비쳐 보이게 해요(GreaterDepth). 평소에는 꺼 둬요. */
  private xrayMaterial = new T.MeshBasicMaterial({ color: 0x2f6b4f, transparent: true, opacity: .55, depthWrite: false, depthFunc: T.GreaterDepth });
  private xrayParts: T.Mesh[] = []; private xrayOn = false; private occlusionTick = 0; private occlusionRay = new T.Raycaster();
  private addXray() {
    const meshes: T.Mesh[] = []; this.player.traverse(o => { if (o instanceof T.Mesh) meshes.push(o); });
    this.xrayParts = meshes.map(m => { const x = new T.Mesh(m.geometry, this.xrayMaterial); x.renderOrder = 5; x.visible = this.xrayOn = false; x.userData.xray = true; m.add(x); return x; });
  }
  private updateOcclusion() {
    const target = this.tempWorld.copy(this.player.position); target.y += 1;
    const dir = target.clone().sub(this.camera.position), far = dir.length() - .7;
    this.occlusionRay.set(this.camera.position, dir.normalize()); this.occlusionRay.far = far; this.occlusionRay.camera = this.camera;
    const skip = new Set<T.Object3D>([this.player, ...(this.petModel ? [this.petModel] : [])]);
    const candidates = this.scene.children.filter(o => o.visible && !skip.has(o) && !(o instanceof T.Light));
    const hidden = this.occlusionRay.intersectObjects(candidates, true).some(h => { let o: T.Object3D | null = h.object; while (o) { if (!o.visible) return false; o = o.parent; } const m = (h.object as T.Mesh).material as T.Material; return !m.transparent; });
    if (hidden !== this.xrayOn) { this.xrayOn = hidden; this.xrayParts.forEach(x => { x.visible = hidden; }); }
  }
  /** 몬스터는 제자리 근처를 천천히 돌아다니다가, 가까이 오면 바라보며 다가와요(집에서 3.5칸까지만). */
  private wander(e: Entity, p: T.Vector3, dt: number) {
    const home = (e.mesh.userData.home ??= { x: e.x, z: e.z }) as { x: number; z: number }, phase = this.time * .45 + home.x * .7;
    let tx = home.x + Math.cos(phase) * 1.6, tz = home.z + Math.sin(phase * 1.3) * 1.2;
    const toPlayer = Math.hypot(p.x - home.x, p.z - home.z), near = this.active && toPlayer < 7;
    if (near) { const step = Math.max(0, Math.min(toPlayer - 2, 3.5)); tx = home.x + (p.x - home.x) / Math.max(toPlayer, .01) * step; tz = home.z + (p.z - home.z) / Math.max(toPlayer, .01) * step; }
    const ease = Math.min(1, dt * (near ? 2.2 : 1.2)), mx = (tx - e.x) * ease, mz = (tz - e.z) * ease; e.x += mx; e.z += mz;
    e.mesh.position.set(e.x, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.max(0, Math.sin(this.time * (near ? 5 : 2) + home.x)) * (near ? .18 : .08), e.z);
    const face = near ? Math.atan2(p.x - e.x, p.z - e.z) : Math.hypot(mx, mz) > .0005 ? Math.atan2(mx, mz) : e.mesh.rotation.y;
    e.mesh.rotation.y += Math.atan2(Math.sin(face - e.mesh.rotation.y), Math.cos(face - e.mesh.rotation.y)) * Math.min(1, dt * 4);
  }
  private disposeModel(g: T.Group) { disposeSalonMaterials(g);disposePpojjakiAssets(g);g.traverse(o => { if (o instanceof T.Mesh && !sharedGeometries.has(o.geometry)&&!o.geometry.userData.sharedSalonAsset&&!o.geometry.userData.ppoDisposed && !o.geometry.userData.sharedStorybookAsset) o.geometry.dispose(); }); }
  /** 날씨는 화면 위 필터가 아니라 캐릭터 주변 3D 공간에서 움직여 글자와 지형을 가리지 않아요. */
  setChristmas(on: boolean) {
    on = on && (this.isPublicPlaza || this.isPublicMarket);
    if (on === !!this.christmas) return;
    this.renderer.toneMappingExposure = STORYBOOK_LIGHTING.exposure * (on ? (matchMedia('(pointer: coarse)').matches ? .88 : .94) : 1);
    this.christmas?.dispose(); this.christmas = null;
    // ChristmasOverlay attaches its own Santa hat to the guide's body.
    const wizardHat = this.entities.find(e => e.id === 'guide')?.mesh.getObjectByName('teacher-wizard-hat');
    if (wizardHat) wizardHat.visible = !on;
    if (on) this.christmas = new ChristmasOverlay(this.scene, this.lowQuality,
      new Set<T.Object3D>([this.player, ...this.entities.filter(e => !e.id.startsWith('tree')).map(e => e.mesh), ...this.coins.map(c => c.mesh), ...(this.petModel ? [this.petModel] : []), ...(this.weatherMesh ? [this.weatherMesh] : []), ...(this.astralGateway ? [this.astralGateway] : [])]),
      { lights: this.winterLights, market: this.isPublicMarket, dog: this.isPublicPlaza ? this.hallGuideDog : null, camera: this.camera,
        characters: ['guide', 'arena'].flatMap(id => this.entities.filter(e => e.id === id).map(e => e.mesh)),
        sign: parent => this.sign(parent, '메리 크리스마스', SIGN_SPOT.x, SIGN_SPOT.y + .45, SIGN_SPOT.z, 3.4, '#a5343d', true) });
    this.setWeather(this.ambienceScene);
    this.renderOnce();
  }

  setWeather(scene: AmbienceScene | null) {
    this.ambienceScene = scene;
    if (this.christmas) scene = null; // Snow belongs to the disposable event group.
    const kind = !scene || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : scene.weather === 'rain' ? 'rain' : scene.weather === 'snow' ? 'snow' : scene.season === 'autumn' ? 'leaves' : scene.mood === 'night' ? 'fireflies' : 'none';
    this.container.dataset.weatherEffect=kind;
    if (kind === this.weatherKind) return;
    this.weatherKind = kind;
    this.container.dataset.weatherEffect = kind;
    if (this.weatherMesh) {
      this.scene.remove(this.weatherMesh);
      this.weatherMesh.geometry.dispose();
      (this.weatherMesh.material as T.Material).dispose();
      this.weatherMesh = null;
    }
    this.weatherDrops = [];
    if (kind === 'none') { this.renderOnce(); return; }
    const count = this.lowQuality ? (kind === 'rain' ? 12 : kind === 'snow' ? 16 : kind === 'fireflies' ? 6 : 7)
      : matchMedia('(pointer: coarse)').matches ? (kind === 'rain' ? 28 : kind === 'snow' ? 38 : kind === 'fireflies' ? 10 : 14) : (kind === 'rain' ? 48 : kind === 'snow' ? 60 : kind === 'fireflies' ? 16 : 22);
    const leaf = new T.Shape();leaf.moveTo(0,-.16);leaf.quadraticCurveTo(.2,.02,0,.2);leaf.quadraticCurveTo(-.12,.02,0,-.16);
    const geometry = kind === 'rain' ? new T.CylinderGeometry(.009, .009, .3, 3) : kind === 'snow' ? new T.SphereGeometry(.075,6,4) : kind === 'fireflies' ? new T.SphereGeometry(.045, 6, 4) : new T.ShapeGeometry(leaf,3);
    const material = new T.MeshBasicMaterial({ color: kind === 'rain' ? 0xc3deee : kind === 'snow' ? 0xdbeaf1 : kind === 'fireflies' ? 0xffdc79 : 0xd59042, transparent: true, opacity: kind === 'rain' ? .48 : .78, depthWrite: false, side: T.DoubleSide });
    this.weatherMesh = new T.InstancedMesh(geometry, material, count);
    this.weatherMesh.frustumCulled = false;
    this.weatherMesh.castShadow = false;
    this.weatherMesh.receiveShadow = false;
    this.scene.add(this.weatherMesh);
    this.weatherDrops = Array.from({ length: count }, (_, i) => ({
      x: this.player.position.x + (Math.random() - .5) * 26,
      y: kind === 'fireflies' ? .5 + Math.random() * 2 : .5 + Math.random() * 8,
      z: this.player.position.z + (Math.random() - .5) * 26,
      speed: kind === 'rain' ? 10 + Math.random() * 4 : kind === 'snow' ? .8 + Math.random() * .65 : kind === 'fireflies' ? .08 + Math.random() * .1 : 1.2 + Math.random() * .8,
      sway: (Math.random() - .5) * (kind === 'rain' ? .5 : 1.3),
      phase: i * 2.4 + Math.random() * 3,
    }));
    this.updateWeather(0);
  }
  private updateWeather(dt: number) {
    const mesh = this.weatherMesh;
    if (!mesh) return;
    mesh.visible = !this.inRoom;
    if (this.inRoom) return;
    const p = this.player.position, kind = this.weatherKind;
    for (let i = 0; i < this.weatherDrops.length; i++) {
      const drop = this.weatherDrops[i];
      drop.y += (kind === 'fireflies' ? 1 : -1) * drop.speed * dt;
      drop.x += (kind === 'rain' ? -.5 : drop.sway + Math.sin(this.time * 1.2 + drop.phase) * .3) * dt;
      if (drop.y < .15 || (kind === 'fireflies' && drop.y > 3.2) || Math.abs(drop.x - p.x) > 17 || Math.abs(drop.z - p.z) > 17) {
        drop.x = p.x + (Math.random() - .5) * 26;
        drop.y = kind === 'fireflies' ? .5 + Math.random() : 8 + Math.random() * 3;
        drop.z = p.z + (Math.random() - .5) * 26;
      }
      this.weatherDummy.position.set(drop.x, drop.y, drop.z);
      const motion=seasonalParticleAt(kind==='leaves'?'leaf':'snow',this.time,i,26);
      this.weatherDummy.rotation.set(kind==='leaves'?motion.rotationX:0,kind==='leaves'?motion.rotationY:0,kind==='rain'?-.15:motion.rotationZ);
      const fade=kind==='fireflies'?1:Math.min(1,Math.max(0,drop.y/.7),Math.max(0,(11-drop.y)/1.5));
      this.weatherDummy.scale.setScalar(fade*(kind === 'snow' ? .65 + Math.sin(drop.phase) * .24 : kind === 'fireflies' ? .65 + .35 * Math.sin(this.time * 2 + drop.phase) : .65+Math.sin(drop.phase)*.18));
      this.weatherDummy.updateMatrix();
      mesh.setMatrixAt(i, this.weatherDummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  forestPresenceOnline=false;
  get isPublicForest(){return this.active&&this.stage>0&&!this.inRoom&&!this.inHomestead&&!this.inMarket&&!this.inFinanceForest&&!this.inAcademy&&!this.inHunting&&!this.inTraining&&!this.inAstralStudy;}
  partyScene=false;
  private fishingDock: T.Group | null = null;
  /** 수학자 카드를 다 모으면 낚시터에 황금 낚싯대와 명패를 보여 줘요. */
  private fishingTrophyOn = false;
  private donationBox: T.Group | null = null;
  private donationGoals = 0;
  /** 모두의 기부 합계로 연 꾸밈 수(0~4). 광장을 다시 만들어도 유지돼요. */
  setDonationGoals(n: number) { this.donationGoals = n; this.applyDonationGoals(); }
  private applyDonationGoals() { this.donationBox?.traverse(o => { if (typeof o.userData.goal === 'number') o.visible = o.userData.goal < this.donationGoals; }); }
  private scholarSpeed = 1;
  /** 수학자 카드 도감·장착 효과로 느는 이동 속도 배수(2026-12-16). */
  setScholarSpeed(m: number) { this.scholarSpeed = Number.isFinite(m) && m >= 1 && m <= 1.1 ? m : 1; }
  setFishingTrophy(on: boolean) { this.fishingTrophyOn = on; this.fishingDock?.traverse(o => { if (o.userData.goldenRod) o.visible = on; }); }
  get isPublicMarket(){return this.active&&this.inMarket&&!this.inFinanceForest&&!this.inRoom&&!this.inHomestead&&!this.inAcademy&&!this.inHunting&&!this.inTraining&&!this.inAstralStudy;}
  get isPublicPlaza(){return this.active&&this.stage===0&&!this.inRoom&&!this.inHomestead&&!this.inMarket&&!this.inFinanceForest&&!this.inAcademy&&!this.inHunting&&!this.inTraining&&!this.inAstralStudy;}
  setChampionRanks(entries:ChampionEntry[],cached:boolean){this.championEntries=entries;this.championCached=cached;this.championStatue?.setEntries(entries,cached);}
  setPlazaIdentity(profile:PlazaProfile|null,role='player'){this.plazaVisual.setSelf(profile,this.player,role);}
  upsertPlazaPlayer(player:PlazaPlayer){if(this.isPublicPlaza||this.isPublicMarket||this.isPublicForest||this.partyScene)this.plazaVisual.upsert(player);}
  removePlazaPlayer(id:string){this.plazaVisual.remove(id);}
  clearPlazaPlayers(){this.plazaVisual.clearPeers();}
  plazaEmote(id:string,emote:PlazaEmote){this.plazaVisual.emote(id,emote);}
  selfPlazaEmote(emote:PlazaEmote){this.plazaVisual.selfEmote(emote);this.playEmote(PLAZA_EMOTE_MOTION[emote]);}
  showPlazaSpeech(id:string|null,message:import('./plaza-social').PlazaChatMessage){if(this.isPublicPlaza||this.isPublicMarket||this.isPublicForest||this.partyScene)this.plazaVisual.speak(id,message);}
  clearPlazaSpeech(filter:{messageId?:string;senderId?:string}){this.plazaVisual.clearSpeech(filter);}
  setActive(active: boolean) { this.active = active; this.paused = !active; if (!active) this.clearInput(); this.syncAnimation(); }
  setPaused(paused: boolean) { this.paused = paused; if (paused) this.clearInput(); this.syncAnimation(); }
  onFrameSeconds?: (seconds: number) => void;
  private syncAnimation() {
    const shouldRun = this.active && !this.paused && !document.hidden;
    if (shouldRun && !this.animationRunning) { this.animationRunning = true; this.clock.start(); this.renderer.setAnimationLoop(() => this.frame()); }
    else if (!shouldRun && this.animationRunning) { this.animationRunning = false; this.onFrameSeconds?.(0); this.renderer.setAnimationLoop(null); if (!document.hidden) this.renderOnce(); }
  }
  /** 그림자 카메라를 주인공 시야 중심으로 좁히고 텍셀 단위로 맞춰 걸을 때 그림자가 떨리지 않으면서 선명하게 보여요. */
  private syncSunShadow() {
    if (!this.sun.castShadow) return;
    const half = this.tier === 4 ? 28 : this.tier === 3 ? 22 : 17;
    const cam = this.sun.shadow.camera;
    if (this.shadowHalf !== half) {
      this.shadowHalf = half;
      cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half;
      cam.updateProjectionMatrix();
    }
    const mapSize = Math.max(256, this.sun.shadow.mapSize.x || 512);
    const step = (half * 2) / mapSize;
    const tx = Math.round(this.follow.x / step) * step;
    const tz = Math.round(this.follow.z / step) * step;
    const sy = Number(this.sun.userData.sunY ?? 22);
    this.sun.target.position.set(tx, 0, tz);
    this.sun.position.set(tx - 15, sy, tz + 15);
    this.sun.target.updateMatrixWorld();
  }
  saveRoomPhoto(){
    if(!this.inRoom||document.hidden)return;
    this.renderOnce();
    const a=document.createElement('a');a.download='berry-room.png';
    a.href=this.renderer.domElement.toDataURL('image/png');a.click();
  }
  private renderOnce() { if (!document.hidden) { setWatercolorTime(this.lowQuality || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : this.time); this.syncSunShadow(); this.storybook.update(this.time,this.player.position,this.petModel?.position??null,this.shadowFloor);this.renderer.render(this.scene, this.camera); } }
  restore(s: Save) { this.setAvatar(s.character, s.outfit, s.weapon, s.outfits[s.outfit], s.weapons[s.weapon], s.ride, s.pet, s.hairstyle, s.face); if(s.astralStudy.location)this.enterAstralStudy(s,{...s.astralStudy.location});else if (s.homestead.inside) this.enterHomestead(s,true); else if (s.room.inside) this.enterRoom(s); else this.loadStage(s); this.quality(s.settings.lowQuality); }
  setBackground(value:Parameters<typeof setLook>[1]) { setLook(this.scene,value); }
  private rim = new T.DirectionalLight(0xffd98a, 0);
  private nextPaint = 0;
  quality(low: boolean, tier=this.tier) {
    this.tier = tier;
    this.nextPaint = 0;
    const size = graphics[tier].shadow || 512;
    const shadow = this.sun.shadow;
    if (shadow.mapSize.x !== size || (low && shadow.map)) {
      shadow.map?.dispose();
      shadow.map = null;
      shadow.mapSize.set(size,size);
    }
    this.rim.visible = !low && tier >= 2;
    this.rim.intensity = tier === 4 ? .85 : tier === 3 ? .62 : .38;
    setStorybookEnvMap(!low && tier >= 2 ? (this.envArt?.texture ?? null) : null);
    setToonRimStrength(low ? 0 : tier >= 3 ? 1 : .75);
    this.renderer.toneMappingExposure = low ? 1.08 : tier >= 3 ? STORYBOOK_LIGHTING.exposure : 1.06;
    const christmasOn = !!this.christmas;
    if (christmasOn) this.setChristmas(false);
    this.lowQuality = low;
    this.championStatue?.quality(low);
    paperLayer(this.scene,this.container,low);
    const combat = {tier,lowQuality:low,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches};
    this.combatVfx?.setQuality(combat);
    this.combatWorld?.setQuality(combat);
    this.storybook.quality(low,tier);
    this.resize();
    this.renderer.shadowMap.enabled = this.sun.castShadow = !low;
    this.syncSunShadow();
    this.homeVisitors.forEach((v,i)=>v.entity.mesh.visible=i<(low?2:3));
    if (christmasOn) this.setChristmas(true);
  }
  textInputFocus=false;
  setTextInputFocus(focused:boolean){this.textInputFocus=focused;if(focused)this.clearInput();}
  clearInput() { this.keys.clear(); this.stick = { x: 0, z: 0 }; }
  guideTo(kind: GuideKind) {
    const entityMatch = (entity: Entity) => kind === 'homeVisitor' ? entity.id.startsWith('homeVisitor') : kind === 'forestWork' ? entity.id === `forestWork${this.trailNext}` : kind === 'trailSeed' ? entity.id.startsWith('trailSeed') && Math.floor(Number(entity.id.slice(9)) / 2) === this.trailNext : kind === 'trailLamp' ? entity.id === `trailLamp${this.trailNext}` : kind === 'monster' ? entity.id.startsWith('monster') : kind === 'expMonster' ? entity.id.startsWith('expMonster') : kind === 'storyClue' ? entity.id.startsWith('storyClue') : kind === 'shop' ? ['weapon', 'outfit', 'ride', 'pet', 'potion', 'fishMerchant', 'beauty'].includes(entity.id) : entity.id === kind;
    const candidates: { object: T.Object3D; name: string; arrivalDistance: number }[] = kind === 'berry'
      ? this.coins.filter(coin => coin.mesh.visible).map(coin => ({ object: coin.mesh, name: '길 위의 베리', arrivalDistance: .9 }))
      : kind === 'star'
        ? this.stars.filter(star => star.mesh.visible).map(star => ({ object: star.mesh, name: '별빛 표식', arrivalDistance: 1.2 }))
        : this.entities.filter(entity => entity.mesh.visible && entityMatch(entity)).map(entity => ({ object: entity.mesh, name: entity.name, arrivalDistance: 2.6 }));
    candidates.sort((a, b) => a.object.position.distanceToSquared(this.player.position) - b.object.position.distanceToSquared(this.player.position));
    this.guideTarget = candidates[0] ?? null;
    if (!this.guideTarget) { this.clearGuide(); return null; }
    this.guideElement.querySelector('b')!.textContent = this.guideTarget.name;
    this.guideElement.hidden = false;
    return this.guideTarget.name;
  }
  private clearGuide() { this.guideTarget = null; this.guideElement.hidden = true; }
  moveStick(x: number, z: number) { if(this.textInputFocus&&Math.hypot(x,z)>.05&&!document.querySelector('dialog[open]')){(document.activeElement as HTMLElement|null)?.blur();this.setTextInputFocus(false);this.clearInput();}this.stick = { x, z }; }
  jump() { if(this.roomActivity)this.stopRoomActivity();if (this.active && !this.paused && !this.textInputFocus && !this.storyActivityFocus && this.grounded) { this.vy = 7.4; this.grounded = false; this.onJump(); } }
  interact() { if (this.active && !this.paused && !this.textInputFocus && !this.storyActivityFocus) {if(this.inHomestead&&atHomeExit(this.player.position.x,this.player.position.z))this.onInteract('homeExit');else if(this.selectedId)this.onInteract(this.selectedId);} }
  private beginAttack(skill?: SkillId) {
    const job = this.trainingOptions?.job ?? this.combatProfile.job;
    this.attackMotion = { style: attackStyle(job, Number(this.player.userData.weaponId ?? 0)), elapsed: 0, from: ((this.player.userData.shoulders ?? []) as T.Group[]).map(p => p.rotation.x) };
    if (!skill) {
      this.combatVfx ??= new CombatVfx({ tier:this.tier, lowQuality: this.lowQuality, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
      if (!this.combatVfx.root.parent) this.scene.add(this.combatVfx.root);
      const a = this.combatRuntime ? this.combatAimAngle : this.player.rotation.y, p = this.player.position;
      const art = job === 'ranger' ? COMBAT_ART.arrow : job === 'bard' ? COMBAT_ART.noteBolt : job === 'mage' ? COMBAT_ART.starbolt : job === 'druid' ? COMBAT_ART.earthsong : job === 'alchemist' ? COMBAT_ART.sparkFlask : COMBAT_ART.crescent;
      const ranged = ['bow','cast','music','throw'].includes(this.attackMotion.style);
      this.combatVfx.cue(ranged ? 'cast' : 'basic', art, p, { x: p.x + Math.sin(a) * 1.2, z: p.z + Math.cos(a) * 1.2 }, 1, -a);
    }
  }
  private animateAttack(dt: number) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motion = this.attackMotion;
    if (motion) motion.elapsed += dt;
    if (this.emoteMotion) { this.emoteMotion.elapsed += dt; if (this.emoteMotion.elapsed >= (this.emoteMotion.duration ?? EMOTE_DURATION[this.emoteMotion.kind]) || this.motionSpeed > .45) this.emoteMotion = null; }
    if (!this.roomActivity) applyCharacterMotion(this.player, this.time, this.motionSpeed, motion, this.time-this.characterHitAt, reduced, this.rideIndex >= 0, this.emoteMotion);
    if (motion && characterAttack(motion.elapsed).done) this.attackMotion = null;
  }

  attack() { if (!this.active || this.paused || this.textInputFocus || this.storyActivityFocus) return; if (this.combatRuntime) { this.huntAttack(); return; } this.beginAttack(); this.onAttack(this.selectedId?.startsWith('tree') ? this.selectedId : null); }
  hitTree(id: string, damage: number) {
    const e = this.entities.find(e => e.id === id && e.mesh.visible); if (!e || !id.startsWith('tree')) return null;
    e.mesh.userData.hp = Math.max(0, Number(e.mesh.userData.hp) - damage); e.mesh.userData.shakeUntil = this.time + .28; this.burst(e.mesh.position, 0xc5e88b, 5);
    if (e.mesh.userData.hp === 0) { e.mesh.visible = false; e.label.hidden = true; cylinder(this.scene, 0xa77b50, e.x, .2, e.z, .32, .43, .4, 9); this.burst(e.mesh.position, 0xffa1b8, 12); this.selectedId = null; this.onNear(null, null); }
    return { fell: e.mesh.userData.hp === 0, remaining: e.mesh.userData.hp as number };
  }
  defeat(id: string) { const e = this.entities.find(e => e.id === id); if (e) { const type = id.startsWith('expMonster') ? Number(e.mesh.userData.monsterType) : stageMonsters(this.stage)[Number(id.slice(7))].type; this.burst(e.mesh.position, MONSTERS[type].color); this.combatVfx ??= new CombatVfx({tier:this.tier,lowQuality:this.lowQuality,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});if(!this.combatVfx.root.parent)this.scene.add(this.combatVfx.root);this.combatVfx.defeat(e.mesh.position,MONSTERS[type].color); e.mesh.visible = false; } }
  private emoteMotion: CharacterEmote | null = null;
  /** 인사·춤·기쁨·슬픔·반가움 전신 모션. 움직임 줄이기에서는 모션 코드가 알아서 가만히 있어요. */
  playEmote(kind: CharacterEmoteKind) { if (!this.attackMotion && this.rideIndex < 0) this.emoteMotion = { kind, elapsed: 0 }; }
  celebrate() { this.burst(this.player.position, 0xffd371, 10); this.playEmote('cheer'); }
  /** 오답이어도 괜찮아요: 고개를 살짝 숙였다가 곧 다시 힘내는 위로 모션. */
  reactSad() { this.playEmote('sad'); }
  private burst(pos: T.Vector3, color: number, count = 14) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const available = Math.max(0, 48 - this.particles.length); for (let i = 0; i < Math.min(count, available); i++) { const m = mesh(particleGeometry, color, pos.x, pos.y + .9, pos.z, this.scene); this.particles.push({ mesh: m, v: new T.Vector3((Math.random() - .5) * 3.5, 1.5 + Math.random() * 2, (Math.random() - .5) * 3.5), life: .75 }); } }
  private water(x: number, z: number) { return !this.inAstralStudy && !this.inHunting && !this.inTraining && !this.inAcademy && !this.inMarket && !this.inFinanceForest && !this.inHomestead && !this.inRoom && !(this.stage === 0 && this.restoredBridge && x > 14 && x < 24 && Math.abs(z - 8) < 1) && isVillagePond(this.stage, x, z); }
  private viewScale=1;
  setViewScale(scale:number){if(![.82,1,1.25].includes(scale)||this.viewScale===scale)return;this.viewScale=scale;this.resize();this.renderOnce();}
  private groundValid(x:number,z:number){
    const bounds=this.inAstralStudy?{x:20.5,z:20.5}:this.inHunting?{x:21,z:21}:this.inFinanceForest?{x:20,z:18}:this.inAcademy?{x:8.5,z:this.inTraining?9.5:6.6}:this.inHomestead?{x:13.4,z:29.4}:this.inRoom?{x:6.8,z:5.2}:stageSize(this.stage);
    return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<bounds.x-1.6&&Math.abs(z)<bounds.z-1.6&&(!this.inHomestead||z>=-12.8)&&!this.water(x,z)&&!this.colliders.some(c=>(!c.id||this.entities.find(e=>e.id===c.id)?.mesh.visible)&&Math.hypot(x-c.x,z-c.z)<c.r+.4)&&!this.platforms.some(t=>Math.abs(x-t.x)<t.w/2+.3&&Math.abs(z-t.z)<t.d/2+.3);
  }
  private landSafely(){const p=safeLanding(this.player.position,this.lastSafe,(x,z)=>this.groundValid(x,z));this.player.position.set(p.x,0,p.z);this.lastSafe.copy(this.player.position);this.follow.copy(this.player.position);this.vy=0;this.grounded=true;this.placePetNearPlayer();}
  private plazaView = false;
  private resize() {
    this.plazaView = this.isPublicPlaza;
    const w = this.container.clientWidth, h = this.container.clientHeight, span = (w < 700 ? 13 : 14.5)*this.viewScale;
    if (!w || !h) return;
    // Supersample even on 1x displays, with a ceiling for large screens.
    const ratio = renderPixelRatio(this.tier, devicePixelRatio, w, h);
    this.compactView = Math.min(w, h) <= 600;
    if (this.renderer.getPixelRatio() !== ratio) this.renderer.setPixelRatio(ratio);
    if (this.storyActivityFocus) {
      const landscape = w / h > 1.6 && h < 600, width = landscape ? 19 : 11.8, height = width * h / w;
      this.camera.left = landscape ? -6 : -width / 2; this.camera.right = landscape ? 13 : width / 2;
      this.camera.top = height * (landscape ? .5 : .34); this.camera.bottom = -height * (landscape ? .5 : .66);
    } else {
      // 직교 카메라의 가로 폭만 넓히고 실내와 전투의 배율은 유지한다.
      const aspect = w / h;
      const portrait = this.plazaView && w <= 600 ? T.MathUtils.smoothstep(1 - aspect, 0, .5) : 0;
      const half = Math.max(span * aspect, (8.5 + 3 * portrait) * this.viewScale);
      this.camera.left = -half;
      this.camera.right = half;
      this.camera.top = half / aspect;
      this.camera.bottom = -this.camera.top;
    }
    this.camera.updateProjectionMatrix();
    const canvas = this.renderer.domElement;
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio) || canvas.style.width !== w + 'px' || canvas.style.height !== h + 'px') this.renderer.setSize(w,h);
  }
  /** 베리·꽃·눈알처럼 작은 조각은 그림자가 거의 보이지 않아요. 그림자 그리기에서 빼서 태블릿의 그리기 횟수를 크게 줄여요. */
  private trimSmallShadows() {
    this.scene.traverse(o => {
      if (!(o instanceof T.Mesh) || o.userData.shadowChecked) return; o.userData.shadowChecked = true;
      if (!o.castShadow) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      o.getWorldScale(this.tempScale); const radius = (o.geometry.boundingSphere ?? this.tempSphere).radius * Math.max(this.tempScale.x, this.tempScale.y, this.tempScale.z);
      if (radius < .25) o.castShadow = false;
    });
  }
  private frame() {
    if (document.hidden || this.paused || !this.active) return;
    if (this.plazaView !== this.isPublicPlaza) this.resize();
    const frame = this.clock.getDelta(), dt = Math.min(frame, .04); this.time += dt;
    this.onFrameSeconds?.(frame);
    const combatReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.combatWorld?.setQuality({ tier:this.tier, lowQuality: this.lowQuality, reducedMotion: combatReduced });
    this.combatVfx?.setQuality({ tier:this.tier, lowQuality: this.lowQuality, reducedMotion: combatReduced });
    if (this.hallGuideDog?.parent) animatePpojjakiPet(this.hallGuideDog, this.time, false, this.lowQuality, matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(this.inHomestead)this.animateHomeVisitors(dt);
    this.updateSkills(dt);
    if (this.shadowSweep++ % 45 === 0) this.trimSmallShadows(); // 새로 생긴 펫·탈것·몬스터도 곧 정리돼요.
    const p = this.player.position;
    this.updateWeather(dt);
    if (this.active && !this.paused && !this.storyActivityFocus) {
      const oldX = p.x, oldZ = p.z;
      if(this.textInputFocus)this.clearInput();
      let dx = Number(this.keys.has('d') || this.keys.has('arrowright')) - Number(this.keys.has('a') || this.keys.has('arrowleft')) + this.stick.x;
      let dz = Number(this.keys.has('s') || this.keys.has('arrowdown')) - Number(this.keys.has('w') || this.keys.has('arrowup')) + this.stick.z;
      if (this.roomActivity&&Math.hypot(dx,dz)>.05)this.stopRoomActivity();
      if (this.chargeMotion) dx = dz = 0;
      const n = Math.hypot(dx, dz); if (n > 1) { dx /= n; dz /= n; }
      const ride = this.rideIndex >= 0 ? RIDES[this.rideIndex] : null, flying = !!ride?.flying, speed = PLAYER_MOVE_SPEED * this.scholarSpeed * (ride?.speed ?? 1) * Math.min(1.02, Math.max(1, this.titleMoveSpeed)) * (this.combatRuntime?.snapshot().speedMultiplier ?? (this.skillRuntime.active('wind',this.time)?1.6:1));
      const vx = (dx * .8 + dz * .6) * speed, vz = (-dx * .6 + dz * .8) * speed;
      const allowed = (x: number, z: number) => flying || (!(p.y <= .2 && this.water(x,z)) && !this.colliders.some(c => (!c.id || this.entities.find(e => e.id === c.id)?.mesh.visible) && Math.hypot(x - c.x, z - c.z) < c.r + .32) && !this.platforms.some(t => Math.abs(x - t.x) < t.w / 2 + .2 && Math.abs(z - t.z) < t.d / 2 + .2 && p.y < t.h - .13));
      if (allowed(p.x + vx * dt, p.z)) p.x += vx * dt; if (allowed(p.x, p.z + vz * dt)) p.z += vz * dt;
      if (this.chargeMotion) { const motion = this.chargeMotion, elapsed = Math.min(dt, motion.remaining), limits = this.inHunting ? { x: 19.4, z: 19.4 } : { x: 6.9, z: 7.9 }; const moved = advanceHuntCharge(p, motion.direction, elapsed * 12, (x, z) => Math.abs(x) <= limits.x && Math.abs(z) <= limits.z && allowed(x, z) && !this.water(x, z)); p.x = moved.x; p.z = moved.z; motion.remaining -= elapsed; if (moved.blocked || motion.remaining <= .00001) this.chargeMotion = null; }
      this.motionSpeed = T.MathUtils.damp(this.motionSpeed, Math.hypot(p.x-oldX,p.z-oldZ)/Math.max(dt,.0001)/PLAYER_MOVE_SPEED,12,dt);
      this.walkBlend = T.MathUtils.damp(this.walkBlend,n>.05?1:0,12,dt);
      if (n > .05) { const angle = Math.atan2(vx,vz), turn=Math.atan2(Math.sin(angle-this.player.rotation.y),Math.cos(angle-this.player.rotation.y));this.player.rotation.y += turn*(1-Math.exp(-14*dt)); }
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.applyRoomActivityPose();
      for(const eye of (this.player.userData.eyes??[]) as T.Mesh[])eye.scale.y=eye.userData.blinkHeight*(!reduced&&this.time%4.7>4.56?.12:1);
      const platform = flying ? undefined : this.platforms.find(t => Math.abs(p.x - t.x) < t.w / 2 + .15 && Math.abs(p.z - t.z) < t.d / 2 + .15); const floor = flying ? 1.65 + Math.sin(this.time * 2.2) * .08 : platform?.h ?? 0;
      this.shadowFloor = flying?0:floor;
      this.vy -= 18 * dt; p.y += this.vy * dt; if (p.y <= floor && this.vy <= 0) { const landed=!this.grounded&&this.vy< -3;p.y = floor; this.vy = 0; this.grounded = true;if(landed&&!reduced)this.burst(p,0xd5c5a1,3); } else this.grounded = false;
      const bounds = this.inAstralStudy ? {x:20.5,z:20.5} : this.inHunting ? { x: 21, z: 21 } : this.inFinanceForest ? { x: 20, z: 18 } : this.inAcademy ? {x:8.5,z:this.inTraining?9.5:6.6} : this.inHomestead ? { x: 13.4, z: 29.4 } : this.inRoom ? { x: 6.8, z: 5.2 } : stageSize(this.stage);
      // 가장자리에서는 순간이동 대신 덤불 앞에서 멈춰요. 물에 빠질 때만 안전한 곳으로 돌아가요.
      const edge = this.inHomestead || this.inRoom ? .5 : 1.6; p.x = T.MathUtils.clamp(p.x, -bounds.x + edge, bounds.x - edge); p.z = T.MathUtils.clamp(p.z, -bounds.z + edge, bounds.z - edge);
      if ((this.inHomestead && p.z < -12.9) || Math.abs(p.x) > bounds.x - .5 || Math.abs(p.z) > bounds.z - .5 || (!flying && this.water(p.x, p.z) && p.y <= .2)) { this.landSafely(); this.onRescue(); }
      else if (this.grounded && !flying && p.distanceToSquared(this.lastSafe)>.01 && this.groundValid(p.x,p.z)) this.lastSafe.copy(p);
      if (this.petModel) { const walked = Math.hypot(p.x - oldX, p.z - oldZ); if (walked < 4) this.petWalk += walked; if (this.petWalk >= 1) { this.onPetWalk(this.petWalk); this.petWalk = 0; } }
      // 베리는 바닥의 수평 거리로 판정해 발판·점프·탈것 높이에서도 눈에 닿으면 수집됩니다.
      for (const c of this.coins) if (c.mesh.visible && berryWithinReach(p.x, p.z, c.mesh.position.x, c.mesh.position.z)) { c.mesh.visible = false; this.burst(c.mesh.position, 0xff9fb4, 6); this.onCollect(c.id); }
      for (const star of this.stars) if (star.mesh.visible && Math.hypot(p.x - star.mesh.position.x, p.z - star.mesh.position.z) < 1.35) { star.mesh.visible = false; star.label.hidden = true; this.burst(star.mesh.position, 0xffdf83, 8); this.onStar(star.id); }
      if (this.petModel && this.petIndex >= 0) {
        let target = this.petTargetId === null ? undefined : this.coins.find(c => c.id === this.petTargetId && c.mesh.visible);
        if (!target) {
          this.petTargetId = null; let best: number = PETS[this.petIndex].radius;
          for (const c of this.coins) { if (!c.mesh.visible) continue; const d = Math.hypot(p.x - c.mesh.position.x, p.z - c.mesh.position.z); if (d < best) { target = c; best = d; } }
          if (target) { this.petTargetId = target.id; this.reactPet('discover'); }
        }
        if (target) { this.tempTarget.copy(target.mesh.position); this.tempTarget.y -= .46; }
        else this.tempTarget.set(-1.05, .12, -.7).applyQuaternion(this.player.quaternion).add(p);
        this.tempWorld.set(this.tempTarget.x - this.petModel.position.x, 0, this.tempTarget.z - this.petModel.position.z); const distanceToTarget = this.tempWorld.length();
        if (distanceToTarget > .06) { const angle = Math.atan2(this.tempWorld.x, this.tempWorld.z), turn = Math.atan2(Math.sin(angle - this.petModel.rotation.y), Math.cos(angle - this.petModel.rotation.y)); this.petModel.rotation.y += turn * Math.min(1, dt * 12); }
        const rideSpeed = this.rideIndex >= 0 ? RIDES[this.rideIndex].speed : 1;
        const step = petChaseSpeed(rideSpeed) * dt;
        if (distanceToTarget > step) this.petModel.position.addScaledVector(this.tempWorld, step / distanceToTarget); else this.petModel.position.copy(this.tempTarget);
        const petMoving = distanceToTarget > .15;
        if(this.petIndex===PPOJJAK_PET_ID)animatePpojjakiPet(this.petModel,this.time,petMoving,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches);
        this.petMotion = petMoving; this.petEating = !!target && distanceToTarget < .9;
        this.petIdle = petMoving || target ? 0 : this.petIdle + dt;
        if (this.petReactUntil <= this.time) this.petReaction = null;
        if (petMoving && this.petReaction === 'sleep') this.petReaction = null;
        const petBaseY = target ? target.mesh.position.y - .46 : p.y;
        const petFlying = PETS[this.petIndex].flying;
        const hop = this.petIndex === 1 ? Math.max(0, Math.sin(this.time * 8)) * .24 : Math.abs(Math.sin(this.time * 12)) * .09;
        const perched = petFlying && this.petIdle > 5;
        const height = petBaseY + (petFlying ? (perched ? .08 : .65) + Math.sin(this.time * 3.2) * .035 : petMoving ? hop : .02 + Math.sin(this.time * 2.4) * .012);
        this.petModel.position.y += (height - this.petModel.position.y) * Math.min(1, dt * 12);
        if (!petMoving && !target) { const angle = Math.atan2(p.x - this.petModel.position.x, p.z - this.petModel.position.z); this.petModel.rotation.y += Math.atan2(Math.sin(angle - this.petModel.rotation.y), Math.cos(angle - this.petModel.rotation.y)) * Math.min(1, dt * 3); }
        const petBody = this.petModel.userData.petBody as T.Object3D | undefined;
        if (petBody) {
          const sleeping = !petMoving && (this.petReaction === 'sleep' || this.petIdle > 12), sitting = !petMoving && this.petReaction === 'sit';
          petBody.scale.y = sleeping ? .68 : sitting ? .78 : this.petEating ? .86 + Math.sin(this.time * 13) * .1 : petMoving ? .96 + Math.sin(this.time * 11) * .04 : 1;
          petBody.rotation.x = sleeping ? -.15 : sitting ? -.08 : this.petEating ? .18 : 0;
          petBody.rotation.y = this.petReaction === 'spin' ? (this.time - this.petReactUntil + 2.6) * Math.PI * 2 : 0;
          if(this.petIndex!==PPOJJAK_PET_ID)petBody.position.y = this.petReaction === 'happy' ? Math.abs(Math.sin(this.time * 7)) * .17 : 0;
        }
        if (target && distanceToTarget < .55 && target.mesh.visible) { target.mesh.visible = false; this.petTargetId = null; this.burst(target.mesh.position, 0xff9fb4, 6); this.onCollect(target.id); }
      }
    }
    // 느린 기기(저사양 태블릿, 그래픽 없는 검사 환경)에서도 전투는 실제 시간만큼 흘러가요. 밀린 시간을 0.04초씩 나눠 계산하고, 한 프레임에 최대 0.25초까지만 따라잡아요.
    for (let left = Math.min(frame, .25); left > 1e-6; left -= .04) this.updateCombat(Math.min(.04, left));
    if (this.combatRuntime && this.combatAimUntil > this.time) this.player.rotation.y += Math.atan2(Math.sin(this.combatAimAngle - this.player.rotation.y), Math.cos(this.combatAimAngle - this.player.rotation.y)) * (1 - Math.exp(-dt * 18));
    if (this.storyActivityFocus && this.storyActivityRoot) this.storyActivityRoot.traverse(o => { if (o.userData.storyWheel && o.parent?.userData.storyActivity) { const water = this.storyActivityRoot!.userData.waterSolved; if (water) o.rotation.z -= dt; } });
    for (const o of this.craftAnimated) { if(o.name==='swing'){
      const t=this.time-o.userData.start;
      if(t>=0&&t<=3&&!matchMedia('(prefers-reduced-motion: reduce)').matches)o.rotation.x=Math.sin(6*t)*.64*(1-t/3);
    }else if(o.userData.theme!==undefined){
      const i=o.userData.theme,t=(matchMedia('(prefers-reduced-motion: reduce)').matches?0:this.time)+o.userData.phase;
      o.position.x=((t*(i===2?5:1)+6)%12)-6;o.position.y=3.7+.55*Math.sin(t*(1+i/3));o.rotation.z=i===2?-.35:t;
    } else if (o.userData.homeRotor) { if(!matchMedia('(prefers-reduced-motion: reduce)').matches)o.rotation.z-=dt*(o.userData.fast>this.time?5:.8); } else if (o.userData.fieldWheel) { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) o.rotation.z -= dt * .7; } else if (o.userData.storyWheel) o.rotation.z -= dt * .7; else { o.rotation.y += dt * .6; o.scale.setScalar(1.5 + Math.sin(this.time * 1.7 + Number(o.userData.storySparkle)) * .12); } }
    for (const c of this.coins) { c.mesh.rotation.y += dt; c.mesh.position.y = c.y + Math.sin(this.time * 2.8 + c.mesh.position.x) * .12; }
    // 화면 크기는 한 프레임에 한 번만 읽어요. 이름표마다 읽으면 그때마다 페이지 배치를 다시 계산해 태블릿에서 버벅여요.
    const viewW = this.container.clientWidth, viewH = this.container.clientHeight;
    const phone = viewW <= 600 || viewH <= 500;
    const reserved: {x:number;top:number;bottom:number;width:number}[] = [];
    const placeLabel = (label: HTMLElement, v: T.Vector3, hidden: boolean) => {
      if (label.hidden !== hidden) label.hidden = hidden;
      if (hidden) return;
      const transform = `translate(-50%, -100%) translate(${Math.round((v.x * .5 + .5) * viewW)}px, ${Math.round((-v.y * .5 + .5) * viewH)}px)`;
      if (label.style.transform !== transform) label.style.transform = transform;
    };
    for (const marker of this.activityMarkers) placeLabel(marker.label, this.tempProjection.copy(marker.at).project(this.camera), false);
    for (const star of this.stars) {
      star.mesh.rotation.y += dt * 1.9; star.mesh.position.y = star.y + Math.sin(this.time * 3 + star.id) * .16;
      const v = this.tempProjection.set(star.mesh.position.x, 2, star.mesh.position.z).project(this.camera);
      placeLabel(star.label, v, !this.active || !star.mesh.visible || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.1);
    }
    let near: Entity | undefined, distance = 2.8;
    // 나무는 조금 멀게 쳐서, 빛씨앗·몬스터처럼 할 일이 옆에 있으면 그쪽을 먼저 보여 줘요.
    const reach=(e:Entity)=>this.inHomestead&&e.id==='homeExit'&&atHomeExit(p.x,p.z)?-1:Math.hypot(p.x-e.x,p.z-e.z)+(e.id.startsWith('tree')?1.2:0);
    for(const e of this.entities){const d=reach(e);if(e.mesh.visible&&d<distance){near=e;distance=d;}}
    for (const e of this.entities) {
      if (e.id.startsWith('monster')&&!(this.skillRuntime.active('shield',this.time)&&Math.hypot(e.x-p.x,e.z-p.z)<6)) this.wander(e, p, dt);
      if (e.mesh.userData.combatMonster) { const previous = e.mesh.userData.previousMonsterPosition as {x:number;z:number} | undefined; const moving = !!previous && Math.hypot(previous.x-e.x,previous.z-e.z)>.002; e.mesh.userData.previousMonsterPosition={x:e.x,z:e.z}; for(const detail of e.mesh.userData.monsterDetails as T.Object3D[])detail.visible=!this.lowQuality; animateMonster(e.mesh, this.time + e.x, dt, matchMedia('(prefers-reduced-motion: reduce)').matches, 'idle', moving); }
      if (e.id.startsWith('tree') && e.mesh.userData.shakeUntil > this.time) e.mesh.rotation.z = Math.sin(this.time * 55) * .08; else if (e.id.startsWith('tree')) e.mesh.rotation.z = 0;
      if (e.mesh.userData.magicGate) { e.mesh.rotation.y = Math.sin(this.time * .45 + e.x) * .045; e.mesh.traverse(o => {
        if (o.userData.sparkle) { o.rotation.y += dt * 2.4; o.rotation.z += dt * 1.2; }
        if (o.userData.gateRing) o.rotation.z += dt * Number(o.userData.gateRing);
        if (o.userData.gateHalo) { o.rotation.z += dt * .65; const pulse = 1 + Math.sin(this.time * 2.2) * .055; o.scale.setScalar(pulse); }
        if (o.userData.gatePulse) { const pulse = 1 + (Math.sin(this.time * 1.8) + 1) * .08; o.scale.setScalar(pulse); (o as T.Mesh).material && (((o as T.Mesh).material as T.MeshBasicMaterial).opacity = .14 + (Math.sin(this.time * 1.8) + 1) * .06); }
        if (o.userData.gateBeam) { o.rotation.y += dt * .3; (o as T.Mesh).material && (((o as T.Mesh).material as T.MeshBasicMaterial).opacity = .09 + (Math.sin(this.time * 2.5) + 1) * .035); }
        if (o.userData.gateOrb) { o.userData.gateAngle += dt * o.userData.gateSpeed; o.position.x = Math.cos(o.userData.gateAngle) * o.userData.gateRadius; o.position.z = Math.sin(o.userData.gateAngle) * .48; o.position.y = o.userData.gateBaseY + Math.sin(this.time * 2.1 + o.userData.gateAngle) * .16; }
      }); }
      const d = Math.hypot(p.x - e.x, p.z - e.z), r = reach(e); if (e.mesh.visible && r < distance) { near = e; distance = r; }
      const v = this.tempProjection.set(e.x, e.id.startsWith('monster') ? 2 : 2.75, e.z).project(this.camera);
      placeLabel(e.label, v, e.id==='championStatue'||e.id.startsWith('homeObject')&&e!==near || !!this.storyActivityFocus || !this.active || !showEntityLabel(e.id,near?.id??null,e.mesh.visible) || Math.abs(v.x)>1.15 || Math.abs(v.y)>1.1);
      if (phone && !e.label.hidden) {
        const bottom = (.5 - v.y * .5) * viewH;
        reserved.push({x:(.5 + v.x * .5) * viewW, top:bottom - 40, bottom, width:170});
      }
      const isNear = d < 2.8; if (e.label.classList.contains('near') !== isNear) e.label.classList.toggle('near', isNear);
    }
    if (!this.storyActivityFocus && (near?.id ?? null) !== this.selectedId) {
      this.entities.find(e => e.id === this.selectedId)?.label.classList.remove('is-target');
      near?.label.classList.add('is-target');
      this.selectedId = near?.id ?? null; this.onNear(near?.name ?? null, near?.id ?? null);
    }
    for (const butterfly of this.butterflies) { butterfly.position.y += Math.sin(this.time * 4 + butterfly.position.x) * .0015; butterfly.rotation.y += dt * .7; }
    if(this.inHomestead)this.homeVisitors.forEach(v=>v.entity.label.hidden=v.entity.id!==this.selectedId||!v.entity.mesh.visible);
    this.animateAttack(dt);
    for (const o of this.rideAnimated) {
      if (o.userData.rideWing) o.rotation.z = Number(o.userData.rideWing) * (-.72 + Math.sin(this.time * 7) * .18);
      if (o.userData.ridePropeller) o.rotation.z += dt * 11;
      if (o.userData.rideGlow) { o.rotation.z += dt * .9; o.userData.baseScale ??= o.scale.clone(); o.scale.copy(o.userData.baseScale as T.Vector3).multiplyScalar(1 + Math.sin(this.time * 3.5) * .09); } // 원래 크기를 기준으로 반짝여요(작은 별가루가 커다란 공이 되지 않게)
    }
    if (this.petModel) for (const o of this.petAnimated) {
      const rest = o.userData.restRotation as T.Euler, sleeping = !this.petMotion && (this.petReaction === 'sleep' || this.petIdle > 12);
      if (o.userData.petCharm) { o.rotation.y += dt * 3; const pulse = 1 + Math.sin(this.time * 6) * .12; o.userData.baseScale ??= o.scale.clone(); o.scale.copy(o.userData.baseScale as T.Vector3).multiplyScalar(pulse); }
      if (o.userData.petWing) o.rotation.z = rest.z + Number(o.userData.petWing) * (sleeping || this.petIdle > 5 ? .06 : Math.sin(this.time * 9) * .2);
      if (o.userData.petEar) o.rotation.z = rest.z + Math.sin(this.time * (this.petIndex === 1 ? 3.6 : 2) + Number(o.userData.petEar)) * (sleeping ? .015 : .06);
      if (o.userData.petTail) o.rotation.y = rest.y + Math.sin(this.time * (this.petIndex === 16 || this.petReaction === 'happy' ? 13 : 4.6)) * (sleeping ? .03 : .4);
      if (o.userData.petPaw) o.rotation.x = rest.x + (this.petMotion ? Math.sin(this.time * 12 + Number(o.userData.petPaw) * Math.PI / 2) * .3 : 0);
      if (o.userData.petEye) { const scale = o.userData.restScale as T.Vector3; o.scale.y = scale.y * (sleeping || Math.sin(this.time * 1.7) > .995 ? .13 : 1); }
    }
    const reducedSkyward=matchMedia('(prefers-reduced-motion: reduce)').matches;
    animateSkywardTree(this.player,this.time,this.walkBlend>.05,reducedSkyward);
    if(this.petModel&&this.petIndex>=21)animateSkywardTree(this.petModel,this.time,this.petMotion,reducedSkyward);
    updateEquipmentEffects(this.player,this.time,this.lowQuality,reducedSkyward,this.walkBlend);
    const ppoAura=this.player.userData.ppoAura as T.Group|undefined;if(ppoAura)animatePpojjakiAura(ppoAura,this.time,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches);
    const heroAura = this.player.userData.heroPetAura as T.Group | undefined;
    if (heroAura) {
      heroAura.rotation.y += dt * 1.35;
      heroAura.traverse(o => {
        if (o.userData.heroAuraRing) { o.rotation.z += dt * .55 * Number(o.userData.heroAuraRing); const pulse = 1 + Math.sin(this.time * 3.4 + Number(o.userData.heroAuraRing)) * .07; o.scale.setScalar(pulse); }
        if (o.userData.heroAuraSparkle !== undefined) { const i = Number(o.userData.heroAuraSparkle); o.position.y = .55 + (i % 3) * .3 + Math.sin(this.time * 3.2 + i) * .09; o.rotation.y += dt * 2.4; }
      });
    }
    if (this.player.userData.sparkles) this.player.userData.sparkles.rotation.y += dt;
    for (let i = this.particles.length - 1; i >= 0; i--) { const q = this.particles[i]; q.life -= dt; q.v.y -= dt * 5; q.mesh.position.addScaledVector(q.v, dt); q.mesh.scale.setScalar(Math.max(0, q.life)); if (q.life <= 0) { this.scene.remove(q.mesh); this.particles.splice(i, 1); } }
    const target = this.storyActivityFocus ?? (this.active ? p : this.cameraTarget.set(0, 0, -1)); this.follow.lerp(target, 1 - Math.exp(-dt * (this.storyActivityFocus ? 8 : 6))); if (this.active && !this.storyActivityFocus && (this.occlusionTick++ & 7) === 0) this.updateOcclusion();
    this.camera.position.copy(this.follow).add(this.storyActivityFocus ? this.cameraTarget.set(0, 13, 16) : this.inRoom || this.inAcademy ? ROOM_CAMERA_OFFSET : CAMERA_OFFSET); this.camera.lookAt(this.follow); this.updateGuide();
    if (phone && !this.guideElement.hidden) {
      const y = this.phoneGuideY(viewW,viewH);
      reserved.push({x:viewW/2, top:y-25, bottom:y+25, width:166});
    }
    this.championStatue?.update(this.time,p,this.camera,this.container.clientWidth,this.container.clientHeight,this.isPublicPlaza,combatReduced);this.plazaVisual.update(dt,this.camera,this.player,this.isPublicPlaza||this.isPublicMarket||this.isPublicForest||this.partyScene,this.active&&!this.storyActivityFocus,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches,reserved,this.tier);this.storybook.update(this.time,p,this.petModel?.position??null,this.shadowFloor);this.christmas?.update(this.time,p);updatePlanetaryScenery(this.planetVisual,this.time,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches);updatePlanetaryScenery(this.astralGateway,this.time,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches); this.shakeLife = Math.max(0, this.shakeLife - dt); if (this.shakeLife > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const strength = (this.lowQuality ? .025 : .065) * this.shakeLife / .12; this.camera.position.x += Math.sin(this.time*137)*strength; this.camera.position.y += Math.cos(this.time*109)*strength*.6; } this.combatVfx?.update(dt);
    // Keep simulation and input on every animation tick.
    const now = performance.now(), period = 1000 / graphics[this.tier].fps;
    if (now + .7 >= this.nextPaint) {
      this.nextPaint = (now - this.nextPaint > period ? now : this.nextPaint) + period;
      setWatercolorTime(this.lowQuality || combatReduced ? 0 : this.time);
      this.syncSunShadow();
      this.renderer.render(this.scene, this.camera);
    }
  }
  private phoneGuideY(width:number,height:number) {
    return width > height ? 68 : Math.min(height - 155, height * .65);
  }
  private updateGuide() {
    const target = this.guideTarget;
    if (!target || !target.object.visible) { if (target) this.clearGuide(); return; }
    target.object.getWorldPosition(this.tempWorld);
    const distance = Math.hypot(this.player.position.x - this.tempWorld.x, this.player.position.z - this.tempWorld.z);
    if (distance < target.arrivalDistance) { this.clearGuide(); return; }
    const projected = this.tempProjection.copy(this.tempWorld).project(this.camera), width = this.container.clientWidth, height = this.container.clientHeight;
    const rawX = (projected.x * .5 + .5) * width, rawY = (-projected.y * .5 + .5) * height;
    const inset=Math.min(124,width/2); let x=Math.min(width-inset,Math.max(inset,rawX));
    let y=Math.min(height-170,Math.max(106,rawY));
    if(x<350&&y<340)y=Math.min(350,height-170);
    if (width <= 600 || height <= 500) { x = width / 2; y = this.phoneGuideY(width,height); }
    const angle = Math.atan2(rawY - height / 2, rawX - width / 2) * 180 / Math.PI;
    this.guideElement.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    (this.guideElement.querySelector('span') as HTMLElement).style.transform = `rotate(${angle}deg)`;
    this.guideElement.querySelector('small')!.textContent = `${Math.ceil(distance)}m 앞`;
  }
}

const PLAZA_EMOTE_MOTION: Record<PlazaEmote, CharacterEmoteKind> = { wave: 'wave', heart: 'heart', cheer: 'cheer', play: 'dance' };

export class AvatarPreview {
  private static salonCache=new Map<string,string>();
  private static shadowTex: T.Texture | null = null;
  /** 가운데는 진하고 가장자리는 부드럽게 사라지는 바닥 그림자 그림. */
  private static shadowTexture() {
    if (AvatarPreview.shadowTex) return AvatarPreview.shadowTex;
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!;
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(60,40,30,.9)'); g.addColorStop(.55, 'rgba(60,40,30,.45)'); g.addColorStop(1, 'rgba(60,40,30,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return AvatarPreview.shadowTex = new T.CanvasTexture(c);
  }
  private shadowDisc: T.Mesh;
  private emote: CharacterEmote | null = null; private emoteStartedAt = 0; private greetedModel: T.Group | null = null;
  private portraitMode=false;
  private scene = new T.Scene(); private camera = new T.PerspectiveCamera(30, 1, .1, 20); private renderer: T.WebGLRenderer; private envArt: { texture: T.Texture; dispose: () => void } | null = null; private model = new T.Group(); private resizeObserver: ResizeObserver; private animationFrame = 0; private lastFrame = 0; private drawWidth = 0; private drawHeight = 0;
  constructor(private element: HTMLElement,private lowQuality=false) {
    this.renderer = new T.WebGLRenderer({ alpha: true, antialias: true }); this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.lowQuality?1:1.5)); this.renderer.setClearColor(0x000000, 0); this.renderer.toneMapping = T.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.32; element.append(this.renderer.domElement); this.scene.add(new T.HemisphereLight(0xeef7ff, 0x82a570, 1.85)); const light = new T.DirectionalLight(0xffe8bf, 2.85); light.position.set(-3, 4, 5); this.scene.add(light);
    if (!this.lowQuality) { this.envArt = makeStorybookEnv(this.renderer); this.scene.environment = this.envArt?.texture ?? null; this.scene.environmentIntensity = .35; const rim = new T.DirectionalLight(0xffd782, 1.65); rim.position.set(4, 2.4, -4); this.scene.add(rim); }
    this.shadowDisc = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ map: AvatarPreview.shadowTexture(), transparent: true, depthWrite: false, opacity: .55 })); this.shadowDisc.rotation.x = -Math.PI / 2; this.shadowDisc.position.y = .012; this.shadowDisc.visible = false; this.shadowDisc.renderOrder = -1; this.scene.add(this.shadowDisc); this.camera.position.set(2.2, 1.9, 5.8); this.camera.lookAt(0, 1.1, 0);
    this.resizeObserver = new ResizeObserver(() => this.draw()); this.resizeObserver.observe(element); this.animate(performance.now());
  }
  private replaceModel(model: T.Group, camera: [number, number, number], lookY: number, fit = false) {
    this.scene.remove(this.model); disposeSalonMaterials(this.model);disposePpojjakiAssets(this.model);this.model.traverse(x => { if (x instanceof T.Mesh && !sharedGeometries.has(x.geometry)&&!x.geometry.userData.sharedSalonAsset&&!x.geometry.userData.ppoDisposed) x.geometry.dispose(); }); this.model = model; updateEquipmentEffects(model,0,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches); this.model.rotation.y = -.18;
    this.camera.position.set(...camera); this.camera.lookAt(0, lookY, 0);
    if (fit) this.fitCamera(new T.Vector3(...camera).sub(new T.Vector3(0, lookY, 0)).normalize());
    this.scene.add(this.model);
    const isAvatar = model.userData.previewKind === 'avatar';
    this.shadowDisc.visible = isAvatar && !this.portraitMode; this.shadowDisc.scale.setScalar(.82);
    this.emote = null;
    this.draw();
  }
  /** 키가 큰 펫·탈것도 머리끝이 잘리지 않도록 모델 크기에 맞춰 카메라 거리를 정해요. */
  private fitCamera(direction: T.Vector3) {
    this.model.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(this.model), center = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3());
    const aspect = Math.max(.6, (this.element.clientWidth || 1) / (this.element.clientHeight || 1)), vertical = T.MathUtils.degToRad(this.camera.fov) / 2, horizontal = Math.atan(Math.tan(vertical) * aspect);
    const across = Math.max(size.x, size.z), distance = Math.max(size.y / 2 / Math.tan(vertical), across / 2 / Math.tan(horizontal)) * 1.12 + across / 2;
    this.camera.position.copy(center).addScaledVector(direction, distance); this.camera.lookAt(center);
  }
  show(c: number, o: number, w: number, ol = 0, wl = 0, hairstyle = 0, face = 0) { const model = makeCharacter(c, o, w, ol, wl, hairstyle, face); model.userData.previewKind = 'avatar'; this.replaceModel(model, [2.2, 1.9, 5.8], 1.1, true); }
  /** Character creation shows appearance only, with no equipment obscuring the face or silhouette. */
  showCharacter(c: number) { const model=makeCharacter(c,0,-1,0,0,CHARACTERS[c].style);model.userData.previewKind='avatar';this.replaceModel(model,[.65,1.6,5.4],1.05,true);this.emote={kind:'wave',elapsed:-.15}; }
  showSalon(c: number, o: number, hairstyle: number, face: number) {
    const model = makeCharacter(c, o, 0, 0, 0, hairstyle, face);
    // A salon mirror redraws on selection and resize; idle GPU work delays input on small devices.
    model.userData.staticSalonPreview = true;
    (model.userData.weapon as T.Group | undefined)?.removeFromParent();
    this.replaceModel(model, [0, 1.64, 3.45], 1.5);
  }
  salonPortrait(c: number, o: number, hairstyle: number, face: number): string {
    const key=[c,o,hairstyle,face].join(':'),cache=AvatarPreview.salonCache,cached=cache.get(key);if(cached)return cached;
    const ratio=this.renderer.getPixelRatio();this.portraitMode=true;this.renderer.setPixelRatio(1);
    try{this.showSalon(c,o,hairstyle,face);const image=this.renderer.domElement.toDataURL('image/png');if(cache.size>=96){const first=cache.keys().next().value;if(first!==undefined)cache.delete(first);}cache.set(key,image);return image;}
    finally{this.portraitMode=false;this.renderer.setPixelRatio(ratio);this.drawWidth=this.drawHeight=0;}
  }
  showPet(id: number) { const model = makePet(id); model.position.set(0, PETS[id].flying ? -.18 : .08, 0); model.scale.setScalar(id === 10 ? 1.48 : id === HERO_BREAD_PET_ID ? 1.6 : id >= 12 ? 1.55 : 1.72); model.userData.previewKind = 'pet'; model.userData.previewPetId=id; this.replaceModel(model, [2.1, 1.35, 4.15], id === 10 ? .68 : .62, true); }
  showRide(id: number, c: number, o: number, w: number, ol = 0, wl = 0, hairstyle = 0, face = 0) { const model = makeCharacter(c, o, w, ol, wl, hairstyle, face), body = model.userData.body as T.Group; body.position.y = riderHeight(id); model.add(makeRide(id)); model.userData.previewKind = 'ride'; this.replaceModel(model, [3.4, 2.35, 7.7], 1.15, true); }
  private draw() { const w = this.portraitMode?144:this.element.clientWidth, h = this.portraitMode?160:this.element.clientHeight; if (!w || !h) return; if (w !== this.drawWidth || h !== this.drawHeight) { this.drawWidth = w; this.drawHeight = h; this.renderer.setSize(w, h,!this.portraitMode); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); } this.renderer.render(this.scene, this.camera); }
  private animate = (time: number) => { this.animationFrame = requestAnimationFrame(this.animate); if (time - this.lastFrame < 33 || document.hidden || !this.element.isConnected || this.model.userData.staticSalonPreview) return; this.lastFrame = time; updateEquipmentEffects(this.model,time*.001,this.lowQuality,matchMedia('(prefers-reduced-motion: reduce)').matches); animateSkywardTree(this.model,time*.001,this.model.userData.previewKind==='ride'||this.model.userData.previewPetId>=21,matchMedia('(prefers-reduced-motion: reduce)').matches); if(this.model.userData.previewPetId===PPOJJAK_PET_ID)animatePpojjakiPet(this.model,time*.001,false,false,matchMedia('(prefers-reduced-motion: reduce)').matches); this.model.rotation.y = -.18 + Math.sin(time * .0007) * .16; const body = this.model.userData.body as T.Group | undefined; if (body && !(this.model.userData.previewKind === 'avatar' && animatePreviewAvatar(this.model, time * .001, matchMedia('(prefers-reduced-motion: reduce)').matches, this.advancePreviewEmote(time)))) { body.userData.baseY ??= body.position.y; body.position.y = (body.userData.baseY as number) + Math.sin(time * .003) * .035; } const sparkles = this.model.userData.sparkles as T.Group | undefined; if (sparkles) sparkles.rotation.y += .025; this.model.traverse(o => { if (o.userData.petCharm) { o.rotation.y += .06; o.userData.baseScale ??= o.scale.clone(); o.scale.copy(o.userData.baseScale as T.Vector3).multiplyScalar(1 + Math.sin(time * .006) * .12); } if (o.userData.petWing) o.rotation.z = Number(o.userData.petWing) * (.4 + Math.sin(time * .011) * .14); if (o.userData.rideWing) o.rotation.z = Number(o.userData.rideWing) * (-.72 + Math.sin(time * .009) * .14); if (o.userData.ridePropeller) o.rotation.z += .18; if (o.userData.rideGlow) o.rotation.z += .025; }); this.syncShadow(); this.draw(); };
  private advancePreviewEmote(time: number) {
    const e = this.emote; if (!e) return null;
    if (this.emoteStartedAt === 0 || e.elapsed < 0) { this.emoteStartedAt = time; e.elapsed = 0; }
    e.elapsed = (time - this.emoteStartedAt) * .001;
    if (e.elapsed >= (e.duration ?? EMOTE_DURATION[e.kind])) { this.emote = null; this.emoteStartedAt = 0; return null; }
    return e;
  }
  /** 캐릭터가 점프하거나 숨 쉬는 높이에 맞춰 바닥 그림자 크기·농도를 바꿔요. */
  private syncShadow() { if (!this.shadowDisc.visible) return; const body = this.model.userData.body as T.Group | undefined, lift = Math.max(0, (body?.position.y ?? 0) - (Number(body?.userData.baseY) || 0)); this.shadowDisc.scale.setScalar(.82 * (1 - Math.min(.3, lift * .8))); (this.shadowDisc.material as T.MeshBasicMaterial).opacity = .55 * (1 - Math.min(.45, lift * 1.2)); }
  dispose() { cancelAnimationFrame(this.animationFrame); this.resizeObserver.disconnect(); disposeSalonMaterials(this.model);disposePpojjakiAssets(this.model);this.model.traverse(x => { if (x instanceof T.Mesh && !sharedGeometries.has(x.geometry)&&!x.geometry.userData.sharedSalonAsset&&!x.geometry.userData.ppoDisposed) x.geometry.dispose(); }); this.envArt?.dispose(); this.envArt = null; this.renderer.dispose(); this.renderer.forceContextLoss(); this.renderer.domElement.remove(); } // 미리보기를 자주 바꿔도 WebGL 창이 쌓여 게임 화면이 꺼지지 않도록 바로 돌려줘요.
}

/** Render the four selection portraits from the same 3D character models using one temporary WebGL context. */
export function characterPortraits(): string[] {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(144, 144, false);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.36;
    const scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xffffff, 0xa6ba93, 3));
    const light = new T.DirectionalLight(0xffedcd, 3); light.position.set(-3, 4, 5); scene.add(light);
    const camera = new T.PerspectiveCamera(30, 1, .1, 20);
    camera.position.set(.1,1.84,3.7);camera.lookAt(0,1.8,0); // 인형 머리(머리카락 끝까지)가 카드 안에 다 들어오게
    return CHARACTERS.map((character, index) => {
      const model = makeCharacter(index, 0, -1, 0, 0, character.style);
      model.rotation.y = -.2;
      scene.add(model); renderer.render(scene, camera);
      const image = renderer.domElement.toDataURL('image/png');
      scene.remove(model);
      disposeSalonMaterials(model);disposePpojjakiAssets(model);model.traverse(o => { if (o instanceof T.Mesh && !sharedGeometries.has(o.geometry)&&!o.geometry.userData.sharedSalonAsset&&!o.geometry.userData.ppoDisposed) o.geometry.dispose(); });
      return image;
    });
  } finally { renderer.dispose(); renderer.forceContextLoss(); }
}
