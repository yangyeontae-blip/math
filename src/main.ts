import {book,album,paintBox} from './home-book';
import {leaveHome,fillPhotos,hopRoomFurniture,mountHome,mountRoom,photo,repaintHome} from './home-stage';
import {plus,visit,gardenObjects,guests,returnBasket} from './home-plus';
import {CATALOG} from './homestead';
import { graphics, readGraphics, recommendGraphics, writeGraphics } from './graphics';
import {claimIntro, classic, readLook, quietBackground, type Look} from './look';
import {maybePlayIntro, playIntro, mountIntroReplay, setIntroParticleScale} from './intro-cinematic';
import './watercolor.css';
import {showBank} from './bank-view';
import {showCalendar} from './calendar-view';
import {dayChip,dayParts,WEEKDAY_NAMES,isSchoolDay,restReason,kstDay} from './school-days';
import {mountNewspaper} from './forest-newspaper';
import {townNewsHtml} from './town-news';
import {showStockMarket} from './stock-market-view';
// 2026-12-14 금융의 숲은 문을 닫았어요(선생님 지시). 저장의 finSoc 기록은 rules.ts에서 그대로 읽고 지키지만 화면에는 열지 않아요.
import { christmasActive } from './christmas-event';
import './christmas-event.css';
import './calendar.css';
import './design-tokens.css';
// 버튼·탭용 주아체(OFL). 제목·본문·손글씨는 cozy-ui.css에서 역할별로 적용해요.
import {uiIcon, uiLabel, decorateUiIcons} from './ui-icons';
import {dawnItem,dawnShopBanner,dawnShopOrder,DAWN_START} from './dawn-collection';
import './dawn-collection.css';
import './home-address.css';
import {itemIcon} from './item-icons';
import {itemSlotAttributes,itemSlotArt,itemCardMeta,itemComparison} from './item-presentation';
import './item-icons.css';
const skywardShopOrder=(kind:Parameters<typeof dawnItem>[0],id:number,ids:number[])=>dawnShopOrder(kind,id,oldSkywardShopOrder(kind,id,ids));
import {mountGraphicsRecovery} from './graphics-recovery';
import {showBerryMachine} from './berry-machine';
import './potion-workshop.css';
import {showPotionWorkshop} from './potion-workshop-view';
import './math-forest-entry.css';
import './market-skin.css';
import './mobile-hud.css';
import './map-bag-skin.css';
import {mathForestEntryHtml} from './math-forest-entry';
import {plazaGuideHtml} from './plaza-guide-view';
import {shopStreetHtml} from './shop-street-view';
import {forestStageHtml} from './forest-stage-view';
import {WORKSHOP_ONLY_POTIONS,SHOP_LIMITED_POTIONS,SHOP_BOOST_DAILY_LIMIT,shopBoostRemaining,ingredientDropText} from './potion-workshop';
import {mountCommunity} from './community';
import {mountAdventureAccount} from './account-view';
import {openClassAccounts} from './class-accounts-view';
import {mountHall} from './hall-controller';
import { openSealedFile, sealReport } from './save-seal';
import { packSaveFile, openSaveFile, looksSealed, keepBeforeImport, flushPendingBumps, type OpenResult } from './save-file';
const SEAL_WARNING = '이 기기의 모험 기록이 게임 밖에서 크게 바뀐 흔적이 있어요. 명예의 전당 기록은 선생님이 확인할 수 있어요.';
const SEAL_FILE_WARNING = '이 저장 파일은 내려받은 뒤 내용이 바뀌었어요. 불러올 수는 있지만, 명예의 전당 기록은 선생님이 확인할 수 있어요.';
import {mountChampion} from './champion-controller';
import {mountForestParty} from './forest-party-controller';
import {operatorCheckpoint} from './operator-checkpoint';
import {operatorAccess} from './operator-access';
import {grantMathQuestionXp} from './rules';
import {renderCharacterStats} from './character-stats';
import {mountDisplayControls,storageLocation} from './display-controls';
import {addressStartHtml,currentAddress,moveBypassed,moveScreenHtml,setMoveBypass,type AddressInfo} from './home-address';
import {activeTitle as selectedNameplate,renderTitle,selectTitle,titleBonus,initSeenTitles,unseenUnlockedTitles} from './titles';
let titleSeenReady=false;
import {titleBag} from './title-view';
import {skywardItem,skywardShopBanner,skywardShopOrder as oldSkywardShopOrder,SKYWARD_WEAPON_START,SKYWARD_OUTFIT_START,SKYWARD_PET_START,SKYWARD_RIDE_START} from './skyward-collection';
import './skyward-collection.css';
import {mountAstralStudy} from './astral-study-controller';
import {ASTRAL_FORESTS} from './astral-study';
import './plaza.css';
import {mountPlaza} from './plaza-controller';
import {mountTrade,setTradeRefused,tradeRefused,tradeAvailable} from './trade-view';
import {mountTradeDialog} from './trade-dialog';
import {showFishing} from './fishing-view';
import {showFishMerchant,type MerchantHooks} from './fish-merchant-view';
import {showFarmShop} from './farm-shop-view';
import {showFarm} from './farm-view';
import {farmBadge, farmDay} from './farm';
import {fetchMarketQuote} from './market-client';
import {scholarBonus} from './scholar-perks';
import {showDonation,loadDonationTotal} from './donation-view';
import {goalsReached} from './donation';
import { type SkillId, careerMathTrialView } from './academy';
import { mountPotionChip } from './potion-chip';
import './potion-chip.css';
import { mountCareer } from './career-controller';
import './world-four.css';
import {WORLD_TWO_NAME,WORLD_THREE_NAME,WORLD_TWO_REGIONS,worldTwoEquipmentSource,worldTwoEquipment} from './world-two';
import { huntingPower, PPOJJAK_PET_ID } from './rules';
import {decorateItemCatalog,type CatalogEntry} from './item-rarity';
import './item-rarity.css';
import './academy.css';
import { SafeSaveStore } from './save-storage';
import { readLearningRecords, recordResolution, resetLearningRecords } from './learning-records';
import { ConceptPractice, conceptLabel } from './concept-practice';
import './save-status.css';
import { showFeedback } from './feedback-view';
import { homeRecommendation } from './home-guidance';
import { showHomeEditor } from './home-editor';
import { HintProgress, earlyCalculationHint } from './battle-hints';
import './world-map.css';
import { worldMap } from './world-map';
import { adventureFocus, HUB_DESTINATIONS, savedGardenPosition, MenuHistory } from './navigation';
import './salon.css';
import { VILLAGE_NOTICES, noticeListHtml, noticeDetailHtml, noticePosterHtml, noticeMoreHtml, unseenPosterNotice, readSeenNotices, markNoticeSeen, sortedNotices } from './notices';
import { showNoticePrompt, markNoticesRead } from './notice-prompt';
import './notice-prompt.css';
import './notices.css';
import { showHomestead, showHomeRequests, homeHeading, type HomeHooks } from './homestead-view';
import { HOME_ITEMS, HOME_REQUESTS } from './homestead';
import { HOME_VISITORS, pickVisitorLine } from './home-experience';
import { showDiscoveryMap, showDiscovery } from './discovery-view';
import { syncDiscoveries, discoveryHere, discoveryId } from './exploration';
import { FIELD_INFO, fieldHere, type FieldForest } from './forest-activities';
import { showForestWork } from './forest-activity-view';
import './forest-trail.css';
import { trailHere, trailPair, trailGoal, collectTrailSeed, moveTrailBundle, lightTrailLamp } from './forest-trail';
import './style.css';
import './item-equipment.css';
import { NEUTRAL_TITLE, titleLeaksAnswer } from './leak-guard';
import './garden.css';
import { questionVisualHtml } from './curriculum-visual';
import { curriculumActivityHtml } from './curriculum-activity';
import { mathTextHtml } from './math-format';
import { VILLAGE_THEMES, villageThemeId } from './villages';
import { dailyMissions, DAILY_STAMPS, DAILY_ALL_CLEAR_BONUS, claimDaily, dailyReady, dailyStampsShown, ensureDaily, recordDaily } from './daily';
import type { World, AvatarPreview, GuideKind, makeCharacter as MakeCharacter } from './world';
import { formatScaled, operationsForGrade, battleMode, type CurriculumMistake, newSave, validateSave, CHARACTERS, MONSTERS, OUTFITS, PETS, POTIONS, RIDES, WEAPONS, HAIRSTYLES, FACES, WEAPON_UPGRADES, OUTFIT_UPGRADES, ROOM_GRID_COLUMNS, ROOM_GRID_ROWS, HERO_BREAD_PET_ID, Encounter, grantReward, rewardFor, battleRewardReason, careerTrialCounts, potionEffects, buy, upgrade, buyRide, dismount, buyPet, unequipPet, buyLook, NICKNAME_CHANGE_PRICE, quoteNicknameChange, changeNickname, buyPotion, usePotion, applyTeacherCode, collectBerry, finishHunt, fellTree, treeDamage, canEnter, monsterBattleRounds, recordWrongAnswer, recordCorrectAnswer, STAGE_STORIES, journeyFor, multiplicationUsesStory, startMultiplicationFinal, answerMultiplicationFinal, questionAnswerText, curriculumUnitComplete, canStartCurriculumMission, recordCurriculumAttempt, completeCurriculumMission, curriculumGraduationAvailable, claimCurriculumGraduation, addRoomFurniture, removeRoomFurniture, placeRoomFurniture, roomFurniturePosition, defaultRoomFurniturePosition, OPERATIONS, NEW_CURRICULUM_UNITS, OPERATION_INFO, PRACTICE_TIER_NAMES, type CurriculumUnitId, type NewCurriculumUnitId, type ForestKind, type Operation, type PracticeTier, type SchoolGrade, practiceQuestion, type Save } from './rules';
import { gradeRegions, gradeMissions, generateGradeQuestion, type GradeRegion } from './grade-content';
import { STAGES, stageMonsters, stageBerries, berryValue, clearBonus } from './stages';
import { Sound } from './audio';
import { ambienceDelay, ambienceEnabled, ambienceLabel, applyAmbience, currentAmbience, lineContext, randomizeAmbience, setAmbience, withRealWeather } from './ambience';
import { WEATHER_REGION_NAMES, fetchRealWeather, latestRealWeather, realWeatherText, setWeatherRegion, weatherRegion } from './weather-client';
import { RESCUES, FLOWERS, gardenOf, rescueSheep, plantFlower } from './garden';
import { EXPEDITION_TITLES, expeditionBerryReward, expeditionLayout, expeditionUnlocked, expeditionPreparation, startExpedition, collectExpeditionStar, defeatExpeditionMonster, canFinishExpedition, finishExpedition, selectExpeditionTitle } from './expedition';
import { parseLocalRanks, updateLocalRanks } from './ranking';
import { getGlobalPlayerId, loadGlobalRanks, reportGlobalRank, syncGlobalRank, type GlobalRank } from './global-ranking';
import { markBackup, shouldRemindBackup } from './backup';
import { adaptiveEnabled, setAdaptive } from './adaptive';
import { buildReport, reportHtml } from './report';
import { addBossDamage, bossOfWeek, claimBossReward, readBoss, setClassCode, syncBoss, type BossSummary } from './boss';
import { bubbleOpen, closeBubble, greetingFor, showBubble } from './bubble';
import { showPostbox } from './postbox-view';
import { showPostboxHub } from './postbox-hub-view';
import { screenSkin } from './screen-skin';
import './screen-skin.css';
import { postboxRewardToday } from './postbox';
import { speak, speechSupported, stopSpeech, autoReadEnabled, setAutoRead } from './speech';
import { voiceControls } from './speech-controls';
import { STORY_CHAPTERS, startStory, findStoryClue, solveStory, finishStory, storyHere } from './story';
import { activitySpec, newActivity, adjustActivity, activitySolved } from './story-activities';
import { PET_TRICKS, petFriend, strokePet, walkWithPet, type PetReaction } from './pet-care';
import { VILLAGE_PROJECTS, RECOVERY_STEPS, workSpec, designOptions, changeDesign, redesignProject, moveFruit, recommendAdventure, beginProject, projectSpec, adjustProject, finishProject, recoveryQuestions, markRecovered, calculationRecoveryQuestion } from './adventure';
import type { Question } from './rules';
import { j as josa } from './grade-helpers';
import { rematchHunt } from './rules';
import './adventure.css';
import './navigation.css';
import './cozy-ui.css';
import './storybook-ui.css';
import './identity-ui.css';
import './art-fixes.css';
import './battle-skin.css';
import './forest-hud.css';
import './title-banner.css';
import './start-forest.css';
import './phone-hud.css';
import './phone-skin.css';
import './phone-growth.css';
import './hud-art.css';
import './graphics.css';
import './font-system.css';
import './phone-fit.css';
import './storybook-b.css';
import { mountPhoneHud } from './phone-hud';
import { checkForestGraphics, readChoices, rememberChoices } from './start-session';
import { frameHint } from './frame-hint';
import { toolSpec, toolHtml, adjustTool } from './learning-tools';
import { burningBerryMultiplier, burningNow, forestClock, newYearActive, syncBurningClock } from './burning';
import { recordReceipt, receiptBatch, settleReceipts, battleReceipt, type ReceiptItem } from './answer-receipts';
import { mountBurningBanner, burningX2Html, burningX2Text, burningStartLine, burningHelpHtml, newYearForestHtml } from './burning-banner';
import './burning-banner.css';

const CLIENT_BUILD = '2026-12-03.feedback-fixes.1';
document.documentElement.dataset.clientBuild = CLIENT_BUILD;

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const root = $('#game');
const COPYRIGHT_OWNER = '양연태';
const COPYRIGHT_YEAR = 2026;
root.innerHTML = uiLabel(`<div id="world" aria-label="베리숲 3D 마을"></div><div id="hud" hidden>
  <header class="topbar"><div class="player-card"><span class="level-badge" id="level">1</span><div><strong id="nickname"></strong><div class="career-badges"><span id="career-title" class="career-title" aria-label="현재 직업">새싹 모험가</span><span id="guardian-title" class="guardian-title" hidden>뽀짝이의 수호자</span></div><span id="level-milestone" class="level-milestone" hidden></span><div class="xp-track"><div id="xp-fill"></div></div><small id="xp-text"></small><span id="save-status" class="save-status" role="status" aria-live="polite">✓ 저장됨</span></div></div><div class="brand-mini">베리의 숲 <span>모험학교</span></div><div class="top-actions"><span class="wallet"><img class="wallet-berry" src="${import.meta.env.BASE_URL}art/berry-watercolor-160.webp" alt="" width="40" height="40"> <b id="berries">0</b><span>베리</span></span><button id="date-chip" class="icon-button date-chip" type="button" aria-label="달력 열기"><b id="date-chip-day"></b></button><button id="inventory" class="icon-button" aria-label="내 가방">🎒</button><button id="stage-map" class="icon-button" aria-label="지도">🗺</button><button id="settings" class="icon-button" aria-label="설정과 저장">⚙</button></div></header>
  <aside class="quest-card" hidden aria-hidden="true"><button id="quest-toggle" class="quest-toggle" aria-expanded="true" aria-controls="quest-body"><span>🌿 지금 할 일</span><span class="quest-chevron" aria-hidden="true">⌃</span><span class="quest-peek" id="quest-peek"></span></button><div id="quest-body" class="quest-body"><strong id="quest-title">베리숲에 오신 걸 환영해요</strong><div id="quest-list"></div><button id="daily-open" class="text-button codex-open daily-open">📅 오늘의 미션<i class="daily-dot" aria-hidden="true"></i></button><button id="boss-open" class="text-button codex-open">🐉 우리 반 협동 보스</button><button id="codex-open" class="text-button codex-open">📖 모험 도감</button></div></aside>
  <div class="location-pill" aria-label="현재 위치">❋ 베리숲 마을 <span>평화로운 오후</span></div>
  <div class="equipment-card"><span id="weapon-name"></span><small id="weapon-effect"></small></div>
  <div class="controls-help"><kbd>W A S D</kbd> 이동 <kbd>Space</kbd> 점프 <kbd>E</kbd> 대화 <kbd>F</kbd> 휘두르기</div>
  <button id="interact" class="interaction" hidden></button>
  <div id="touch-controls"><div id="joystick" role="group" aria-label="이동 조이스틱"><span id="stick"></span></div><div class="touch-actions"><button id="touch-talk">대화</button><button id="touch-attack" hidden>휘두르기</button><button id="touch-jump">점프 ↟</button></div></div>
</div><div id="start-screen" class="start-layer"></div><dialog id="modal"><div id="modal-content"></div></dialog><div id="toast" role="status" aria-live="polite"></div><input type="file" id="import-file" accept="application/json,.json" hidden>`);

let nearNpcName = '';
const community=mountCommunity({state:()=>state,open:html=>openModal(html),toast});
const career = mountCareer({state:()=>state,world:()=>world,persist,stored:()=>saveStore.status==='saved',refresh,open:(html,cls)=>openModal(html,cls),close:closeModal,toast,enterSchool:enterAcademy,learning:()=>openAdventureBook('learning'),mathForest:openAdventureMap,mathArena:()=>{switchStage(0);openArena();},plaza:()=>switchStage(0),equipmentShop:(kind,id)=>openShop(kind,id),openWorldTwo:html=>{rememberMenu('world2',()=>career.showWorldTwo());openModal(html,'academy-modal');},supplyShop:()=>openPotionShop('recovery')});
const astral = mountAstralStudy({state:()=>state,world:()=>world,persist,stored:()=>saveStore.status!=='error',refresh,open:openModal,close:closeModal,toast,plaza:()=>switchStage(0),host:document.querySelector<HTMLElement>('#hud')!});
let friendAdventure:ReturnType<typeof mountForestParty>|undefined;
const plaza = mountPlaza({trade:m=>tradeDesk.receive(m),tradeWith:peer=>tradeDesk.start(peer),invite:peer=>friendAdventure?.invitePeer(peer),invitation:invite=>friendAdventure?.receiveInvite(invite),inviteStatus:message=>friendAdventure?.inviteStatus(message),state:()=>state,world:()=>world,host:document.querySelector<HTMLElement>('#hud')!});
function renderAcademyBar(){career.render();}
function enterAcademy(){
 if(!state)return;if(state.expedition.active){toast('진행 중인 원정을 마친 뒤 학교에 들러 주세요.');return;}
 if(world.trainingStatus)career.exitTraining();if(world.inHunting)career.exitHunting();
 persist();if(journeyFor(state).stage!==0||world.inRoom||world.inHomestead||world.inMarket||world.inFinanceForest)switchStage(0);
 world.enterAcademy(state);closeModal();refresh();persist();toast('배움의 홀 · 직업과 스킬을 배우고 수련해요.');
}
function leaveAcademy(){if(!state)return;if(world.trainingStatus)career.exitTraining();persist();world.loadStage(state,true);closeModal();refresh();persist();toast('배운 스킬과 함께 숲으로 떠나요.');}
function openAcademyMenu(records=false){records?career.showRecords():career.showSchool();}
function openAcademyLesson(id:SkillId){career.showLesson(id);}
function castAcademySkill(id:SkillId){career.cast(id);}

const todayButton = document.createElement('button'); todayButton.id = 'today-adventure'; todayButton.className = 'adventure-launch';
$('.quest-card').prepend(todayButton); todayButton.onclick = openTodayAdventure;
const villageButton = document.createElement('button'); villageButton.id = 'village-projects'; villageButton.className = 'text-button codex-open'; villageButton.innerHTML = uiLabel('🌷 우리 마을 만들기');
$('#codex-open').before(villageButton); villageButton.onclick = openVillageProjects;
const adventureMenu = document.createElement('button'); adventureMenu.id = 'adventure-menu'; adventureMenu.className = 'secondary wide'; adventureMenu.innerHTML = uiLabel('🧭 지도'); $('.quest-card').append(adventureMenu);
for (const id of ['daily-open', 'codex-open', 'village-projects']) document.getElementById(id)!.hidden = true;
const feedbackButton = document.createElement('button'); feedbackButton.id = 'feedback-open'; feedbackButton.className = 'secondary wide main-feedback'; feedbackButton.innerHTML = uiLabel('✉ 의견 보내기'); $('.quest-card').append(feedbackButton); feedbackButton.onclick = openFeedback;
const trailOpen = document.createElement('button'); trailOpen.id = 'forest-trail-open'; trailOpen.hidden = true; root.append(trailOpen);
trailOpen.onclick = openForestExploration;
function openForestExploration() {
  if (!state) return;
  const allowed = operationsForGrade(state.grade);
  openModal(title('숲마다 다른 현장 탐험', '내 손으로 바꾸는 네 숲') + `<p>각 숲의 1단계에서 세 장소를 차례로 바꿔요. 하던 곳은 저절로 기억돼요.</p><div class="adventure-menu-grid">${allowed.map(forest => {
    const done = forest === 'addition' ? state!.forestTrail.lit.length : state!.forestActivities[forest].done.length;
    const name = forest === 'addition' ? '✦ 빛씨앗 오솔길' : `${FIELD_INFO[forest].icon} ${FIELD_INFO[forest].title}`;
    return `<button data-field-enter="${forest}">${name}<small>${FOREST_INFO[forest].name} · 완성 ${done}/3</small></button>`;
  }).join('')}</div><p class="note">1학년: 덧셈·뺄셈 · 2학년부터 곱셈 · 3학년부터 나눗셈</p><button class="text-button wide" data-close>숲으로 돌아가기</button>`, 'adventure-modal');
  document.querySelectorAll<HTMLButtonElement>('[data-field-enter]').forEach(button => button.onclick = () => {
    if (!state) return; const forest = button.dataset.fieldEnter as ForestKind;
    if (!operationsForGrade(state.grade).includes(forest) || !canEnter(state,1,forest)) return;
    if (state.expedition.active) { toast('진행 중인 별빛 원정을 마친 뒤 현장 탐험을 시작해요.'); return; }
    if (forest === 'addition') {
      openModal(title('덧셈숲 1단계', '✦ 빛씨앗 오솔길') + '<p>흩어진 빛씨앗 두 묶음을 찾아 나무 등불에서 합쳐 보세요. 등불 세 곳을 밝히면 길과 큰 나무에 빛이 돌아와요.</p><button id="trail-go" class="primary wide">빛씨앗 찾으러 가기</button><button class="text-button wide" data-close>돌아가기</button>', 'trail-modal');
      $('#trail-go').onclick = () => { if (!state) return; if (!trailHere(state)) switchStage(1,'addition'); else closeModal(); const goal=trailGoal(state); world.guideTo(goal.guide); toast(goal.label); }; return;
    }
    const info = FIELD_INFO[forest as FieldForest];
    openModal(title(`${FOREST_INFO[forest].name} 1단계`, `${info.icon} ${info.title}`) + `<p>${info.intro}</p><p>시간제한과 실패 손실 없이 이어서 할 수 있어요.</p><button id="field-go" class="primary wide">${info.verb} 하러 가기</button><button class="text-button wide" data-close>돌아가기</button>`, 'trail-modal');
    $('#field-go').onclick = () => { if (!state) return; if (!fieldHere(state) || state.forest !== forest) switchStage(1,forest); else closeModal(); world.guideTo('forestWork'); toast(`${info.title} · 안내를 따라 첫 장소로 걸어가요.`); };
  });
}
const homeMenuButton = document.createElement('button'); homeMenuButton.id='homestead-open'; homeMenuButton.hidden=true;root.append(homeMenuButton);homeMenuButton.onclick=openHomestead;
const discoveryMenuButton = document.createElement('button'); discoveryMenuButton.id='discovery-open'; discoveryMenuButton.hidden=true;root.append(discoveryMenuButton);discoveryMenuButton.onclick=openDiscoveryMap;
adventureMenu.onclick = openNavigation;
const menuHistory = new MenuHistory();
let menuPending = false;
let keepingMenus = false;
function visitFromMenu(travel: () => void, render: () => void) {
  keepingMenus = true;
  try { travel(); } finally { keepingMenus = false; }
  render();
}
function rememberMenu(key: string, render: () => void) { menuHistory.enter(key, render); menuPending = true; }
function previousMenu() { if (!menuHistory.back()) closeModal(); }
function navPage(heading: string, body: string, actions: Record<string, () => void>) {
  if (!menuPending) rememberMenu(`page:${heading}`, () => navPage(heading, body, actions));
  openModal(title('베리의 숲 모험학교', heading) + body + '<div class="nav-close-row"><button class="text-button wide" data-close>게임으로 돌아가기</button></div>', 'navigation-modal');
  // 클릭 이벤트를 넘기지 않아요. openBeauty처럼 첫 인자를 다른 뜻으로 받는 함수가 이벤트를 받으면 창이 열리지 않았어요.
  document.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach(b => b.onclick = () => actions[b.dataset.nav!]?.());
}
const navButton = (id: string, text: string, detail = '') => `<button data-nav="${id}">${text}${detail ? `<small>${detail}</small>` : ''}</button>`;
// 지도와 연태쌤 안내는 순간이동시키지 않고 길만 알려 줘요. 화살표를 따라 걸어가서 그곳의 문·간판에서 직접 들어가요.
// 자동 브라우저 검사 빌드(VITE_BROWSER_TEST=1)에서만 예전처럼 바로 이동해요. 3D로 걷는 과정을 검사가 흉내 낼 수 없어서, 가게·학교 같은 화면 검사를 계속 돌리기 위해서예요. 실제 게임에서는 항상 걸어가요.
const TEST_TRAVEL = import.meta.env.VITE_BROWSER_TEST === '1';
function walkTo(target: GuideKind, place: string, testTravel?: () => void) {
  if (!state) return;
  if (TEST_TRAVEL && testTravel) { testTravel(); return; }
  closeModal();
  if (world.guideTo(target)) { toast(`화살표를 따라 ${place}까지 걸어가요.`); return; }
  const exit: GuideKind | null = world.inRoom ? 'roomExit' : world.inMarket ? 'marketExit' : world.inHunting ? 'huntingExit' : world.inHomestead ? 'homeExit' : world.inAcademy ? 'academyExit' : journeyFor(state).stage > 0 ? 'village' : null;
  if (exit && world.guideTo(exit)) { toast(`${place}에 가려면 먼저 화살표를 따라 나가요.`); return; }
  toast(`${place}은(는) 중앙 광장에서 걸어서 갈 수 있어요.`);
}
const inWorldTwo = () => !!state?.world2.location;
function openNavigation() {
  if (!state) return;
  rememberMenu('map', openNavigation);
  const groupedLinks =
    '<div class="map-organized-groups">' +
      '<section class="map-group-box"><h3 class="map-group-title">🗺 모험과 도전</h3><div class="nav-links">' +
        navButton('today','오늘의 모험') + navButton('daily','오늘의 미션') + navButton('academy','🏛 모험학교 · 스킬 배우기') + navButton('hunting','⚔ 가시덩굴 숲 · 사냥') + navButton('world2','🌌 세계 2 · 별너머 군도') + navButton('world3','🌈 세계 3 · 새벽의 세계수') + navButton('world4','☁️ 세계 4 · 무지개 구름 나라') +
      '</div></section>' +
      '<section class="map-group-box"><h3 class="map-group-title">🤝 광장과 이웃</h3><div class="nav-links">' +
        navButton('guild','🌿 길드 · 친구 모임') + navButton('duel','⚔ 친구 대전') + navButton('hall','🏆 명예의 전당','레벨 랭킹과 베리 부자를 함께 봐요') + navButton('notice','운영자 소식') +
      '</div></section>' +
      '<section class="map-group-box"><h3 class="map-group-title">📒 수첩과 도움말</h3><div class="nav-links">' +
        navButton('book','모험 수첩') + navButton('codex','모험 도감') + navButton('guide','조작 안내') + navButton('feedback','의견 보내기') +
      '</div></section>' +
    '</div>';
  navPage('베리의 숲 모험 지도','<div class="destination-grid">'+HUB_DESTINATIONS.map(d=>`<button class="destination-card" data-nav="${d.id}"><span class="destination-icon" aria-hidden="true">${d.icon}</span><strong>${d.title}</strong><small>${d.id==='home'&&farmBadge(state,burningNow())||d.detail}</small></button>`).join('')+'</div><details class="map-overview"><summary>섬 전체 지도 보기</summary>'+worldMap(state,world.inMarket||world.inFinanceForest,world.inHunting)+'</details>'+groupedLinks,{world2:()=>inWorldTwo()?career.showWorldTwo():walkTo('world2Gate','별너머 군도 문',()=>career.showWorldTwo()),world4:()=>career.showWorldFour(),world3:()=>inWorldTwo()?career.showWorldThree():walkTo('world2Gate','별너머 군도 문',()=>career.showWorldThree()),guild:()=>community.show('guild'),duel:()=>community.show('duel'),hunting:()=>world.inHunting?career.showHunting():walkTo('huntingGate','가시덩굴 숲 입구',()=>career.showHunting()),today:openTodayAdventure,back:closeModal,explore:()=>journeyFor(state!).stage>0?openAdventureMap():walkTo('journey','수학숲 입구',openAdventureMap),home:()=>world.inHomestead?openHomeHub():walkTo('homesteadGate','나의 집 문',openHomeHub),shops:()=>world.inMarket||world.inFinanceForest?openShopStreet():walkTo('shopStreet','상점거리 입구',openShopStreet),school:()=>walkTo('guide','중앙 광장',()=>switchStage(0)),addition:()=>openStageMap('addition'),subtraction:()=>openStageMap('subtraction'),multiplication:()=>openStageMap('multiplication'),division:()=>openStageMap('division'),academy:()=>world.inAcademy?enterAcademy():walkTo('academyGate','모험학교',enterAcademy),hall:()=>hall.show(),notice:openNoticeBoard,book:openAdventureBook,guide:openGuide,daily:openDaily,codex:openNotebook,feedback:openFeedback});
}
function openAdventureMap() {
  if (!state) return;
  rememberMenu('adventure', openAdventureMap);
  navPage('수학숲으로 모험하기', mathForestEntryHtml({event:newYearForestHtml(),level:state.level,grade:state.grade,base:import.meta.env.BASE_URL,links:navButton('subjects',`📚 ${state.grade}학년 단원 지도`) + navButton('stories','✉️ 이야기 의뢰') + navButton('expedition','🌟 별빛 원정','입장 조건 확인 · 진행 중인 원정 이어가기') + navButton('back','← 전체 지도'),forests:operationsForGrade(state.grade).map(f=>({id:f,icon:FOREST_INFO[f].icon,name:FOREST_INFO[f].name,open:Array.from({length:10},(_,i)=>i+1).filter(n=>canEnter(state!,n,f)).length,found:state!.exploration.solved.filter(id=>id.startsWith(f+':')).length}))}), {...Object.fromEntries(operationsForGrade(state.grade).map(f=>[f,()=>openStageMap(f)])), subjects:()=>openStageMap(), stories:openStoryBoard, expedition:openExpeditionBoard, back:openNavigation});
}
function enterHomeGarden() {
  if (!state) return false;
  if (state.expedition.active) { toast('진행 중인 원정을 마친 뒤 나의 집에 들어와요.'); return false; }
  if (world.inRoom) { state.room.inside=false; world.loadStage(state); }
  persist(); world.enterHomestead(state, world.inHomestead); refresh(); persist(); return true;
}
function enterMyRoom() {
  if (!state || !enterHomeGarden()) return;
  persist(); state.homestead.inside=false; lendFurniture(state); world.enterRoom(state); closeModal(); refresh(); persist();
  toast('나의 집이에요. 문을 나가면 내 정원으로 돌아가요.');
}
function openHomeHub() {
  if (!state) return;
  rememberMenu('home', openHomeHub);
  const now=burningNow();
  if(returnBasket(state,now)){persist();if(world.inHomestead)world.enterHomestead(state,true);}
  if(visit(state,now)!==undefined)persist();
  const s=state,toGuests=()=>{navPage('손님 도감',album(s),{home:openHomeHub});fillPhotos($('#modal-content'));},toRoom=()=>{leaveHome();if(enterHomeGarden()){s.homestead.inside=false;lendFurniture(s);world.enterRoom(s);refresh();persist();openRoom();}};
  navPage('나의 집',book(s,now),{guests:toGuests,design:()=>{leaveHome();if(enterHomeGarden())openHomestead();},room:toRoom,garden:openGardenHub,farm:openFarm,residents:openResidents});
  fillPhotos($('#modal-content'));
  mountHome($('#home-scene'),s,{low:s.settings.lowQuality,guest:plus(s).day===farmDay(now)?plus(s).seen.at(-1):undefined,avatar:()=>makeCharacterRuntime(s.character,s.outfit,-1,s.outfits[s.outfit]??0,0,s.hairstyle,s.face),
    say:text=>{$('#home-say').textContent=text;},sound:()=>audio.play('berry'),room:toRoom,farm:openFarm,album:toGuests});
  bindPaint(()=>repaintHome(s));
}
/** 색 단추: 고르면 그림이 바로 바뀌어요. */
function bindPaint(repaint:()=>void){document.querySelectorAll<HTMLButtonElement>('[data-paint]').forEach(b=>b.onclick=()=>{if(!state)return;const part=Number(b.dataset.paint);plus(state).paint[part]=Number(b.dataset.color);document.querySelectorAll(`[data-paint="${part}"]`).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));persist();audio.play('berry');repaint();});}
/** 아직 가구가 하나도 없는 아이에게 앉고 읽을 수 있는 가구 두 개를 빌려줘요. */
const LOANED=[0,5];let lentOnce=false;
function lendFurniture(s:Save){if(lentOnce||s.room.furniture.length||FURNITURE.some((_,id)=>furnitureEarned(s,id)))return;lentOnce=true;if(addRoomFurniture(s,0))placeRoomFurniture(s,0,1,1);if(addRoomFurniture(s,5))placeRoomFurniture(s,5,3,0);}
function openGardenHub() {
  if (!state) return;
  rememberMenu('garden-hub', openGardenHub);
  navPage('나의 집 · 정원', '<p>내가 꾸민 정원에서 쉬어 가요.</p><div class="nav-list">' + navButton('walk','정원에서 걷기','놓인 물건을 눌러 놀아요') + navButton('design','정원 꾸미기','만들기 · 배치 · 회전 · 보관') + navButton('projects','정원 만들기 놀이','꽃밭 · 산책길 · 나눔 식탁') + navButton('meadow','목장과 작은 화단','구조한 양과 꽃 돌보기') + '</div>', {walk:()=>{if(enterHomeGarden())closeModal();},design:()=>{if(enterHomeGarden())openHomestead();},projects:()=>{if(enterHomeGarden())openVillageProjects();},meadow:()=>{visitFromMenu(()=>switchStage(0),openGarden);}});
}
function openResidents() {
  if (!state) return;
  rememberMenu('residents', openResidents);
  showHomeRequests(state, homesteadHooks());
}
function openDonation(){if(state)showDonation(state,{open:openModal,close:closeModal,persist,refresh,toast,total:t=>world.setDonationGoals(goalsReached(t.total))});}
function openFishing(){if(state)showFishing(state,{open:openModal,close:closeModal,persist,stored:()=>saveStore.status!=='error',refresh,toast,trophy:on=>world.setFishingTrophy(on),openMerchant:openFishMerchant,perks:()=>{if(state)world.setScholarSpeed(1+scholarBonus(state).speed);}});}
const merchantHooks=():MerchantHooks=>({open:openModal,persist,stored:()=>saveStore.status!=='error',refresh,toast,toFishing:openFishing,toFarm:openFarm});
function openFishMerchant(){rememberMenu('fishMerchant',openFishMerchant);if(state)showFishMerchant(state,merchantHooks());}
function openFarmShop(){rememberMenu('farmShop',openFarmShop);if(!state)return;showFarmShop(state,merchantHooks(),openFishMerchant);if(forestClock()===null)void fetchMarketQuote().then(q=>{syncBurningClock(q.serverTime);if(document.querySelector('.agri-paper'))openFarmShop();}).catch(()=>{});}
function openFarm(){
  if(!state)return;
  const s=state;rememberMenu('farm',openFarm);
  showFarm(s,{open:openModal,back:openHomeHub,shop:openFarmShop,refresh,toast,sound:n=>audio.play(n),
    save:()=>{persist();return saveStore.status!=='error';},
    sync:()=>fetchMarketQuote().then(q=>syncBurningClock(q.serverTime)),
    avatar:()=>makeCharacterRuntime(s.character,s.outfit,-1,s.outfits[s.outfit]??0,0,s.hairstyle,s.face),
    learned:(q,correct,first,helped)=>{
      if(correct){sessionCorrect++;recordLearningResolution(q.unit,!first,helped);recordDaily(s,'correct');}else if(first)sessionWrong++;
      if(first){if(correct)s.learning.correct++;else s.learning.wrong++;recordCurriculumAttempt(s,q.unit,correct,0,q.skill,helped);}
    }});
}
function openBerryMachine(){if(state)showBerryMachine(state,{open:openModal,persist,refresh,toast});}
function openPotionWorkshop(tab:'brew'|'shop'|'book'='brew'){rememberMenu('potionWorkshop',()=>openPotionWorkshop(tab));if(state)showPotionWorkshop(state,{open:openModal,persist,refresh,toast,toMath:openAdventureMap,selectSupply:id=>career.selectSupply(id),sound:n=>audio.play(n as never)},tab);}
function enterShopStreet() {
  if(!state)return;
  switchStage(0);world.enterMarket(state);closeModal();refresh();persist();toast('상점거리에 왔어요. 아래쪽 길로 나가면 중앙 광장이에요.');
}
function openPlazaWelcome() {
  if(!state)return;
  navPage('연태쌤의 중앙광장 안내',plazaGuideHtml({base:import.meta.env.BASE_URL,level:state.level,grade:state.grade,teacher:'연태쌤',foot:'학습 문제와 진도는 각자 선택한 학년대로 유지돼요. 틀려도 손해는 없어요! 가까이 가서 PC <b>E</b> 또는 휴대폰 <b>대화</b> 버튼을 누르세요. 수학 시합은 분수 오른쪽 호두에게 부탁해요.'}),{explore:()=>walkTo('journey','수학숲 입구',openAdventureMap),hall:()=>hall.show(),academy:()=>walkTo('academyGate','모험학교',enterAcademy),hunt:()=>walkTo('huntingGate','가시덩굴 숲 입구',()=>career.showHunting()),world2:()=>walkTo('world2Gate','별너머 군도 문',()=>career.showWorldTwo()),friends:()=>{closeModal();$('#plaza-status').click();},shops:()=>walkTo('shopStreet','상점거리 입구',enterShopStreet),home:()=>walkTo('homesteadGate','나의 집 문',()=>{if(enterHomeGarden())closeModal();}),notice:()=>walkTo('noticeBoard','운영자 소식 게시판',openNoticeBoard)});
}
function openEnhancedBank(){
  if(!state)return;
  const s=state;
  void showBank(s,{open:openModal,persist,refresh,toast});
}
function openCalendar(){
  if(!state)return;
  void showCalendar(state,{open:openModal,persist,refresh,toast});
}
/** HUD 날짜 칩: 이 기기 시계로 한국 날짜를 보여 줘요(보기만 하고 보상·은행에는 쓰지 않아요). */
function updateDateChip(){
  const now=Date.now(),reason=restReason(kstDay(now)),day=document.getElementById('date-chip-day'),chip=document.getElementById('date-chip');
  const {month,date,weekday}=dayParts(kstDay(now));
  if(day)day.textContent=String(date);
  chip?.style.setProperty('--date-short',`"${month}/${date}"`);
  chip?.style.setProperty('--date-long',`"${month}월 · ${WEEKDAY_NAMES[weekday]}"`);
  if(chip){chip.setAttribute('title',isSchoolDay(now)?'학교 가는 날':reason==='주말'?'쉬는 날':reason??'');chip.setAttribute('aria-label','달력 열기 · 오늘은 '+dayChip(now));}
}
function openEnhancedStockMarket(){
  if(!state)return;
  const s=state;
  void showStockMarket(s,{open:openModal,persist,refresh,toast});
}
function openShopStreet() {
  rememberMenu('shops', openShopStreet);
  navPage('상점거리', shopStreetHtml(import.meta.env.BASE_URL, navButton('bank','🏦 차곡차곡 베리 은행','목돈은 예금, 매일 모으는 적금')+navButton('stocks','🏡 숲속 주식 거래소','가격을 보고 가게 주식을 사고팔아요')  ) + '<div class="nav-links">'+navButton('walk','상점거리로 이동')+navButton('plaza','중앙 광장으로 돌아가기')+navButton('back','← 전체 지도')+'</div>', {outfit:()=>openShop('outfit'),beauty:openBeauty,pet:openPetShop,ride:openRideShop,weapon:()=>openShop('weapon'),fish:openFishMerchant,bank:openEnhancedBank,stocks:openEnhancedStockMarket,workshop:()=>openPotionWorkshop(),walk:()=>world.inMarket?closeModal():walkTo('shopStreet','상점거리 입구',enterShopStreet),plaza:()=>walkTo('marketExit','중앙 광장 쪽 출구',()=>switchStage(0)),back:openNavigation});
}
function openAdventureBook(tab: 'discover' | 'collection' | 'learning' = 'discover') {
  if (!state) return;
  rememberMenu('book', () => openAdventureBook(tab));
  if (tab === 'discover') showDiscoveryMap(state, discoveryHooks());
  else if (tab === 'learning') renderLearningNotebook();
  else {
    const s = state, entries = [
      {title:'몬스터 친구', seen:s.discoveries.monsters, items:MONSTERS, icons:MONSTERS.map(m=>m.icon)},
      {title:'펫 친구', seen:s.discoveries.pets, items:PETS, icons:PETS.map(p=>p.icon), kind:'pet' as const},
      {title:'옷', seen:s.discoveries.outfits, items:OUTFITS, icons:OUTFIT_ICONS, kind:'outfit' as const},
    ];
    openModal(title('모험 수첩', '친구·아이템') + '<div class="codex-list">' + entries.map(e=>`<section><h3>${e.title} ${e.seen.length}/${e.items.length}</h3>${'kind' in e?`<div class="codex-icon-grid">${e.items.map((item,i)=>e.seen.includes(i)?`<figure class="codex-icon-cell">${itemIcon(e.kind!,i)||e.icons[i]}<figcaption>${escape(item.name)}</figcaption></figure>`:`<figure class="codex-icon-cell is-unseen"><span aria-hidden="true">❔</span><figcaption>아직 못 만났어요</figcaption></figure>`).join('')}</div>`:`<p>${e.items.map((item,i)=>e.seen.includes(i)?`${e.icons[i]} ${item.name}`:'❔ 아직 못 만났어요').join('　')}</p>`}</section>`).join('') + '</div>');
  }
  const tabs = document.createElement('nav'); tabs.className = 'nav-tabs notebook-tabs'; tabs.setAttribute('aria-label','모험 수첩 분류');
  tabs.innerHTML = ([['discover','발견·추억'],['collection','친구·아이템'],['learning','학습 기록']] as const).map(([id,name])=>`<button class="secondary" data-book-tab="${id}" aria-pressed="${id===tab}">${name}</button>`).join('');
  $('.modal-heading').after(tabs);
  tabs.querySelectorAll<HTMLButtonElement>('[data-book-tab]').forEach(b=>b.onclick=()=>openAdventureBook(b.dataset.bookTab as typeof tab));
  const links = document.createElement('div'); links.className='nav-links'; links.innerHTML=navButton('today','오늘의 모험')+navButton('extra','더 놀기')+navButton('help','도움말'); $('#modal-content').append(links);
  links.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach(b=>b.onclick=()=>({today:openTodayAdventure,extra:openExtraActivities,help:openGuide}[b.dataset.nav as 'today'|'extra'|'help'])());
}
function openExtraActivities() {
  navPage('더 놀기','<p>모험 중간에 언제든 해 볼 수 있는 놀이예요.</p><div class="nav-list">'+navButton('arena','✦ 호두의 수학 시합','중앙 광장 분수 오른쪽에서 만나요')+navButton('expedition','🌟 별빛 원정과 기록')+navButton('boss','🤝 협동 보스')+'</div>',{arena:openArena,expedition:openExpeditionBoard,boss:()=>void openBoss()});
}
/** 가까이 있는 대상에 맞는 버튼 이름. 대화 버튼 하나로 줍기·밝히기·싸우기를 모두 해요. */
function actionVerb(id: string | null): string {
  if(id==='fishingDock')return '낚시하기';if(id==='fishMerchant')return '들어가기';if(id==='farmGate')return '농장 가기';
  if(id==='donationBox')return '기부하기';
  if(id==='stockExchange')return '주식 거래소';
  if(id==='berryBank')return '예금·적금';
  if(id?.startsWith('bench'))return '앉기';
  if(id==='roomUse0')return '앉기';if(id==='roomUse5')return '책 읽기';
  if(id==='academyGate')return '들어가기';if(id==='academyExit')return '나가기';if(id==='academyBook'||id==='academyTeacher')return '배우기';if(id==='academyPractice')return '연습하기';if(id==='academyRecords')return '기록 보기';
  if (!id) return '대화';
  if (/^(weapon|outfit|pet|ride|beauty|potion|secretMerchant)$/.test(id)) return '구경하기';
  if (/^(monster|expMonster)/.test(id)) return '싸우기';
  if (id.startsWith('trailSeed')) return '줍기';
  if (id.startsWith('trailLamp')) return '밝히기';
  if (id.startsWith('tree')) return '베기';
  if (/^(storyClue|discovery|forestWork|storyPuzzle|villageProject)/.test(id)) return '살펴보기';
  if (/^(homeExit|roomExit)/.test(id)) return '나가기';
  if (/^(homesteadGate|room$|journey|next|village$|shopStreet)/.test(id)) return '들어가기';
  return '대화';
}
function beginFirstAdventure() {
  if (!state) return;
  openAdventureMap();
}
let continuingDiscovery = '';
function renderCurrentFocus() {
  if (!state) return;
  const s=state, kind=adventureFocus(s), stage=journeyFor(s).stage;
  let label='', action:()=>void=openAdventureMap, button='열기';
  const guide=(target:GuideKind)=>()=>{closeModal();world.guideTo(target);};
  if(world.inHunting){label=world.inWorldTwo?'세계 2 · 등불과 정령의 흔적 찾기':'가시덩굴 숲 · 공격 표시를 피하며 사냥하기';action=()=>world.inWorldTwo?career.showWorldTwo():career.showHunting();button=world.inWorldTwo?'군도 지도':'사냥 구역';}
  else if(world.trainingStatus){label='수련 마당 · 스킬을 직접 시험해요';action=()=>career.showPractice();button='수련 설정';}
  else if(world.inAcademy){label='직업과 스킬을 배우고 수련 기록 남기기';action=()=>openAcademyMenu();button='직업·스킬';}
  else if(kind==='story') {label=s.story.active!.solved?'이야기 의뢰 마무리하기':'이야기의 다음 단서 찾기';action=resumeAdventure;}
  else if(kind==='project'){label='함께 만들던 정원 이어 가기';action=()=>{if(enterHomeGarden())renderVillageProject();};}
  else if(kind==='room'){label='모은 가구로 내 방 꾸미기';action=openRoom;}
  else if(kind==='craft'){label='꽃이나 벤치 놓고 주민 초대하기';action=()=>{if(enterHomeGarden())openHomestead();};}
  else if(kind==='visit'){const next=homeRecommendation(s,true);label=next.label;button=next.action==='design'?'준비하기':next.action==='request'?'부탁 보기':next.action==='discover'?'숲으로':'꾸미기';action=()=>{if(next.action==='design'){showHomeEditor(s,homesteadHooks(),next.kind);}else if(next.action==='request'){showHomeRequests(s,homesteadHooks());}else if(next.action==='discover'){openAdventureMap();}else openHomestead();};}
  else if(kind==='expedition'){label='진행 중인 별빛 원정 이어 가기';action=resumeAdventure;}
  else if(kind==='discover'){
    label='발자국을 따라 숨은 장소 찾기';action=guide('discovery');button='길 안내';
    // 2026-12-14 아이들 의견(수로 열기 피곤해요): 첫 단계의 오솔길·수로·꽃 놀이는 '하고 싶을 때' 하는 곁길이에요. 안내는 몬스터 친구부터 해요.
    if(stage===1&&(trailHere(s)||fieldHere(s))){const side=trailHere(s)?'빛씨앗 오솔길':FIELD_INFO[s.forest as FieldForest].title;label=`몬스터 친구 만나기 · ${side}은 하고 싶을 때`;action=guide('monster');button='길 안내';}
  } else if(kind==='explore'){if(continuingDiscovery===`${s.forest}:${stage}`){const cleared=journeyFor(s).maps[stage].cleared;label=cleared?'다음 숲으로 이어 가기':'이 숲의 몬스터 친구 만나기';action=guide(cleared?'next':'monster');button='길 안내';}else{label='숲을 되살렸어요 · 마을에 놓아 볼까요?';action=openReturnChoice;button='고르기';}}
  else if(world.inMarket){label='가게·은행·주식 거래소를 구경하고 광장으로 돌아가기';action=()=>{closeModal();world.guideTo('shop');};button='가게 안내';}
  else if(!s.career.learned.length){label='모험학교에서 나만의 첫 스킬 배우기';action=enterAcademy;button='학교로';}
  else {label='중앙 광장 · 왼쪽 상점거리 / 오른쪽 나의 집 / 아래 모험';action=beginFirstAdventure;button='모험 선택';}
  $('#quest-peek').textContent=label;
  $('#quest-list').innerHTML=`<div class="quest"><span>${escape(label)}</span><button class="quest-guide" id="focus-action">${button}</button></div>`;
  $('#focus-action').onclick=action;
  const ongoing = !!(s.expedition.active || s.story.active || s.adventure.active || stage);
  todayButton.innerHTML = uiIcon('compass') + (ongoing ? '모험 이어하기' : '오늘의 모험');
  todayButton.title = ongoing ? label : '추천 모험 하나와 오늘의 미션 보기';
  todayButton.onclick = ongoing ? resumeAdventure : openTodayAdventure;
}
function resumeAdventure() {
  if (!state || battle || storyActivityOpen || curriculumRun) return;
  const s = state;
  if (s.expedition.active) { beginExpedition(); return; }
  if (s.story.active) {
    const a = s.story.active;
    if (a.solved) { if (world.inRoom || world.inHomestead || journeyFor(s).stage !== 0) switchStage(0); openStoryBoard(); return; }
    if (!storyHere(s) || world.inRoom || world.inHomestead) switchStage(STORY_CHAPTERS[a.chapter].stage,a.forest); else closeModal();
    world.guideTo(a.found.length === 3 ? 'storyPuzzle' : 'storyClue'); return;
  }
  if (s.adventure.active) { if (enterHomeGarden()) renderVillageProject(); return; }
  if (journeyFor(s).stage) {
    if (world.inHomestead || world.inRoom) { s.room.inside=false; s.homestead.inside=false; world.restore(s); refresh(); persist(); }
    closeModal();
    const stage = journeyFor(s).stage;
    world.guideTo(journeyFor(s).maps[stage].cleared ? 'next' : s.exploration.solved.includes(discoveryId(s.forest,stage)) || (stage===1 && (trailHere(s) || fieldHere(s))) ? 'monster' : 'discovery');
  }
}
function openReturnChoice() {
  navPage('숲에 변화가 생겼어요','<p>지금 마을로 돌아가 꾸며도 되고, 이 숲에서 더 탐험해도 좋아요.</p><div class="nav-list">'+navButton('home','🏡 나의 집에서 만들기')+navButton('continue','🌳 이 숲에서 계속 탐험')+'</div>',{home:openHomeHub,continue:()=>{closeModal();if(state){continuingDiscovery=`${state.forest}:${journeyFor(state).stage}`;refresh();}if(state)world.guideTo(journeyFor(state).maps[journeyFor(state).stage].cleared?'next':'monster');}});
}
let storyActivityOpen = false;
const plazaReturn=document.createElement('button');plazaReturn.id='plaza-return';plazaReturn.className='secondary';plazaReturn.textContent='← 중앙 광장';plazaReturn.hidden=true;$('#stage-map').after(plazaReturn);plazaReturn.onclick=()=>{if(world.inHunting){career.exitHunting();return;}if(world.trainingStatus){career.exitTraining();return;}if(world.inMarket&&state){world.exitMarket(state);syncAvatar();refresh();persist();return;}persist();switchStage(0);};
const petCareButton = document.createElement('button'); petCareButton.id = 'pet-care-open'; petCareButton.className = 'text-button'; petCareButton.innerHTML = uiLabel('🐾 내 펫과 놀기'); petCareButton.hidden = true; $('#codex-open').before(petCareButton); petCareButton.onclick = () => { if (state && state.pet >= 0) openPetCare(state.pet); };
const storyPanel = document.createElement('section'); storyPanel.id = 'story-activity'; storyPanel.hidden = true;
storyPanel.setAttribute('aria-label', '숲속 수학 놀이'); root.append(storyPanel);
let world: World, makeCharacterRuntime: typeof MakeCharacter, AvatarPreviewRuntime: typeof AvatarPreview;
const champion=mountChampion({active:()=>!!world?.active,update:(entries,cached)=>world?.setChampionRanks(entries,cached)});
// 정답 영수증(2026-12-18): 보상을 준 정답·처치만 따로 된 키에 적어 명예의 전당 보고에 실어요. 저장 파일·보상은 그대로예요.
function receipt(item:ReceiptItem){if(state)recordReceipt(localStorage,state.profileId,item);}
const hall=mountHall({seal:profileId=>sealReport(localStorage,STORAGE,profileId),receipts:profileId=>receiptBatch(localStorage,profileId),settleReceipts:(profileId,reply)=>settleReceipts(localStorage,profileId,reply),state:()=>state,active:()=>!!world?.active,operator:()=>plaza.operatorActive(),token:()=>plaza.operatorToken(),open:openModal,close:closeModal,onLevelBoard:value=>{champion.accept(value);}});
const display=mountDisplayControls($('#hud'),()=>world);
// 광장·상점거리 거래 창. 보내기는 광장 연결을 통해요.
const tradeDialog=mountTradeDialog({paused:()=>world?.paused??true,setPaused:paused=>{world?.setPaused(paused);world?.clearInput();},keepPaused:()=>!state||sessionExpired||!!document.querySelector('dialog[open]')||bubbleOpen(),cancel:()=>tradeDesk.dismiss()});
const tradeDesk=mountTrade({state:()=>state,available:()=>tradeAvailable({inTradeArea:!!world&&(world.isPublicPlaza||world.isPublicMarket)&&!world.partyScene,modalOpen:!!document.querySelector('dialog[open]'),bubbleOpen:bubbleOpen(),battling:!!battle||!!curriculumRun,paused:world?.paused??true}),send:m=>plaza.trade(m),open:tradeDialog.open,close:tradeDialog.close,persist:()=>persist(),refresh:()=>refresh(),toast:text=>toast(text)});
// 레벨 숫자가 길거나 직업·수호자·운영자 배지가 늘어 프로필 카드가 커지면 '지금 할 일' 판이 카드를 덮지 않게 그만큼 아래로 내려요.
const keepQuestClearOfProfile=()=>{const quest=document.querySelector<HTMLElement>('#hud .quest-card'),card=document.querySelector<HTMLElement>('#hud .player-card');if(!quest||!card)return;quest.style.removeProperty('top');if($('#hud').hidden||!quest.offsetParent)return;const q=quest.getBoundingClientRect(),c=card.getBoundingClientRect(),gap=10;if(q.left<c.right&&q.right>c.left&&q.top<c.bottom+gap)quest.style.top=`${Math.ceil(c.bottom+gap-quest.offsetParent.getBoundingClientRect().top)}px`;};
if(typeof ResizeObserver!=='undefined'){const watch=new ResizeObserver(()=>requestAnimationFrame(keepQuestClearOfProfile));watch.observe($('#hud .player-card'));watch.observe($('#hud'));}
addEventListener('resize',()=>requestAnimationFrame(keepQuestClearOfProfile));
const party=mountForestParty({state:()=>state,world:()=>world,host:$('#hud'),open:openModal,close:closeModal,persist,stored:()=>saveStore.status==='saved',refresh,toast,enter:c=>{battle=null;switchStage(c.stage,c.forest);},operatorToken:()=>plaza.operatorToken(),publicPeers:()=>plaza.players(),invite:(peerId,code,token)=>plaza.invite(peerId,code,token),declineInvite:invite=>plaza.declineInvite(invite)});friendAdventure=party;
mountPhoneHud($('#hud'));
const audio = new Sound(), STORAGE = 'berry-forest-save-v1', RANKING_STORAGE = 'berry-forest-local-expedition-ranking-v1';
let ambienceTimer: ReturnType<typeof setTimeout> | undefined;
const refreshAmbience = (change = false) => {
  const real = ambienceEnabled() ? latestRealWeather() : null;
  const scene = withRealWeather(change ? randomizeAmbience() : currentAmbience(), real);
  const applied = applyAmbience(root, $('#hud'), scene);
  // 실제 날씨를 고른 경우: 아직 받은 값이 없거나 오래됐으면 받아 온 뒤 한 번 더 그려요. 실패하면 무작위 날씨 그대로예요.
  if (ambienceEnabled() && weatherRegion()) void fetchRealWeather().then(next => { if (next && (next.weather !== real?.weather || next.temp !== real?.temp) && state) refreshAmbience(); });
  if (world) world.setWeather(ambienceEnabled() ? applied : null);
  refreshChristmas();
  audio.setMood(ambienceEnabled() ? applied.mood : 'day');
  const location = document.querySelector<HTMLElement>('.location-pill');
  if (location) location.dataset.ambience = ambienceEnabled() ? ambienceLabel(applied).replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim() + (real ? ` · ${realWeatherText(real)}` : '') : '';
};
const scheduleAmbience = () => {
  if (ambienceTimer) clearTimeout(ambienceTimer);
  ambienceTimer = setTimeout(() => { if (state) refreshAmbience(true); scheduleAmbience(); }, ambienceDelay());
};
const refreshChristmas = () => {
  const on = !!state && christmasActive();
  world?.setChristmas(on);
  audio.setChristmas(on); // 12/26 0시가 지나면 원래 배경음악 소리로 돌아가요.
  document.body.classList.toggle('is-christmas', on && !!world?.isPublicPlaza);
  if (!on) document.querySelectorAll('.christmas-notice, [data-christmas-notice]').forEach(el => el.remove());
};
const startAmbienceCycle = () => { randomizeAmbience(); refreshAmbience(); scheduleAmbience(); };
const stopAmbienceCycle = () => { if (ambienceTimer) clearTimeout(ambienceTimer); ambienceTimer = undefined; };
const expeditionButton = document.createElement('button');
expeditionButton.id = 'expedition'; expeditionButton.className = 'secondary garden-entry'; expeditionButton.innerHTML = uiLabel('✦ 별빛 원정');
$('#quest-list').after(expeditionButton); expeditionButton.onclick = () => openExpeditionBoard();
const questCard = $('.quest-card');
function setQuestCollapsed(collapsed: boolean) {
  questCard.classList.toggle('is-collapsed', collapsed);
  $('#quest-toggle').setAttribute('aria-expanded', String(!collapsed));
  $('#quest-body').hidden = collapsed;
}
setQuestCollapsed(true); // 첫 화면이 복잡하지 않게 처음에는 접어 두고 목표 한 줄만 보여요. 누르면 펼쳐져요.
$('#quest-toggle').onclick = () => setQuestCollapsed(!questCard.classList.contains('is-collapsed'));
let state: Save | null = null, saved: Save | null = null, preview: AvatarPreview | null = null, startPreview: AvatarPreview | null = null, returningPreview: AvatarPreview | null = null;
let startPreviewRequest = 0, returningPreviewRequest = 0, startPortraits: string[] | null = null;
let selected = 0, selectedGrade: SchoolGrade = 3, pendingImport: Save | null = null, toastTimer: ReturnType<typeof setTimeout>, modalOpener: HTMLElement | null = null;
let battle: { encounter: Encounter; id: string; kind: 'normal' | 'expMonster' | 'expGate' | 'multiplicationGate'; round: number; goalRounds?: number; score: number; result: ReturnType<typeof grantReward> | null; newTitle?: number; story?: boolean; missedCurrent?: boolean; hintUsed?: boolean; hint?: HintProgress; hintQuestion?: unknown; adaptiveTier?: PracticeTier; practice?: { operation: Operation; tier: PracticeTier } } | null = null;
type CurriculumModule = typeof import('./curriculum');
type CurriculumQuestion = import('./curriculum').CurriculumQuestion;
let curriculumModulePromise: Promise<CurriculumModule> | null = null;
let curriculumRun: { unit: CurriculumUnitId; mission: number; question: CurriculumQuestion; index: number; total: number; wrong: number; hints: number; hintLevel: number; seenQuestions: Set<string>; missedCurrent?: boolean; answered?: boolean; graduation?: boolean; review?: boolean; story?: boolean; shadow?: CurriculumMistake; recoveryQuestions?: CurriculumQuestion[]; recoveryTarget?: CurriculumMistake; originalCalculation?: Question } | null = null;
// 틀린 개념마다 마을에 나타나는 "그림자 몬스터"(최대 3마리). 다시 풀면 사라지고 작은 베리를 줘요.
let shadowList: CurriculumMistake[] = [], shadowToastShown = false;
const SHADOW_REWARD = 15;
function syncShadows() {
  if (state?.homestead.inside) return;
  if (!world!) return;
  shadowList = state ? state.curriculum.wrongSkills.slice(0, 3) : [];
  world.setShadows(shadowList.map((mistake, i) => ({ id: `shadow${i}`, name: `그림자 몬스터 · ${curriculumRegions().find(region => region.id === mistake.unit)?.name ?? '수학'} 다시 만나기`, type: Math.max(0, curriculumRegions().findIndex(region => region.id === mistake.unit)) % 8 })));
  if (shadowList.length && world.stage === 0 && !world.inRoom && !shadowToastShown) { shadowToastShown = true; setTimeout(() => toast('🌑 마을에 그림자 몬스터가 나타났어요! 다시 풀면 사라져요.'), 2200); }
}
let combo = 0; // 처음에 바로 맞힌 문제가 이어진 수(표시와 소리만 바뀌고 보상은 그대로예요)
let storageError = false, staleSaveError = false, sessionExpired = false, sessionElapsed = 0, sessionCorrect = 0, sessionWrong = 0;
const OUTFIT_ICONS = ['🌿', '🌈', '🍃', '☁️', '🌸', '🌟', '🌙', '👑', '🍓', '🐥', '🐰', '🌰', '🐱', '🐑', '🐸', '🧚', '🌻', '🐝', '🍑', '✴️', '🛡️', '🫖', '🧑‍🚀', '🍰', '🐇', '👑', '🛡️', '🔮', '🪶', '🛡️', '🌠', '🧭', '☀️', '🎼', '🪶', ...V2_OUTFITS.map(o=>o.icon)];
type CurriculumRegion = GradeRegion;
const GRADE3_SEMESTER1: CurriculumRegion[] = [
  { id: 'addition', icon: '🍎', name: '사과 덧셈숲', short: '세 자리 수의 덧셈과 받아올림', className: 'addition', semester: '1학기' },
  { id: 'subtraction', icon: '🍂', name: '낙엽 뺄셈숲', short: '세 자리 수의 뺄셈과 받아내림', className: 'subtraction', semester: '1학기' },
  { id: 'plane', icon: '📐', name: '반듯반듯 도형마을', short: '선분·직선·각·직각과 여러 가지 도형', className: 'plane', semester: '1학기' },
  { id: 'division', icon: '🌿', name: '베리 나눗셈숲', short: '똑같이 나누기와 곱셈으로 몫 찾기', className: 'division', semester: '공통' },
  { id: 'multiplication', icon: '🌻', name: '해바라기 곱셈숲', short: '곱셈의 원리부터 여러 자리 곱셈까지', className: 'multiplication', semester: '공통' },
  { id: 'lengthTime', icon: '🕰️', name: '똑딱 길이시간마을', short: 'mm·km와 초, 시간의 계산', className: 'length-time', semester: '1학기' },
  { id: 'fractionDecimal', icon: '🔟', name: '열칸 분수소수마을', short: '분수와 소수의 뜻과 크기 비교', className: 'fraction-decimal', semester: '1학기' },
];
const GRADE3_SEMESTER2: CurriculumRegion[] = [
  { id: 'multiplication', icon: '🌻', name: '해바라기 곱셈숲', short: '세 자리 수×한 자리 수와 두 자리 수×두 자리 수', className: 'multiplication' },
  { id: 'division', icon: '🌿', name: '베리 나눗셈숲', short: '두·세 자리 수를 나누고 나머지 찾기', className: 'division' },
  { id: 'circle', icon: '🌙', name: '달빛 원의 정원', short: '중심·반지름·지름과 컴퍼스', className: 'circle' },
  { id: 'fraction', icon: '🍰', name: '조각케이크 분수섬', short: '분수만큼, 대분수와 크기 비교', className: 'fraction' },
  { id: 'measurement', icon: '⚖️', name: '물방울 저울마을', short: 'L·mL와 kg·g·t, 어림과 계산', className: 'measurement' },
  { id: 'pictograph', icon: '🔭', name: '별빛 그림그래프 관측소', short: '자료를 그림그래프로 읽고 나타내기', className: 'pictograph' },
].map(region => ({ ...region, semester: region.id === 'multiplication' || region.id === 'division' ? '공통' : '2학기' } as CurriculumRegion));
function curriculumRegionSets(grade: SchoolGrade = state?.grade ?? saved?.grade ?? 3) {
  return gradeRegions(grade) ?? { first: GRADE3_SEMESTER1, second: GRADE3_SEMESTER2 };
}
function curriculumRegions(grade: SchoolGrade = state?.grade ?? saved?.grade ?? 3): CurriculumRegion[] {
  const sets = curriculumRegionSets(grade);
  return [...new Map([...sets.first, ...sets.second].map(region => [region.id, region])).values()];
}
const FOREST_INFO: Record<ForestKind, { name: string; icon: string; op: string; title: string; intro: string; stages: (step: number) => string }> = {
  division: { name: '나눗셈의 숲', icon: '🌿', op: '나눗셈', title: '베리 나눗셈 지도', intro: '몇십 나눗셈에서 시작해 세 자리 수와 나머지까지 배워요.', stages: step => divisionStageLabel(step) },
  multiplication: { name: '곱셈의 숲', icon: '🌻', op: '곱셈', title: '해바라기 곱셈 지도', intro: '구구단부터 세 자리 수×한 자리 수와 두 자리 수×두 자리 수까지 차근차근 만나요.', stages: step => multiplicationStageLabel(step) },
  addition: { name: '덧셈의 숲', icon: '🍎', op: '덧셈', title: '사과 덧셈 지도', intro: '쉬운 덧셈부터 세 자리 수 덧셈까지 차근차근 배워요.', stages: step => ['덧셈 준비 · 받아올림 없음', '덧셈 준비 · 받아올림', '두 자리 + 한 자리', '두 자리 + 한 자리 · 받아올림', '두 자리 + 두 자리', '두 자리 + 두 자리 · 받아올림', '합이 100 이상인 덧셈', '세 자리 + 두 자리', '세 자리 + 두 자리 · 받아올림', '세 자리 + 세 자리 종합'][step - 1] },
  subtraction: { name: '뺄셈의 숲', icon: '🍂', op: '뺄셈', title: '낙엽 뺄셈 지도', intro: '쉬운 뺄셈부터 세 자리 수 뺄셈까지 차근차근 배워요.', stages: step => ['뺄셈 준비 · 받아내림 없음', '뺄셈 준비 · 받아내림', '두 자리 − 한 자리', '두 자리 − 한 자리 · 받아내림', '두 자리 − 두 자리', '두 자리 − 두 자리 · 받아내림', '100 몇 − 두 자리', '세 자리 − 두 자리', '세 자리 − 두 자리 · 받아내림', '세 자리 − 세 자리 종합'][step - 1] },
};
const curriculumName = (unit: CurriculumUnitId) => curriculumRegions().find(region => region.id === unit)?.name ?? unit;
const loadCurriculum = () => curriculumModulePromise ??= import('./curriculum');
const isStaleSaveProgress = (incoming: Save, existing: Save) =>
  incoming.profileId === existing.profileId &&
  (incoming.level < existing.level || (incoming.level === existing.level && incoming.xp < existing.xp));
const saveStore = new SafeSaveStore<Save>(() => localStorage, STORAGE, validateSave, isStaleSaveProgress, s => ({ level: s.level, berries: s.berries, profileId: s.profileId }));
mountBurningBanner();
saved = saveStore.load(); storageError = saveStore.status === 'error';
function renderSaveStatus() {
  const el = document.querySelector<HTMLElement>('#save-status'); if (!el) return;
  const label = saveStore.status === 'error' ? '⚠ 저장 실패 · 설정에서 파일 보관' : saveStore.status === 'stale' ? '⚠ 다른 창에서 변경 · 파일 보관' : saveStore.status === 'blocked' ? '⚠ 기록을 지키려고 저장 멈춤' : saveStore.status === 'recovered' ? '↩ 정상 기록 복구됨' : '✓ 저장됨';
  if (el.textContent !== label) el.textContent = label;
  el.dataset.state = saveStore.status;
}
function recordLearningResolution(unit: CurriculumUnitId, missed: boolean, helped: boolean) { try { recordResolution(localStorage, unit, missed, helped); } catch { /* Supplemental record is optional. */ } }
function currentLearningRecords() { try { return readLearningRecords(localStorage); } catch { return undefined; } }
renderSaveStatus();
// 2026-12-18 저장 무결성: 게임 밖에서 크게 바뀐 흔적이 있으면 처음엔 경고만 해요(게임·저장은 막지 않아요).
if (saveStore.seal === 'edited') setTimeout(() => toast(SEAL_WARNING), 1200);
selectedGrade = saved?.grade ?? 3;
const account=mountAdventureAccount({current:()=>state??saved,open:openModal,close:closeModal,persist,export:()=>{void exportSave();},import:()=>$<HTMLInputElement>('#import-file').click(),toast,
 replace:incoming=>{const previous=state??saved;if(saveStore.changedSinceLoad())throw Error('다른 창에서 기록이 바뀌었어요. 새로고침한 뒤 다시 비교해 주세요.');
  if(previous?.profileId===incoming.profileId&&previous.level>incoming.level)throw Error('이 기기의 레벨이 더 높아서 그대로 두었어요.');
  if(!saveStore.write(incoming,Date.now(),{force:true})&&saveStore.status!=='saved')throw Error('기기에 저장하지 못했어요. 기존 기록은 그대로예요.');
  if(previous&&previous.profileId!==incoming.profileId){try{const key='berry-forest-learning-resolutions-v1',prefix='berry-forest-account-learning-v1:';localStorage.setItem(prefix+previous.profileId,localStorage.getItem(key)||'{"version":1,"units":{}}');localStorage.setItem(key,localStorage.getItem(prefix+incoming.profileId)||'{"version":1,"units":{}}');}catch{/* Archive already retains the previous local report. */}}
  saved=structuredClone(incoming);state=null;battle=null;audio.music=false;showStart();}

});


function escape(s: string) { return s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!); }
function buffTime(seconds: number) { const minutes = Math.floor(seconds / 60), rest = seconds % 60; return minutes ? `${minutes}분 ${rest.toString().padStart(2, '0')}초` : `${rest}초`; }
function equipmentEffectText(s: Save, now = Date.now()) {
  const effect = potionEffects(s, now), potion = `${effect.berrySeconds ? ` · 🍓×${effect.berryPotion} ${buffTime(effect.berrySeconds)}` : ''}${effect.xpSeconds ? ` · 🧪경험×${effect.xpPotion} ${buffTime(effect.xpSeconds)}` : ''}`;
  return `시합 ×${(WEAPONS[s.weapon].multiplier + s.weapons[s.weapon] * .1).toFixed(1)} · 나무 힘 ${treeDamage(s)} · ${s.ride >= 0 ? `${RIDES[s.ride].icon} 속도 ×${RIDES[s.ride].speed}` : `옷: ${OUTFITS[s.outfit].effect}`}${s.pet >= 0 ? ` · ${PETS[s.pet].icon} 펫` : ''}${potion}`;
}
function weaponExplanation(id: number, level = 0) { const item = WEAPONS[id], power = item.treePower + level; return `사냥 공격력은 약 ${Math.round(huntingPower({level:state?.level??1,weapon:id,weapons:{[id]:level},pet:state?.pet??-1}))}이에요. 좋은 무기일수록 몬스터를 더 빨리 쓰러뜨려서 같은 시간에 더 많이 사냥할 수 있어요. 기본 공격은 맞은 몬스터 옆에 있는 몬스터도 함께 때려요. 강화하면 공격력이 더 올라가요.<br>수학 몬스터 1마리를 이길 때마다 기본 보상에 ${item.bonus}베리를 더 받아요.<br>시합장에서는 문제를 맞혀 받는 기본 점수가 ${(item.multiplier + level * .1).toFixed(1)}배가 돼요.<br>베리나무에 한 번 휘두르면 힘 ${power}만큼 깎여서 약 ${Math.ceil(7 / power)}번이면 벨 수 있어요.`; }
function outfitEffectBadges(id: number) {
  const item = OUTFITS[id], badges: string[] = [];
  if (item.berryBonus) badges.push(`<span class="stat-chip berry">🍓 길 베리 +${item.berryBonus}</span>`);
  if (item.xpBonus) badges.push(`<span class="stat-chip xp">✦ 몬스터 경험치 +${item.xpBonus}</span>`);
  if (item.clearBonus) badges.push(`<span class="stat-chip clear">🏁 단계 통과 +${item.clearBonus}베리</span>`);
  if (!badges.length) badges.push('<span class="stat-chip basic">🌿 편안한 기본 의상</span>');
  return `<div class="stat-chips">${badges.join('')}</div>`;
}
function rideEffectBadges(id: number) { const item = RIDES[id]; return `<div class="stat-chips"><span class="stat-chip speed">➜ 걷기보다 ${item.speed}배 빠름</span><span class="stat-chip ${item.flying ? 'fly' : 'ground'}">${item.flying ? '🪽 물과 장애물 위로 비행' : '🐾 땅 위를 빠르게 달림'}</span></div>`; }
function petEffectBadges(id: number) { const item = PETS[id]; if(id===PPOJJAK_PET_ID)return '<div class="stat-chips"><span class="stat-chip pet-hero">[전설] 귀염둥이 뽀짝이</span><span class="stat-chip">🍓 탐색 22칸</span><span class="stat-chip">⚔ 사냥 공격 +45%</span><span class="stat-chip">♥ 체력 +35% · 피해 20% 감소</span><span class="stat-chip">🍓 사냥 베리 +50% · 경험치 +40%</span><span class="stat-chip">👑 뽀짝이의 수호자 · 황금 발자국 후광</span></div>'; return `<div class="stat-chips"><span class="stat-chip pet-range">🍓 ${item.radius}칸 안의 베리 발견</span><span class="stat-chip pet-move">🐾 직접 가서 한 번만 수집</span>${item.flying ? '<span class="stat-chip pet-fly">🪽 땅 위를 둥실 날아서 따라와요</span>' : ''}${id === HERO_BREAD_PET_ID ? '<span class="stat-chip pet-hero">✨ 캐릭터 주위에 황금빛 광채</span><span class="stat-chip pet-hero">👑 황금빛 영웅 펫</span>' : ''}</div>`; }
function decorateCatalogUI(root:HTMLElement){const entries:CatalogEntry[]=[];const add=(kind:CatalogEntry['kind'],items:readonly {name:string;price:number}[])=>items.forEach((item,id)=>entries.push({kind,id,name:item.name,price:item.price}));add('weapon',WEAPONS);add('outfit',OUTFITS);add('ride',RIDES);add('pet',PETS);add('potion',POTIONS);add('hairstyle',HAIRSTYLES);add('face',FACES);add('garden',HOME_ITEMS);FURNITURE.forEach((_,id)=>entries.push({kind:'furniture',id,name:furnitureName(id),price:0}));decorateItemCatalog(root,entries);}
function itemColor(color: number) { return `#${color.toString(16).padStart(6, '0')}`; }
function toast(message: string) { $('#toast').innerHTML = uiLabel(escape(message)); $('#toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2400); }
function persist() { persistState(false); }
function persistState(force: boolean) {
  if (!state) return;
  if (world.inHomestead) { const p = world.player.position; state.homestead.position = savedGardenPosition(p.x, p.z); }
  if (!world.inRoom && !world.inHomestead && !world.inMarket && !world.inFinanceForest && !world.inAcademy && !world.inHunting && !world.inAstralStudy && !world.trainingStatus) { const p = world.player.position; state.position = { x: p.x, z: p.z }; }
  const written = saveStore.write(operatorCheckpoint(state), Date.now(), force ? { force: true } : undefined);
  if (written) {
    saved = structuredClone(state);
    if (!state.teacherMode) { try { const raw = JSON.stringify(updateLocalRanks(parseLocalRanks(localStorage.getItem(RANKING_STORAGE)), state.nickname, state.expedition.completed)); if (localStorage.getItem(RANKING_STORAGE) !== raw) localStorage.setItem(RANKING_STORAGE, raw); } catch { /* Rank storage cannot invalidate the game save. */ } }
  }
  if (saveStore.status === 'error' && !storageError) toast('자동 저장에 실패했어요. 설정에서 저장 파일을 내려받아 주세요.');
  if (saveStore.status === 'stale' && !staleSaveError) showStaleLock();
  if (saveStore.status === 'blocked' && !document.getElementById('save-blocked')) showSaveBlocked();
  storageError = saveStore.status === 'error'; staleSaveError = saveStore.status === 'stale'; renderSaveStatus();
  if(!storageError && !staleSaveError && saveStore.status !== 'blocked')account.changed(operatorCheckpoint(state));
}
// 2026-12-19 코드 감사: 읽지 못한 예전 기록을 따로 지키지 못했다면 그 기록을 덮을 저장을 모두 멈추고,
// 원본을 파일로 받을 수 있게 해요. 아이에게는 선생님께 알리도록 안내해요.
function showSaveBlocked() {
  if (document.getElementById('save-blocked')) return;
  if (($('#modal') as HTMLDialogElement).open) closeModal();
  world?.setActive(false);
  const lock = document.createElement('dialog');
  lock.id = 'save-blocked'; lock.className = 'stale-lock'; lock.setAttribute('aria-labelledby', 'save-blocked-title');
  lock.innerHTML = `<div class="stale-lock-card"><h2 id="save-blocked-title">기록을 지키려고 저장을 멈췄어요</h2><p>이 기기에 있는 예전 모험 기록을 읽지 못했고, 따로 지켜 두지도 못했어요. 지금 저장하면 그 기록이 사라질 수 있어서 저장을 멈췄어요.</p><p>아래 버튼으로 기록을 파일로 받아서 선생님께 보여 주세요.</p><button class="primary wide" id="blocked-export">예전 기록 파일로 받기</button><button class="secondary wide" id="blocked-reload">이 창 새로고침</button></div>`;
  lock.addEventListener('cancel', e => e.preventDefault());
  document.body.append(lock); lock.showModal();
  ($('#blocked-reload') as HTMLButtonElement).onclick = () => location.reload();
  ($('#blocked-export') as HTMLButtonElement).onclick = () => {
    const raw = saveStore.currentRaw(); if (!raw) { toast('받을 기록을 찾지 못했어요.'); return; }
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = '베리숲-지켜둔기록.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('예전 기록을 파일로 받았어요. 선생님께 보여 주세요.');
  };
}
// 2026-12-19: 다른 창이 더 새 기록을 저장하면 이 창은 저장을 멈춰요. 그 뒤에 놀던 것이 사라지지 않게
// 토스트 대신 화면을 덮어 놀이를 멈추고, 새로고침으로 가장 최신 기록에서 이어 가게 해요.
function showStaleLock() {
  if (document.getElementById('stale-lock')) return;
  if (($('#modal') as HTMLDialogElement).open) closeModal();
  world?.setActive(false);
  const lock = document.createElement('dialog');
  lock.id = 'stale-lock'; lock.className = 'stale-lock'; lock.setAttribute('aria-labelledby', 'stale-lock-title');
  lock.innerHTML = `<div class="stale-lock-card"><h2 id="stale-lock-title">이 창은 저장이 멈췄어요</h2><p>다른 창(탭)에서 모험 기록이 더 새로 저장됐어요. 이 창에서 계속 놀면 저장되지 않아요.</p><p>아래 버튼을 누르면 가장 최신 기록으로 이어서 놀 수 있어요. 다른 창은 닫아 주세요.</p><button class="primary wide" id="stale-reload">이 창 새로고침</button></div>`;
  lock.addEventListener('cancel', e => e.preventDefault());
  document.body.append(lock); lock.showModal();
  ($('#stale-reload') as HTMLButtonElement).onclick = () => location.reload();
}
function refresh() {
  if (!state) return; syncDiscoveries(state); const s = state, journey = journeyFor(s), forestName = FOREST_INFO[s.forest].name;
  audio.setScene(journey.stage === 0 || s.homestead.inside || s.room.inside ? 'village' : s.forest); // 숲마다 다른 배경음악
  const suggested = recommendAdventure(s, curriculumRegions(), () => true);
  todayButton.textContent = world?.inHomestead ? '🏡 꾸미기' : '🧭 오늘의 모험'; todayButton.title = '오늘의 추천: '+suggested.title; todayButton.setAttribute('aria-label',world?.inHomestead?'나의 마을 꾸미기':'오늘의 모험 · '+suggested.title);
  petCareButton.hidden = s.pet < 0;plazaReturn.hidden=!world?.inMarket&&!world?.inAcademy&&!world?.inHomestead&&!world?.inHunting&&!world?.trainingStatus;plazaReturn.textContent='← 중앙 광장';
  if(!titleSeenReady){titleSeenReady=true;initSeenTitles(s);}const selected=selectedNameplate(s);if(world)world.titleMoveSpeed=titleBonus(s).moveSpeed;if(s.selectedTitleId&&!selected){s.selectedTitleId=null;toast('칭호 착용 조건이 바뀌어 표시를 해제했어요. 가방에서 다른 칭호를 골라요.');}
  const plate=$('#level-milestone');if(plate.dataset.selectedTitle!==(selected?.id??'')){plate.innerHTML=selected?renderTitle(selected):'';plate.dataset.selectedTitle=selected?.id??'';}plate.hidden=!selected;plate.classList.toggle('has-title-effects',!s.settings.lowQuality&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
  $('#level').textContent=String(s.level);$('#nickname').textContent=s.nickname;$('#nickname').classList.toggle('long-name',[...s.nickname].length>8);$('#berries').textContent=s.berries.toLocaleString();const careerBadge=$('#career-title');const careerRank=s.career.job?s.career.ranks[s.career.job]:0;careerBadge.textContent=career.jobName()+(careerRank?' · '+careerRank+'차':'');careerBadge.dataset.job=s.career.job??'novice';$('#guardian-title').hidden=true;
  $('#xp-fill').style.width = `${s.xp / (s.level * 40) * 100}%`; $('#xp-text').textContent = `경험치 ${s.xp} / ${s.level * 40}${burningX2Text('xp', journeyFor(s).stage > 0 || !!s.astralStudy.location)}`;
  $('#weapon-name').textContent = `${WEAPONS[s.weapon].icon} ${WEAPONS[s.weapon].name} +${s.weapons[s.weapon]} · ${OUTFITS[s.outfit].name}`;decorateCatalogUI($('#weapon-name'));
  $('#weapon-effect').textContent = equipmentEffectText(s);
  const expedition = s.forest === 'division' ? s.expedition.active : null;
  $('.location-pill').innerHTML = uiLabel(world?.inAstralStudy ? '📚 '+ASTRAL_FORESTS[world.inAstralStudy.forest].name+' <span>'+s.grade+'학년 심화 · '+(world.inAstralStudy.stage+1)+'/10단계</span>' : world?.trainingStatus ? '🎯 수련 마당 <span>실제 스킬 연습 · 보상 없음</span>' : world?.inWorldTwo ? '🌌 '+(world.inWorldTwo.region>=10?WORLD_THREE_NAME:WORLD_TWO_NAME)+' <span>'+WORLD_TWO_REGIONS[world.inWorldTwo.region].name+(world.inWorldTwo.boss?' · 수호자의 성소':'')+'</span>' : world?.inHunting ? '⚔ 가시덩굴 숲 <span>몬스터 사냥 · '+career.jobName()+'</span>' : world?.inAcademy ? '🏛 모험학교 <span>배움의 홀 · 스킬과 수련</span>' : world?.inMarket ? '🛍️ 상점거리 <span>여섯 가게 · 은행 · 주식 거래소</span>' : world?.inHomestead ? '🏡 나의 집 <span>직접 만든 정원 · 주민과 펫의 쉼터</span>' : world?.inRoom ? '⌂ 나의 집 <span>의자에 앉고 책을 읽어요</span>' : journey.stage ? `${s.forest === 'division' ? '❋' : FOREST_INFO[s.forest].icon} ${journey.stage}단계 숲 <span>${expedition?.stage === journey.stage ? '✦ 별빛 원정' : `${forestName} · ${STAGES[journey.stage - 1].name}`}</span>` : '🌿 중앙 광장 <span>선생님과 만나는 모험의 출발점</span>');
  expeditionButton.hidden = true;
  renderCurrentFocus();renderAcademyBar();
  audio.music = s.settings.music; audio.effects = s.settings.sound;display.apply();
}
function syncAvatar() { if (state) { world.setAvatar(state.character, state.outfit, state.weapon, state.outfits[state.outfit], state.weapons[state.weapon], world.inHunting||world.trainingStatus?-1:state.ride, state.pet, state.hairstyle, state.face); world.dressPet(state.pet >= 0 && !!state.petFriends[state.pet]?.accessory);career.configure(); } }
function openGarden() {
  if (!state) return;
  rememberMenu('meadow', openGarden);
  if (!state) return;
  const s = state, garden = gardenOf(s), seeds = garden.rescued - garden.flowers.filter(f => f >= 0).length;
  openModal(title('목장주인 보리의 부탁', '구름양 돌봄 목장') + `<p>양들을 똑같이 나눠 우리로 데려다주면 보리가 꽃씨를 선물해 줘요. 꽃은 기다리지 않아도 바로 피어나요!</p><p class="garden-progress">🐑 구출 ${garden.rescued} / 3 · 🌱 받은 꽃씨 ${seeds}개</p><div class="flower-plots">${garden.flowers.map((f, i) => `<button class="flower-plot" data-plot="${i}" aria-label="${i + 1}번 화단 ${f < 0 ? '꽃 심기' : '꽃 바꾸기'}"><span>${f < 0 ? '🌱' : FLOWERS[f]}</span>${f < 0 ? '꽃 심기' : '꽃 바꾸기'}</button>`).join('')}</div><p id="garden-message" role="status">${garden.rescued === 3 ? '🏅 보리의 구름양 지킴이! 세 가지 구출을 모두 해냈어요.' : '보리와 첫 번째 구출부터 차근차근 도전해요.'}</p><button id="rescue-start" class="primary wide">${garden.rescued < 3 ? `🐑 보리의 부탁: ${RESCUES[garden.rescued].name}` : '🐑 다시 나눠 보기 (연습)'}</button>`, 'garden-modal');
  $('#rescue-start').onclick = () => openRescue(garden.rescued < 3 ? garden.rescued : 0);
  document.querySelectorAll<HTMLButtonElement>('[data-plot]').forEach(button => button.onclick = () => {
    const slot = Number(button.dataset.plot);
    if (garden.flowers[slot] < 0 && !seeds) { $('#garden-message').textContent = '양들을 구하면 꽃씨를 받을 수 있어요! 아래 구출 버튼을 눌러 주세요.'; return; }
    openModal(title('내가 고르는 꽃', `${slot + 1}번 화단 꾸미기`) + `<p>좋아하는 꽃을 골라요. 나중에 무료로 바꿀 수도 있어요.</p><div class="flower-plots">${FLOWERS.map((flower, i) => `<button class="flower-plot" data-flower="${i}"><span>${flower}</span>${['튤립', '해바라기', '벚꽃'][i]}</button>`).join('')}</div><button id="garden-back" class="secondary wide">화단으로 돌아가기</button>`, 'garden-modal');
    $('#garden-back').onclick = openGarden;
    document.querySelectorAll<HTMLButtonElement>('[data-flower]').forEach(b => b.onclick = () => { if (plantFlower(s, slot, Number(b.dataset.flower))) { persist(); audio.play('berry'); openGarden(); } });
  });
}
function openRescue(round: number) {
  if (!state) return;
  rememberMenu('rescue', () => openRescue(round));
  if (!state) return;
  const s = state, quest = RESCUES[round], pens = Array<number>(quest.groups).fill(0);
  openModal(title('구름양 구출 작전', quest.name) + `<p>${quest.story}</p><p class="garden-progress">양 ${quest.total}마리 ÷ 우리 ${quest.groups}개 = 우리마다 몇 마리?</p><div id="sheep-meadow" class="sheep-meadow" aria-label="남은 양"></div><p>우리의 <b>한 마리 데려오기</b>를 눌러요. 잘못 넣으면 돌려보낼 수 있어요.</p><div class="sheep-pens">${pens.map((_, i) => `<section class="sheep-pen"><h3>${i + 1}번 우리 <span id="pen-count-${i}"></span></h3><div id="pen-sheep-${i}" class="pen-flock"></div><button data-add="${i}" class="secondary">한 마리 데려오기</button><button data-undo="${i}" class="text-button">한 마리 돌려보내기</button></section>`).join('')}</div><p id="rescue-message" role="status" aria-live="polite">모든 우리에 같은 수의 양을 넣어 주세요.</p><button id="rescue-check" class="primary wide">모두 집에 도착했나요?</button><button id="rescue-hint" class="text-button">💡 도움이 필요해요</button><button id="rescue-back" class="text-button">← 목장주인 보리에게 돌아가기</button>`, 'garden-modal');
  const draw = () => {
    const remaining = quest.total - pens.reduce((a, b) => a + b, 0);
    $('#sheep-meadow').textContent = `${'🐑'.repeat(remaining)} ${remaining ? `남은 양 ${remaining}마리` : '모두 우리에 들어갔어요!'}`;
    pens.forEach((n, i) => { $(`#pen-count-${i}`).textContent = `${n}마리`; $(`#pen-sheep-${i}`).textContent = '🐑'.repeat(n); });
    document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(b => b.disabled = remaining === 0);
    document.querySelectorAll<HTMLButtonElement>('[data-undo]').forEach(b => b.disabled = pens[Number(b.dataset.undo)] === 0);
  };
  document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(b => b.onclick = () => { if (pens.reduce((a, n) => a + n, 0) < quest.total) pens[Number(b.dataset.add)]++; draw(); });
  document.querySelectorAll<HTMLButtonElement>('[data-undo]').forEach(b => b.onclick = () => { const i = Number(b.dataset.undo); if (pens[i]) pens[i]--; draw(); });
  $('#rescue-hint').onclick = () => { $('#rescue-message').textContent = `우리 ${quest.groups}개에 한 마리씩 차례대로 넣어 보세요. 한 바퀴 돌 때마다 ${quest.groups}마리가 집에 가요!`; };
  $('#rescue-back').onclick = openGarden;
  $('#rescue-check').onclick = () => {
    if (!pens.every(n => n === quest.total / quest.groups)) { $('#rescue-message').textContent = pens.reduce((a, n) => a + n, 0) < quest.total ? '아직 들판에 양이 남아 있어요. 모두 집으로 데려가 볼까요?' : '양들이 들어간 수가 달라요. 많은 우리에서 적은 우리로 옮겨 보세요!'; return; }
    const rewarded = rescueSheep(s, round, pens); persist(); audio.play('level'); world.celebrate();
    openModal(title('모두 무사히 돌아왔어요!', '보리의 구출 성공!') + `<div class="rescue-success">🐑 🌷 🐑</div><p class="garden-progress">${quest.total} ÷ ${quest.groups} = ${quest.total / quest.groups}</p><p>우리마다 ${quest.total / quest.groups}마리씩! ${rewarded ? '고마운 보리가 꽃씨 1개를 선물했어요.' : '다시 한번 똑같이 나누는 데 성공했어요! 연습에서는 꽃씨를 더 받지 않아요.'}</p><button id="rescue-reward" class="primary wide">보리의 목장으로 가기 🌱</button>`, 'garden-modal');
    $('#rescue-reward').onclick = openGarden;
  };
  draw();
}
let stopSalonThumbnails: (() => void) | null = null;
function clearSalonThumbnails() { stopSalonThumbnails?.(); stopSalonThumbnails = null; }
function closeModal() { quietBackground(document.body,false); clearSalonThumbnails(); if (!keepingMenus) menuHistory.clear(); menuPending = false; audio.setBattle(false); stopSpeech(); preview?.dispose(); preview = null; curriculumRun = null; $('#modal').classList.remove('shop-modal'); ($('#modal') as HTMLDialogElement).close(); if (world!) { world.setPaused(!state); world.clearInput(); } if (modalOpener?.isConnected && !modalOpener.closest('[hidden]')) modalOpener.focus(); }
function openModal(html: string, cls = '') {
  clearSalonThumbnails();
  preview?.dispose(); preview = null; if (world!) { world.setPaused(true); world.clearInput(); }
  const dialog = $('#modal') as HTMLDialogElement; if (!dialog.open) modalOpener = document.activeElement as HTMLElement;
  const tracked = menuPending, parent = tracked ? (menuHistory.hasParent ? previousMenu : null) : menuHistory.current;
  menuPending = false;
  dialog.className = cls; $('#modal-content').innerHTML = `<div class="modal-navigation"><button id="modal-back" type="button" class="secondary" ${!battle && !parent ? 'hidden' : ''}>${battle ? '게임으로 돌아가기' : '← 이전 메뉴'}</button></div>`+html; if (!dialog.open) dialog.showModal();
  decorateUiIcons($('#modal-content'));
  // 저장이 멈춘 창(2026-12-19)에서는 새로 연 메뉴가 잠금 화면 위로 올라오지 않게 잠금을 맨 위로 다시 올려요.
  { const lock = document.getElementById('stale-lock') as HTMLDialogElement | null; if (lock?.open) { lock.close(); lock.showModal(); } }
  { const skin = screenSkin($('#modal-content').querySelector('.modal-heading h2')?.textContent); if (skin) dialog.dataset.skin = skin; else delete dialog.dataset.skin; }
  if(/shop|inventory|salon|room|home/.test(cls)||/data-room|home-editor|data-home/.test(html))decorateCatalogUI($('#modal-content'));
  quietBackground(document.body,!!dialog.querySelector('.battle-paper,.curriculum-question-card,.question,.trail-answer,.reward-banner,.party-question,.community-question,.finsoc-question,[data-astral-answer],#astral-answer'));
  dialog.scrollTop = 0;
  $('#modal-back').onclick=()=>{if(battle){exitBattle();return;}if(parent)parent();else closeModal();};
  $('#modal-content').querySelectorAll<HTMLElement>('[data-close]').forEach(el => {
    if (el.classList.contains('close')) el.setAttribute('aria-label','게임으로 돌아가기');
    else if (/돌아가기|^닫기$|^뒤로가기$/.test(el.textContent ?? '')) el.textContent='게임으로 돌아가기';
    el.onclick = () => { if (battle) exitBattle(); else closeModal(); };
  });
}
function title(kicker: string, name: string) { return `<div class="modal-heading"><div><span class="eyebrow">${kicker}</span><h2>${name}</h2></div><button class="close" data-close aria-label="닫기">×</button></div>`; }
($('#modal') as HTMLDialogElement).addEventListener('cancel', e => { e.preventDefault(); if (battle) exitBattle(); else closeModal(); });

function openFeedback() { showFeedback(openModal, title, closeModal); }
function openPostbox() { showPostboxHub({ open: openModal, close: closeModal, toast, state: () => state, persist: () => persist(), refresh: () => refresh(), openLetter: openPostboxLetter }); }
function openPostboxLetter() { showPostbox({ open: openModal, close: closeModal, toast, reward: berries => {
  if (state && postboxRewardToday(localStorage)) { state.berries += berries; persist(); refresh(); toast(`✉ 편지가 숲길을 따라 날아갔어요! 오늘의 편지 선물 +${berries}베리`); }
  else toast('✉ 편지가 숲길을 따라 날아갔어요! 고마워요.'); } }); }

function openCopyrightNotice() {
  openModal(title('저작권과 이용 안내', '베리숲을 즐겁고 안전하게 이용해요') + `<div class="legal-notice">
    <p class="legal-owner">© ${COPYRIGHT_YEAR} ${COPYRIGHT_OWNER}. <b>베리의 숲 모험학교</b>. All rights reserved.</p>
    <section><span aria-hidden="true">${uiIcon('leaf')}</span><div><strong>등장인물의 이름은 가명이에요</strong><p>게임에 등장하는 모든 인물의 이름은 가명이며, 실제 인물을 가리키지 않습니다. 저작권자 표시는 제작자 명의입니다.</p></div></section>
    <section><span aria-hidden="true">${uiIcon('school')}</span><div><strong>이렇게 이용해도 돼요</strong><p>공식 게임 링크를 학생·보호자·다른 선생님에게 공유하고, 비영리 수업과 가정에서 직접 플레이할 수 있어요.</p></div></section>
    <section><span aria-hidden="true">${uiIcon('cloud')}</span><div><strong>온라인 모험 보관은 선택이에요</strong><p>아이디와 게임 기록을 서버에 보관해 다른 기기에서 이어할 수 있어요. 별도 상세 학습 리포트는 기기에만 남아요. 비밀번호나 복구코드를 친구에게 알려주지 마세요. 계정은 보관함에서 언제든 지울 수 있고, 1년 동안 쓰지 않으면 자동으로 지워져요.</p></div></section><section><span aria-hidden="true">${uiIcon('lock')}</span><div><strong>개인정보 처리방침</strong><p>베리숲은 실명·학교·연락처를 받지 않아요. 무엇을 얼마나 보관하는지는 <a href="./privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>에 모두 적어 두었어요.</p></div></section><section><span aria-hidden="true">${uiIcon('shield')}</span><div><strong>무단 복제는 안 돼요</strong><p>소스 코드, 문제와 글, 그래픽과 음악을 허락 없이 복사·수정·재배포·재호스팅하거나 상업적으로 이용할 수 없어요. 저작권 표시를 삭제해서도 안 돼요.</p></div></section>
    <section><span aria-hidden="true">${uiIcon('map')}</span><div><strong>외부 기술은 각각의 조건을 따라요</strong><p>Three.js 등 외부 오픈소스 구성 요소는 각 제작자의 라이선스가 적용됩니다. 이 안내는 법률이 보장하는 정당한 이용을 제한하지 않습니다.</p></div></section>
    <section><span aria-hidden="true">${uiIcon('book')}</span><div><strong>베리숲의 글꼴</strong><p>큰 제목과 대사에는 온글잎 박다현체, 버튼과 칭호 띠에는 학교안심 나들이, 본문에는 고운돋움을 사용합니다. 각 글꼴의 권리는 원저작자에게 있으며, <a href="./fonts/fairy/OwnglyphParkDaHyun-LICENSE.txt" target="_blank" rel="noopener">박다현체</a>, <a href="./fonts/fairy/HakgyoansimNadeuri-LICENSE.txt" target="_blank" rel="noopener">나들이</a>, <a href="./fonts/forest/LICENSE-GowunDodum.txt" target="_blank" rel="noopener">고운돋움</a>의 이용 조건을 확인할 수 있어요.</p></div></section>
    <p class="note">다른 사이트에 게임을 복사해 올리거나 자료를 활용하고 싶다면 제작자의 서면 허락을 먼저 받아 주세요.</p>
    <button class="primary wide" data-close>확인했어요</button>
  </div>`, 'legal-modal');
}

let startSaveNotice='';
function startScreenError(message:string,saveProblem=false){
  if(saveProblem)startSaveNotice=message;
  $('#start-error').textContent=message;
  const creation=document.querySelector<HTMLDetailsElement>('#start-new-adventure');
  const warning=document.querySelector<HTMLElement>('#start-save-warning');
  // Save-recovery notices stay visible even when the new-adventure form is open.
  if(warning)warning.textContent=startSaveNotice||(creation&&!creation.open?message:'');
}
let forestReady = false;
function showFriendPicture(target: HTMLElement, index: number) {
  target.dataset.previewCharacter = String(index);
  target.setAttribute('aria-label', CHARACTERS[index].name + ' · 친구 그림');
  target.innerHTML = `<img class="start-friend-picture" src="${import.meta.env.BASE_URL}art/ui-icons/friends.webp" alt="모험 친구들">`;
}
async function showStartPreview(index: number) {
  const request = ++startPreviewRequest, target = $('#start-avatar');
  if (!forestReady) return showFriendPicture(target, index);
  if (!startPreview) target.innerHTML = '<span class="start-preview-loading">3D 캐릭터를 불러오는 중…</span>';
  try {
    const module = await import('./world');
    if (request !== startPreviewRequest || $('#start-screen').hidden) return;
    AvatarPreviewRuntime = module.AvatarPreview;
    if (!startPreview) { target.textContent = ''; startPreview = new module.AvatarPreview(target); }
    startPreview.showCharacter(index);
    target.dataset.previewCharacter=String(index);target.setAttribute('aria-label',CHARACTERS[index].name+'의 3D 모습');
    try {
      if (!startPortraits) {
        // 손그림 얼굴·머리·옷 그림이 도착한 뒤에 초상화를 찍어요(최대 4초만 기다려요).
        const art = await import('./remaster/avatar-art');
        await Promise.race([art.whenCharArtReady(), new Promise(resolve => setTimeout(resolve, 4000))]);
        if (request !== startPreviewRequest || $('#start-screen').hidden) return;
        startPortraits = module.characterPortraits();
      }
      document.querySelectorAll<HTMLButtonElement>('.character-choice[data-character]').forEach((button, i) => {
        if (button.querySelector('.character-thumb')) return;
        const portrait = document.createElement('img'); portrait.className = 'character-thumb'; portrait.alt = '';
        portrait.src = startPortraits![i]; button.prepend(portrait);
      });
    } catch { /* Character names and the large animated 3D preview remain available. */ }
  } catch {
    if (request !== startPreviewRequest) return;
    startPreview?.dispose();
    startPreview = null;
    showFriendPicture(target, index);
  }
}
function disposeStartPreviews(){
  startPreviewRequest++;startPreview?.dispose();startPreview=null;
  returningPreviewRequest++;returningPreview?.dispose();returningPreview=null;
}
async function showReturningPreview(s:Save){
  const target=document.getElementById('returning-avatar'),request=++returningPreviewRequest;
  if(!target)return;
  if(!forestReady)return showFriendPicture(target, s.character);
  try{
    const module=await import('./world');
    if(request!==returningPreviewRequest||$('#start-screen').hidden||target!==document.getElementById('returning-avatar'))return;
    AvatarPreviewRuntime=module.AvatarPreview;target.textContent='';
    returningPreview=new module.AvatarPreview(target,true);
    returningPreview.show(s.character,s.outfit,-1,s.outfits[s.outfit]??0,0,s.hairstyle,s.face);
    target.setAttribute('aria-label',s.nickname+'의 현재 옷차림');
  }catch{
    if(request!==returningPreviewRequest)return;
    returningPreview?.dispose();returningPreview=null;
    showFriendPicture(target, s.character);
  }
}
function activeVillageNotices() {
  return VILLAGE_NOTICES.filter(n => (!n.christmas || christmasActive()) && (!n.newYear || newYearActive()));
}
/** 시작 화면 '소식' 알약의 안 읽음 점: 첫 접속 포스터와 같은 본 목록(berry-forest-notice-seen-v1) 하나만 봐요. */
function startPosterNotice() {
  const active = activeVillageNotices();
  return unseenPosterNotice(readSeenNotices(localStorage), active) ?? sortedNotices(active).find(n => n.poster && n.pinned);
}
function syncStartNoticeDot() {
  const dot = document.getElementById('start-notice-unread');
  if (dot) dot.hidden = !unseenPosterNotice(readSeenNotices(localStorage), activeVillageNotices());
}
/** 시작 화면에서 여는 공지 포스터(12/16 합치기): 게임 안 첫 접속 팝업과 같은 포스터 모양을 써요. */
function openStartNotice() {
  const notice = startPosterNotice();
  if (!notice) return;
  markNoticeSeen(localStorage, notice.id); syncStartNoticeDot();
  openModal(noticePosterHtml(notice, import.meta.env.BASE_URL, { cta: true }) + noticeMoreHtml(notice), 'notice-modal notice-poster-modal');
  $('#poster-cta').onclick = () => {closeModal();if(state){if(notice.id==='farm-2026-12-22')openFarm();if(notice.id==='home-2026-12-22')openHomeHub();}};
  ($('#poster-cta') as HTMLButtonElement).focus({ preventScroll: true }); $('#modal-content').scrollTop = 0; $('#modal').scrollTop = 0;
}
function showStart() {
  forestReady = !!world || checkForestGraphics();
  const choices = readChoices(CHARACTERS.length);
  if (choices) { selected = choices.character; selectedGrade = choices.grade; }
  stopAmbienceCycle(); if (world!) { world.setActive(false); } disposeStartPreviews(); $('#hud').hidden = true; $('#start-screen').hidden = false;
  const still = saved?.settings.lowQuality || navigator.hardwareConcurrency <= 4 ||
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
  const activeNotices = activeVillageNotices();
  const unreadNotice = !!unseenPosterNotice(readSeenNotices(localStorage), activeNotices);
  $('#start-screen').classList.toggle('still-forest', !!still);
  // 1/1 이사 뒤 옛 주소는 게임 대신 이사 안내만 보여요. 이 주소의 저장은 읽기만 하고 지우거나 바꾸지 않아요.
  const address = currentAddress();
  if (address.moved && !moveBypassed()) { showMoveScreen(address, storageError || saveStore.status === 'blocked'); return; }
  $('#start-screen').innerHTML = `<div class="forest-landscape" aria-hidden="true">
    <svg width="0" height="0" focusable="false"><filter id="crayon-edge">
      <feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="2" result="grain"/>
      <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>
    </filter></svg>
    ${Array.from({length: 16}, (_, i) => `<i style="left:${(i*37+4)%100}%;top:${(i*23+6)%95}%;animation-delay:-${i*1.7}s"></i>`).join('')}
  </div><section class="welcome-card">
    <div class="start-topbar">
      <div class="start-ribbon" id="forest-warning" role="alert" ${forestReady ? 'hidden' : ''}>
        <span>이 기기에서는 숲 그림을 못 그려요. 선생님께 다른 기기를 부탁해 보세요.</span>
        <button class="secondary" id="forest-retry">다시 시도</button>
      </div>
      <button type="button" class="start-notice-pill" id="start-notice-dot" aria-label="베리숲 주요 소식 보기">
        <img src="${import.meta.env.BASE_URL}art/postbox/envelope.webp" alt="" aria-hidden="true" width="28" height="28" decoding="async" draggable="false">
        <span>소식</span>
        <i class="start-notice-dot" id="start-notice-unread" ${unreadNotice ? '' : 'hidden'} aria-hidden="true"></i>
      </button>
    </div>
    <div class="start-story"><div class="start-wordmark"><span class="logo-mark" aria-hidden="true">${uiIcon('leaf')}</span> BERRY FOREST · 모험 수첩</div>
      <span class="eyebrow">작은 모험, 자라는 생각</span>
      <div class="start-brand-lockup">
        <h1 class="start-sign"><img src="${import.meta.env.BASE_URL}art/brand/sign-c.webp" alt="베리의 숲 모험학교" width="1100" height="723" decoding="async" draggable="false"></h1>
      </div>
      <p class="intro">수학 문제를 풀며 숲을 모험해요</p>
      <div class="start-trail" aria-hidden="true">${uiIcon('compass')}<span></span>${uiIcon('book')}<span></span>${uiIcon('home')}</div>
      <p class="start-story-note">발견하고 · 생각하고 · 함께 자라는 숲<br>1~6학년, 나의 속도로 걸어요.</p><button type="button" class="start-intro-link" id="start-intro-replay">오프닝 보기</button><p class="burning-rule" id="start-burning">${burningStartLine()}</p>
      <div class="start-world-caption" id="start-weather" aria-live="polite"><span class="weather-line">${uiIcon('cloud')} 기상청 날씨를 확인하고 있어요…</span></div>
    </div>
    <div class="start-actions">
      ${addressStartHtml(address)}
      ${saved ? `<section class="returning-adventure" aria-label="저장된 모험"><div class="returning-heading">${uiIcon('book')} 이 기기에 저장된 모험</div><div class="returning-stage-wrap"><div class="returning-character-stage"><div id="returning-avatar" role="img" aria-label="저장된 캐릭터의 현재 옷차림"><span class="start-preview-loading">내 캐릭터를 불러오는 중…</span></div></div><div class="returning-meta"><div class="returning-player"><strong>${escape(saved.nickname)}</strong><span>${saved.grade}학년 · Lv.${saved.level}</span></div><button class="primary wide" id="continue">이어서 놀기</button>${farmBadge(saved,burningNow())?`<p class="returning-farm">${farmBadge(saved,burningNow())}</p>`:''}</div></div></section>` : ''}
      <p id="start-save-warning" class="start-save-warning" role="alert"></p>
      <details class="start-new-adventure" id="start-new-adventure" data-has-save="${!!saved}" ${saved && !choices ? '' : 'open'}><summary>${uiIcon('leaf')} 새로운 모험 만들기 <span>＋</span></summary>
      <div class="start-departure"><div class="departure-kicker"><h2>친구를 골라요</h2><span>마음에 드는 모습을 골라요</span></div>
        <section class="character-selection" aria-label="모험 친구 선택">
          <div class="character-stage"><div id="start-avatar" class="start-avatar" data-preview-character="${selected}"></div><div class="selected-character-info"><span class="character-stage-label">나의 모험 친구</span><strong id="start-character-name">${CHARACTERS[selected].name}</strong><p id="character-desc">${CHARACTERS[selected].desc}</p><small>모습만 달라요<br>능력은 모두 같아요</small></div></div>
          <div class="character-picker" role="group" aria-label="캐릭터 선택">${CHARACTERS.map((c,i)=>`<button type="button" class="character-choice ${i===selected?'selected':''}" data-character="${i}" aria-pressed="${i===selected}"><span class="character-dot" style="--hair:#${c.hair.toString(16)};--skin:#${c.skin.toString(16)}"></span><span class="character-choice-name">${c.name}</span><span class="character-choice-check" aria-hidden="true">✓</span></button>`).join('')}</div>
        </section>
        <div class="start-personalize"><label class="name-label grade-label">몇 학년인가요?</label><div class="grade-picker" role="radiogroup" aria-label="학년 선택">${([1,2,3,4,5,6] as SchoolGrade[]).map(grade=>`<button type="button" data-grade="${grade}" role="radio" aria-checked="${selectedGrade===grade}" class="${selectedGrade===grade?'selected':''}">${grade}<small>학년</small></button>`).join('')}</div>
          <label class="name-label" for="nickname-input">모험가 이름을 적어요</label><input id="nickname-input" maxlength="10" placeholder="모험가 이름을 적어 주세요" autocomplete="off"><p id="start-error" class="error" role="alert"></p>
        </div><button class="primary start-button" id="new-game">모험 시작</button><small class="save-note">모험은 이 기기에 자동으로 저장돼요</small>
      </div></details>
    </div>
    <footer class="start-support"><nav class="start-tools" aria-label="모험 보관과 도움"><button type="button" id="start-account">${uiIcon('phone')} 다른 기기에서 이어하기</button><button type="button" id="start-feedback">${uiIcon('mail')} 의견 보내기</button></nav><button class="legal-link" id="start-legal">© ${COPYRIGHT_YEAR} ${COPYRIGHT_OWNER} · 저작권과 이용 안내</button></footer>
  </section>`;
  if (weatherRegion()) void fetchRealWeather().then(real => {
    const el = document.getElementById('start-weather');
    if (el && !$('#start-screen').hidden) el.innerHTML = real
      ? `<span class="weather-line">${uiIcon(real.weather === 'snow' ? 'snow' : real.weather === 'rain' ? 'cloud' : 'leaf')} ${escape(realWeatherText(real))}</span><small>숲에도 같은 날씨가 찾아와요</small>`
      : `<span class="weather-line">${uiIcon('cloud')} 날씨를 받지 못했어요. 인터넷 확인 후 새로고침해 주세요.</span><small>모험은 바로 시작할 수 있어요.</small>`;
  });
  else $('#start-weather').innerHTML = `<span class="weather-line">${uiIcon('leaf')} 숲의 날씨로 모험해요.</span><small>실제 날씨는 설정에서 켤 수 있어요.</small>`;
  $('#start-screen').scrollTop = 0;
  $('#start-notice-dot').onclick = openStartNotice;
  $('#forest-retry').onclick = () => location.reload();
  const nameField = $<HTMLInputElement>('#nickname-input');
  nameField.value = choices?.nickname ?? '';
  const remember = () => rememberChoices({ nickname: nameField.value, grade: selectedGrade, character: selected });
  nameField.oninput = remember;
  if (!forestReady) {
    $<HTMLButtonElement>('#new-game').disabled = true;
    if (saved) $<HTMLButtonElement>('#continue').disabled = true;
  }
  const creation=$<HTMLDetailsElement>('#start-new-adventure');
  if(saved)void showReturningPreview(saved);
  if(creation.open)void showStartPreview(selected);
  creation.addEventListener('toggle',()=>{startScreenError($('#start-error').textContent??'');if(creation.open)void showStartPreview(selected);else{startPreviewRequest++;startPreview?.dispose();startPreview=null;}});
  document.querySelectorAll<HTMLButtonElement>('[data-grade]').forEach(button => button.onclick = () => { selectedGrade = Number(button.dataset.grade) as SchoolGrade; remember(); document.querySelectorAll<HTMLButtonElement>('[data-grade]').forEach(item => { const on = item === button; item.classList.toggle('selected', on); item.setAttribute('aria-checked', String(on)); }); });
  document.querySelectorAll<HTMLButtonElement>('.character-choice[data-character]').forEach(b => b.onclick = () => { selected = Number(b.dataset.character); remember(); document.querySelectorAll<HTMLButtonElement>('.character-choice[data-character]').forEach(x => { x.classList.toggle('selected', x === b); x.setAttribute('aria-pressed', String(x === b)); }); $('#character-desc').textContent=CHARACTERS[selected].desc;$('#start-character-name').textContent=CHARACTERS[selected].name; void showStartPreview(selected); });
  $('#new-game').onclick = () => {
    if (saveStore.changedSinceLoad()) { showStaleLock(); return; }
    if (saveStore.status === 'blocked') { showSaveBlocked(); return; }
    remember();
    const nickname = $('#nickname-input') as HTMLInputElement; let next: Save;
    try { next = newSave(nickname.value, selected, selectedGrade); } catch (e) { startScreenError((e as Error).message); nickname.focus(); return; }
    if (saved) confirmAction('새 모험을 시작할까요?', `현재 저장된 모험이 새 모험으로 바뀌어요. 먼저 저장 파일을 내려받을 수도 있어요.${saveStore.preservedUnreadable ? ' 읽지 못한 예전 기록은 따로 지켜 둔 그대로 남아요.' : ''}`, () => begin(next, true), true);
    else if (saveStore.preservedUnreadable) confirmAction('정말 새 모험을 시작할까요?', '이 기기에 읽지 못한 예전 모험 기록이 있어요. 그 기록은 따로 지켜 두었고, 새 모험을 시작해도 지워지지 않아요. 예전 모험을 되찾고 싶다면 먼저 선생님께 알려 주세요.', () => begin(next, true));
    else begin(next, true);
  };
  $('#nickname-input').onkeydown = e => { if (e.key === 'Enter') $('#new-game').click(); };
  // 태블릿·휴대폰 화면 키보드가 올라오면 '숲으로 출발하기' 버튼이 가려지지 않게 화면을 끌어올려요.
  $('#nickname-input').onfocus = () => { for (const delay of [350, 700]) setTimeout(() => $('#new-game').scrollIntoView({ block: 'center', behavior: 'smooth' }), delay); };
  if (saved) $('#continue').onclick = () => begin(structuredClone(saved!), false);
  $('#start-account').onclick=account.show;
  const introLink=document.getElementById('start-intro-replay');if(introLink)introLink.onclick=()=>{setIntroParticleScale(saved?.settings.lowQuality?.4:1);playIntro({replay:true});};
  const moveKeep=document.getElementById('start-move-keep');if(moveKeep)moveKeep.onclick=account.show;
  $('#start-legal').onclick = openCopyrightNotice; $('#start-feedback').onclick = openFeedback;
  if (saveStore.status === 'recovered') startScreenError(`이전 저장이 손상되어 직전 정상 기록을 찾았어요. 이어하기로 복구할 수 있어요.${saveStore.preservedUnreadable ? ' 읽지 못한 기록도 따로 지켜 두었어요.' : ''}`,true);
  if (storageError) startScreenError(saveStore.preservedUnreadable ? '이전 기록을 읽지 못해서 따로 지켜 두고 있어요. 선생님께 알려 주세요. 새 모험은 한 번 더 확인한 뒤에 시작돼요.' : '이전 저장을 읽지 못했어요. 선생님께 알려 주거나 새 모험을 시작할 수 있어요.',true);
  if (saveStore.preservedUnreadable) { const keep = document.createElement('button'); keep.type = 'button'; keep.id = 'start-unreadable'; keep.innerHTML = `${uiIcon('book')} 지켜 둔 기록 파일로 받기`; keep.onclick = exportUnreadable; $('.start-tools').append(keep); }
}
function showMoveScreen(address: AddressInfo, unreadable: boolean) {
  $('#start-screen').innerHTML = moveScreenHtml(address, saved ? { nickname: saved.nickname, grade: saved.grade, level: saved.level } : null, unreadable);
  $('#start-screen').scrollTop = 0;
  const keep = document.getElementById('move-keep'); if (keep) keep.onclick = () => { void exportSave(); };
  const login = document.getElementById('move-export'); if (login) login.onclick = account.show;
  $('#move-stay').onclick = () => { setMoveBypass(); showStart(); };
}
async function begin(s: Save, fresh: boolean, imported = false) {
  if (fresh && saveStore.changedSinceLoad()) { showStaleLock(); return; }
  if(fresh||imported)account.detach();
  const launch = document.querySelector<HTMLButtonElement>(fresh?'#new-game':'#continue')??document.querySelector<HTMLButtonElement>('#new-game, #continue');
  const launchLabel = launch?.textContent ?? '';
  if (launch) { launch.disabled = true; launch.textContent = '숲을 준비하고 있어요…'; }
  // 12/18: 예전 폰 추천('낮음')이 저장의 lowQuality로 남아 새 추천을 막지 않게, 터치 기기는 옛 표시를 보지 않아요.
  // 직접 고른 그래픽 단계(berry-graphics-v1)는 그대로 지켜요.
  graphicsLevel = readGraphics(s.settings.lowQuality && !matchMedia('(pointer: coarse)').matches, recommended);
  document.documentElement.dataset.graphics = String(graphicsLevel);
  s.settings.lowQuality = graphicsLevel < 2;
  try { await loadWorld(s.settings.lowQuality); }
  catch {
    if (launch) { launch.disabled = false; launch.textContent = launchLabel; }
    openModal(title('베리숲', '숲을 그리지 못했어요') +
      '<p>다시 열어 보세요. 그래도 안 되면 선생님께 다른 기기를 부탁해 보세요.</p><button id="forest-reopen" class="primary wide">다시 열기</button><button class="secondary wide" data-close>시작 화면으로</button>');
    $('#forest-reopen').onclick = () => location.reload();
    return;
  }
  // 숲을 준비하는 동안 다른 창이 먼저 저장했을 수 있어요.
  if ((fresh || imported) && saveStore.changedSinceLoad()) { showStaleLock(); return; }
  rememberChoices(null);
  if (fresh || imported || saveStore.status === 'recovered') { try { resetLearningRecords(localStorage); } catch { /* optional history */ } }
  adaptiveLevels.clear();
  sessionExpired = false; sessionElapsed = 0; sessionCorrect = 0; sessionWrong = 0;
  closeModal(); disposeStartPreviews(); state = s; preview?.dispose(); preview = null; $('#start-screen').hidden = true; $('#hud').hidden = false;
  if (claimIntro()) {
    const tip=document.createElement('div');
    tip.className='wc-intro';
    tip.setAttribute('role','status');
    tip.textContent='숲이 그림책으로 새 옷을 입었어요. 설정에서 바꿀 수 있어요';
    $('#hud').append(tip);
    setTimeout(()=>tip.remove(),4000);
  }
  world.resetSkills();career.begin(fresh);
  world.setFishingTrophy(!!s.fishing?.completed);world.setScholarSpeed(1+scholarBonus(s).speed);void loadDonationTotal().then(t=>{if(t)world.setDonationGoals(goalsReached(t.total));});world.restore(s);display.apply(); if(saveStore.status==='recovered')toast('직전 정상 사본에서 모험 기록을 복구했어요.'); world.dressPet(s.pet >= 0 && !!s.petFriends[s.pet]?.accessory); world.setActive(true);if(s.world2.location){const l={...s.world2.location};career.enterWorldTwo(l.region,l.boss);}else if(s.career.location?.kind==='hunting')career.enterHunting(s.career.location.zone); audio.music = s.settings.music; audio.effects = s.settings.sound; startAmbienceCycle(); audio.start(); refresh(); persistState(fresh || imported);
  if (fresh) {
    try { localStorage.setItem('berry-forest-navigation-intro','2026-10'); } catch { /* Optional guide preference only. */ }
    switchStage(0); world.guideTo('guide'); toast('중앙 광장에 왔어요! 선생님을 만나고, 왼쪽 상점거리 · 오른쪽 나의 집 · 아래쪽 모험 길을 골라요.');
  } else {
    // 이어하기에서는 안내 창을 띄우지 않아요. 도움말은 모험 수첩에 있어요.
  }
  // 첫 접속 안내는 한 번에 하나만(12/16 합치기): 안 본 포스터 공지가 있으면 포스터, 없으면 '새 소식' 안내창.
  setTimeout(() => { if (state !== s || ($('#modal') as HTMLDialogElement).open) return; if (!fresh && showNoticePosterPopup()) return; showNoticePrompt({notices: VILLAGE_NOTICES.filter(n => !n.christmas || christmasActive()), openBoard: openNoticeBoard}); }, 900);
  if (!fresh && shouldRemindBackup(localStorage, s.level)) setTimeout(() => toast('💾 설정(⚙)에서 저장 파일을 내려받아 두면 기기를 바꿔도 모험을 지킬 수 있어요.'), 3500);
}
function showSessionSummary() {
  if (!state) return; sessionExpired = false; world.setPaused(true); world.clearInput(); persist();
  const mins = Math.floor(sessionElapsed / 60), secs = sessionElapsed % 60;
  const insight = learningInsight(state);
  openModal(title('오늘의 모험 정리', '오늘도 한 뼘 자랐어요!') + `<div class="arena-intro"><div class="arena-symbol">🌟</div><p>함께한 시간 <b>${mins}분 ${secs}초</b><br>맞힌 문제 <b>${sessionCorrect}개</b> · 다시 도전한 문제 <b>${sessionWrong}개</b></p><div class="learning-insight"><p><b>👍 잘 이해한 내용</b>${escape(insight.strong)}</p><p><b>🌱 다시 연습할 내용</b>${escape(insight.review)}</p><p><b>🧭 추천 임무</b>${escape(insight.recommend)}</p></div><p class="note">점수보다 어떤 생각이 자랐는지를 먼저 보여 줘요.</p><button class="secondary wide" id="session-review">학습 기록과 복습 보기</button><button class="primary wide" id="session-finish">오늘은 여기까지</button></div>`);
  $('#session-review').onclick = () => openNotebook();
  $('#session-finish').onclick = () => { persist(); closeModal(); state = null; audio.music = false; showStart(); };
}
function learningInsight(s: Save) {
  const attempted = curriculumRegions().map(region => { const p = s.curriculum.units[region.id], total = p.correct + p.wrong; return { name: region.name, total, rate: total ? p.correct / total : -1 }; }).filter(item => item.total > 0);
  const strong = attempted.filter(item => item.total >= 3 && item.rate >= .8).sort((a, b) => b.rate - a.rate)[0]?.name ?? '조금 더 풀면 잘 이해한 내용을 찾을 수 있어요';
  const needs = attempted.filter(item => item.rate < .8).sort((a, b) => a.rate - b.rate)[0];
  const next = curriculumRegions().find(region => !curriculumUnitComplete(s, region.id));
  return { strong, review: needs?.name ?? '틀린 문제 기록이 쌓이면 알려 줄게요', recommend: next ? `${next.name}의 다음 열린 단계` : `${s.grade}학년 졸업 모험 다시 도전하기` };
}
const GRADE_OVERVIEW: Record<SchoolGrade, string> = {
  1: '9까지와 100까지의 수, 모으기와 가르기, 덧셈과 뺄셈, 여러 가지 모양, 시계, 규칙 찾기',
  2: '네 자리 수, 덧셈과 뺄셈, 곱셈구구, 길이 재기, 시각과 시간, 여러 가지 도형, 규칙 찾기, 표와 그래프',
  3: '계산, 도형, 길이와 시간, 분수와 소수, 원, 측정, 그림그래프',
  4: '큰 수, 곱셈과 나눗셈, 각도, 분수와 소수의 덧셈·뺄셈, 삼각형·사각형·다각형, 규칙, 막대·꺾은선그래프',
  5: '약수와 배수, 혼합 계산, 분수와 소수의 계산, 합동과 대칭, 둘레와 넓이, 평균과 가능성',
  6: '분수와 소수의 나눗셈, 비와 비율, 비례식, 원의 넓이, 입체도형, 띠그래프와 원그래프'
};
function openTodayAdventure() {
  if (!state || storyActivityOpen || battle || curriculumRun) return;
  rememberMenu('today', openTodayAdventure);
  const choice = recommendAdventure(state, curriculumRegions(), () => true);
  openModal(title('🧭 오늘의 모험 하나', choice.title) + `<div class="adventure-intro"><span aria-hidden="true">${choice.kind === 'project' ? '🌷' : choice.kind === 'review' || choice.kind === 'calculation' ? '🌱' : '🧭'}</span><p>${escape(choice.detail)}</p><p class="note">다른 모험을 골라도 괜찮아요. 쉬었다 와도 기록은 남아요.</p></div><button id="adventure-go" class="primary wide">${choice.kind === 'guide' ? '길 안내 시작하기' : '이 모험 해 보기'} →</button><button id="adventure-help" class="secondary wide">이동과 조작 방법 보기</button><button class="text-button wide" data-close>자유롭게 둘러볼게요</button>`, 'adventure-modal');
  $('#adventure-help').onclick = openGuide;
  const choices = document.createElement('div'); choices.className='nav-links';
  choices.innerHTML='<button id="adventure-choose" class="secondary">다른 모험 고르기</button><button id="adventure-daily" class="secondary">오늘의 미션·보상</button>';
  $('#adventure-go').after(choices);
  $('#adventure-choose').onclick=openAdventureMap; $('#adventure-daily').onclick=openDaily;
  $('#adventure-go').onclick = () => {
    if (!state) return;
    if (choice.kind === 'guide') {
      closeModal(); let name = world.guideTo(choice.guide);
      if (!name && !world.inRoom && journeyFor(state).stage > 0) { switchStage(0); name = world.guideTo(choice.guide); }
      toast(name ? `🧭 ${name}까지 화살표를 따라가요!` : '가까운 친구를 만나거나 지도를 열어 모험을 골라요.');
    } else if (choice.kind === 'story') openStoryBoard();
    else if (choice.kind === 'review' && choice.unit) void startCurriculumReview(choice.unit);
    else if (choice.kind === 'calculation') openReview();
    else if (choice.kind === 'project') openVillageProjects();
    else if (choice.kind === 'expedition') openExpeditionBoard();
    else if (choice.kind === 'region' && choice.unit) {
      if (NEW_CURRICULUM_UNITS.includes(choice.unit as NewCurriculumUnitId)) void openCurriculumUnit(choice.unit as NewCurriculumUnitId);
      else openStageMap(choice.unit as ForestKind);
    }
    if (choice.kind === 'guide' && matchMedia('(max-width: 600px)').matches) setQuestCollapsed(true);
  };
}
function openVillageProjects() {
  if (!state) return;
  rememberMenu('projects', openVillageProjects);
  if (!state) return;
  const s = state, blocked = !!s.expedition.active || !!s.story.active;
  openModal(title('🌷 수학으로 달라지는 숲', '정원 만들기 놀이') + `<p>직접 세고, 길이를 맞추고, 똑같이 나누면 마을에 새 장소가 생겨요.</p>${blocked ? '<p class="note">진행 중인 편지나 별빛 원정을 마친 뒤 마을 만들기를 시작해요.</p>' : ''}<div class="village-project-list">${VILLAGE_PROJECTS.map((project, id) => {
    const done = s.adventure.completed.includes(id), active = s.adventure.active?.project === id, available = id === s.adventure.completed.length;
    return `<section class="village-project-card"><span>${project.icon}</span><div><strong>${project.name}</strong><small>${done ? project.result : active ? '만들던 모습이 저장되어 있어요' : available ? '지금 함께 만들 수 있어요' : '앞의 장소를 먼저 완성해요'}</small></div><button data-project="${id}" ${!done && (blocked || !available) ? 'disabled' : ''}>${done ? '다시 꾸미기' : active ? '이어 하기' : '만들기'}</button></section>`;
  }).join('')}</div><button class="text-button wide" data-close>마을로 돌아가기</button>`, 'adventure-modal');
  document.querySelectorAll<HTMLButtonElement>('[data-project]').forEach(button => button.onclick = () => {
    const id = Number(button.dataset.project); if (!state) return;
    if (state.adventure.completed.includes(id)) {
      if (state.expedition.active || state.story.active) { toast('진행 중인 모험을 마친 뒤 마을에서 구경해요.'); return; }
      if (state.adventure.active) { toast('만들던 장소를 먼저 마쳐 주세요.'); return; }
      if (!redesignProject(state, id)) return; if(!enterHomeGarden()) return; persist(); renderVillageProject(); return;
    }
    if (blocked || (!state.adventure.active && !beginProject(state, id))) return;
    if (!enterHomeGarden()) return;
    persist(); renderVillageProject();
  });
}
function renderVillageProject(message = '', hint = false) {
  if (!state?.adventure.active) return;
  const work = state.adventure.active, project = VILLAGE_PROJECTS[work.project], spec = workSpec(work), sum = work.values.reduce((a, b) => a + b, 0);
  const focused = document.activeElement?.id;
  const focusedDesign = (document.activeElement as HTMLElement)?.dataset.design, focusedValue = (document.activeElement as HTMLElement)?.dataset.value;
  const focusedFlower = (document.activeElement as HTMLElement)?.dataset.flowerCell, focusedBasket = (document.activeElement as HTMLElement)?.dataset.fruitBasket;
  const visual = work.project === 0 ? `<div class="project-grid" style="--columns:${spec.columns}" aria-label="${spec.rows}줄에 ${spec.columns}칸인 꽃밭">${Array.from({ length: spec.target }, (_, i) => `<button data-flower-cell="${i}" aria-label="${i + 1}번째 꽃 자리까지 심기" class="${i < sum ? 'filled' : ''}">${i < sum ? ['🌷', '🌼', '🪻'][work.design.color] : '·'}</button>`).join('')}</div>`
    : work.project === 1 ? `<div class="project-path ${work.design.curved ? 'curved' : 'straight'}" role="img" aria-label="${sum}개로 만든 길 ${sum * spec.step}미터">${Array.from({ length: Math.min(sum, spec.max) }, () => '<span>🪨</span>').join('') || '🌱'}<strong>만든 길 ${sum * spec.step} m</strong></div>`
    : `<div class="project-baskets">${work.values.map((n, i) => `<div><button data-fruit-basket="${i}" draggable="${n > 0}" aria-label="${i + 1}번 바구니 선택 또는 과일 놓기"><b>${i + 1}번 바구니</b><p>${'🍎'.repeat(n) || '🧺'}</p></button></div>`).join('')}</div>`;
  const designControls = work.project === 0 ? `<fieldset class="design-options"><legend>꽃밭 모양</legend>${designOptions(0, work.grade).map(rows => `<button data-design="rows" data-value="${rows}" aria-pressed="${work.design.rows === rows}">${rows}줄 · ${spec.target / rows}칸</button>`).join('')}<div>${['분홍 꽃', '노란 꽃', '보라 꽃'].map((color, id) => `<button data-design="color" data-value="${id}" aria-pressed="${work.design.color === id}">${color}</button>`).join('')}</div></fieldset>`
    : work.project === 1 ? `<fieldset class="design-options"><legend>길 모양 · 길이와 돌 수는 같아요</legend>${[false, true].map(curved => `<button data-design="curved" data-value="${curved}" aria-pressed="${work.design.curved === curved}">${curved ? '굽은 길' : '곧은 길'}</button>`).join('')}</fieldset>`
    : `<fieldset class="design-options"><legend>바구니 수</legend>${designOptions(2, work.grade).map(count => `<button data-design="baskets" data-value="${count}" aria-pressed="${work.design.baskets === count}">${count}개</button>`).join('')}</fieldset><button id="fruit-source" draggable="true">🍎 남은 과일 ${spec.max - sum}개 · 선택하기</button><p class="note">과일이나 바구니를 선택하고 다른 바구니를 누르면 하나를 옮겨요. 끌어 놓거나 아래 ＋·− 버튼을 써도 돼요.</p>`;
  openModal(title(`${project.icon} 우리 마을 만들기`, project.name) + `<p class="project-task">${spec.task}</p>${designControls}${work.project === 0 ? '<p class="note">꽃 자리를 눌러 그 자리까지 심거나, 꽃을 끌어 놓아 보세요. 아래 ＋·−로 한 송이씩 세어도 좋아요.</p><button id="flower-source" draggable="true">🌱 꽃 선택하기</button>' : ''}${visual}<div class="project-controls">${work.values.map((value, i) => `<section><label>${spec.groups > 1 ? `${i + 1}번 바구니` : '필요한 수'}<output>${value}${spec.unit}</output></label><div><button id="project-minus-${i}" data-project-group="${i}" data-project-direction="-1" aria-label="${i + 1}번 수 1 줄이기" ${value === 0 ? 'disabled' : ''}>−</button><button id="project-plus-${i}" data-project-group="${i}" data-project-direction="1" aria-label="${i + 1}번 수 1 늘리기" ${value >= spec.max || spec.groups > 1 && sum >= spec.max ? 'disabled' : ''}>＋</button></div></section>`).join('')}</div>${spec.groups > 1 ? `<p>남은 과일 ${spec.max - sum}개</p>` : ''}<p class="project-feedback" role="status">${message || '더하고 덜어내며 생각해요. 중간 모습도 바로 저장돼요.'}</p>${hint ? `<p class="recovery-help">💡 ${spec.hint}</p>` : ''}<button id="project-check" class="primary wide">이렇게 완성하기</button><button id="project-hint" class="text-button wide">💡 다른 방법으로 생각하기</button><button id="project-back" class="text-button wide">저장하고 다음에 이어 하기</button>`, 'adventure-modal');
  const flowerSource = document.querySelector<HTMLButtonElement>('#flower-source'); if (flowerSource) { flowerSource.onclick = () => { $('.project-feedback').textContent = '꽃을 놓을 자리를 골라요.'; }; flowerSource.ondragstart = e => { e.dataTransfer?.setData('text/plain', 'flower'); }; }
  const updateProject = () => { if (!state) return; persist(); world.updateStoryVillage(state); renderVillageProject('', hint); };
  document.querySelectorAll<HTMLButtonElement>('[data-design]').forEach(b => b.onclick = () => { if (state && changeDesign(state, b.dataset.design as 'rows' | 'color' | 'curved' | 'baskets', b.dataset.design === 'curved' ? b.dataset.value === 'true' : Number(b.dataset.value))) updateProject(); });
  document.querySelectorAll<HTMLButtonElement>('[data-flower-cell]').forEach(b => {
    const plant = () => { if (!state?.adventure.active) return; const target = Number(b.dataset.flowerCell) + 1; while (state.adventure.active.values[0] !== target) if (!adjustProject(state, 0, state.adventure.active.values[0] < target ? 1 : -1)) break; audio.play('berry'); updateProject(); };
    b.onclick = plant; b.ondragover = e => e.preventDefault(); b.ondrop = e => { e.preventDefault(); plant(); };
  });
  let selectedFruit = -2;
  const chooseFruit = (from: number) => {
    if (from >= 0 && !work.values[from]) { selectedFruit = -2; $('.project-feedback').textContent = '남은 과일이나 과일이 있는 바구니를 먼저 골라요.'; return; }
    selectedFruit = from; $('.project-feedback').textContent = from === -2 ? '남은 과일이나 과일이 있는 바구니를 골라요.' : from === -1 ? '남은 과일 하나를 놓을 바구니를 골라요.' : `${from + 1}번에서 옮길 바구니를 골라요.`;
  };
  const source = document.querySelector<HTMLButtonElement>('#fruit-source');
  if (source) { source.onclick = () => chooseFruit(-1); source.ondragstart = e => { selectedFruit = -1; e.dataTransfer?.setData('text/plain', 'fruit'); }; }
  document.querySelectorAll<HTMLButtonElement>('[data-fruit-basket]').forEach(b => {
    const to = Number(b.dataset.fruitBasket);
    const place = () => { if (!state) return; const moved = selectedFruit === -1 ? adjustProject(state, to, 1) : moveFruit(state, selectedFruit, to); if (moved) { audio.play('berry'); updateProject(); } else chooseFruit(to); };
    b.onclick = () => { if (selectedFruit === -2) chooseFruit(to); else if (selectedFruit === to) chooseFruit(-2); else place(); };
    b.ondragstart = e => { chooseFruit(to); e.dataTransfer?.setData('text/plain', 'fruit'); };
    b.ondragover = e => e.preventDefault(); b.ondrop = e => { e.preventDefault(); place(); };
  });
  document.querySelectorAll<HTMLButtonElement>('[data-project-group]').forEach(button => button.onclick = () => { if (!state || !adjustProject(state, Number(button.dataset.projectGroup), Number(button.dataset.projectDirection))) return; audio.play(work.project === 1 ? 'chop' : 'berry'); updateProject(); });
  $('#project-hint').onclick = () => renderVillageProject('', true);
  $('#project-back').onclick = openVillageProjects;
  $('#project-check').onclick = () => {
    if (!state) return;
    if (!finishProject(state)) { renderVillageProject(work.project === 2 ? '모든 바구니의 양과 남은 과일을 비교해요. 하나씩 옮겨도 좋아요.' : work.project === 1 ? '만든 길의 길이가 목표와 같은지 확인해요.' : '꽃밭의 모든 칸에 한 송이씩 놓을 수 있는 수인지 다시 세어 봐요.', hint); return; }
    persist(); refresh(); world.updateStoryVillage(state); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) world.celebrate(); audio.play('level');
    openModal(title('🌟 우리가 바꾼 마을', project.name + ' 완성!') + `<div class="adventure-intro"><span>${project.icon}</span><p>${spec.explanation}</p><p>${project.result}</p></div><button id="project-look" class="primary wide">달라진 장소 보러 가기 →</button><button id="project-more" class="secondary wide">다음 마을 만들기 보기</button>`, 'adventure-modal');
    $('#project-look').onclick = () => { closeModal(); world.guideTo(`villageProject${work.project}` as GuideKind); };
    $('#project-more').onclick = openVillageProjects;
  };
  if (focused) document.getElementById(focused)?.focus();
  else if (focusedDesign) document.querySelector<HTMLElement>(`[data-design="${focusedDesign}"][data-value="${focusedValue}"]`)?.focus();
  else if (focusedFlower !== undefined) document.querySelector<HTMLElement>(`[data-flower-cell="${focusedFlower}"]`)?.focus();
  else if (focusedBasket !== undefined) document.querySelector<HTMLElement>(`[data-fruit-basket="${focusedBasket}"]`)?.focus();
}
function openGuide() {
  if (!state) return;
  rememberMenu('help', openGuide);
  navPage('도움말', '<div class="nav-intro"><h3>수학숲에서 시작하는 모험</h3><p>아래쪽 메인 입구에서 내 학년의 수학숲을 탐험해요. 광장에서는 학년과 관계없이, 수학숲에서는 같은 학년·숲·단계의 친구들을 만나요. 모험학교에서 직업과 스킬을 배우고, 상점과 나의 집도 둘러보세요.</p></div><div class="nav-section"><h3>어디에 있나요?</h3><p>이야기 의뢰 → <b>수학숲으로 모험하기</b><br>방·정원·주민 → <b>나의 집</b><br>오늘의 미션 → <b>오늘의 모험</b><br>발견·친구·학습 기록 → <b>모험 수첩</b><br>운영자 소식 → <b>광장 입구 공지판</b></p><p>PC: 방향키 또는 WASD로 이동, E로 대화, Space로 점프해요.<br>휴대폰: 왼쪽 조이스틱으로 이동하고 가까이 가서 대화 버튼을 눌러요.</p></div>'+burningHelpHtml()+'<div class="nav-section"><h3>세 걸음이면 시작해요</h3><p>① 조이스틱·방향키로 이동 → ② 가까이서 E·대화 → ③ 지도에서 목적지를 골라요.<br>직업은 레벨 10에 선택하고 30·60·100·200에 전직해요. 학교에서 무료 실습을 마치면 돼요.<br>친구와 대화하려면 중앙 광장의 💬 광장 대화를 눌러요.<br>화면 접기는 큰 정보를 숨기고, 시야의 넓게는 게임 속 풍경을 더 보여줘요.</p></div><button class="secondary wide" data-nav="school">모험학교로 · 전직과 수련</button><button class="secondary wide" data-nav="chat">중앙 광장에서 대화 열기</button><button class="secondary wide" data-nav="hall">🏆 명예의 전당 · 레벨·베리 부자</button><button class="primary wide" data-nav="map">지도 펼치기</button>',{map:openNavigation,hall:()=>hall.show(),school:enterAcademy,chat:()=>{closeModal();switchStage(0);plaza.sync();document.querySelector<HTMLButtonElement>('#plaza-chat-toggle')?.click();}});
}
const recommended = recommendGraphics(matchMedia('(pointer: coarse)').matches, navigator.hardwareConcurrency, (navigator as Navigator & {deviceMemory?:number}).deviceMemory);
let graphicsLevel:number = recommended;
function setGraphics(level:number) {
  if (!graphics[level]) return;
  graphicsLevel = level;
  document.documentElement.dataset.graphics = String(level);
  if (!writeGraphics(level)) { toast('이 기기에서는 그래픽 단계를 기억할 수 없어요.'); }
  const low = level < 2;
  if (!state) return;
  state.settings.lowQuality = low;
  refresh();
  world.quality(low,level);
  world.setWeather(null);
  refreshAmbience();
  persist();
}

async function loadWorld(lowQuality:boolean) {
  if (world!) { world.quality(lowQuality,graphicsLevel); return; }
  const module = await import('./world'); AvatarPreviewRuntime = module.AvatarPreview; makeCharacterRuntime = module.makeCharacter; world = new module.World($('#world'),lowQuality,graphicsLevel);const currentChampion=champion.current();world.setChampionRanks(currentChampion.entries,currentChampion.cached);
  const dialog = $<HTMLDialogElement>('#modal');
  world.onFrameSeconds = frameHint(
    // 광장 대화창이 열려 있으면 띄우지 않는다(가로 폰·좁은 화면에서 아래 가운데 안내가 '보내기'를 덮음, 12/18 e2e). 닫으면 다시 잰다
    () => !!state && graphicsLevel > 0 && !battle && !dialog.open && !world.paused && !document.hidden && (document.getElementById('plaza-chat')?.hidden ?? true),
    () => setGraphics(graphicsLevel-1),
  );
  mountGraphicsRecovery($('#world canvas') as HTMLCanvasElement,{active:()=>!!state,paused:()=>world.paused,freeze:()=>world.setPaused(true),persist:()=>{persist();return saveStore.status!=='error';},light:()=>{setGraphics(Math.min(graphicsLevel,1));},resume:previous=>{world.setTextInputFocus(false);world.clearInput();world.setPaused(previous||!state||sessionExpired||($('#modal') as HTMLDialogElement).open||bubbleOpen());},download:exportSave});
  world.onCollect = id => { if (!state) return; const value = collectBerry(state, id); if (!value) return; audio.play('berry'); refresh(); persist(); toast(`🍓 베리 +${value}`); };
  world.onStar = id => { if (!state || !collectExpeditionStar(state, id)) return; audio.play('berry'); refresh(); persist(); toast(`✦ 별빛 표식 ${state.expedition.active!.stars.length} / 3`); };
  world.onPetWalk = distance => { if (state && walkWithPet(state, distance)) { persist(); const friend = petFriend(state); if ([3, 8, 12].includes(friend.bond)) toast(`🐾 펫과 더 친해졌어요! 인벤토리에서 새 재주와 목걸이를 확인해요.`); } };
  world.onStageLoaded = () => { syncShadows(); refreshChristmas(); };
  world.onJump = () => audio.play('jump'); world.onRescue = () => toast('폭신한 길로 돌아왔어요. 다시 가 볼까요?');
  world.onNear = (name, id) => { if((id==='huntingGate'||id==='world2Gate'||id==='shopStreet')&&matchMedia('(max-width:600px)').matches)setQuestCollapsed(true); nearNpcName = name || nearNpcName; $('#interact').hidden = !name; const verb = actionVerb(id); $('#interact').textContent = name ? id?.startsWith('tree') ? `${name} · F로 휘두르기` : `${name} · ${verb} E` : ''; $('#touch-talk').textContent = verb; $('#touch-attack').hidden = !id?.startsWith('tree'); };
  world.onAttack = id => { if (!state) return; if (!id) { audio.play('swing'); return; } const result = world.hitTree(id, treeDamage(state)); if (!result) return; audio.play('chop'); if (!result.fell) { toast(`통통! 나무가 흔들렸어요 · ${result.remaining}만큼 남았어요`); return; } const reward = (2 + Math.floor(Math.random() * 3)) as 2 | 3 | 4, value = fellTree(state, Number(id.slice(4)), reward); if (!value) return; audio.play('berry'); refresh(); persist(); toast(`🌳 나무를 베었어요! 🍓 +${value}베리`); };
  world.onInteract = id => { if (!state || bubbleOpen()) return; if (id === 'storyFriend') { openModal(title('편지 친구 · 달래', '네 편지를 받고 찾아왔어!') + '<p>흩어진 편지를 모아 줘서 고마워. 이제 마을에서 자주 만나자! 호수 다리와 별빛 쉼터도 함께 구경하고 싶어.</p><button class="primary wide" data-close>또 만나!</button>'); return; } const line = greetingFor(id, Math.random, { ...lineContext(), christmas: christmasActive() }); if (line) { world.setPaused(true); world.clearInput(); showBubble(nearNpcName || '마을 친구', line, () => { world.setPaused(!state); world.clearInput(); handleInteract(id); }, index => audio.talk(index)); return; } handleInteract(id); };
  const handleInteract = (id: string) => { if (!state) return;if(id==='championStatue'){hall.show();return;}if(id==='postbox'){openPostbox();return;}if(id==='donationBox'){openDonation();return;}if(id==='stockExchange'){openEnhancedStockMarket();return;}if(id==='berryBank'){openEnhancedBank();return;}if(id.startsWith('bench')){world.sitOnBench(id);return;}if(id==='berryMachine'){openBerryMachine();return;}if(id==='potionWorkshop'){openPotionWorkshop();return;}if(id==='fishingDock'){openFishing();return;}if(id.startsWith('gardenGuest')){const guest=guests[Number(id.slice(11))];toast(guest[0]+' · '+guest[2]);world.reactPet('happy');return;}if(id==='farmGate'){openFarm();return;}if(astral.onInteract(id))return; if(id.startsWith('roomUse')){world.beginRoomActivity(Number(id.slice(7)));return;}if(id==='world2Gate'||id==='world2Board'){career.showWorldTwo();return;}if(id.startsWith('world2Beacon')){career.lightWorldTwoBeacon(Number(id.slice(12)));return;}if(id==='huntingGate'){career.showHunting();return;}if(id==='huntingExit'){career.exitHunting();return;}if(id.startsWith('huntingZone')){career.enterHunting(Number(id.slice(11)));return;}if(id==='trainingExit'){career.exitTraining();return;}if(id==='academyPractice'){career.showPractice();return;} if(id==='academyGate'){enterAcademy();return;}if(id==='academyExit'){leaveAcademy();return;}if(id==='academyTeacher'||id==='academyBook'){openAcademyMenu();return;}if(id==='academyRecords'){openAcademyMenu(true);return;} const journey = journeyFor(state); if (id === 'homesteadGate') {openHomeHub();} else if (id === 'homeEditor') openHomestead(); else if (id === 'shopStreet') enterShopStreet(); else if(id==='marketExit'){world.exitMarket(state);syncAvatar();closeModal();refresh();persist();} else if (id === 'homeExit') {persist();switchStage(0);} else if (id.startsWith('homeVisitor')) openHomeVisitor(Number(id.slice(11))); else if (id.startsWith('homeObject')) interactHomeObject(Number(id.slice(10))); else if (id === 'discovery') openCurrentDiscovery(); else if (id.startsWith('forestWork')) openForestWork(Number(id.slice(10))); else if (id.startsWith('trailSeed')) { if (collectTrailSeed(state, Number(id.slice(9)))) { persist(); world.refreshForestTrail(state); refresh(); audio.play('berry'); toast(`✦ 빛씨앗 묶음 ${state.forestTrail.seeds.length}/6 · 나무 등불로 가져가요!`); } } else if (id.startsWith('trailLamp')) openTrailLamp(Number(id.slice(9))); else if (id.startsWith('tree')) world.attack(); else if (id.startsWith('villageProject')) openVillageProjects(); else if (id === 'storyMailbox') openStoryBoard(); else if (id.startsWith('storyClue')) collectStoryClue(Number(id.slice('storyClue'.length))); else if (id === 'storyPuzzle') void startStoryQuestion(); else if (id === 'guide') openPlazaWelcome(); else if (id === 'shepherd') openGarden(); else if (id === 'weapon' || id === 'outfit') openShop(id); else if (id === 'ride') openRideShop(); else if (id === 'pet') openPetShop(); else if (id === 'fishMerchant') openFishMerchant(); else if (id === 'beauty') openBeauty(); else if (id === 'secretMerchant') openSecretMerchant(); else if (id === 'arena') openArena(); else if (id === 'journey') openAdventureMap(); else if (id === 'room') enterMyRoom(); else if (id === 'roomDecor') openRoom(); else if (id === 'roomExit') { state.room.inside=false; world.enterHomestead(state,true); closeModal(); refresh(); persist(); toast('내 정원으로 돌아왔어요!'); } else if (id === 'village') switchStage(0); else if (id === 'noticeBoard') openNoticeBoard(); else if (id === 'hallGuide') hall.show(); else if (id === 'unit') openVillageBoard(); else if (id === 'next') openNextGate(); else if (id.startsWith('expMonster')) { const monsterId = Number(id.slice('expMonster'.length)), monster = stageMonsters(state.journey.stage)[monsterId]; if (state.forest === 'division' && state.expedition.active && monster) startBattle(monster.type, false, id); } else if (id.startsWith('shadow')) { const mistake = shadowList[Number(id.slice(6))]; if (mistake) void startCurriculumReview(mistake.unit, mistake); } else if (id.startsWith('monster')) { const huntId = Number(id.slice(7)); beginHuntBattle(stageMonsters(journey.stage)[huntId].type, id); } };
}
$('#interact').onclick = () => world.interact(); $('#touch-talk').onclick = () => world.interact(); $('#touch-attack').onpointerdown = e => { e.preventDefault(); world.attack(); }; $('#touch-jump').onpointerdown = e => { e.preventDefault(); world.jump(); };
function openStoryBoard() {
  if (!state) return;
  rememberMenu('stories', openStoryBoard);
  if (!state) return;
  const s = state, active = s.story.active;
  const cards = STORY_CHAPTERS.map((chapter, id) => {
    const done = s.story.completed.includes(id), unlocked = canEnter(s, chapter.stage, s.forest);
    return `<div class="story-chapter"><span class="story-chapter-icon">${chapter.icon}</span><div><strong>${chapter.title}</strong><small>${s.forest === 'division' ? '나눗셈' : s.forest === 'multiplication' ? '곱셈' : s.forest === 'addition' ? '덧셈' : '뺄셈'}숲 ${chapter.stage}단계 · ${done ? '다시 보기 (보상 없음)' : unlocked ? `첫 완주 선물: ${chapter.gift}` : `${chapter.stage}단계를 먼저 열어 주세요`}</small></div><button data-story-start="${id}" ${!unlocked || !!active || !!s.expedition.active ? 'disabled' : ''}>${done ? '다시 보기' : '시작'}</button></div>`;
  }).join('');
  const progress = active ? `<p class="story-progress"><b>${STORY_CHAPTERS[active.chapter].title}</b> · 단서 ${active.found.length}/3${active.solved ? ' · 문제 해결!' : ''}<br>${s.expedition.active ? '별빛 원정을 마치면 편지 모험을 이어갈 수 있어요.' : '다른 곳에 가거나 새로고침해도 여기부터 이어져요.'}</p><button id="story-continue" class="primary wide" ${s.expedition.active ? 'disabled' : ''}>${active.solved ? '편지 전하고 이야기 마치기' : `${active.forest === 'division' ? '나눗셈' : active.forest === 'multiplication' ? '곱셈' : active.forest === 'addition' ? '덧셈' : '뺄셈'}숲 ${STORY_CHAPTERS[active.chapter].stage}단계로 가기`}</button>` : '';
  openModal(title('수학숲으로 모험하기 / 이야기 의뢰', '숲 친구들의 부탁') + `<p class="shop-explainer">안전한 길의 단서 3개를 찾아 수학 문제를 풀어요. 틀려도 괜찮고, 시간제한도 없어요. 선물은 내 방에 놓는 장식이에요.</p>${progress}<div class="story-chapters">${cards}</div><button class="text-button wide" data-close>다음에 할게요</button>`, 'story-modal');
  document.querySelectorAll<HTMLButtonElement>('[data-story-start]').forEach(button => button.onclick = () => {
    const chapter = Number(button.dataset.storyStart);
    if(world.inHomestead||world.inRoom||journeyFor(s).stage!==0) switchStage(0);
    if (!startStory(s, chapter)) return;
    persist(); refresh(); switchStage(STORY_CHAPTERS[chapter].stage, s.forest);
    toast(`✉️ ${STORY_CHAPTERS[chapter].title} 시작! 길 위 첫 단서를 찾아요.`);
  });
  const continueButton = document.querySelector<HTMLButtonElement>('#story-continue');
  if (continueButton) continueButton.onclick = () => {
    const a = s.story.active; if (!a) return;
    if (a.solved) {
      if(world.inHomestead||world.inRoom||journeyFor(s).stage!==0) switchStage(0);
      const result = finishStory(s); if (!result) return;
      persist(); refresh(); world.updateStoryVillage(s); world.celebrate(); audio.play('level');
      openModal(title('✉️ 편지가 도착했어요!', STORY_CHAPTERS[result.chapter].title) + `<div class="arena-intro"><div class="arena-symbol">${STORY_CHAPTERS[result.chapter].icon}</div><p>${STORY_CHAPTERS[result.chapter].ending}</p><p class="story-progress">${['광장에 편지 친구 달래가 찾아왔어요. 가까이 가서 인사해 보세요!', '마을 동쪽 호수에 다리와 물레방아가 생겼어요. 다리를 걸어서 건너 보세요!', '마을 서쪽에 별빛 나무와 작은 쉼터가 생겼어요. 펫과 함께 쉬어 가세요!'][result.chapter]}</p><p>${result.first ? `첫 완주 선물 「${result.gift}」을 받았어요. 내 방에서 눌러 설치할 수 있어요. 방이 가득 차 있어도 소유 목록에 보관돼요.` : '다시 함께해 줘서 고마워요! 선물은 처음 한 번만 받아요.'}</p><button class="primary wide" data-close>달라진 마을 구경하기</button></div>`);
    } else switchStage(STORY_CHAPTERS[a.chapter].stage, a.forest);
  };
}
function collectStoryClue(clue: number) {
  if (!state || !findStoryClue(state, clue)) return;
  const chapter = state.story.active!.chapter, count = state.story.active!.found.length;
  world.refreshStoryObjects(state); audio.play('berry'); refresh(); persist();
  openModal(title(`✉️ 단서 ${count}/3`, STORY_CHAPTERS[chapter].title) + `<div class="arena-intro"><div class="arena-symbol">${STORY_CHAPTERS[chapter].icon}</div><p>${STORY_CHAPTERS[chapter].clues[clue]}</p><button class="primary wide" data-close>${count === 3 ? '반짝이는 문제판 살펴보기' : '다음 단서 찾기'}</button></div>`);
}
async function startStoryQuestion() {
  if (!state || !storyHere(state) || state.story.active?.found.length !== 3 || state.story.active.solved) return;
  state.story.active.activity ??= newActivity(state.story.active.chapter, state.grade);
  storyActivityOpen = true; root.classList.add('is-story-activity'); storyPanel.hidden = false;
  world.beginStoryActivity(state); renderStoryActivityPanel(); persist(); $('#craft-title').focus();
}
function renderStoryActivityPanel(message = '') {
  if (!state?.story.active?.activity) return;
  const active = state.story.active, activity = active.activity!, spec = activitySpec(active.chapter, activity.grade);
  const focused = document.activeElement?.id, sum = activity.values.reduce((a, b) => a + b, 0);
  storyPanel.innerHTML = `<div class="craft-heading"><div><small>✉️ ${STORY_CHAPTERS[active.chapter].title}</small><h2 id="craft-title" tabindex="-1">${spec.title}</h2></div><button id="craft-close" aria-label="놀이 저장하고 닫기">✕</button></div><p class="craft-task">${spec.task}</p>${active.solved ? `<p class="craft-success" role="status">✨ ${spec.explanation}</p><button id="craft-done" class="primary wide">놀이 마치고 이야기 의뢰로 →</button>` : `<p class="craft-supply">${spec.kind === 'water' ? `지금 ${sum} ${spec.unit} · 목표 ${spec.target} ${spec.unit}` : `남은 ${spec.kind === 'bridge' ? '판자' : '케이크'} ${spec.total - sum}${spec.unit}`}</p><div class="craft-groups" style="--groups:${spec.groups}">${activity.values.map((value, i) => `<div class="craft-group"><b>${spec.kind === 'water' ? '물통' : `${i + 1}번 ${spec.kind === 'bridge' ? '기둥' : '친구'}`}</b><strong>${value}<small>${spec.unit}</small></strong><div><button id="craft-minus${i}" data-craft-group="${i}" data-craft-direction="-1" aria-label="${i + 1}번에서 ${spec.step}${spec.unit} 빼기" ${value === 0 ? 'disabled' : ''}>−</button><button id="craft-plus${i}" data-craft-group="${i}" data-craft-direction="1" aria-label="${i + 1}번에 ${spec.step}${spec.unit} 더하기" ${sum >= spec.total ? 'disabled' : ''}>+</button></div></div>`).join('')}</div><p class="craft-feedback" role="status">${message || '버튼을 누르면 지도 위 모습이 바로 바뀌어요.'}</p><div class="craft-actions"><button id="craft-hint" class="secondary">💡 도움말</button><button id="craft-check" class="primary">이렇게 완성!</button></div>${activity.hints ? `<p class="craft-hint">${spec.hint}</p>` : ''}`}`;
  $('#craft-close').onclick = closeStoryActivity;
  storyPanel.querySelectorAll<HTMLButtonElement>('[data-craft-group]').forEach(button => button.onclick = () => {
    if (active.solved || !adjustActivity(activity, active.chapter, Number(button.dataset.craftGroup), Number(button.dataset.craftDirection))) return;
    world.renderStoryActivity(state!); renderStoryActivityPanel(); persist();
  });
  if (active.solved) $('#craft-done').onclick = () => { const expired = sessionExpired; closeStoryActivity(); if (!expired && state) { world.guideTo('village'); toast('마을 우체통에 편지를 전하면 마을이 달라져요!'); } };
  else {
    $('#craft-hint').onclick = () => { activity.hints = Math.min(100000, activity.hints + 1); renderStoryActivityPanel(); persist(); };
    $('#craft-check').onclick = () => {
      if (!state || active.solved) return;
      if (!activitySolved(activity, active.chapter)) {
        if (activity.mistakes === 0) { state.learning.wrong++; sessionWrong++; }
        activity.mistakes = Math.min(100000, activity.mistakes + 1); audio.play('wrong');
        renderStoryActivityPanel(spec.kind === 'water' ? '물높이를 목표 눈금과 비교해요. 더하거나 덜어낼 수 있어요.' : '모두 같은 양인지, 남은 것이 없는지 살펴봐요. − 버튼으로 옮길 수 있어요.'); persist(); return;
      }
      if (!solveStory(state)) return;
      state.learning.correct++; sessionCorrect++; audio.play('correct');
      world.renderStoryActivity(state); world.refreshStoryObjects(state); renderStoryActivityPanel(); refresh(); persist();
    };
  }
  if (focused?.startsWith('craft-')) document.getElementById(focused)?.focus();
}
function closeStoryActivity() {
  storyActivityOpen = false; storyPanel.hidden = true; root.classList.remove('is-story-activity');
  world.endStoryActivity(); if (state) world.refreshStoryObjects(state); persist();
  if (sessionExpired) showSessionSummary();
}
window.addEventListener('keydown', e => { if (storyActivityOpen && e.key === 'Escape') { e.preventDefault(); closeStoryActivity(); } });
const joystick = $('#joystick'); let pointerId: number | null = null;
function moveJoystick(e: PointerEvent) { if (e.pointerId !== pointerId) return; const r = joystick.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width * .32), z = (e.clientY - r.top - r.height / 2) / (r.height * .32); const n = Math.hypot(x, z); if (n > 1) { x /= n; z /= n; } world.moveStick(x, z); $('#stick').style.transform = `translate(${x * 30}px, ${z * 30}px)`; }
joystick.onpointerdown = e => { pointerId = e.pointerId; joystick.setPointerCapture(e.pointerId); moveJoystick(e); }; joystick.onpointermove = moveJoystick;
const resetJoystick = () => { pointerId = null; world.moveStick(0, 0); $('#stick').style.transform = ''; }; joystick.onpointerup = resetJoystick; joystick.onpointercancel = resetJoystick; joystick.onlostpointercapture = resetJoystick;

const PRACTICE_TIER_TEXT: Record<Operation, readonly [string, string, string]> = {
  addition: ['한 자리 수끼리 더해요', '두 자리 + 한 자리, 받아올림', '두 자리 + 두 자리, 합이 100 이상'],
  subtraction: ['한 자리 수끼리 빼요', '두 자리 − 한 자리, 받아내림', '100 몇에서 두 자리 수를 빼요'],
  multiplication: ['2~5단 곱셈', '구구단 2~9단 전체', '두 자리 × 한 자리, 받아올림'],
  division: ['몇십을 똑같이 나눠요', '두 자리 수를 똑같이 나눠요', '나머지가 있는 나눗셈'],
};
function practiceNote(choice: Save['settings']['practice']) {
  if (choice.operation === 'auto') return '마을 시합장에서도 현재 선택한 숲의 계산과 단계에 맞춰 문제가 나와요.';
  if (adaptiveEnabled()) return `${OPERATION_INFO[choice.operation].name} · ✨ 자동 조절 — 받아올림·받아내림·나머지·소수 등 개념별로 3번 연속 맞히면 어렵게, 2번 틀리면 쉽게 조절해요. ${PRACTICE_TIER_NAMES[choice.tier]}부터 시작해요.`;
  return `${OPERATION_INFO[choice.operation].name} · ${PRACTICE_TIER_NAMES[choice.tier]} — ${PRACTICE_TIER_TEXT[choice.operation][choice.tier]}`;
}
// 자동 조절 중인 계산별 현재 단계(이번 접속 동안만 기억해요). 켜져 있지 않으면 고른 단계를 그대로 써요.
const adaptiveLevels = new ConceptPractice();
const preparedAdaptive = new WeakSet<Encounter>();
function practiceFor(practice?: { operation: Operation; tier: PracticeTier }) { return practice; }
function prepareAdaptiveQuestion() {
  if (!battle?.practice || !state || !adaptiveEnabled() || preparedAdaptive.has(battle.encounter)) return;
  const p = battle.practice;
  const chosen = adaptiveLevels.choose(p.operation, p.tier, tier => practiceQuestion(p.operation, tier, battle!.encounter.question, state!.level, state!.grade));
  battle.encounter.question = chosen.question;
  // Reward eligibility must use the difficulty actually served, not the original picker.
  battle.adaptiveTier = chosen.tier; preparedAdaptive.add(battle.encounter);
}
function recordAdaptive(correct: boolean) {
  if (!battle?.practice || !adaptiveEnabled()) return;
  const { key, before, after } = adaptiveLevels.record(battle.encounter.question, (battle.adaptiveTier ?? battle.practice.tier), correct);
  if (after.tier > before.tier) toast(`✨ ${conceptLabel(key)}를 잘하고 있어요! 이 개념을 조금 더 어렵게 풀어 봐요.`);
  else if (after.tier < before.tier) toast(`🌿 ${conceptLabel(key)}를 한 단계 쉽게 연습해요. 다른 개념의 단계는 그대로예요.`);
}
function practicePickerHtml() {
  const choice = state!.settings.practice, ops: [string, string, string][] = [['auto', '🎲', '자동'], ...operationsForGrade(state!.grade).map(op => [op, OPERATION_INFO[op].icon, OPERATION_INFO[op].name] as [string, string, string])];
  return `<div class="practice-picker"><p class="practice-title">마을 시합장에서 어떤 계산을 연습할까요?</p><div class="practice-chips" role="radiogroup" aria-label="연습할 계산">${ops.map(([id, icon, name]) => `<button type="button" class="practice-chip ${choice.operation === id ? 'selected' : ''}" data-practice-op="${id}" role="radio" aria-checked="${choice.operation === id}"><span aria-hidden="true">${icon}</span>${name}</button>`).join('')}</div><div class="practice-tiers" ${choice.operation === 'auto' ? 'hidden' : ''}><p class="practice-title">난이도는요?</p><div class="practice-chips" role="radiogroup" aria-label="난이도">${PRACTICE_TIER_NAMES.map((name, tier) => `<button type="button" class="practice-chip tier ${!adaptiveEnabled() && choice.tier === tier ? 'selected' : ''}" data-practice-tier="${tier}" role="radio" aria-checked="${!adaptiveEnabled() && choice.tier === tier}">${['🌱', '🌿', '🌳'][tier]} ${name}</button>`).join('')}<button type="button" class="practice-chip tier ${adaptiveEnabled() ? 'selected' : ''}" data-practice-adaptive role="radio" aria-checked="${adaptiveEnabled()}">✨ 자동</button></div></div><p class="practice-note" id="practice-note">${practiceNote(choice)}</p><p class="practice-note">힌트를 보고 푼 시합은 통과하지만 베리·경험치·점수는 받지 않아요.${state!.grade >= 3 ? " 쉬움 단계와 100보다 작은 덧셈·뺄셈은 보상 없는 연습이에요." : ""}</p></div>`;
}
function bindPracticePicker(root: ParentNode) {
  if (!state) return;
  const sync = () => {
    const choice = state!.settings.practice;
    root.querySelectorAll<HTMLButtonElement>('[data-practice-op]').forEach(button => { const on = button.dataset.practiceOp === choice.operation; button.classList.toggle('selected', on); button.setAttribute('aria-checked', String(on)); });
    root.querySelectorAll<HTMLButtonElement>('[data-practice-tier]').forEach(button => { const on = !adaptiveEnabled() && Number(button.dataset.practiceTier) === choice.tier; button.classList.toggle('selected', on); button.setAttribute('aria-checked', String(on)); });
    root.querySelectorAll<HTMLButtonElement>('[data-practice-adaptive]').forEach(button => { button.classList.toggle('selected', adaptiveEnabled()); button.setAttribute('aria-checked', String(adaptiveEnabled())); });
    const tiers = root.querySelector<HTMLElement>('.practice-tiers'); if (tiers) tiers.hidden = choice.operation === 'auto';
    const note = root.querySelector<HTMLElement>('#practice-note'); if (note) note.textContent = practiceNote(choice);
  };
  root.querySelectorAll<HTMLButtonElement>('[data-practice-op]').forEach(button => button.onclick = () => { const op = button.dataset.practiceOp as Operation | 'auto'; if (op !== 'auto' && !operationsForGrade(state!.grade).includes(op)) return; state!.settings.practice.operation = op; sync(); persist(); });
  root.querySelectorAll<HTMLButtonElement>('[data-practice-tier]').forEach(button => button.onclick = () => { setAdaptive(false); adaptiveLevels.clear(); state!.settings.practice.tier = Number(button.dataset.practiceTier) as PracticeTier; sync(); persist(); });
  root.querySelectorAll<HTMLButtonElement>('[data-practice-adaptive]').forEach(button => button.onclick = () => { setAdaptive(true); adaptiveLevels.clear(); sync(); });
}
function beginHuntBattle(monster: number, id: string) {
  if (!state || !operationsForGrade(state.grade).includes(state.forest)) return;
  startBattle(monster, false, id);
}
function openVillageBoard() { if (!state) return; if (state.hub) void openCurriculumUnit(state.hub); else openStageMap(state.forest); }
/** 첫 접속 공지 포스터 팝업(선생님 12/15). 본 공지는 저장 기록 밖(localStorage)에 따로 적어요. */
function showNoticePosterPopup(): boolean {
  if (!state || state.teacherMode) return false;
  // 자동 화면 시험(webdriver)에서는 다른 시험을 가리지 않게 숨기고, 포스터 전용 시험만 ?noticeposter=1 로 켜요.
  if (navigator.webdriver && !/[?&]noticeposter=1/.test(location.search)) return false;
  const notice = unseenPosterNotice(readSeenNotices(localStorage), activeVillageNotices());
  if (!notice) return false;
  markNoticeSeen(localStorage, notice.id);
  openModal(noticePosterHtml(notice, import.meta.env.BASE_URL, { cta: true }) + '<button class="secondary wide" id="poster-more" type="button">자세히 보기</button>', 'notice-modal notice-poster-modal');
  $('#poster-cta').onclick = () => {closeModal();if(state){if(notice.id==='farm-2026-12-22')openFarm();if(notice.id==='home-2026-12-22')openHomeHub();}};
  $('#poster-more').onclick = () => openNoticeBoard(notice.id);
  ($('#poster-cta') as HTMLButtonElement).focus({ preventScroll: true }); $('#modal-content').scrollTop = 0; $('#modal').scrollTop = 0;
  return true;
}
function openNoticeBoard(startId?: string) {
  if (!state) return;
  rememberMenu('notices', () => openNoticeBoard());
  if (!state) return;
  const show = (id?: string, news = false) => {
    const notices = activeVillageNotices();
    const notice = notices.find(n => n.id === id);
    const tabs = `<div class="notice-tabs" role="group" aria-label="읽을 소식"><button class="secondary" data-board="notices" aria-pressed="${!news}">운영자 공지</button><button class="secondary" data-board="news" aria-pressed="${news}">우리 동네 소식통</button></div>`;
    openModal(title('마을 광장', news ? '우리 동네 소식통' : '운영자 소식') + tabs + (news ? townNewsHtml(state!) + '<section class="forest-paper" id="forest-newspaper"></section>' : notice ? noticeDetailHtml(notice, import.meta.env.BASE_URL) : noticeListHtml(notices, import.meta.env.BASE_URL)), 'notice-modal');
    document.querySelectorAll<HTMLButtonElement>('[data-board]').forEach(button => button.onclick = () => { show(undefined, button.dataset.board === 'news'); document.querySelector<HTMLButtonElement>(`[data-board="${button.dataset.board}"]`)?.focus(); });
    const paper=document.getElementById('forest-newspaper');if(paper)mountNewspaper(paper);
    document.querySelectorAll<HTMLButtonElement>('[data-notice]').forEach(button => button.onclick = () => show(button.dataset.notice));
    const back = document.getElementById('notice-back');
    if (back) back.onclick = () => { show(); Array.from(document.querySelectorAll<HTMLButtonElement>('[data-notice]')).find(b => b.dataset.notice === id)?.focus(); };
    if (notice) $('#notice-title').focus();
    else document.querySelector<HTMLButtonElement>(news ? '[data-board="news"]' : '[data-notice]')?.focus();
    $('#modal-content').scrollTop = 0; $('#modal').scrollTop = 0;
  };
  show(typeof startId === 'string' ? startId : undefined);
}
function openArena() {
  if (!state) return;
  rememberMenu('arena', openArena);
  if (!state) return;
  openModal(title('시합장', '다섯 번의 작은 도전') + `<div class="arena-intro"><div class="arena-symbol">✦</div><p>몬스터 5마리와 차례로 수학 시합을 해요.<br>시간제한 없이, 천천히 생각해도 괜찮아요.</p>${practicePickerHtml()}<div class="stat-row"><div><small>나의 최고 점수</small><strong>${state.best}점</strong></div><div><small>지금 무기의 점수 배율</small><strong>×${(WEAPONS[state.weapon].multiplier + state.weapons[state.weapon] * .1).toFixed(1)}</strong></div></div><p class="note">도중에 쉬어도 이미 얻은 베리와 경험치는 그대로예요.</p><button class="primary wide" id="arena-start">시합 시작하기</button></div>`);
  bindPracticePicker($('#modal-content'));
  $('#arena-start').onclick = () => startBattle(Math.floor(Math.random() * MONSTERS.length), true, 'arena');
}
let mapSemester: 1 | 2 = 1;
function openStageMap(forest?: ForestKind) {
  if (!state) return;
  rememberMenu('stages', () => openStageMap(forest));
  if (!state) return; const s = state;
  if (!forest) {
    const isForest = (unit: CurriculumUnitId) => OPERATIONS.includes(unit as Operation);
    const progress = (unit: CurriculumUnitId) => isForest(unit) ? `${journeyFor(s, unit as ForestKind).maps.slice(1).filter(m => m.cleared).length} / 10단계` : `${s.curriculum.units[unit].completedMissions.length} / 10단계`;
    const stampCount = (unit: CurriculumUnitId) => isForest(unit) ? journeyFor(s, unit as ForestKind).maps.slice(1).filter(m => m.cleared).length : s.curriculum.units[unit].completedMissions.length;
    const stampRow = (unit: CurriculumUnitId) => { const n = Math.min(10, stampCount(unit)); return `<i class="stamp-row" aria-hidden="true">${Array.from({ length: 10 }, (_, k) => `<u class="${k < n ? "on" : ""}"></u>`).join("")}</i>`; };
    const card = (region: CurriculumRegion) => {
      const complete = curriculumUnitComplete(s, region.id), focus = s.settings.focusUnit === region.id;
      const action = isForest(region.id) ? `data-forest="${region.id}"` : `data-curriculum-unit="${region.id}"`;
      return `<button class="forest-card curriculum-region ${region.className} ${complete ? 'complete' : ''} ${focus ? 'focus-unit' : ''}" ${action}><span>${region.icon}</span><strong>${region.name}</strong><small>${region.short}</small>${stampRow(region.id)}<i class="region-progress" style="--region-progress:${Math.min(10, stampCount(region.id)) * 10}%" aria-hidden="true"></i><b>${complete ? '✓ 단원 완료' : progress(region.id)}${focus ? ' · 오늘의 단원' : ''}</b></button>`;
    };
    const sets = curriculumRegionSets(s.grade);
    const visibleRegions = mapSemester === 1 ? sets.first : sets.second;
    const nextRegion = visibleRegions.find(region => !curriculumUnitComplete(s, region.id)) ?? visibleRegions[0];
    const graduateReady = curriculumGraduationAvailable(s) || s.teacherMode || operatorAccess();
    openModal(title('연태쌤의 수학 모험 지도', `${s.grade}학년 수학 · 1학기와 2학기`) + `<p class="shop-explainer">지역마다 10단계예요. 베리와 레벨은 어느 지역에서나 함께 써요.</p><button id="map-continue" class="primary wide map-continue">▶ 이어서 모험하기 · ${nextRegion.name}</button><div class="semester-tabs" role="group" aria-label="학기 선택"><button data-semester="1" class="${mapSemester === 1 ? 'active' : ''}" aria-pressed="${mapSemester === 1}">🌱 1학기</button><button data-semester="2" class="${mapSemester === 2 ? 'active' : ''}" aria-pressed="${mapSemester === 2}">🍁 2학기</button></div><h3 class="semester-heading">${mapSemester === 1 ? '🌱' : '🍁'} ${s.grade}학년 ${mapSemester}학기 모험</h3><div class="curriculum-overview">${visibleRegions.map(card).join('')}</div>${graduateReady ? `<button id="graduation-start" class="primary wide graduation-entry">🎓 ${s.curriculum.graduationClaimed ? `${s.grade}학년 졸업 모험 다시 하기` : `${s.grade}학년 졸업 모험 시작하기`}</button>` : `<p class="graduation-lock">🔒 모든 수학 지역을 통과하면 ${s.grade}학년 졸업 모험이 열려요.</p>`}${s.grade >= 3 ? '<button id="map-expedition" class="secondary wide">✦ 나눗셈 숲 별빛 원정과 칭호</button>' : ''}`);
    const openRegion = (id: CurriculumUnitId) => { if (isForest(id)) openStageMap(id as ForestKind); else void openCurriculumUnit(id as NewCurriculumUnitId); };
    $('#map-continue').onclick = () => openRegion(nextRegion.id);
    document.querySelectorAll<HTMLButtonElement>('[data-semester]').forEach(button => button.onclick = () => { mapSemester = Number(button.dataset.semester) as 1 | 2; openStageMap(); });
    document.querySelectorAll<HTMLButtonElement>('[data-forest]').forEach(button => button.onclick = () => openStageMap(button.dataset.forest as ForestKind));
    document.querySelectorAll<HTMLButtonElement>('[data-curriculum-unit]').forEach(button => button.onclick = () => void openCurriculumUnit(button.dataset.curriculumUnit as NewCurriculumUnitId));
    const graduation = document.querySelector<HTMLButtonElement>('#graduation-start'); if (graduation) graduation.onclick = () => void startGraduationAdventure();
    const exp = document.querySelector<HTMLButtonElement>('#map-expedition'); if (exp) exp.onclick = openExpeditionBoard;
    return;
  }
  if (!operationsForGrade(s.grade).includes(forest)) { toast('이 학년에서 배우는 계산 숲을 골라 주세요.'); return; }
  const journey = journeyFor(s, forest), info = FOREST_INFO[forest], region = curriculumRegions().find(item => item.id === forest);
  openModal(title(region?.name ?? info.title, '단계와 발견') + forestStageHtml({base:import.meta.env.BASE_URL,title:region?.name ?? info.title,intro:region?.short ?? info.intro,stages:STAGES.map((stage,i)=>{const step=i+1,progress=journey.maps[step];return {step,name:stage.name,range:operationStageLabel(s.grade,forest,step),open:canEnter(s,step,forest),cleared:progress.cleared,met:progress.monsters.length,total:stageMonsters(step).length};})}));
  requestAnimationFrame(()=>document.querySelector('.fs-node.is-current, .fs-node.is-open')?.scrollIntoView({block:'center'}));
  $('#forest-back').onclick = openAdventureMap;
  $('#forest-discoveries').onclick = () => { if(state) showDiscoveryMap(state,discoveryHooks(),forest); };
  $('#forest-story').onclick = () => { if(!state)return; if(state.forest!==forest){if(state.story.active||state.expedition.active){toast('진행 중인 모험을 먼저 이어 주세요.');return;}switchStage(0,forest);}openStoryBoard(); };
  $('#forest-village').onclick = () => switchStage(0, forest);
  document.querySelectorAll<HTMLButtonElement>('[data-stage]').forEach(b => b.onclick = () => switchStage(Number(b.dataset.stage), forest));
}
function operationStageLabel(grade: SchoolGrade, operation: ForestKind, stage: number) {
  if (grade === 3) return operation === 'addition' || operation === 'subtraction' ? `세 자리 수 ${OPERATION_INFO[operation].name}` : FOREST_INFO[operation].stages(stage);
  if (grade === 1) return operation === 'addition' ? `합이 ${stage < 4 ? 10 : 20}까지인 덧셈` : `${stage < 4 ? 10 : 20}까지의 뺄셈`;
  if (grade === 2) return operation === 'multiplication' ? `${Math.min(9, Math.max(2, stage + 1))}단 중심 구구단` : `두 자리 수 ${OPERATION_INFO[operation].name} · ${stage < 5 ? '기초' : '받아올림·받아내림'}`;
  if (operation === 'division') return `${Math.min(50, 10 + stage * 4)} 이하의 두 자리 수로 나누기${stage >= 7 ? ' · 나머지' : ''}`;
  if (operation === 'multiplication') return stage < 5 ? '두 자리 수 × 한 자리 수' : stage === 5 ? '세 자리 수 × 한 자리 수' : '두 자리 수 × 두 자리 수';
  return grade >= 5 ? `큰 수와 소수 ${OPERATION_INFO[operation].name}` : `네 자리 수 ${OPERATION_INFO[operation].name}`;
}
function multiplicationStageLabel(stage: number) {
  if (stage === 1) return '2~5끼리 곱하기'; if (stage === 2) return '2~9 구구단'; if (stage === 3) return '몇십 × 2~5'; if (stage === 4) return '몇십 × 2~9'; if (stage === 5) return '두 자리 수 × 2~4 · 어느 자리에도 받아올림 없음'; if (stage === 6) return '11~49 × 2~4 · 받아올림'; if (stage === 7) return '11~59 × 2~5 · 받아올림'; if (stage === 8) return '11~79 × 2~6 · 받아올림'; if (stage === 9) return '100~299 × 2~6'; return '11~49 × 11~19 · 부분곱으로 풀기';
}
function divisionStageLabel(stage: number) {
  if (stage === 1) return '몫 한 자리 · 몇십 ÷ 한 자리 수';
  if (stage === 2) return '몫 12까지 · 몇십 ÷ 한 자리 수';
  if (stage === 3) return '두 자리 수 ÷ 한 자리 수 · 몫 20까지';
  if (stage === 4) return '두 자리 수 ÷ 한 자리 수 · 몫 30까지';
  if (stage === 5) return '100~299 ÷ 한 자리 수 · 몫 두 자리';
  if (stage === 6) return '100~499 ÷ 한 자리 수 · 몫 150까지';
  if (stage === 7) return '두 자리 수 ÷ 한 자리 수 · 작은 나머지';
  if (stage === 8) return '100~299 ÷ 한 자리 수 · 나머지';
  if (stage === 9) return '100~599 ÷ 한 자리 수 · 나머지';
  return '세 자리 수 나눗셈 · 몫 250까지 종합';
}

const CURRICULUM_GIFTS: Record<NewCurriculumUnitId, string> = {
  plane: '📐 반듯반듯 도형 액자', lengthTime: '🕰️ 똑딱 숲시계', fractionDecimal: '🔟 열칸 무지개 러그',
  circle: '🌙 달빛 컴퍼스 장식', fraction: '🍰 조각케이크 쿠션', measurement: '⚖️ 물방울 저울', pictograph: '📊 별빛 그래프판', triangle: '',
};
function curriculumStars(stars: number) { return `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`; }
async function openCurriculumUnit(unit: NewCurriculumUnitId) {
  if (!state) return;
  rememberMenu('unit', () => { void openCurriculumUnit(unit); });
  const request = menuHistory.version;
  openModal(title('수학 지역을 준비하고 있어요', curriculumName(unit)) + '<p class="curriculum-loading">작은 교구와 문제를 꺼내는 중…</p>');
  const module = await loadCurriculum();
  if (!state || !menuHistory.isCurrent('unit', request)) return;
  rememberMenu('unit', () => { void openCurriculumUnit(unit); });
  const progress = state.curriculum.units[unit], missions = gradeMissions(state.grade, unit) ?? module.CURRICULUM_MISSIONS[unit], region = curriculumRegions().find(item => item.id === unit)!;
  const cards = missions.map((mission, id) => {
    const unlocked = canStartCurriculumMission(state!, unit, id), complete = progress.completedMissions.includes(id), stars = progress.stars[id];
    const type = mission.kind === 'concept' ? '개념 체험' : mission.kind === 'practice' ? '연습 임무' : mission.kind === 'story' ? '이야기 임무' : '단원 수호자';
    return `<button class="stage-card curriculum-stage-card ${complete ? 'cleared' : ''}" data-mission="${id}" ${unlocked ? '' : 'disabled'}><span class="stage-number">${complete ? '✓' : unlocked ? id + 1 : '🔒'}</span><strong>${mission.name}</strong><small>${type} · ${mission.skill}</small><small>${mission.description}</small><b>${complete ? curriculumStars(stars) : unlocked ? '시작하기' : '앞 단계 먼저'}</b></button>`;
  }).join('');
  openModal(title(`${region.icon} ${state.grade}학년 수학 · 10단계 지도`, region.name) + `<div class="map-nav"><button id="curriculum-back" class="text-button">← ${state.grade}학년 수학 지도로 돌아가기</button><button id="curriculum-village" class="secondary">🏡 ${VILLAGE_THEMES[unit].name} 가기</button></div><div class="unit-progress"><span>${region.icon}</span><div><strong>${progress.completedMissions.length} / 10단계 완료</strong><small>앞 단계를 통과하면 다음 길이 열려요. 별은 도전 기록이에요.</small></div><b>${curriculumStars(progress.stars.reduce((sum, n) => sum + n, 0) ? Math.min(3, Math.round(progress.stars.reduce((sum, n) => sum + n, 0) / Math.max(1, progress.completedMissions.length))) : 0)}</b></div><div class="stage-grid curriculum-stage-map">${cards}</div>${progress.rewardClaimed ? `<p class="unit-gift">🎁 ${CURRICULUM_GIFTS[unit] ? `지역 완주 선물: ${josa(CURRICULUM_GIFTS[unit], '을를')} 내 방에서 사용할 수 있어요.` : '지역 완주 선물: 베리를 받았어요.'}</p>` : ''}`, `curriculum-modal ${unit}-region`);
  $('#curriculum-back').onclick = () => openStageMap();
  $('#curriculum-village').onclick = () => switchStage(0, state!.forest, unit);
  document.querySelectorAll<HTMLButtonElement>('[data-mission]').forEach(button => button.onclick = () => void startCurriculumMission(unit, Number(button.dataset.mission)));
}

function curriculumQuestionVisual(question: CurriculumQuestion) { return questionVisualHtml(question); }

const GUARDIAN_BLUEPRINTS: Record<NewCurriculumUnitId, number[]> = {
  plane: [0, 1, 2, 3, 5, 7], lengthTime: [0, 1, 2, 4, 5, 7], fractionDecimal: [0, 1, 2, 4, 6, 7],
  circle: [0, 1, 3, 4, 5, 7], fraction: [0, 2, 3, 4, 5, 7], measurement: [0, 1, 3, 4, 5, 7], pictograph: [0, 1, 2, 4, 5, 7], triangle: [0, 1, 2, 4, 5, 7],
};
function curriculumQuestionFor(module: CurriculumModule, unit: NewCurriculumUnitId, mission: number) {
  return state && state.grade !== 3
    ? generateGradeQuestion(state.grade as Exclude<SchoolGrade, 3>, unit, mission)
    : module.generateCurriculumQuestion(unit, mission);
}
function guardianQuestion(module: CurriculumModule, unit: NewCurriculumUnitId, index: number) {
  if (state && state.grade !== 3) return generateGradeQuestion(state.grade as Exclude<SchoolGrade, 3>, unit, index % 9);
  const blueprint = GUARDIAN_BLUEPRINTS[unit];
  return module.generateCurriculumQuestion(unit, blueprint[index % blueprint.length]);
}
function curriculumQuestionKey(question: CurriculumQuestion) { return `${question.unit}|${question.skill}|${question.prompt}|${question.detail ?? ''}|${question.answer}`; }
function freshCurriculumQuestion(factory: () => CurriculumQuestion, seen: Set<string>) {
  let question = factory();
  for (let attempt = 0; attempt < 16 && seen.has(curriculumQuestionKey(question)); attempt++) question = factory();
  seen.add(curriculumQuestionKey(question)); return question;
}
function nextCurriculumQuestion(module: CurriculumModule, run: NonNullable<typeof curriculumRun>) {
  const order = curriculumRegions().map(region => region.id);
  if (run.graduation) {
    const unit = order[run.index % order.length];
    return freshCurriculumQuestion(() => state?.grade !== 3 && NEW_CURRICULUM_UNITS.includes(unit as NewCurriculumUnitId)
      ? generateGradeQuestion(state!.grade as Exclude<SchoolGrade, 3>, unit as NewCurriculumUnitId, run.index % 9)
      : module.generateReviewQuestion(unit,Math.random,state?.grade??3), run.seenQuestions);
  }
  if (run.review && run.recoveryQuestions) return run.recoveryQuestions[run.index];
  if (run.review) return freshCurriculumQuestion(() => module.generateReviewQuestion(run.unit,Math.random,state?.grade??3), run.seenQuestions);
  const unit = run.unit as NewCurriculumUnitId;
  if (run.mission === 9) return freshCurriculumQuestion(() => guardianQuestion(module, unit, run.index), run.seenQuestions);
  const position = order.indexOf(unit), completedEarlier = state ? order.slice(0, position).filter(previous => curriculumUnitComplete(state!, previous)) : [];
  if (state?.settings.spiralReview && run.mission >= 3 && completedEarlier.length && Math.random() < .2) {
    const previous = completedEarlier[Math.floor(Math.random() * completedEarlier.length)];
    return freshCurriculumQuestion(() => state!.grade !== 3 && NEW_CURRICULUM_UNITS.includes(previous as NewCurriculumUnitId)
      ? generateGradeQuestion(state!.grade as Exclude<SchoolGrade, 3>, previous as NewCurriculumUnitId, Math.min(8, run.mission))
      : module.generateReviewQuestion(previous,Math.random,state?.grade??3), run.seenQuestions);
  }
  return freshCurriculumQuestion(() => curriculumQuestionFor(module, unit, run.mission), run.seenQuestions);
}

async function startCurriculumMission(unit: NewCurriculumUnitId, mission: number) {
  if (!state || !canStartCurriculumMission(state, unit, mission)) return;
  const module = await loadCurriculum(), total = mission === 9 ? 6 : 4;
  const question = mission === 9 ? guardianQuestion(module, unit, 0) : curriculumQuestionFor(module, unit, mission);
  const run = { unit, mission, question, index: 0, total, wrong: 0, hints: 0, hintLevel: 0, seenQuestions: new Set([curriculumQuestionKey(question)]) } satisfies NonNullable<typeof curriculumRun>;
  curriculumRun = run; renderCurriculumQuestion();
}

async function startGraduationAdventure() {
  if (!state || (!state.teacherMode && !operatorAccess() && !curriculumGraduationAvailable(state))) return;
  const module = await loadCurriculum();
  const firstUnit = curriculumRegions()[0].id;
  const question = NEW_CURRICULUM_UNITS.includes(firstUnit as NewCurriculumUnitId) && state.grade !== 3
    ? generateGradeQuestion(state.grade as Exclude<SchoolGrade, 3>, firstUnit as NewCurriculumUnitId, 0)
    : module.generateReviewQuestion(firstUnit,Math.random,state?.grade??3);
  const run = { unit: 'addition' as CurriculumUnitId, mission: 0, question, index: 0, total: 11, wrong: 0, hints: 0, hintLevel: 0, seenQuestions: new Set([curriculumQuestionKey(question)]), graduation: true } satisfies NonNullable<typeof curriculumRun>;
  curriculumRun = run; renderCurriculumQuestion();
}

async function startCurriculumReview(unit: CurriculumUnitId, shadow?: CurriculumMistake) {
  if (!state) return;
  const owner = state, module = await loadCurriculum(); if (state !== owner) return;
  const mistake = shadow ?? state.curriculum.wrongSkills.find(item => item.unit === unit), mission = mistake?.mission ?? 0;
  if (!mistake || !NEW_CURRICULUM_UNITS.includes(unit as NewCurriculumUnitId)) { openReview(); return; }
  const questions = recoveryQuestions(mistake, index => curriculumQuestionFor(module, unit as NewCurriculumUnitId, index));
  if (!questions.length) { toast('이 개념의 복습 문제를 준비하지 못했어요. 기록은 그대로 남겨 두었어요.'); return; }
  const savedTool = state.adventure.tool;
  if (savedTool?.key === `concept:${unit}:${mistake.skill}`) questions[0] = structuredClone(savedTool.question);
  const question = questions[0];
  const run = { unit, mission, question, index: 0, total: 3, wrong: 0, hints: 0, hintLevel: 0, seenQuestions: new Set([curriculumQuestionKey(question)]), review: true, shadow, recoveryQuestions: questions, recoveryTarget: mistake } satisfies NonNullable<typeof curriculumRun>;
  curriculumRun = run; renderCurriculumQuestion();
}

function startCalculationRecovery(original: Question) {
  if (!state || !operationsForGrade(state.grade).includes(original.operation ?? 'division')) return;
  const operation = original.operation ?? 'division', stage = Math.max(1, journeyFor(state, operation).stage);
  let previous = original;
  const questions = Array.from({ length: 3 }, (_, phase) => {
    if (phase) previous = new Encounter(0, false, state!.level, previous, stage, state!.settings.maxDividend, operation, state!.settings.multiplicationRange, undefined, state!.grade).question;
    return calculationRecoveryQuestion(previous, phase);
  });
  if (state.adventure.tool?.key === `calculation:${JSON.stringify(original)}`) questions[0] = structuredClone(state.adventure.tool.question);
  curriculumRun = { unit: operation, mission: 0, question: questions[0], index: 0, total: 3, wrong: 0, hints: 0, hintLevel: 0, seenQuestions: new Set(), review: true, recoveryQuestions: questions, originalCalculation: original };
  renderCurriculumQuestion();
}

function renderCurriculumQuestion() {
  if (!curriculumRun || !state) return;
  const run = curriculumRun, q = run.question, region = curriculumRegions().find(item => item.id === q.unit)!, missionName = run.story ? `${STORY_CHAPTERS[state.story.active!.chapter].title} · 편지 속 문제` : run.graduation ? `${state.grade}학년 졸업 모험` : run.review ? '다시 연습하기' : curriculumName(run.unit);
  const answers = q.kind === 'choice'
    ? `<div class="curriculum-answers">${q.choices!.map(choice => `<button data-curriculum-answer="${escape(choice.value)}">${mathTextHtml(choice.label)}</button>`).join('')}</div>`
    : `<div class="curriculum-number"><input id="curriculum-answer" inputmode="numeric" maxlength="4" readonly aria-label="답"><div class="number-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '지우기', 0, '확인'].map(n => `<button data-curriculum-number="${n}" class="${n === '확인' ? 'primary' : ''}">${n}</button>`).join('')}</div></div>`;
  const activity = curriculumActivityHtml(q);
  openModal(title(`${missionName} · ${run.index + 1}/${run.total}`, titleLeaksAnswer(q) ? NEUTRAL_TITLE : q.skill) + `<div class="curriculum-scene">
    ${storyFriend(run.index % MONSTERS.length)}
    <div class="monster-speech"><span>함께 풀어 볼까요?</span></div>
    <div class="curriculum-step">${flowerTrail(run.index, run.total)} ${run.total-run.index}문제 남았어요</div>
  </div><div class="curriculum-question-card"><h3>${mathTextHtml(q.prompt)}</h3>${q.detail ? `<p class="question-detail">${mathTextHtml(q.detail)}</p>` : ''}${run.review && run.index === 0 && toolSpec(q) ? "" : activity || curriculumQuestionVisual(q)}<div id="learning-tool-slot"></div>${answers}<p id="curriculum-message" class="answer-message" role="status">${activity ? '활동판을 직접 움직여 답을 만들어 보세요. 틀려도 잃는 것은 없어요.' : '천천히 보고 답을 골라요. 틀려도 잃는 것은 없어요.'}</p><div id="curriculum-hint" class="curriculum-hint" hidden></div>${speechSupported() ? '<button id="curriculum-read" class="text-button wide" aria-label="문제 읽어주기">🔊 문제 읽어주기</button>' : ''}<button id="curriculum-hint-button" class="text-button wide">💡 단계별 힌트 보기</button><button class="text-button wide" data-close>잠깐 쉬기</button><div id="curriculum-result" hidden></div></div>`, 'curriculum-play-modal');
  document.querySelectorAll<HTMLButtonElement>('[data-curriculum-answer]').forEach(button => button.onclick = () => submitCurriculumAnswer(button.dataset.curriculumAnswer!));
  document.querySelectorAll<HTMLButtonElement>('[data-curriculum-number]').forEach(button => button.onclick = () => enterCurriculumNumber(button.dataset.curriculumNumber!));
  setupCurriculumActivity();
  if (run.review && run.index === 0) setupLearningTool();
  if (run.review) {
    $('.curriculum-question-card').insertAdjacentHTML('afterbegin', `<div class="recovery-path" aria-label="재도전 ${run.index + 1}단계">${RECOVERY_STEPS.map((step, index) => `<span class="${index === run.index ? 'current' : index < run.index ? 'done' : ''}">${index < run.index ? '✓' : index + 1} ${step}</span>`).join('')}</div>${run.index === 0 ? `<p class="recovery-help">🧩 ${mathTextHtml(q.hints[0])}</p>` : ''}`);
    if (run.index === 0) { run.hints++; state.curriculum.units[q.unit].hints++; persist(); }
    if (run.index === 0 && !toolSpec(q) && Number.isInteger(Number(q.answer)) && Number(q.answer) >= 0 && Number(q.answer) <= 30 && ['array', 'groups', 'pictograph', 'scene'].includes(q.visual.kind)) {
      $('#curriculum-message').insertAdjacentHTML('beforebegin', '<section class="recovery-counting"><p>그림을 보며 셈돌을 하나씩 놓아 세어 보세요.</p><div id="recovery-stones" role="status" aria-live="polite">셈돌 0개</div><div><button id="recovery-remove" class="secondary" disabled>한 개 치우기</button><button id="recovery-add" class="secondary">셈돌 하나 놓기</button></div></section>');
      let stones = 0;
      const drawStones = () => { $('#recovery-stones').textContent = `${'🟡'.repeat(stones)} 셈돌 ${stones}개`; ($('#recovery-remove') as HTMLButtonElement).disabled = stones === 0; ($('#recovery-add') as HTMLButtonElement).disabled = stones === 30; };
      $('#recovery-add').onclick = () => { stones = Math.min(30, stones + 1); drawStones(); };
      $('#recovery-remove').onclick = () => { stones = Math.max(0, stones - 1); drawStones(); };
    }
  }
  $('#curriculum-hint-button').onclick = showCurriculumHint;
  const readText = () => [q.prompt, q.detail, q.kind === 'choice' ? `보기. ${q.choices!.map(choice => choice.label).join('. ')}` : ''].filter(Boolean).join('. ');
  const readButton = document.querySelector<HTMLButtonElement>('#curriculum-read');
  if(readButton)voiceControls(readButton.parentElement!);
  if (readButton) readButton.onclick = () => { readButton.textContent = '🔊 읽는 중…'; if (!speak(readText(), () => { readButton.textContent = '🔊 문제 읽어주기'; })) readButton.textContent = '🔊 문제 읽어주기'; };
  if (readButton && autoReadEnabled()) readButton.click();
}

function setupLearningTool() {
  if (!state || !curriculumRun || curriculumRun.answered) return;
  const run = curriculumRun, q = run.question, spec = toolSpec(q); if (!spec) return;
  const key = run.originalCalculation ? `calculation:${JSON.stringify(run.originalCalculation)}` : `concept:${q.unit}:${run.recoveryTarget?.skill ?? q.skill}`;
  if (state.adventure.tool?.key !== key) state.adventure.tool = { key, question: structuredClone(q), values: spec.limits.map(() => 0) };
  const tool = state.adventure.tool; persist();
  const slot = $('#learning-tool-slot'); slot.innerHTML = toolHtml(tool);
  const update = (group: number, delta: number) => {
    if (curriculumRun !== run || run.answered || !state || !adjustTool(tool, group, delta)) return;
    const focused = document.activeElement as HTMLElement | null, index = focused ? [...slot.querySelectorAll('button,input')].indexOf(focused) : -1;
    persist(); setupLearningTool(); (slot.querySelectorAll<HTMLElement>('button,input')[index])?.focus();
  };
  slot.querySelectorAll<HTMLButtonElement>('[data-tool-group]').forEach(b => b.onclick = () => update(Number(b.dataset.toolGroup), Number(b.dataset.toolDelta)));
  slot.querySelectorAll<HTMLButtonElement>('[data-tool-cell]').forEach(b => b.onclick = () => {
    const group = Number(b.dataset.toolCell), position = Number(b.dataset.toolPosition), target = position < tool.values[group] ? position : position + 1;
    while (tool.values[group] !== target) if (!adjustTool(tool, group, target > tool.values[group] ? 1 : -1)) break;
    persist(); setupLearningTool();
    slot.querySelector<HTMLElement>(`[data-tool-cell="${group}"][data-tool-position="${position}"]`)?.focus();
  });
  slot.querySelectorAll<HTMLInputElement>('[data-tool-range]').forEach(input => input.oninput = () => {
    const group = Number(input.dataset.toolRange), target = Number(input.value);
    while (tool.values[group] !== target) if (!adjustTool(tool, group, target > tool.values[group] ? 1 : -1)) break;
    persist(); setupLearningTool(); slot.querySelector<HTMLInputElement>(`[data-tool-range="${group}"]`)?.focus();
  });
  const source = slot.querySelector<HTMLButtonElement>('#tool-source'); let selected = false;
  if (source) { source.onclick = () => { selected = true; $('#tool-status').textContent = '물건 하나를 놓을 묶음을 골라요.'; }; source.ondragstart = e => { selected = true; e.dataTransfer?.setData('text/plain', 'counter'); }; }
  slot.querySelectorAll<HTMLButtonElement>('[data-tool-drop]').forEach(b => { b.onclick = () => { if (selected) update(Number(b.dataset.toolDrop), 1); else if (source) source.click(); }; b.ondragover = e => e.preventDefault(); b.ondrop = e => { e.preventDefault(); if (selected) update(Number(b.dataset.toolDrop), 1); }; });
}

function setupCurriculumActivity() {
  const pizza = document.querySelector<HTMLElement>('[data-math-activity="pizza"]');
  if (pizza) {
    const denominator = Number(pizza.dataset.denominator), selected = new Set<number>();
    const count = pizza.querySelector<HTMLElement>('[data-pizza-count]')!, submit = pizza.querySelector<HTMLButtonElement>('[data-pizza-submit]')!;
    pizza.querySelectorAll<HTMLButtonElement>('[data-pizza-slice]').forEach(button => button.onclick = () => {
      const id = Number(button.dataset.pizzaSlice);
      if (selected.has(id)) selected.delete(id); else selected.add(id);
      button.classList.toggle('selected', selected.has(id)); button.setAttribute('aria-pressed', String(selected.has(id)));
      count.textContent = String(selected.size); submit.disabled = selected.size === 0;
    });
    submit.onclick = () => void submitCurriculumAnswer(`${selected.size}/${denominator}`);
  }
  const circle = document.querySelector<HTMLElement>('[data-math-activity="circle"]');
  if (circle) {
    const max = Number(circle.dataset.circleMax), unit = circle.dataset.circleUnit ?? 'cm'; let value = 0;
    const output = circle.querySelector<HTMLOutputElement>('[data-circle-value]')!, tape = circle.querySelector<HTMLElement>('[data-circle-tape]')!, submit = circle.querySelector<HTMLButtonElement>('[data-circle-submit]')!;
    const render = () => { output.value = `${value} ${unit}`; output.textContent = output.value; tape.style.width = `${value / max * 100}%`; submit.disabled = value === 0; };
    circle.querySelectorAll<HTMLButtonElement>('[data-circle-adjust]').forEach(button => button.onclick = () => { value = Math.max(0, Math.min(max, value + Number(button.dataset.circleAdjust))); render(); });
    submit.onclick = () => { const input = document.querySelector<HTMLInputElement>('#curriculum-answer'); if (input) input.value = String(value); void submitCurriculumAnswer(String(value)); };
    render();
  }
}

function enterCurriculumNumber(key: string) {
  if (!curriculumRun || curriculumRun.question.kind !== 'number') return;
  const input = document.querySelector<HTMLInputElement>('#curriculum-answer'); if (!input || input.disabled) return;
  if (key === '지우기') input.value = input.value.slice(0, -1);
  else if (key === '확인') { if (input.value) submitCurriculumAnswer(input.value); else $('#curriculum-message').textContent = '숫자를 먼저 적어 주세요.'; }
  else if (/^\d$/.test(key) && input.value.length < 4) input.value += key;
}

function showCurriculumHint() {
  if (!curriculumRun || !state || curriculumRun.hintLevel >= 3) return;
  const run = curriculumRun, hint = $('#curriculum-hint');
  run.hintLevel++; run.hints++; state.curriculum.units[run.question.unit].hints++;
  hint.hidden = false; hint.insertAdjacentHTML('beforeend', `<p><b>힌트 ${run.hintLevel}</b> ${mathTextHtml(run.question.hints[run.hintLevel - 1])}</p>`);
  $('#curriculum-hint-button').textContent = run.hintLevel === 3 ? '힌트를 모두 살펴봤어요' : `💡 다음 힌트 보기 (${run.hintLevel}/3)`;
  if (run.hintLevel === 3) ($('#curriculum-hint-button') as HTMLButtonElement).disabled = true;
  persist();
}

async function submitCurriculumAnswer(value: string) {
  if (!curriculumRun || !state) return;
  const run = curriculumRun, owner = state, q = run.question, module = await loadCurriculum();
  if (curriculumRun !== run || state !== owner || run.answered) return;
  if (!module.answerCurriculumQuestion(q, value)) {
    if (!run.missedCurrent) {
      run.missedCurrent = true; run.wrong++; sessionWrong++; state.learning.wrong++; world.reactSad();
      recordCurriculumAttempt(state, q.unit, false, run.mission, run.recoveryTarget?.skill ?? q.skill);
    }
    $('.curriculum-scene').classList.add('thinking');
    $('.curriculum-scene .monster-speech span').textContent = '괜찮아요, 다시 볼까요?';
    $('#curriculum-message').innerHTML = mathTextHtml(module.curriculumWrongFeedback(q, value));
    document.querySelectorAll<HTMLButtonElement>('[data-curriculum-answer]').forEach(button => { if (button.dataset.curriculumAnswer === value) button.classList.add('wrong'); });
    audio.play('wrong'); persist(); return;
  }
  sessionCorrect++;
  run.answered = true;
  recordLearningResolution(q.unit, !!run.missedCurrent, run.hintLevel > 0);
  document.querySelectorAll<HTMLButtonElement | HTMLInputElement>('.learning-tool button,.learning-tool input').forEach(b => b.disabled = true);
  if (run.review && run.index === 0) state.adventure.tool = null;
  if (!run.missedCurrent) { state.learning.correct++; recordCurriculumAttempt(state, q.unit, true, run.mission, q.skill); if (!run.review && !run.story && run.hintLevel === 0) addBossDamage(localStorage); }
  if (run.story) { solveStory(state); world.refreshStoryObjects(state); refresh(); }
  document.querySelectorAll<HTMLButtonElement>('[data-curriculum-answer],[data-curriculum-number],[data-pizza-slice],[data-pizza-submit],[data-circle-adjust],[data-circle-submit]').forEach(button => { button.disabled = true; if (button.dataset.curriculumAnswer === value) button.classList.add('correct'); });
  const input = document.querySelector<HTMLInputElement>('#curriculum-answer'); if (input) input.disabled = true;
  const numberEntry = document.querySelector<HTMLElement>('.curriculum-number');
  if (numberEntry) numberEntry.hidden = true;
  const mathReward=!run.missedCurrent&&run.hintLevel===0?grantMathQuestionXp(state,12,Date.now(),q.unit):{xp:0,levels:0,berries:0};if(mathReward.xp)receipt({k:'u',u:q.unit,t:Math.floor(burningNow())});refresh();
  $('.curriculum-scene').classList.remove('thinking');
  $('.curriculum-scene').classList.add('solved');
  $('.curriculum-scene .monster-speech span').textContent = '정말 잘 풀었어요!';
  $('.curriculum-step').innerHTML = flowerTrail(run.index + 1, run.total) + (run.index + 1 === run.total ? ' 다 풀었어요!' : ` ${run.total-run.index-1}문제 남았어요`);
  $('#curriculum-hint-button').hidden = true; $('#curriculum-message').textContent = '정답이에요!'+(mathReward.xp?'\n경험치 +'+mathReward.xp.toLocaleString()+burningX2Text('xp',true)+'\n베리 +'+mathReward.berries.toLocaleString()+burningX2Text('berry',true):'');
  const result = $('#curriculum-result'); result.hidden = false;
  result.innerHTML = `<div class="curriculum-explanation"><strong>🌟 이렇게 생각해요</strong><p>${mathTextHtml(q.explanation)}</p></div><button id="curriculum-next" class="primary wide">${run.story ? '이야기 의뢰로 돌아가기 ✉️' : run.index + 1 < run.total ? '다음 문제 →' : run.review ? '복습 마치기' : run.graduation ? '졸업 모험 마치기 🎓' : '임무 완료하기 ✨'}</button>`;
  const recoveryFinished = run.review && run.index + 1 === run.total;
  if (recoveryFinished) {
    if (run.recoveryTarget) markRecovered(state, run.recoveryTarget.unit, run.recoveryTarget.skill);
    if (run.originalCalculation) {
      const original = run.originalCalculation;
      state.learning.wrongQuestions = state.learning.wrongQuestions.filter(item => !((item.operation ?? 'division') === (original.operation ?? 'division') && item.dividend === original.dividend && item.divisor === original.divisor && item.answer === original.answer && JSON.stringify(item.places) === JSON.stringify(original.places) && item.remainder === original.remainder));
      markRecovered(state, run.unit, q.skill);
    }
    if (!run.shadow) syncShadows();
    refresh();
  }
  if (run.shadow && recoveryFinished) {
    const defeated = run.shadow, waiting = shadowList.some(item => item.unit === defeated.unit && item.skill === defeated.skill);
    state.curriculum.wrongSkills = state.curriculum.wrongSkills.filter(item => !(item.unit === defeated.unit && item.skill === defeated.skill));
    syncShadows();
    if (waiting && run.hints === 0) { const shadowGain = SHADOW_REWARD * burningBerryMultiplier(undefined, true); state.berries += shadowGain; refresh(); toast(`🌟 그림자 몬스터를 물리쳤어요! 🍓 +${shadowGain}${burningX2Text('berry',true)}`); }
  }
  audio.play('correct'); persist(); $('#curriculum-next').onclick = finishCurriculumQuestion;
}

async function finishCurriculumQuestion() {
  if (!curriculumRun || !state) return;
  if (curriculumRun.story) { curriculumRun = null; if (sessionExpired) showSessionSummary(); else { closeModal(); toast('✉️ 이제 마을 우체통에 편지를 전해 주세요!'); } return; }
  if (sessionExpired) { curriculumRun = null; showSessionSummary(); return; }
  const run = curriculumRun, module = await loadCurriculum();
  if (run.index + 1 < run.total) {
    run.index++; run.hintLevel = 0; run.missedCurrent = false; run.answered = false; run.question = nextCurriculumQuestion(module, run); renderCurriculumQuestion(); return;
  }
  curriculumRun = null;
  if (run.review) {
    openModal(title('다시 해낸 용기', '세 걸음 재도전 성공!') + '<div class="arena-intro"><div class="arena-symbol">🌟</div><p>도움을 받아 살펴보고, 다른 문제에도 방법을 써 봤어요.<br>모험 도감에 다시 해낸 개념을 남겼어요!</p><button class="primary wide" id="review-return">학습 기록으로 돌아가기</button></div>');
    $('#review-return').onclick = run.shadow ? closeModal : openNotebook;
    if (run.shadow) $('#review-return').textContent = '마을로 돌아가기'; return;
  }
  if (run.graduation) {
    const reward = curriculumGraduationAvailable(state)?claimCurriculumGraduation(state):0; persist(); refresh(); world.celebrate(); audio.play('level');
    openModal(title('연태쌤의 졸업 편지', `${state.grade}학년 수학 탐험가!`) + `<div class="arena-intro graduation-success"><div class="arena-symbol">🎓</div><p>1학기와 2학기의 계산, 도형, 측정, 분수, 자료 단원을 모두 연결했어요.</p><p><b>「${state.grade}학년 수학 탐험가」 칭호</b>와 수료장을 받았어요.${reward ? `<br>완주 선물 🍓 ${reward.toLocaleString()}베리도 받았어요!` : '<br>완주 선물은 처음 한 번만 받아요.'}</p><button class="primary wide" data-close>마을로 돌아가기</button></div>`); return;
  }
  const stars = run.wrong === 0 && run.hints === 0 ? 3 : run.wrong <= 1 && run.hints <= 2 ? 2 : 1;
  const complete = completeCurriculumMission(state, run.unit as NewCurriculumUnitId, run.mission, stars), gift = complete.unitRewarded ? CURRICULUM_GIFTS[run.unit as NewCurriculumUnitId] : '';
  persist(); refresh(); world.celebrate(); audio.play('level');
  openModal(title(`${curriculumStars(stars)} 임무 완료`, curriculumName(run.unit)) + `<div class="arena-intro"><div class="arena-symbol">${curriculumRegions().find(item => item.id === run.unit)!.icon}</div><p>문제 ${run.total}개를 끝까지 풀었어요.<br>${complete.berries ? `첫 통과 보상으로 🍓 ${complete.berries}베리를 받았어요.` : '한 번 더 연습했어요! 실력이 더 단단해졌어요.'}</p>${gift ? `<p class="unit-gift">🎁 단원 완주! ${josa(gift, '을를')} 내 방에서 사용할 수 있어요.</p>` : ''}<button class="primary wide" id="mission-return">다음 임무 보기 →</button></div>`);
  $('#mission-return').onclick = () => void openCurriculumUnit(run.unit as NewCurriculumUnitId);
}
function rankList(ranks: GlobalRank[]) {
  if (!ranks.length) return '<p class="note">아직 원정 기록이 없어요. 새 원정을 완수해 첫 기록을 남겨 보세요.</p>';
  return `<ol class="local-ranking">${ranks.map(rank => `<li class="${rank.isMine ? 'mine' : ''}"><b>${rank.rank}</b><span>${escape(rank.nickname)}${rank.isMine ? ' <small>나</small>' : ''}</span><strong>✦ ${rank.completed}회</strong></li>`).join('')}</ol>`;
}
async function loadGlobalRankingPanel(s: Save) {
  const panel = document.querySelector<HTMLElement>('#global-ranking-panel'); if (!panel) return;
  try {
    const playerId = getGlobalPlayerId();
    const ranks = s.teacherMode ? await loadGlobalRanks(playerId) : await syncGlobalRank(localStorage, playerId, s.nickname, s.expedition.completed);
    const current = document.querySelector<HTMLElement>('#global-ranking-panel'); if (current) current.innerHTML = rankList(ranks);
  } catch {
    const current = document.querySelector<HTMLElement>('#global-ranking-panel');
    if (current) current.innerHTML = `<p class="ranking-unavailable" role="status">${uiIcon('cloud')} 전체 랭킹에 연결하지 못했어요. 인터넷 확인 후 게시판을 다시 열어 주세요.</p>`;
  }
}
function showExpeditionPreparation() {
  if (!state) return;
  openModal(title('별빛 원정', '나눗셈을 익히며 준비해요') + `<p>${expeditionPreparation(state)}</p><button id="expedition-unlock-map" class="primary wide">내 모험 지도 보기</button><button class="secondary wide" data-close>돌아가기</button>`, 'expedition-modal');
  $('#expedition-unlock-map').onclick = () => openStageMap();
}
function openExpeditionBoard() {
  if (!state) return;
  rememberMenu('expeditions', openExpeditionBoard);
  if (!state) return;
  if (!expeditionUnlocked(state)) { showExpeditionPreparation(); return; }
  const s = state, mission = s.expedition.active, next = expeditionLayout(s.expedition.completed);
  const localRanks = parseLocalRanks(localStorage.getItem(RANKING_STORAGE)), ranking = localRanks.length ? `<ol class="local-ranking">${localRanks.map((rank, id) => `<li class="${rank.nickname === s.nickname ? 'mine' : ''}"><b>${id + 1}</b><span>${escape(rank.nickname)}</span><strong>✦ ${rank.completed}회</strong></li>`).join('')}</ol>` : '<p class="note">이 기기에 원정 기록이 없어요. 새 원정을 완수해 기록을 남겨 보세요.</p>';
  const rewardStage = mission?.stage ?? next.stage;
  openModal(title('연태쌤의 별빛 게시판', '별빛 원정') + `<p>10개의 숲을 새로운 목표로 다시 걸어요. 언제든 다시 도전할 수 있고, 틀려도 손해가 없어요.</p><p class="expedition-note">이번 원정: <b>${mission ? `${mission.stage}단계 · ${STAGES[mission.stage - 1].name}` : `${next.stage}단계 · ${STAGES[next.stage - 1].name}`}</b><br>별빛 표식 3개 · 몬스터 시합 2번 · 출구의 이야기 문제 1개<br><small>완주하면 🍓 ${expeditionBerryReward(rewardStage)}베리!</small></p>${mission ? `<p>지금까지 별빛 표식 ${mission.stars.length}/3 · 시합 ${mission.monsters.length}/2<br><small>완료한 목표는 저장돼요. 상점에 다녀와도 이어갈 수 있어요.</small></p>` : ''}<button id="expedition-start" class="primary wide">${mission ? '진행 중인 원정 이어가기' : '새 원정 떠나기'} →</button><h3 class="title-heading">🏅 나의 칭호 · 원정 ${s.expedition.completed}번 완수</h3><div class="title-list">${EXPEDITION_TITLES.map((item, id) => `<button data-title="${id}" class="secondary ${s.selectedTitleId === 'expedition-'+id ? 'selected' : ''}" ${s.expedition.completed < item.need ? 'disabled' : ''}>${s.expedition.completed < item.need ? '🔒' : '✦'} ${item.name}<small>${item.need}번 완수${s.selectedTitleId === 'expedition-'+id ? ' · 표시 중' : ''}</small></button>`).join('')}</div><h3 class="title-heading">🏆 별빛 원정 랭킹</h3><div class="ranking-tabs" role="tablist"><button class="active" data-rank-tab="global" role="tab" aria-selected="true">🌍 전체 랭킹</button><button data-rank-tab="local" role="tab" aria-selected="false">📱 이 기기</button></div><section id="global-ranking-panel" role="tabpanel"><p class="ranking-loading">✨ 전체 탐험가 기록을 불러오는 중…</p></section><section id="local-ranking-panel" role="tabpanel" hidden><p class="ranking-note">같은 브라우저에서 플레이한 닉네임별 최고 기록이에요.</p>${ranking}</section><p class="ranking-note">전체 랭킹에는 닉네임과 별빛 원정 완료 횟수만 올라가요. 선생님 모드 기록은 제외돼요.</p>`, 'expedition-modal');
  $('#expedition-start').onclick = beginExpedition;
  document.querySelectorAll<HTMLButtonElement>('[data-title]').forEach(b => b.onclick = () => { if (selectExpeditionTitle(s, Number(b.dataset.title))) { selectTitle(s,('expedition-'+b.dataset.title) as import('./titles').TitleId);refresh(); persist(); openExpeditionBoard(); } });
  document.querySelectorAll<HTMLButtonElement>('[data-rank-tab]').forEach(button => button.onclick = () => {
    const global = button.dataset.rankTab === 'global';
    document.querySelectorAll<HTMLButtonElement>('[data-rank-tab]').forEach(item => { const selected = item === button; item.classList.toggle('active', selected); item.setAttribute('aria-selected', String(selected)); });
    $('#global-ranking-panel').hidden = !global; $('#local-ranking-panel').hidden = global;
  });
  void loadGlobalRankingPanel(s);
}
function beginExpedition() {
  if (!state) return;
  if (!expeditionUnlocked(state)) { showExpeditionPreparation(); return; }
  const resuming = !!state.expedition.active;
  state.forest = 'division';
  const resumeHere = !!state.expedition.active && state.expedition.active.stage === state.journey.stage && world.isPublicForest;
  if (!startExpedition(state)) return;
  world.loadStage(state, !resumeHere); closeModal(); refresh(); persist(); toast(resuming ? '✦ 별빛 원정을 이어가요! 남은 표식과 시합을 확인해 보세요.' : '✦ 별빛 원정이 시작됐어요! 표식을 찾아보세요.');
}
function switchStage(stage: number, forest: ForestKind = state?.forest ?? 'division', hub?: NewCurriculumUnitId) {
  if (!state || !canEnter(state, stage, forest)) return; state.world2.location=null;state.career.location=null;state.homestead.inside=false; state.forest = forest; state.hub = stage === 0 ? hub : undefined; journeyFor(state).stage = stage; state.position = stage === 0 ? { x: 0, z: 8 } : { x: 0, z: 26 }; world.loadStage(state, true); closeModal(); refresh(); persist(); toast(stage ? `${FOREST_INFO[forest].name} ${stage}단계 · ${STAGES[stage - 1].name}에 도착했어요!` : '중앙 광장에 도착했어요.');
}
function openNextGate() {
  if (!state) return; const journey = journeyFor(state), stage = journey.stage, map = journey.maps[stage], total = stageMonsters(stage).length;
  if (state.forest === 'division' && state.expedition.active?.stage === stage) { if (!canFinishExpedition(state)) { const active = state.expedition.active; toast(`표식 ${3 - active.stars.length}개와 시합 ${2 - active.monsters.length}번을 더 마쳐요.`); return; } startExpeditionGate(); return; }
  if (!map.cleared) { toast(`숲 친구 ${total - map.monsters.length}명을 더 만나야 해요.`); return; }
  if (stage === 10 && state.forest === 'multiplication') { if (state.multiplicationCompleted) { openModal(title('해바라기 편지', '곱셈의 숲을 모두 밝혔어요!') + '<div class="arena-intro"><div class="arena-symbol">🌻</div><p>이미 곱셈숲 탐험가 칭호와 구구단 해바라기 화분을 받았어요.<br>방 꾸미기에서 화분을 눌러 놓아 보세요!</p><button class="primary wide" data-close>숲에서 더 놀기</button></div>'); } else startMultiplicationGate(); return; }
  if (stage === 10 && (state.forest === 'addition' || state.forest === 'subtraction')) { const info = FOREST_INFO[state.forest]; openModal(title('연태쌤의 축하', `${info.name}을 모두 통과했어요!`) + `<div class="arena-intro"><div class="arena-symbol">${info.icon}</div><p>${state.grade}학년 ${info.op} 모험 10단계를 차근차근 익혔어요.<br>정말 대단해요! 더 연습하고 싶으면 마을 시합장에서 난이도를 골라 보세요.</p><button class="primary wide" data-close>숲에서 더 놀기</button></div>`); return; }
  if (stage === 10) { openModal(title('연태쌤의 축하', '열 단계를 모두 통과했어요!') + `<div class="arena-intro"><div class="arena-symbol">🌈</div><p>베리숲의 모든 길을 걸으며 나눗셈 친구들을 만났어요.<br>정말 대단해요!<br>이제 별빛 원정도 시작할 수 있어요!</p><button id="celebrate-expedition" class="primary wide">✦ 별빛 원정 시작하기</button><button class="secondary wide" data-close>숲에서 더 놀기</button></div>`); $('#celebrate-expedition').onclick = openExpeditionBoard; return; }
  switchStage(stage + 1, state.forest);
}
function startBattle(monster: number, arena: boolean, id: string) {
  if(!arena&&id.startsWith('monster')&&party.interceptBattle())return;
  if (!state || (!arena && !operationsForGrade(state.grade).includes(state.forest))) return;
  const { operation, practice } = battleMode(state, arena), journey = journeyFor(state, operation);
  const cleared = journey.maps.slice(1).filter(map => map.cleared).length, difficultyStage = arena ? Math.min(10, cleared + 1) : journey.stage;
  const huntId = id.startsWith('monster') ? Number(id.slice(7)) : -1;
  battle = { encounter: new Encounter(monster, arena, state.level, undefined, difficultyStage, state.settings.maxDividend, operation, state.settings.multiplicationRange, practiceFor(practice), state.grade), id, practice, kind: id.startsWith('expMonster') ? 'expMonster' : 'normal', round: 1, goalRounds: isForestBoss(huntId, journey.stage) && !arena ? 5 : monsterBattleRounds(monster, arena), score: 0, result: null, story: multiplicationUsesStory(huntId) }; renderBattle();
}
/** 각 숲 10단계의 마지막 몬스터는 크고 다섯 문제를 내는 숲의 대왕이에요. */
function isForestBoss(huntId: number, stage: number) { return stage === 10 && huntId === stageMonsters(10).length - 1; }
function startMultiplicationGate() {
  if (!state) return; const gate = startMultiplicationFinal(state); if (!gate) return;
  const encounter = new Encounter(0, false, state.level, undefined, 10, state.settings.maxDividend, gate.step === 0 ? 'multiplication' : 'division', state.settings.multiplicationRange, undefined, state.grade);
  encounter.question = gate.step === 0 ? { dividend: gate.left, divisor: gate.right, answer: gate.left * gate.right, operation: 'multiplication' } : { dividend: gate.left * gate.right, divisor: gate.right, answer: gate.left, operation: 'division' };
  battle = { encounter, id: 'multiplicationGate', kind: 'multiplicationGate', round: gate.step + 1, score: 0, result: null }; renderBattle(); persist();
}
function startExpeditionGate() {
  if (!state?.expedition.active || !canFinishExpedition(state)) return;
  const active = state.expedition.active, encounter = new Encounter(0, false, state.level, undefined, active.stage, state.settings.maxDividend, 'division', state.settings.multiplicationRange, undefined, state.grade);
  encounter.question = { ...active.gateQuestion };
  battle = { encounter, id: 'expGate', kind: 'expGate', round: 1, score: 0, result: null }; renderBattle();
}
function storyFriend(index: number) {
  return `<div class="monster-icon" aria-hidden="true">
    <img src="/art/battle/${index}.webp" alt="">
    <img src="/art/battle/${index}-happy.webp" alt="">
  </div>`;
}

function flowerTrail(done: number, total: number) {
  return `<span class="flower-trail" aria-hidden="true">${Array.from({ length: total }, (_, i) =>
    `<i class="${i < done ? 'bloom' : ''}"></i>`).join('')}</span>`;
}

function renderBattle() {
  prepareAdaptiveQuestion();
  if (!battle || !state) return; const b = battle, e = b.encounter, m = MONSTERS[e.monster], q = e.question, rewardReason = battleRewardReason(state, q, !!b.hintUsed, b.practice?.operation === q.operation ? (b.adaptiveTier ?? b.practice?.tier) : undefined), reward = rewardFor(state, e.monster, e.arena, burningNow(), !rewardReason), op = q.operation ?? 'division', info = OPERATION_INFO[op], multiplication = op === 'multiplication', symbol = info.symbol, operationName = info.name;
  const dp = q.places, da = dp ? formatScaled(q.dividend, dp[0]) : String(q.dividend), db = dp ? formatScaled(q.divisor, dp[1]) : String(q.divisor);
  const story = !b.story ? '' : dp ? `<p class="expedition-story">${decimalStory(op, da, db)}</p>` : op === 'addition'
    ? `<p class="expedition-story">사과 바구니에 사과가 ${q.dividend}개, 다른 바구니에 ${q.divisor}개 있어요. 모두 합하면 몇 개일까요?</p>`
    : op === 'subtraction'
    ? `<p class="expedition-story">낙엽 ${q.dividend}장 중에서 ${q.divisor}장을 주워 담았어요. 남은 낙엽은 몇 장일까요?</p>`
    : multiplication
    ? `<p class="expedition-story">해바라기 씨앗이 한 봉지에 ${q.dividend}개씩 들어 있어요. ${q.divisor}봉지에는 모두 몇 개가 있을까요?</p>`
    : q.remainder
      ? `<p class="expedition-story">베리 ${q.dividend}개를 한 바구니에 ${q.divisor}개씩 담아요. 가득 찬 바구니 수와 남는 베리를 찾아보세요.</p>`
      : `<p class="expedition-story">베리 ${q.dividend}개를 친구 ${q.divisor}명에게 똑같이 나누어 주면 한 명이 몇 개씩 받을까요?</p>`;
  const linked = b.kind === 'multiplicationGate' && state.multiplicationFinal?.step === 1 ? `<div class="linked-equation">방금 푼 식: <b>${state.multiplicationFinal.left} × ${state.multiplicationFinal.right} = ${state.multiplicationFinal.left * state.multiplicationFinal.right}</b></div>` : '';
  const challenge = !e.arena && (b.goalRounds ?? 1) > 1;
  const questionMarkup = q.remainder
    ? `<div class="question remainder-question" aria-label="${q.dividend} 나누기 ${q.divisor}의 몫과 나머지"><b>${q.dividend}</b><span>÷</span><b>${q.divisor}</b><span>=</span><label>몫<input id="answer" class="active" data-answer-part="answer" aria-label="몫" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="?" readonly></label><label>나머지<input id="remainder" data-answer-part="remainder" aria-label="나머지" inputmode="numeric" autocomplete="off" maxlength="1" placeholder="?" readonly></label></div>`
    : `<div class="question${da.length + db.length > 5 || dp ? ' long-sum' : ''}" aria-label="${da} ${info.aria} ${db}"><b>${da}</b><span>${symbol}</span><b>${db}</b><span>=</span><input id="answer" class="active" data-answer-part="answer" aria-label="${operationName}의 답" inputmode="${dp ? 'decimal' : 'numeric'}" autocomplete="off" maxlength="${dp ? 6 : 4}" placeholder="?" readonly></div>`;
  openModal('<div class="battle-paper">' + title(e.arena ? `시합장 · ${b.round} / 5` : b.kind === 'multiplicationGate' ? '구구단 햇살문' : challenge ? `${b.goalRounds === 5 ? '숲의 대왕 시합' : '연속 수학 시합'} · ${b.round} / ${b.goalRounds}` : `숲속 친구와 ${operationName}`, m.name) + `<div class="battle-top"><span>${e.arena ? `이번 도전 ${b.score}점` : challenge ? `${b.goalRounds}문제를 모두 풀면 통과해요` : `${e.stage ? `${e.stage}단계 난이도` : '마을 연습 문제'} · 천천히 생각해요`}</span><span id="battle-reward">${rewardReason === 'hint' ? '힌트 연습 · 베리와 경험치 없음' : rewardReason === 'easy' ? '쉬운 계산 연습 · 베리와 경험치 없음' : `베리 ${reward.berries} · 경험치 ${reward.xp}`}</span></div><div class="battle-layout"><section class="battle-stage" aria-label="숲속 친구와 나의 상태"><div class="monster-portrait ${multiplication ? 'multiplication-portrait' : ''}" id="monster-portrait" style="--monster-color:#${m.color.toString(16).padStart(6, '0')}">${storyFriend(e.monster)}
    <div class="monster-speech"><strong>${m.name}</strong><span>틀려도 괜찮아요. 같이 풀어요!</span></div>
    ${battleFlowers(b, false)}</div></section><section class="battle-work" aria-label="수학 문제 풀기">
    ${linked}${story}${questionMarkup}<p class="answer-message" id="answer-message" role="status">${q.remainder ? '몫과 나머지를 차례로 적어 볼까요?' : info.ask}</p><div id="hint" hidden></div>
    <div class="number-pad" aria-label="숫자판">${(dp ? [1, 2, 3, 4, 5, 6, 7, 8, 9, '.', 0, '지우기'] : [1, 2, 3, 4, 5, 6, 7, 8, 9, '지우기', 0, '확인']).map(n => `<button data-number="${n}" class="${n === '확인' ? 'primary' : ''}" ${n === '.' ? 'aria-label="소수점"' : ''}>${n}</button>`).join('')}${dp ? '<button data-number="확인" class="primary" style="grid-column:1/-1">확인</button>' : ''}</div><div class="battle-footer"><button id="show-hint" class="text-button">💡 힌트 보기</button><button class="text-button" data-close>잠깐 쉬기</button></div><div id="battle-result" hidden></div></section></div></div>`, 'battle-modal');
  if (b.kind === 'multiplicationGate') {
    $('.modal-heading .eyebrow').textContent = `곱셈의 숲 마지막 문 · ${b.round}/2`;
    $('.modal-heading h2').textContent = b.round === 1 ? '곱셈으로 햇살을 밝혀요' : '나눗셈으로 짝을 찾아요';
    $('.monster-speech span').textContent = $('.modal-heading h2').textContent;
    $('.battle-top').innerHTML = '<span>두 식은 서로 이어져 있어요</span><span id="battle-reward">틀려도 다시 풀 수 있어요</span>';
  } else if (b.kind !== 'normal') {
    $('.modal-heading .eyebrow').textContent = b.kind === 'expGate' ? '별빛 원정 출구' : '별빛 원정 시합';
    $('.modal-heading h2').textContent = b.kind === 'expGate' ? '마지막 이야기 문제' : m.name;
    $('.battle-top').innerHTML = b.kind === 'expGate' ? `<span>✦ 천천히 풀어도 괜찮아요</span><span id="battle-reward">완수 보상 ${expeditionBerryReward(state.expedition.active?.stage ?? 1)}베리</span>` : '<span>✦ 천천히 풀어도 괜찮아요</span><span id="battle-reward">원정 시합 표식을 채워요</span>';
    if (b.kind === 'expGate') {
      $('.monster-speech strong').textContent = '별빛 친구의 부탁';
      $('.monster-speech span').textContent = '이야기를 읽고 답을 찾아 주세요!';
      const kind = state.expedition.active?.storyKind ?? 0;
      const story = kind === 0 ? `별사탕 ${q.dividend}개를 친구 ${q.divisor}명에게 똑같이 나누어 주면 한 명이 몇 개씩 받을까요?` : `별사탕 ${q.dividend}개를 한 봉지에 ${q.divisor}개씩 담으면 봉지가 몇 개 필요할까요?`;
      $('.question').insertAdjacentHTML('beforebegin', `<p class="expedition-story">${story}</p>`);
    }
  }
  document.querySelectorAll<HTMLButtonElement>('[data-number]').forEach(button => button.onclick = () => enterAnswer(button.dataset.number!));
  document.querySelectorAll<HTMLInputElement>('[data-answer-part]').forEach(input => input.onclick = () => { document.querySelectorAll<HTMLInputElement>('[data-answer-part]').forEach(item => item.classList.toggle('active', item === input)); });
  audio.setBattle(true); // 시합 중에는 빠른 시합 음악
  if (b.hintQuestion !== q) { b.hint = new HintProgress(); b.hintQuestion = q; }
  $('#show-hint').onclick = () => showHint(); if (b.hint?.stage) showHint(false); $('#answer').focus();
}
function battleFlowers(b: NonNullable<typeof battle>, answered: boolean) {
  const total = b.encounter.arena ? 5 : b.kind === 'multiplicationGate' ? 2 : b.goalRounds ?? 1;
  const left = total - b.round + (answered ? 0 : 1);
  return `<div class="monster-hearts" id="monster-hearts">
    ${flowerTrail(total - left, total)}
    <span class="battle-health-count">${left ? `<span class="battle-health-remaining">${left}</span>문제 남았어요` : '다 풀었어요!'}</span>
  </div>`;
}

/** 정답으로 몬스터를 맞히면 흔들리고 글자가 튀어 올라요. 연속 정답일수록 소리가 높아져요. */
function hitMonster(streak: number) {
  audio.hit(streak); const portrait = document.querySelector<HTMLElement>('#monster-portrait'); if (!portrait) return;
  portrait.classList.remove('thinking');
  portrait.classList.add('solved');
  $('.monster-speech span').textContent = streak >= 2 ? `${streak}문제 연속 정답이에요!` : '맞았어요! 꽃이 피었어요!';
  const flowers = portrait.querySelector('#monster-hearts');
  if (flowers && battle) flowers.outerHTML = battleFlowers(battle, true);
}
const DECIMAL_STORIES = {
  addition: (a: string, b: string) => `리본이 ${a} m와 ${b} m 있어요. 모두 합하면 몇 m일까요?`,
  subtraction: (a: string, b: string) => `끈 ${a} m에서 ${b} m를 잘라 썼어요. 남은 끈은 몇 m일까요?`,
  multiplication: (a: string, b: string) => `한 상자에 사과가 ${a} kg씩 들어 있어요. ${b}상자에는 모두 몇 kg일까요?`,
  division: (a: string, b: string) => b.includes('.') ? `주스 ${a} L를 ${b} L씩 컵에 나누어 담아요. 컵은 몇 개 필요할까요?` : `주스 ${a} L를 ${b}명에게 똑같이 나누어 주면 한 명이 몇 L씩 받을까요?`,
} as const;
function decimalStory(op: Operation, a: string, b: string) { return DECIMAL_STORIES[op](a, b); }
function decimalHint(q: { dividend: number; divisor: number; answer: number; operation?: Operation; places?: readonly [number, number, number] }) {
  const p = q.places!, a = formatScaled(q.dividend, p[0]), b = formatScaled(q.divisor, p[1]), r = formatScaled(q.answer, p[2]), sign = q.operation === 'addition' ? '+' : q.operation === 'subtraction' ? '−' : q.operation === 'multiplication' ? '×' : '÷';
  if (q.operation === 'addition' || q.operation === 'subtraction') {
    const unit = p[0] === 1 ? '0.1' : '0.01';
    return `<p>소수점의 자리를 맞추어 ${unit}이 몇 개인지로 생각해요.</p><div class="split-hint"><span>${unit}이 ${q.dividend}개 ${sign} ${q.divisor}개</span><span>= ${unit}이 ${q.answer}개</span></div><b>${a} ${sign} ${b} = ${r}</b>`;
  }
  if (q.operation === 'multiplication') return `<p>소수점을 빼고 자연수처럼 곱한 뒤, 소수점 아래 자리 수만큼 소수점을 다시 찍어요.</p><div class="split-hint"><span>${q.dividend} × ${q.divisor} = ${q.answer}</span><span>소수점 아래 ${p[2]}자리</span></div><b>${a} × ${b} = ${r}</b>`;
  if (p[1] > 0) return `<p>나누는 수와 나누어지는 수에 똑같이 10을 곱해 자연수로 만들어요.</p><div class="split-hint"><span>${q.dividend} ÷ ${q.divisor} = ${q.answer}</span></div><b>${a} ÷ ${b} = ${r}</b>`;
  return `<p>소수점을 빼고 자연수처럼 나눈 뒤, 몫에 소수점을 맞추어 찍어요.</p><div class="split-hint"><span>${q.dividend} ÷ ${q.divisor} = ${q.answer}</span><span>소수점 아래 ${p[2]}자리</span></div><b>${a} ÷ ${b} = ${r}</b>`;
}
function arithmeticHint(q: { dividend: number; divisor: number; answer: number; operation?: Operation }) {
  const add = q.operation === 'addition', a = q.dividend, b = q.divisor, sign = add ? '+' : '−';
  if (b < 10) return `<p><b>${a}</b>에서 <b>${b}</b>만큼 ${add ? '이어서' : '거꾸로'} 세어 봐요.</p><div class="split-hint"><span>${a} → ${q.answer}</span></div><b>${a} ${sign} ${b} = ${q.answer}</b>`;
  const parts = [Math.floor(b / 100) * 100, Math.floor(b % 100 / 10) * 10, b % 10].filter(Boolean); let current = a;
  const steps = parts.map(part => { const next = add ? current + part : current - part, text = `${current} ${sign} ${part} = ${next}`; current = next; return `<span>${text}</span>`; });
  return `<p>${b}를 <b>${parts.join(', ')}</b>으로 나누어 차례로 ${add ? '더해' : '빼'} 봐요.</p><div class="split-hint">${steps.join('')}</div><b>${a} ${sign} ${b} = ${q.answer}</b>`;
}
function showHint(advance = true) {
  if (!battle) return;
  const q=battle.encounter.question;
  if(advance){battle.hintUsed=true;$('#battle-reward').textContent='힌트 연습 · 베리와 경험치 없음';$('#answer-message').textContent='힌트를 보며 풀어도 통과할 수 있어요. 이번 시합의 베리와 경험치는 받지 않아요.';}
  if(battle.hintQuestion!==q){battle.hintQuestion=q;battle.hint=new HintProgress();}
  const progress=battle.hint??=new HintProgress(),stage=advance?progress.next():progress.first();
  const hint=$('#hint');hint.hidden=false;
  if(stage===3)showFullHint();else hint.innerHTML=earlyCalculationHint(q,stage);
  hint.insertAdjacentHTML('afterbegin',`<p class="hint-step" role="status">도움 ${stage}/3 · ${['생각하는 방법','일부 풀이','전체 풀이와 정답'][stage-1]}</p>`);
  const button=$<HTMLButtonElement>('#show-hint');button.textContent=stage===3?'전체 풀이를 보고 있어요':'💡 도움 더 보기';button.disabled=stage===3;
}
function showFullHint() {
  if(!battle)return;const q=battle.encounter.question;
  $('#hint').hidden=false;
  if (q.places) { $('#hint').innerHTML = decimalHint(q); return; }
  if (q.operation === 'addition' || q.operation === 'subtraction') { $('#hint').innerHTML = arithmeticHint(q); return; }
  if (q.operation === 'multiplication') {
    if (q.dividend < 10) {
      $('#hint').innerHTML = `<p><b>${q.dividend}개씩 ${q.divisor}줄</b>로 놓아 볼게요.</p><div class="multiplication-array" style="--columns:${q.dividend}">${Array.from({ length: q.answer }, () => '<i></i>').join('')}</div><b>${q.dividend} + ${q.dividend} + ${q.dividend}${q.divisor > 3 ? ' + …' : ''} = ${q.answer}</b><p>${q.dividend} × ${q.divisor} = ${q.answer}</p>`;
    } else if (q.divisor >= 10) {
      const tens = Math.floor(q.divisor / 10) * 10, ones = q.divisor % 10;
      $('#hint').innerHTML = `<p>${q.divisor}을 <b>${tens}</b>과 <b>${ones}</b>으로 나누어 곱해요.</p><div class="split-hint"><span>${q.dividend} × ${tens} = ${q.dividend * tens}</span><span>${q.dividend} × ${ones} = ${q.dividend * ones}</span></div><b>${q.dividend * tens} + ${q.dividend * ones} = ${q.answer}</b><p>${q.dividend} × ${q.divisor} = ${q.answer}</p>`;
    } else {
      const hundreds = Math.floor(q.dividend / 100) * 100, tens = Math.floor((q.dividend % 100) / 10) * 10, ones = q.dividend % 10;
      const parts = [hundreds, tens, ones].filter(Boolean);
      $('#hint').innerHTML = `<p>${q.dividend}을 <b>${parts.join(', ')}</b>으로 나누어 곱해요.</p><div class="split-hint">${parts.map(part => `<span>${part} × ${q.divisor} = ${part * q.divisor}</span>`).join('')}</div><b>${parts.map(part => part * q.divisor).join(' + ')} = ${q.answer}</b><p>${q.dividend} × ${q.divisor} = ${q.answer}</p>`;
    }
    return;
  }
  if (q.remainder) {
    const shared = q.divisor * q.answer;
    $('#hint').innerHTML = `<p>${q.dividend}개에서 ${q.divisor}개씩 묶어 보세요.</p><div class="split-hint"><span>${q.divisor} × ${q.answer} = ${shared}</span><span>${q.dividend} − ${shared} = ${q.remainder}</span></div><b>몫 ${q.answer} · 나머지 ${q.remainder}</b><p>나머지는 나누는 수 ${q.divisor}보다 작아야 해요.</p>`;
    return;
  }
  if (battle.kind === 'expGate' && state?.expedition.active?.storyKind === 1) {
    const shown = Math.min(q.answer, 8);
    $('#hint').innerHTML = `<p>${q.dividend}개를 한 봉지에 ${q.divisor}개씩 담아요. 봉지는 몇 개일까요?</p><div class="groups">${Array.from({ length: shown }, () => `<div class="group"><span>${Array.from({ length: q.divisor }, () => '<i></i>').join('')}</span><small>한 봉지</small></div>`).join('')}</div>${q.answer > shown ? '<small>… 봉지가 더 필요해요</small>' : ''}<b>${q.divisor} × □ = ${q.dividend}</b>`;
    return;
  }
  const dots = Math.min(q.answer, 12), more = q.answer > dots ? `<small>… 모두 ${q.answer}개</small>` : '<small>한 묶음</small>';
  $('#hint').innerHTML = `<p>${q.dividend}개를 ${q.divisor}묶음에 똑같이 나눠요.</p><div class="groups">${Array.from({ length: q.divisor }, () => `<div class="group"><span>${Array.from({ length: dots }, () => '<i></i>').join('')}</span>${more}</div>`).join('')}</div><b>${q.divisor} × □ = ${q.dividend}</b><p>한 묶음의 개수를 곱셈으로 확인해 보세요.</p>`;
}
function enterAnswer(key: string) {
  if (!battle || battle.encounter.solved) return;
  const input = (document.querySelector<HTMLInputElement>('[data-answer-part].active') ?? $('#answer')) as HTMLInputElement;
  if (key === '지우기') input.value = input.value.slice(0, -1); else if (key === '확인') submitAnswer(); else if (/^\d$/.test(key) && input.value.length < input.maxLength) input.value += key;
  else if (key === '.' && battle.encounter.question.places && input.value && !input.value.includes('.') && input.value.length < input.maxLength - 1) input.value += '.';
}
window.addEventListener('keydown', e => {
  if (!($('#modal') as HTMLDialogElement).open) return;
  if (curriculumRun?.question.kind === 'number') {
    if (/^\d$/.test(e.key)) { e.preventDefault(); enterCurriculumNumber(e.key); }
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); enterCurriculumNumber('지우기'); }
    else if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); enterCurriculumNumber('확인'); }
    return;
  }
  if (!battle || battle.encounter.solved) return;
  if (/^[\d.]$/.test(e.key)) { e.preventDefault(); enterAnswer(e.key); } else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); enterAnswer('지우기'); } else if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); enterAnswer('확인'); }
});
function submitAnswer() {
  if (!battle || !state) return; const b = battle, input = $('#answer') as HTMLInputElement;
  const remainderInput = document.querySelector<HTMLInputElement>('#remainder');
  if (!input.value || (b.encounter.question.remainder && !remainderInput?.value)) { $('#answer-message').textContent = b.encounter.question.remainder ? '몫과 나머지를 모두 적어 주세요.' : '숫자판이나 키보드로 답을 적어 주세요.'; return; }
  const submitted = b.encounter.question.remainder ? `${input.value}R${remainderInput!.value}` : input.value;
  const outcome = b.encounter.answer(submitted);
  if (outcome === 'ignored') return;
  if (outcome === 'wrong') { if (!b.missedCurrent) { b.missedCurrent = true; recordAdaptive(false); recordWrongAnswer(state, b.encounter.question); recordCurriculumAttempt(state, b.encounter.question.operation ?? 'division', false); sessionWrong++; } combo = 0; world.reactSad(); audio.play('wrong'); persist(); $('#monster-portrait').classList.add('thinking'); $('.monster-speech span').textContent = '괜찮아요, 다시 볼까요?'; $('#answer-message').textContent = '도움을 보고 다시 풀어 봐요.'; input.value = ''; if (remainderInput) remainderInput.value = ''; showHint(false); return; }
  {const trialOk=careerTrialCounts(state,b.encounter.question,!!b.hintUsed,b.practice?.operation===b.encounter.question.operation?(b.adaptiveTier??b.practice?.tier):undefined);if(b.encounter.arena){if(trialOk)career.recordMathAnswer('arena');}else if(b.kind==='normal'&&journeyFor(state).stage>0&&trialOk)career.recordMathAnswer('forest');}
  recordLearningResolution(b.encounter.question.operation ?? 'division', !!b.missedCurrent, !!b.hintUsed);
  if(b.kind!=='normal'&&!b.missedCurrent&&!b.hintUsed){const growth=grantMathQuestionXp(state,12,Date.now(),b.encounter.question.operation);if(growth.xp)receipt(battleReceipt(b.encounter.question,submitted,Math.floor(burningNow())));toast('경험치 +'+growth.xp.toLocaleString()+burningX2Text('xp',true)+' · 베리 +'+growth.berries.toLocaleString()+burningX2Text('berry',true));}
  sessionCorrect++; combo = b.missedCurrent ? 0 : combo + 1; hitMonster(combo); recordCorrectAnswer(state, b.encounter.monster, !b.missedCurrent && !b.hintUsed); if (!b.missedCurrent) { recordCurriculumAttempt(state, b.encounter.question.operation ?? 'division', true); if (!b.hintUsed) { addBossDamage(localStorage); recordAdaptive(true); } } state.discoveries.outfits.includes(state.outfit) || state.discoveries.outfits.push(state.outfit); if (state.pet >= 0 && !state.discoveries.pets.includes(state.pet)) state.discoveries.pets.push(state.pet);
  if (!b.encounter.arena && !['multiplicationGate', 'expGate'].includes(b.kind) && b.round < (b.goalRounds ?? 1)) {
    audio.play('correct'); world.celebrate(); persist();
    $('#answer-message').textContent = combo >= 2 ? `🔥 ${combo}문제 연속 정답! 다음 문제도 함께 풀어요.` : '정답이에요! 다음 문제도 함께 풀어요.'; $('.number-pad').hidden = true; $('.battle-footer').hidden = true; $('#hint').hidden = true; $('#battle-result').hidden = false;
    $('#battle-result').innerHTML = `<div class="reward-banner"><strong>${b.round}번째 문제 성공!</strong><p>이제 ${b.goalRounds! - b.round}문제를 더 풀면 보상을 받아요.</p></div><button class="primary wide" id="next-battle">다음 문제 풀기 →</button>`;
    $('#next-battle').onclick = continueFriendBattle; $('#next-battle').focus(); return;
  }
  if (b.kind === 'multiplicationGate') {
    const gate = answerMultiplicationFinal(state, b.encounter.question.answer);
    if (!gate.correct) return;
    if (!gate.complete) { persist(); battle = null; toast('첫 번째 식을 풀었어요! 이어지는 나눗셈을 만나 봐요.'); startMultiplicationGate(); return; }
    b.result = { berries: 0, xp: 0, score: 0, levels: 0, milestones: [], ingredients: [] };
  } else if (b.kind === 'expMonster') {
    if (!defeatExpeditionMonster(state, Number(b.id.slice('expMonster'.length)))) return;
    b.result = { berries: 0, xp: 0, score: 0, levels: 0, milestones: [], ingredients: [] };
  } else if (b.kind === 'expGate') {
    const completed = finishExpedition(state, b.encounter.question.answer);
    if (!completed) return;
    b.newTitle = completed.newTitle;
    b.result = { berries: completed.berries, xp: 0, score: 0, levels: 0, milestones: [], ingredients: [] };
  } else {
    const rewardEligible = !battleRewardReason(state, b.encounter.question, !!b.hintUsed, b.practice?.operation === b.encounter.question.operation ? (b.adaptiveTier ?? b.practice?.tier) : undefined);
    b.result = b.encounter.arena ? grantReward(state, b.encounter.monster, true, burningNow(), rewardEligible) : (finishHunt(state, Number(b.id.slice(7)), rewardEligible) ?? rematchHunt(state, Number(b.id.slice(7)), rewardEligible));
    if (b.result && (b.result.xp > 0 || b.result.berries > 0)) receipt({ k: 'm', m: b.encounter.monster, s: b.encounter.arena ? 0 : journeyFor(state).stage, a: b.encounter.arena ? 1 : 0, t: Math.floor(burningNow()) });
  }
  if (!b.result) return;
  b.score += b.result.score;
  if (b.encounter.arena) state.best = Math.max(state.best, b.score); else if (b.kind === 'normal' || b.kind === 'expMonster') world.defeat(b.id);
  audio.setBattle(false); audio.play(b.result.levels ? 'level' : 'victory'); world.celebrate(); persist(); refresh();
  $('#answer-message').textContent = '정답이에요!'; $('#monster-portrait').classList.add('defeated');
  $('.number-pad').hidden = true; $('.battle-footer').hidden = true; $('#hint').hidden = true;
  $('#battle-result').hidden = false;
  const clearReward = (b.result as ReturnType<typeof grantReward> & { clearReward?: number }).clearReward ?? 0, completionReward = (b.result as ReturnType<typeof grantReward> & { completionReward?: number }).completionReward ?? 0;
  const rewardReason = battleRewardReason(state, b.encounter.question, !!b.hintUsed, b.practice?.operation === b.encounter.question.operation ? (b.adaptiveTier ?? b.practice?.tier) : undefined);
  const practiceMessage = rewardReason === 'hint' ? '힌트를 보며 푼 시합이라 이번 베리·경험치·점수는 없어요. 통과 기록은 남아요.' : rewardReason === 'easy' ? '지금 학년보다 쉬운 계산은 보상 없는 연습이에요. 더 어려운 문제에 도전해 보세요.' : '';
  const trialNote = rewardReason && b.encounter.arena && state.career.job && careerMathTrialView(state.career, state.level)?.started ? ' 전직 수련 문제로도 세지 않아요.' : '';
  if (b.kind === 'multiplicationGate') {
    $('#battle-result').innerHTML = `<div class="reward-banner multiplication-reward"><strong>🌻 곱셈의 숲 완전 정복!</strong><p>「곱셈숲 탐험가」 칭호를 얻었어요.</p><p>나의 방에 놓을 수 있는 <b>구구단 해바라기 화분</b>도 받았어요!</p><p>두 식이 서로 도와주는 곱셈과 나눗셈의 짝을 찾아냈어요.</p></div><button class="primary wide" id="next-battle">마을로 돌아가기 →</button>`;
    $('#next-battle').onclick = nextBattle; $('#next-battle').focus(); return;
  }
  if (b.kind !== 'normal') {
    $('#battle-result').innerHTML = `<div class="reward-banner"><strong>${b.kind === 'expGate' ? '🌟 별빛 원정 완수!' : '✦ 별빛 시합 성공!'}</strong><p>${b.kind === 'expGate' ? `완주 보상 +${b.result.berries}베리!<br>원정 ${state.expedition.completed}번을 완료했어요. ${b.newTitle && b.newTitle > 0 ? `새 칭호 「${EXPEDITION_TITLES[b.newTitle].name}」도 얻었어요!` : '다음 원정도 바로 떠날 수 있어요.'}` : `시합 ${state.expedition.active?.monsters.length ?? 2} / 2 · 출구까지 가 볼까요?`}</p><p>${b.kind === 'expGate' ? '원정을 끝까지 해냈어요! 다음 원정도 떠나 볼까요?' : '출구 문제까지 풀면 원정 완주 베리를 받아요.'}</p></div><button class="primary wide" id="next-battle">${b.kind === 'expGate' ? '다음 원정 고르기 →' : '숲으로 돌아가기'}</button>`;
    $('#next-battle').onclick = nextBattle; $('#next-battle').focus(); return;
  }
  $('#battle-result').innerHTML = `<div class="reward-banner"><strong>멋진 ${OPERATION_INFO[b.encounter.question.operation ?? 'division'].name}!</strong><p class="berry-line">+${b.result.berries}베리${b.result.berries>0?burningX2Html('berry',!b.encounter.arena&&journeyFor(state).stage>0):''}</p><p>경험치 +${b.result.xp}${b.result.xp>0?burningX2Html('xp',!b.encounter.arena&&journeyFor(state).stage>0):''}</p>${b.encounter.arena ? `<p>+${b.result.score}점</p>` : ''}${ingredientDropText(b.result.ingredients) ? `<p class="note">${ingredientDropText(b.result.ingredients).split(' · ').join('<br>')}<br><small>물약 공방에서 써요</small></p>` : ''}${practiceMessage ? `<p class="note">${practiceMessage}${trialNote}</p>` : ''}${!b.encounter.arena && clearReward ? `<p class="level-up">단계 통과! 추가 +${clearReward}베리와 다음 길을 받았어요.</p>` : ''}${completionReward ? `<p class="level-up">🎉 ${FOREST_INFO[state.forest].name} 완주 선물 +${completionReward}베리!</p>` : ''}${b.result.levels ? `<p class="level-up">레벨 ${state.level}! 선물 ${b.result.levels * 20}베리도 받았어요.</p>` : ''}${b.result.milestones.map(gift => `<p class="level-easter-egg">🎁 비밀 선물 발견! 레벨 ${gift.level} 달성 · ${gift.berries.toLocaleString()}베리를 받았어요!</p>`).join('')}</div><button class="primary wide" id="next-battle">${b.encounter.arena ? b.round < 5 ? '다음 친구 만나기 →' : '시합 결과 보기' : '숲으로 돌아가기'}</button>`;
  $('#next-battle').onclick = nextBattle; $('#next-battle').focus();
}
function nextBattle() {
  if (!battle || !state || !battle.encounter.solved) return;
  if (sessionExpired) { battle = null; showSessionSummary(); return; }
  if (battle.kind === 'multiplicationGate') { battle = null; switchStage(0, 'multiplication'); openModal(title('해바라기 편지', '곱셈의 숲을 모두 밝혔어요!') + '<div class="arena-intro"><div class="arena-symbol">🌻</div><p>곱셈숲 탐험가가 된 것을 축하해요!<br>새 해바라기 화분은 나의 방에서 눌러 설치할 수 있어요.</p><button class="primary wide" data-close>마을에서 계속 놀기</button></div>'); return; }
  if (battle.kind === 'expGate') { battle = null; switchStage(0); openExpeditionBoard(); return; }
  if (!battle.encounter.arena) { battle = null; closeModal(); return; }
  if (battle.round === 5) { const score = battle.score; battle = null; openModal(title('오늘도 한 뼘 자랐어요', '시합을 마쳤어요!') + `<div class="arena-intro"><div class="arena-symbol">🏆</div><h3>${score}점</h3><p>다섯 친구와의 수학 시합 성공!<br>나의 최고 기록은 ${state.best}점이에요.</p><button class="primary wide" data-close>마을로 돌아가기</button></div>`); return; }
  const previous = battle.encounter.question, difficultyStage = battle.encounter.stage; battle.round++; battle.encounter = new Encounter(Math.floor(Math.random() * MONSTERS.length), true, state.level, previous, difficultyStage, state.settings.maxDividend, previous.operation ?? battleMode(state, true).operation, state.settings.multiplicationRange, practiceFor(battle.practice), state.grade); battle.result = null; battle.missedCurrent = false; battle.hintUsed = false; battle.story = battle.round % 3 === 0; renderBattle();
}
function continueFriendBattle() {
  if (!battle || !state || !battle.encounter.solved || battle.round >= (battle.goalRounds ?? 1)) return;
  const previous = battle.encounter.question, operation = previous.operation ?? 'division'; battle.round++;
  battle.encounter = new Encounter(battle.encounter.monster, false, state.level, previous, battle.encounter.stage, state.settings.maxDividend, operation, state.settings.multiplicationRange, practiceFor(battle.practice), state.grade); battle.result = null; battle.missedCurrent = false; renderBattle();
}
function exitBattle() { if (battle?.encounter.arena) toast(`시합 ${battle.score}점 · 받은 보상은 저장했어요.`); battle = null; persist(); if (sessionExpired) { showSessionSummary(); return; } closeModal(); }

import {V2_START, v2Banner, v2Order, V2_OUTFITS} from './v2-collection';
import { shopBudget } from './shop-budget';
import './shop-first.css';

function shopIntro(kind: keyof typeof V2_START, s: Save) {
  const label = {weapon:'새 무기',outfit:'새 옷',pet:'새 친구',ride:'새 탈것'}[kind];
  const items = {weapon:WEAPONS,outfit:OUTFITS,pet:PETS,ride:RIDES}[kind];
  const skywardStart = {weapon:SKYWARD_WEAPON_START,outfit:SKYWARD_OUTFIT_START,pet:SKYWARD_PET_START,ride:SKYWARD_RIDE_START}[kind];
  const featured = [V2_START[kind], DAWN_START[kind], skywardStart].map(id =>
    `<button type="button" data-shop-featured="${id}" aria-label="${escape(items[id].name)} 상세 보기">${itemIcon(kind,id)}<span>${escape(items[id].name)}</span></button>`
  ).join('');
  return `<section class="shop-new-arrivals" aria-label="새로 나왔어요"><strong>새로 나왔어요</strong><div>${featured}</div></section>
    <details class="shop-news"><summary>구경하기 · ${label}</summary>
    ${v2Banner(kind)}${dawnShopBanner(kind)}${skywardShopBanner(kind)}</details>
    <p class="shop-budget">내 베리 <b>🍓 ${s.berries.toLocaleString()}베리</b> · ${shopBudget(kind, s)}</p>`;
}

function bindShopFeatured(kind: keyof typeof V2_START) {
  document.querySelectorAll<HTMLButtonElement>('[data-shop-featured]').forEach(button => button.onclick = () => {
    const id = Number(button.dataset.shopFeatured);
    if (kind === 'pet') openPetShop(id);
    else if (kind === 'ride') openInventory('ride', id, 'shop');
    else openShop(kind, id);
    showShopChoice();
  });
}

function showShopChoice() {
  if (matchMedia('(max-width: 650px)').matches)
    document.querySelector('#modal .item-detail, #modal .collection-detail')?.scrollIntoView({block:'start'});
}
function collectionOrder(kind: keyof typeof V2_START, id: number, ids: number[]) {
  return v2Order(kind,id,skywardShopOrder(kind,id,ids));
}
function openShop(kind: 'weapon' | 'outfit', selectedId?: number) {
  if (!state) return;
  rememberMenu(`shop:${kind}`, () => openShop(kind, selectedId));
  state.tutorial.shop = true; refresh(); persist();
  const s = state, items = kind === 'weapon' ? WEAPONS : OUTFITS, owned = kind === 'weapon' ? s.weapons : s.outfits;
  const id = selectedId ?? s[kind], item = items[id], level = owned[id], wearing = s[kind] === id;
  const cards = collectionOrder(kind,id,items.map((_,i)=>i)).map(i => {
    const it=items[i];
    const itemLevel = owned[i], hasItem = itemLevel !== undefined, active = s[kind] === i;
    const source=worldTwoEquipmentSource(kind,i);
    return `<button class="item-card ${i === id ? 'selected' : ''} ${active ? 'is-active' : ''}" ${itemSlotAttributes(kind,i)} data-item="${i}" aria-pressed="${i === id}"><span class="item-swatch" style="--item-color:${itemColor(it.color)}">${itemSlotArt(kind,i,itemLevel,active)}</span><strong>${it.name}</strong><small>${itemCardMeta(s,kind,i,hasItem,source)}</small></button>`;
  }).join('');
  const effect = kind === 'weapon' ? `<p>${"desc" in WEAPONS[id] ? WEAPONS[id].desc+" " : ""}${weaponExplanation(id, level ?? 0)}</p>` : `${outfitEffectBadges(id)}<p><b>${OUTFITS[id].desc}</b><br>${OUTFITS[id].effect}</p>`;
  const source=worldTwoEquipmentSource(kind,id),locked=!!source&&level===undefined;
  const maxLevel = kind === 'weapon' ? WEAPON_UPGRADES.length : 2, upgradeCosts = kind === 'weapon' ? WEAPON_UPGRADES : OUTFIT_UPGRADES;
  openModal(title(kind === 'weapon' ? '단단이의 무기 상점' : '고운이의 의상 상점', kind === 'weapon' ? `반짝이는 무기 ${WEAPONS.length}종` : `입혀 보고 고르는 의상 ${OUTFITS.length}벌`) + shopIntro(kind, s) + `<div class="shop-layout"><div class="item-grid">${cards}</div><div class="item-detail ${kind}-detail ${(dawnItem(kind,id)||skywardItem(kind,id))?'skyward-selected':''}"><div id="shop-avatar" class="preview-stage" style="--item-color:${itemColor(item.color)}"></div><span class="preview-tag">360° 천천히 보기</span>${dawnItem(kind,id)?'<span class="skyward-detail-tag">✦ 새벽서약 컬렉션</span>':skywardItem(kind,id)?'<span class="skyward-detail-tag">✦ 별너머 컬렉션</span>':''}<h3 class="item-art-heading">${itemIcon(kind,id)}<span>${item.name}${level !== undefined ? ` <small class="level-mark">+${level}</small>` : ''}</span></h3>${effect}${itemComparison(s,kind,id)}<button class="primary wide" id="buy-item" ${wearing||locked ? 'disabled' : ''}>${locked ? source+'으로 획득' : wearing ? (kind === 'weapon' ? '지금 들고 있어요' : '지금 입고 있어요') : level !== undefined ? (kind === 'weapon' ? '이 무기 들기' : '이 옷 입기') : `${item.price.toLocaleString()}베리로 사서 ${kind === 'weapon' ? '들기' : '입기'}`}</button>${level !== undefined ? `<button class="secondary wide" id="upgrade-item" ${level >= maxLevel ? 'disabled' : ''}>${level >= maxLevel ? '최고 꾸밈 단계예요 ✦' : `꾸밈 강화 ${level + 1}단계 · ${upgradeCosts[level].toLocaleString()}베리`}</button><small class="upgrade-note">${kind === 'weapon' ? '최대 +10. 강화마다 사냥 공격력 계수가 0.15, 시합장 점수 배율이 0.1, 나무 힘이 1 늘어요. 실패나 장비 파괴는 없어요.' : '강화하면 자수와 반짝이는 장식이 더해져요. 베리·경험치 효과는 그대로예요.'}</small>` : ''}<p class="error" id="shop-error" role="alert"></p></div></div>`, `shop-modal ${kind}-shop`);
  preview = new AvatarPreviewRuntime($('#shop-avatar'),s.settings.lowQuality); preview.show(s.character, kind === 'outfit' ? id : s.outfit, kind === 'weapon' ? id : (dawnItem(kind,id)||skywardItem(kind,id)) ? -1 : s.weapon, kind === 'outfit' ? level ?? 0 : s.outfits[s.outfit], kind === 'weapon' ? level ?? 0 : (dawnItem(kind,id)||skywardItem(kind,id)) ? 0 : s.weapons[s.weapon], s.hairstyle, s.face);
  document.querySelectorAll<HTMLButtonElement>('[data-item]').forEach(b => b.onclick = () => { openShop(kind, Number(b.dataset.item)); showShopChoice(); });
  bindShopFeatured(kind);
  $('#v2-featured').onclick=()=>{openShop(kind,V2_START[kind]);if(matchMedia('(max-width:650px)').matches)$('#shop-avatar').scrollIntoView({block:'nearest'});};
  $('#dawn-featured').onclick=()=>{openShop(kind,DAWN_START[kind]);if(matchMedia('(max-width:650px)').matches)$('#shop-avatar').scrollIntoView({block:'nearest'});};
  $('#skyward-featured').onclick=()=>{openShop(kind,kind==='weapon'?SKYWARD_WEAPON_START:SKYWARD_OUTFIT_START);if(matchMedia('(max-width:650px)').matches)$('#shop-avatar').scrollIntoView({block:'nearest'});};
  $('#buy-item').onclick = () => shopAction(() => buy(s, kind, id), kind, id);
  if ($('#upgrade-item')) $('#upgrade-item').onclick = () => shopAction(() => upgrade(s, kind, id), kind, id);
}
function shopAction(action: () => string, kind: 'weapon' | 'outfit', id: number) { try { const msg = action(); if (kind === 'outfit' && !state!.discoveries.outfits.includes(id)) state!.discoveries.outfits.push(id); audio.play('buy'); syncAvatar(); refresh(); persist(); openShop(kind, id); toast(msg); } catch (e) { $('#shop-error').textContent = (e as Error).message; } }

function openInventory(tab: 'weapon' | 'outfit' | 'ride' | 'pet' | 'title' | 'status' = 'weapon', selectedId?: number, mode: 'bag' | 'shop' = 'bag') {
  if (!state) return;
  if(tab==='status'){openModal(renderCharacterStats(state,world.huntingStatus),'inventory-modal');document.querySelector<HTMLButtonElement>('[data-inventory-back]')!.onclick=()=>openInventory();return;}
  if(tab==='title'){titleBag(state,html=>openModal(html,'inventory-modal'),()=>{refresh();persist();plaza.sync();},()=>openInventory());return;}
  if (mode === 'shop' && tab !== 'ride') return;
  rememberMenu(mode === 'shop' ? 'ride-shop' : 'inventory', () => openInventory(tab, selectedId, mode));
  const s = state;
  const tabs = mode === 'shop' ? '<i class="market-mark" hidden></i>' + shopIntro('ride', s) : `<div class="inventory-tabs"><button data-inventory-tab="weapon" class="${tab === 'weapon' ? 'active' : ''}">⚔ 무기</button><button data-inventory-tab="outfit" class="${tab === 'outfit' ? 'active' : ''}">👗 옷</button><button data-inventory-tab="ride" class="${tab === 'ride' ? 'active' : ''}" aria-label="탈것">🪽 탈것</button><button data-inventory-tab="pet" class="${tab === 'pet' ? 'active' : ''}">🐾 펫</button><button data-career-action="show-supplies">🍪 보급품</button><button data-inventory-tab="title">✦ 칭호${unseenUnlockedTitles(s).length?'<i class="title-new-dot" aria-label="새 칭호"></i>':''}</button><button data-inventory-tab="status">📊 상태</button></div>`;
  const summary = mode === 'shop' ? '' : `<p class="inventory-summary"><span>무기 ${Object.keys(s.weapons).length} · 옷 ${Object.keys(s.outfits).length} · 탈것 ${Object.keys(s.rides).length} · 펫 ${Object.keys(s.pets).length}</span><b>🍓 ${s.berries.toLocaleString()}베리</b></p>`;
  if (tab === 'weapon') {
    const ownedIds = Object.keys(s.weapons).map(Number).sort((a, b) => a === s.weapon ? -1 : b === s.weapon ? 1 : a - b);
    const id = selectedId !== undefined && ownedIds.includes(selectedId) ? selectedId : s.weapon;
    const item = WEAPONS[id];
    const cards = ownedIds.map(itemId => { const weapon = WEAPONS[itemId], active = s.weapon === itemId; return `<button class="collection-card ${itemId === id ? 'selected' : ''} ${active ? 'active' : ''}" ${itemSlotAttributes('weapon',itemId)} data-collection-item="${itemId}" aria-pressed="${itemId === id}"><span class="collection-icon" style="--item-color:${itemColor(weapon.color)}">${itemSlotArt('weapon',itemId,s.weapons[itemId],active)}</span><strong>${weapon.name}</strong><small>${itemCardMeta(s,'weapon',itemId,true)}</small></button>`; }).join('');
    openModal(title('나의 가방', '내가 모은 무기') + `${tabs}${summary}<div class="collection-showcase"><div class="collection-picker" role="list">${cards}</div><section class="collection-detail ${(dawnItem(tab,id)||skywardItem(tab,id))?'skyward-selected':''}"><div id="collection-preview" class="collection-preview" style="--item-color:${itemColor(item.color)}"></div><span class="preview-tag">3D로 무기 보기</span><h3 class="item-art-heading">${itemIcon('weapon',id)}<span>${item.name} +${s.weapons[id]}</span></h3><p>몬스터를 이기면 기본 보상에 베리 ${item.bonus}개를 더 받아요.<br>시합장 점수는 ${(item.multiplier + s.weapons[id] * .1).toFixed(1)}배가 돼요.<br>나무는 약 ${Math.ceil(7 / (item.treePower + s.weapons[id]))}번 때리면 벨 수 있어요.</p>${itemComparison(s,'weapon',id)}<button class="primary wide" id="collection-action" ${s.weapon === id ? 'disabled' : ''}>${s.weapon === id ? '지금 장착 중이에요' : '이 무기 장착하기'}</button></section></div>`, 'inventory-modal collection-modal weapon-collection');
    preview = new AvatarPreviewRuntime($('#collection-preview'),s.settings.lowQuality);
    preview.show(s.character, s.outfit, id, s.outfits[s.outfit], s.weapons[id], s.hairstyle, s.face);
    document.querySelectorAll<HTMLButtonElement>('[data-collection-item]').forEach(button => button.onclick = () => openInventory('weapon', Number(button.dataset.collectionItem)));
    $('#collection-action').onclick = () => { s.weapon = id; audio.play('buy'); syncAvatar(); refresh(); persist(); openInventory('weapon', id); toast('새 무기를 장착했어요!'); };
  } else {
    const ownedIds = tab === 'outfit' ? Object.keys(s.outfits).map(Number) : tab === 'pet' ? Object.keys(s.pets).map(Number) : (mode === 'shop' ? RIDES.map((_, id) => id) : Object.keys(s.rides).map(Number)).sort((a, b) => RIDES[a].price - RIDES[b].price);
    const current = tab === 'outfit' ? s.outfit : tab === 'ride' ? s.ride : s.pet;
    const id = selectedId !== undefined && ownedIds.includes(selectedId) ? selectedId : current >= 0 && ownedIds.includes(current) ? current : ownedIds[0] ?? -1;
    if (id < 0) {
      const pet = tab === 'pet';
      openModal(title('나의 가방', pet ? '나의 펫 친구들' : '나의 탈것') + `${tabs}${summary}<div class="collection-empty"><span class="collection-empty-art">${pet ? `<img src="${import.meta.env.BASE_URL}art/mapbag/tab-pet.webp" alt="" width="64" height="64">` : `<img src="${import.meta.env.BASE_URL}art/mapbag/tab-ride.webp" alt="" width="64" height="64">`}</span><strong>아직 ${pet ? '함께하는 펫' : '보유한 탈것'}이 없어요</strong><p>${pet ? '몽실이의 펫 상점에서 친구를 만나요.' : '바람이의 탈것 상점에서 탈것을 골라요.'}</p><button id="collection-shop" class="primary">${pet ? '펫' : '라이딩'} 상점 구경하기</button></div>`, 'inventory-modal collection-modal');
      $('#collection-shop').onclick = pet ? () => openPetShop() : openRideShop;
    } else {
      const cards = (mode === 'shop' && tab === 'ride' ? collectionOrder('ride',id,ownedIds) : ownedIds).map(itemId => {
        const item = tab === 'outfit' ? OUTFITS[itemId] : tab === 'ride' ? RIDES[itemId] : PETS[itemId], active = current === itemId, owned = tab !== 'ride' || !!s.rides[itemId];
        const icon = tab === 'outfit' ? OUTFIT_ICONS[itemId] : tab === 'ride' ? RIDES[itemId].icon : PETS[itemId].icon;
        const label = active ? (tab === 'outfit' ? '입는 중' : tab === 'ride' ? '타는 중' : '함께하는 중') : owned ? '보유 중' : `🍓 ${item.price.toLocaleString()}`;
        return `<button class="collection-card ${itemId === id ? 'selected' : ''} ${active ? 'active' : ''} ${owned ? '' : 'locked'}" ${itemSlotAttributes(tab,itemId)} data-collection-item="${itemId}" aria-pressed="${itemId === id}"><span class="collection-icon" style="--item-color:${itemColor(item.color)}">${itemSlotArt(tab,itemId,tab==='outfit'?s.outfits[itemId]:0,active)}</span><strong>${item.name}</strong><small>${itemCardMeta(s,tab,itemId,owned)}</small></button>`;
      }).join('');
      const item = tab === 'outfit' ? OUTFITS[id] : tab === 'ride' ? RIDES[id] : PETS[id], active = current === id, owned = tab === 'outfit' || tab === 'pet' || !!s.rides[id];
      const detail = tab === 'outfit'
        ? `${outfitEffectBadges(id)}<p><b>${OUTFITS[id].desc}</b><br>${OUTFITS[id].effect}<br><span class="decoration-copy">꾸밈 강화 ${s.outfits[id]}/2단계 · 능력 효과는 강화해도 그대로예요.</span></p>`
        : tab === 'ride'
          ? `${rideEffectBadges(id)}<p><b>${RIDES[id].desc}</b><br>${RIDES[id].flying ? '점프하면 둥실 떠오르고, 물과 낮은 장애물을 안전하게 지나가요.' : '땅 위에서 통통 움직이며 숲길을 빠르게 달려요.'}</p>`
          : `${petEffectBadges(id)}<p><b>${PETS[id].desc}</b><br>탈것을 타고 있어도 뒤따라오며, 베리를 찾으면 직접 달려가 먹어요.</p><button id="pet-friend-detail" class="secondary wide">🐾 이름 짓기 · 쓰다듬기 · 재주</button>`;
      const actionText = active ? (tab === 'outfit' ? '지금 입고 있어요' : tab === 'ride' ? '지금 타고 있어요' : '지금 함께하고 있어요') : owned ? (tab === 'outfit' ? '이 옷 입기' : tab === 'ride' ? '이 탈것 타기' : '이 펫과 함께하기') : `${item.price.toLocaleString()}베리로 구매하고 타기`;
      const restButton = tab === 'ride' ? `<button class="text-button wide" id="collection-rest" ${s.ride < 0 ? 'disabled' : ''}>👟 탈것에서 내려 걷기</button>` : tab === 'pet' ? `<button class="text-button wide" id="collection-rest" ${s.pet < 0 ? 'disabled' : ''}>🏡 펫을 집에서 쉬게 하기</button>` : '';
      const heading = tab === 'outfit' ? '나의 의상실' : tab === 'ride' ? mode === 'shop' ? '바람이의 탈것 상점' : '나의 탈것' : '나의 펫 친구들';
      openModal(title(mode === 'shop' ? '상점거리 · 탈것 구매' : '나의 가방', heading) + `${tabs}${summary}<div class="collection-showcase"><div class="collection-picker" role="list">${cards}</div><section class="collection-detail ${(dawnItem(tab,id)||skywardItem(tab,id))?'skyward-selected':''}"><div id="collection-preview" class="collection-preview" style="--item-color:${itemColor(item.color)}"></div><span class="preview-tag">3D로 천천히 보기</span><h3 class="item-art-heading">${itemIcon(tab,id)}<span>${item.name}</span></h3>${detail}${itemComparison(s,tab,id)}<button class="primary wide" id="collection-action" ${active ? 'disabled' : ''}>${actionText}</button>${restButton}<p class="error" id="inventory-error" role="alert"></p></section></div>${mode === 'bag' && tab === 'ride' ? '<button id="collection-shop" class="secondary wide">라이딩 상점 구경하기</button>' : ''}`, `inventory-modal collection-modal ${tab}-collection`);
      preview = new AvatarPreviewRuntime($('#collection-preview'),s.settings.lowQuality);
      if (tab === 'outfit') preview.show(s.character, id, s.weapon, s.outfits[id], s.weapons[s.weapon], s.hairstyle, s.face);
      if(mode==='shop')bindShopFeatured('ride');
      if(mode==='shop')$('#v2-featured').onclick=()=>{openInventory('ride',V2_START.ride,'shop');if(matchMedia('(max-width:650px)').matches)$('#collection-preview').scrollIntoView({block:'nearest'});};
      if(mode==='shop')$('#dawn-featured').onclick=()=>{openInventory('ride',DAWN_START.ride,'shop');if(matchMedia('(max-width:650px)').matches)$('#collection-preview').scrollIntoView({block:'nearest'});};
      if(mode==='shop')$('#skyward-featured').onclick=()=>{openInventory('ride',SKYWARD_RIDE_START,'shop');if(matchMedia('(max-width:650px)').matches)$('#collection-preview').scrollIntoView({block:'nearest'});};
      if (tab === 'ride') preview.showRide(id, s.character, s.outfit, s.weapon, s.outfits[s.outfit], s.weapons[s.weapon], s.hairstyle, s.face);
      if (tab === 'pet') preview.showPet(id);
      if (tab === 'pet') $('#pet-friend-detail').onclick = () => openPetCare(id);
      document.querySelectorAll<HTMLButtonElement>('[data-collection-item]').forEach(button => button.onclick = () => { openInventory(tab, Number(button.dataset.collectionItem), mode); if (mode === 'shop') showShopChoice(); });
      $('#collection-action').onclick = () => { try { let msg = ''; if (tab === 'outfit') { s.outfit = id; msg = `${OUTFITS[id].name}을(를) 입었어요!`; } else if (tab === 'ride') msg = buyRide(s, id); else msg = buyPet(s, id); audio.play('buy'); syncAvatar(); refresh(); persist(); openInventory(tab, id, mode); toast(msg); } catch (e) { $('#inventory-error').textContent = (e as Error).message; } };
      const rest = document.querySelector<HTMLButtonElement>('#collection-rest'); if (rest) rest.onclick = () => { const msg = tab === 'ride' ? dismount(s) : unequipPet(s); syncAvatar(); refresh(); persist(); openInventory(tab, id, mode); toast(msg); };
      const shop = document.querySelector<HTMLButtonElement>('#collection-shop'); if (shop) shop.onclick = openRideShop;
    }
  }
  document.querySelectorAll<HTMLButtonElement>('[data-inventory-tab]').forEach(button => button.onclick = () => openInventory(button.dataset.inventoryTab as 'weapon' | 'outfit' | 'ride' | 'pet' | 'title' | 'status'));
}
function openRideShop() { openInventory('ride', undefined, 'shop'); }

function openPetCare(id: number) {
  if (!state) return;
  rememberMenu('pet-care', () => openPetCare(id));
  if (!state || !state.pets[id]) return;
  const s = state, friend = petFriend(s, id), active = s.pet === id;
  openModal(title('🐾 나의 펫 친구', friend.name || PETS[id].name) + `<div id="pet-care-preview" class="collection-preview"></div><p class="pet-bond">친밀도 ${friend.bond}/30 · ${friend.bond < 3 ? '서로 알아가는 사이' : friend.bond < 12 ? '함께 걷는 친구' : '마음이 통하는 친구'}<span style="--bond:${friend.bond / 30 * 100}%"></span></p><p class="note">함께 걸으면 친밀도가 올라요. 쉬는 동안에는 줄어들지 않아요.<br>3: 앉기 · 8: 빙글빙글 · 12: 꽃 목걸이</p><label class="pet-name-label">우리 펫 이름 <input id="pet-friend-name" maxlength="10" value="${escape(friend.name)}" placeholder="${escape(PETS[id].name)}"></label><button id="pet-name-save" class="secondary wide">이름 저장</button><div class="pet-tricks">${PET_TRICKS.map(trick => `<button data-pet-trick="${trick.action}" ${!active || friend.bond < trick.bond ? 'disabled' : ''}>${trick.bond > friend.bond ? `🔒 친밀도 ${trick.bond}` : trick.name}</button>`).join('')}<button data-pet-trick="sleep" ${active ? '' : 'disabled'}>잠깐 쉬기</button></div>${!active ? '<p class="note">인벤토리에서 이 펫과 함께하기를 누르면 같이 놀 수 있어요.</p>' : '<p class="note">재주를 누르면 숲에서 직접 보여 줘요. 움직이면 다시 따라와요.</p>'}<button id="pet-ribbon" class="secondary wide" ${friend.bond < 12 ? 'disabled' : ''}>${friend.bond < 12 ? '🔒 친밀도 12에 꽃 목걸이' : friend.accessory ? '꽃 목걸이 벗기' : '꽃 목걸이 입히기'}</button><button class="text-button wide" data-close>숲으로 돌아가기</button>`, 'pet-care-modal');
  preview = new AvatarPreviewRuntime($('#pet-care-preview')); preview.showPet(id);
  $('#pet-name-save').onclick = () => { friend.name = ($('#pet-friend-name') as HTMLInputElement).value.trim().replace(/[\u0000-\u001f<>]/g, '').slice(0, 10); persist(); toast('펫 이름을 저장했어요!'); openPetCare(id); };
  $('#pet-ribbon').onclick = () => { if (friend.bond < 12) return; friend.accessory = !friend.accessory; if (active) world.dressPet(friend.accessory); persist(); openPetCare(id); };
  document.querySelectorAll<HTMLButtonElement>('[data-pet-trick]').forEach(button => button.onclick = () => {
    if (!active) return;
    const reaction = button.dataset.petTrick as PetReaction;
    if (reaction === 'happy') strokePet(s);
    persist(); closeModal(); world.reactPet(reaction); toast(`${friend.name || PETS[id].name}${reaction === 'happy' ? '에게 마음을 전했어요! 🩷' : reaction === 'sleep' ? '가 포근하게 쉬어요.' : '의 재주를 보세요!'} · 친밀도 ${friend.bond}/30`);
  });
}

const FURNITURE = ['🍄 버섯 의자', '🪴 새싹 화분', '🧸 곰 인형', '🪟 둥근 창문', '🛏 구름 침대', '📚 모험 책장', '🕯 별빛 조명', '🧺 베리 바구니', '🌻 구구단 해바라기 화분', '🌙 달빛 컴퍼스 장식', '🍰 조각케이크 쿠션', '⚖️ 물방울 저울', '📊 별빛 그래프판', '🎓 학년 수학 수료장', '📐 반듯반듯 도형 액자', '🕰️ 똑딱 숲시계', '🔟 열칸 무지개 러그', '✉️ 숲 편지 액자', '💧 반짝 호수 유리병', '🌟 별빛 나무 장식'];
let selectedRoomFurniture: number | null = null;
const furnitureName = (id: number) => FURNITURE[id].split(' ').slice(1).join(' ');
function furnitureUnlocked(s: Save, id: number) { return LOANED.includes(id) || furnitureEarned(s, id); }
function furnitureEarned(s: Save, id: number) {
  if (id >= 17 && id <= 19) return s.story.completed.includes(id - 17);
  if (id === 8) return s.teacherMode || s.multiplicationCompleted;
  if (id >= 9 && id <= 12) return s.teacherMode || s.curriculum.units[(['circle', 'fraction', 'measurement', 'pictograph'] as NewCurriculumUnitId[])[id - 9]].rewardClaimed;
  if (id === 13) return s.teacherMode || s.curriculum.graduationClaimed;
  if (id >= 14 && id <= 16) return s.teacherMode || s.curriculum.units[(['plane', 'lengthTime', 'fractionDecimal'] as NewCurriculumUnitId[])[id - 14]].rewardClaimed;
  const progress = s.discoveries.monsters.length + s.discoveries.pets.length + s.journey.maps.slice(1).filter(m => m.cleared).length + s.multiplicationJourney.maps.slice(1).filter(m => m.cleared).length; return id < Math.min(8, progress);
}
function openRoom() {
  if (!state) return;
  rememberMenu('room', openRoom);
  if (!state) return;
  const placed = state.room.furniture, unlockedFurniture = FURNITURE.filter((_, id) => furnitureUnlocked(state!, id)).length;
  if (selectedRoomFurniture !== null && !furnitureUnlocked(state, selectedRoomFurniture)) selectedRoomFurniture = null;
  const lent=(id:number)=>LOANED.includes(id)&&!furnitureEarned(state!,id);
  const furnitureCards = FURNITURE.map((_, id) => !furnitureUnlocked(state!, id) ? '' :
    `<button class="room-item ${selectedRoomFurniture===id ? 'selected' : ''}" data-furniture="${id}" aria-pressed="${selectedRoomFurniture===id}">${photo('room:'+id)}<b>${furnitureName(id)}</b><small>${placed.includes(id) ? '방에 있어요' : lent(id) ? '빌려줬어요' : '보관 중'}</small></button>`).join('');
  const cells = Array.from({ length: ROOM_GRID_COLUMNS * ROOM_GRID_ROWS }, (_, index) => {
    const column = index % ROOM_GRID_COLUMNS, row = Math.floor(index / ROOM_GRID_COLUMNS);
    const occupant = placed.find(id => { const p = roomFurniturePosition(state!, id); return p.column === column && p.row === row; });
    const selected = occupant !== undefined && occupant === selectedRoomFurniture;
    return `<button class="room-layout-cell ${occupant === undefined ? 'empty' : 'filled'} ${selected ? 'selected' : ''}" data-room-column="${column}" data-room-row="${row}" ${occupant === undefined ? '' : `data-room-occupant="${occupant}" draggable="true"`} aria-label="${occupant === undefined ? `${row + 1}번째 줄 ${column + 1}번째 빈 자리` : `${furnitureName(occupant)}${selected ? ', 선택됨' : ''}`}"></button>`;
  }).join('');
  const canRemoveSelected = selectedRoomFurniture !== null && placed.includes(selectedRoomFurniture);
  const chosen = selectedRoomFurniture === null ? '가구를 고르거나, 방에 있는 가구를 눌러요' : `${furnitureName(selectedRoomFurniture)}, 어디에 둘까요?`;
  openModal(title('나의 집', '내 방 꾸미기') + `<section class="room-placement"><div class="room-scene ${selectedRoomFurniture===null?'':'placing'}" id="room-view" role="grid" aria-label="내 방 가구 배치판">${cells}</div><p class="room-guide" role="status">${chosen}</p><div class="room-easy-catalog">${furnitureCards}</div>${unlockedFurniture<=LOANED.length?'<p class="room-hint">모험에서 친구를 만나면 새 가구가 생겨요.</p>':''}<button id="room-store-selected" class="secondary wide" ${canRemoveSelected ? '' : 'hidden'}>이 가구 보관하기</button>${paintBox(state,false)}</section><details class="room-furniture-drawer"><summary>한 칸씩 옮기기 · 자동 정리</summary><div class="room-move-pad"><button data-room-move="up">위로</button><button data-room-move="left">왼쪽</button><button data-room-move="down">아래로</button><button data-room-move="right">오른쪽</button></div><button class="text-button wide" id="room-auto-arrange" ${placed.length?'':'disabled'}>가구 자동 정리</button></details>${world.inRoom?'<button class="secondary wide" id="room-photo">방 사진 저장</button>':''}<button class="primary wide" data-close>완성! 방 둘러보기</button>`, 'room-modal');
  fillPhotos($('#modal-content'));mountRoom($('#room-view'),state,state.settings.lowQuality);
  bindPaint(()=>{if(!state)return;mountRoom($('#room-view'),state,state.settings.lowQuality);if(world.inRoom)world.enterRoom(state,true);});
  const moveFurniture = (id: number, column: number, row: number, message = '새 자리로 옮겼어요!') => {
    if(!placed.includes(id)){
      if(placed.some(other=>{const p=roomFurniturePosition(state!,other);return p.column===column&&p.row===row;})){toast('비어 있는 자리를 눌러 주세요.');return;}
      if(!furnitureUnlocked(state!,id)||!addRoomFurniture(state!,id)){toast('방이 가득 찼어요. 가구 하나를 보관하면 놓을 수 있어요.');return;}
    }
    if (!placeRoomFurniture(state!, id, column, row)) return;
    selectedRoomFurniture = id; world.updateRoomFurniture(state!); persist(); openRoom(); hopRoomFurniture(id); audio.play('berry'); toast(`${furnitureName(id)} · ${message}`);
  };
  document.querySelectorAll<HTMLButtonElement>('[data-room-select]').forEach(button => button.onclick = () => { selectedRoomFurniture = Number(button.dataset.roomSelect); openRoom(); });
  document.querySelectorAll<HTMLButtonElement>('[data-room-column]').forEach(cell => {
    cell.onclick = () => { const occupant = cell.dataset.roomOccupant === undefined ? null : Number(cell.dataset.roomOccupant); if (occupant !== null && (selectedRoomFurniture === null || selectedRoomFurniture === occupant)) { selectedRoomFurniture = occupant; openRoom(); return; } if(selectedRoomFurniture===null){toast('먼저 놓을 가구를 골라 주세요.');return;} moveFurniture(selectedRoomFurniture, Number(cell.dataset.roomColumn), Number(cell.dataset.roomRow)); };
    cell.ondragstart = event => { const id = Number(cell.dataset.roomOccupant); if (!Number.isInteger(id)) { event.preventDefault(); return; } selectedRoomFurniture = id; event.dataTransfer?.setData('text/plain', String(id)); cell.classList.add('dragging'); };
    cell.ondragend = () => cell.classList.remove('dragging');
    cell.ondragover = event => { event.preventDefault(); cell.classList.add('drag-target'); };
    cell.ondragleave = () => cell.classList.remove('drag-target');
    cell.ondrop = event => { event.preventDefault(); const id = Number(event.dataTransfer?.getData('text/plain')); cell.classList.remove('drag-target'); if (Number.isInteger(id)) moveFurniture(id, Number(cell.dataset.roomColumn), Number(cell.dataset.roomRow)); };
  });
  document.querySelectorAll<HTMLButtonElement>('[data-room-move]').forEach(button => button.onclick = () => {
    if (selectedRoomFurniture === null || !placed.includes(selectedRoomFurniture)) return;
    const p = roomFurniturePosition(state!, selectedRoomFurniture), direction = button.dataset.roomMove;
    const column = Math.max(0, Math.min(ROOM_GRID_COLUMNS - 1, p.column + (direction === 'left' ? -1 : direction === 'right' ? 1 : 0)));
    const row = Math.max(0, Math.min(ROOM_GRID_ROWS - 1, p.row + (direction === 'up' ? -1 : direction === 'down' ? 1 : 0)));
    if (column === p.column && row === p.row) { toast('방 끝이에요. 다른 방향으로 옮겨 보세요!'); return; }
    moveFurniture(selectedRoomFurniture, column, row, '한 칸 옮겼어요!');
  });
  document.getElementById('room-photo')?.addEventListener('click',()=>world.saveRoomPhoto());
  $('#room-auto-arrange').onclick = () => { placed.forEach((id, index) => { state!.room.positions[String(id)] = defaultRoomFurniturePosition(index); }); world.updateRoomFurniture(state!); persist(); openRoom(); toast('가구를 차례대로 반듯하게 정리했어요!'); };
  document.querySelectorAll<HTMLButtonElement>('[data-furniture]').forEach(button => button.onclick = () => {
    const id = Number(button.dataset.furniture); if (!furnitureUnlocked(state!, id)) return;
    selectedRoomFurniture = id; openRoom();
  });
  const storeSelectedFurniture = () => { if (selectedRoomFurniture === null) return; removeRoomFurniture(state!, selectedRoomFurniture); selectedRoomFurniture = null; world.updateRoomFurniture(state!); persist(); openRoom(); toast('가구를 방에서 빼서 보관했어요. 언제든 다시 놓을 수 있어요.'); };
  $('#room-store-selected').onclick = storeSelectedFurniture;
}
function openNotebook() { openAdventureBook('learning'); }
function renderLearningNotebook() {
  if (!state) return;
  const insight = learningInsight(state);
  const learningRows = curriculumRegions().map(region => { const p = state!.curriculum.units[region.id], total = p.correct + p.wrong, rate = total ? Math.round(p.correct / total * 100) : 0; return `<div><span>${region.icon}</span><strong>${region.name}</strong><small>${total ? `정답 ${rate}% · ${total}번 도전` : '아직 학습 기록이 없어요'}</small></div>`; }).join('');
  openModal(title('모험 수첩', '학습 기록') + `<div class="learning-insight notebook-insight"><p><b>👍 잘 이해한 내용</b>${escape(insight.strong)}</p><p><b>🌱 다시 연습할 내용</b>${escape(insight.review)}</p><p><b>🧭 추천 임무</b>${escape(insight.recommend)}</p></div><div class="unit-learning-list">${learningRows}</div><button class="secondary wide" id="review-wrong">곱셈·나눗셈 다시 풀기 (${state.learning.wrongQuestions.length})</button><button class="secondary wide" id="review-curriculum" ${state.curriculum.wrongSkills.length ? '' : 'disabled'}>단원 개념 다시 연습하기 (${state.curriculum.wrongSkills.length})</button><button class="secondary wide" id="open-report">📄 학습 리포트 보기·인쇄</button>`);
  if (state.adventure.recovered.length) $('.notebook-insight').insertAdjacentHTML('afterend', `<section class="recovered-concepts"><h3>🌟 내가 다시 해낸 것</h3><ul>${state.adventure.recovered.slice(0, 8).map(key => `<li>${escape(key.slice(key.indexOf(':') + 1))}</li>`).join('')}</ul></section>`);
  $('#review-wrong').textContent = `계산 세 걸음 재도전 (${state.learning.wrongQuestions.length})`;
  $('#open-report').onclick = openReport;
  $('#review-wrong').onclick = () => openReview();
  $('#review-curriculum').onclick = () => { const mistake = state!.curriculum.wrongSkills[0]; if (mistake) void startCurriculumReview(mistake.unit); };
}
function openReport() {
  if (!state) return;
  rememberMenu('report', openReport);
  if (!state) return;
  const html = reportHtml(buildReport(state, curriculumRegions(), new Date(), currentLearningRecords()));
  openModal(title('학습 리포트', '선생님·보호자와 함께 봐요') + `<div class="report-preview">${html}</div><button class="primary wide" id="report-print">🖨 인쇄하기</button><button class="text-button wide" id="report-back">학습 기록으로 돌아가기</button>`, 'report-modal');
  $('#report-back').onclick = openNotebook;
  $('#report-print').onclick = () => {
    document.querySelector('#print-report')?.remove();
    const sheet = document.createElement('div'); sheet.id = 'print-report'; sheet.innerHTML = html; document.body.append(sheet);
    window.addEventListener('afterprint', () => sheet.remove(), { once: true }); window.print();
  };
}
function openReview(index = 0) {
  if (!state) return;
  const items = state.learning.wrongQuestions.filter(q => operationsForGrade(state!.grade).includes(q.operation ?? 'division'));
  if (!items.length) { openModal(title('계산 복습', '아직 다시 풀 문제가 없어요') + '<p>모험 중 다시 볼 계산이 여기에 모여요.</p>'); return; }
  startCalculationRecovery(items[index % items.length]);
}
function openPetShop(selectedId?: number) {
  if (!state) return;
  rememberMenu('pet-shop', () => openPetShop(selectedId));

  if (!state) return; const s = state, id = selectedId ?? (s.pet >= 0 ? s.pet : 0), pet = PETS[id], owned = !!s.pets[id], active = s.pet === id;
  const cards = collectionOrder('pet',id,PETS.map((_,itemId)=>itemId)).map(itemId => { const item=PETS[itemId], hasPet = !!s.pets[itemId], withPlayer = s.pet === itemId; return `<button class="collection-card ${itemId === id ? 'selected' : ''} ${withPlayer ? 'active' : ''}" ${itemSlotAttributes('pet',itemId)} data-shop-pet="${itemId}" aria-pressed="${itemId === id}"><span class="collection-icon" style="--item-color:${itemColor(item.color)}">${itemSlotArt('pet',itemId,0,withPlayer)}</span><strong>${item.name}</strong><small>${itemCardMeta(s,'pet',itemId,hasPet)}</small></button>`; }).join('');
  openModal(title('몽실이의 펫 상점', `${PETS.length}마리 펫 친구`) + shopIntro('pet', s) + `<div class="collection-showcase"><div class="collection-picker" role="list">${cards}</div><section class="collection-detail ${(dawnItem('pet',id)||skywardItem('pet',id))?'skyward-selected':''}"><div id="collection-preview" class="collection-preview pet-preview" style="--item-color:${itemColor(pet.color)}"></div><span class="preview-tag">모습 미리 보기</span><h3 class="item-art-heading">${itemIcon('pet',id)}<span>${pet.name}</span></h3>${petEffectBadges(id)}<p><b>${pet.desc}</b><br>플레이어와 같은 베리를 동시에 먹어도 보상은 한 번만 받아요.</p><button class="primary wide" id="buy-pet" ${active ? 'disabled' : ''}>${active ? '지금 함께하고 있어요' : owned ? '이 펫과 함께하기' : `${pet.price.toLocaleString()}베리로 친구 되기`}</button><p class="error" id="pet-error" role="alert"></p></section></div>`, 'inventory-modal collection-modal pet-shop');
  preview = new AvatarPreviewRuntime($('#collection-preview'),s.settings.lowQuality); preview.showPet(id);
  document.querySelectorAll<HTMLButtonElement>('[data-shop-pet]').forEach(button => button.onclick = () => { openPetShop(Number(button.dataset.shopPet)); showShopChoice(); });
  bindShopFeatured('pet');
  $('#v2-featured').onclick=()=>{openPetShop(V2_START.pet);if(matchMedia('(max-width:650px)').matches)$('#collection-preview').scrollIntoView({block:'nearest'});};
  $('#dawn-featured').onclick=()=>{openPetShop(DAWN_START.pet);if(matchMedia('(max-width:650px)').matches)$('#collection-preview').scrollIntoView({block:'nearest'});};
  $('#skyward-featured').onclick=()=>{openPetShop(SKYWARD_PET_START);if(matchMedia('(max-width:650px)').matches)$('#collection-preview').scrollIntoView({block:'nearest'});};
  $('#buy-pet').onclick = () => { try { const msg = buyPet(s, id); if (!s.discoveries.pets.includes(id)) s.discoveries.pets.push(id); audio.play('buy'); syncAvatar(); refresh(); persist(); const buy=$('#buy-pet') as HTMLButtonElement; buy.disabled=true;buy.textContent='지금 함께하고 있어요'; const balance=document.querySelector('.shop-explainer b');if(balance)balance.textContent='🍓 '+s.berries.toLocaleString()+'베리';document.querySelectorAll<HTMLButtonElement>('[data-shop-pet]').forEach(card=>{const petId=Number(card.dataset.shopPet),selected=s.pet===petId;card.classList.toggle('active',selected);const small=card.querySelector('small');if(small)small.textContent=selected?'함께하는 중':s.pets[petId]?'보유 중':'🍓 '+PETS[petId].price.toLocaleString();}); toast(msg); } catch (e) { $('#pet-error').textContent = (e as Error).message; } };
}

/** 2026-12-16: 물약 가게를 물약 공방의 '공방 가게' 탭으로 합쳤어요(옛 주소는 그대로 이어져요). */
function openPotionShop(_group:'recovery'|'boost'='boost'){openPotionWorkshop('shop');}

function openBeauty(kind: 'hairstyle' | 'face' = 'hairstyle', selectedId?: number) {
  if (!state) return;
  const s = state, items = kind === 'hairstyle' ? HAIRSTYLES : FACES, owned = kind === 'hairstyle' ? s.hairstyles : s.faces;
  let id = selectedId ?? s[kind];
  rememberMenu('beauty', () => openBeauty(kind, id));
  const descriptions = kind === 'hairstyle' ? ['내 캐릭터의 편안한 기본 스타일', '리본으로 묶은 사랑스러운 양갈래', '얼굴을 감싸는 산뜻한 단발', '폭신하게 볼륨을 살린 웨이브', '별빛을 닮은 경쾌한 포니테일', '구름처럼 둥근 두 개의 번', '꽃을 곁들인 발랄한 땋은머리', '동글동글 포근한 꿀벌 번', '살구빛 분위기의 부드러운 웨이브', '햇살 장식으로 완성한 특별한 머리', '머리카락 없이 둥근 머리가 드러나는 깔끔한 스타일', '두 가닥을 땋아 별 장식을 달았어요', '솜구름처럼 풍성하게 올리고 금빛 별핀을 꽂았어요'] : ['따뜻하게 웃는 해맑은 표정', '맑은 빛을 담은 커다란 눈', '자신감이 느껴지는 또렷한 눈썹', '장난기 가득한 고양이 미소', '반짝이는 별을 담은 눈', '나른하고 편안한 달빛 표정', '귀여운 앞니가 보이는 미소', '설렘을 담은 하트 모양 눈', '번개처럼 힘찬 모험가의 눈', '무지개를 닮은 환한 미소', '햇살처럼 포근한 초승달 눈', '꿀방울처럼 달콤한 반짝임', '해바라기처럼 밝게 빛나는 눈', '별숲을 지키는 용기 있는 눈', '혜성 꼬리를 닮은 반짝이는 한쪽 눈', '수정처럼 각진 안경과 차분한 미소', '딸기빛 주근깨와 장난스러운 미소'];
  openModal(title('꽃단이의 스타일 살롱', '오늘은 어떤 모습으로 떠날까요?') + `<div class="salon-banner"><p>마음에 드는 머리 모양과 얼굴 표정을 골라요. 보유한 모습은 무료로 다시 착용할 수 있어요.</p><b class="salon-balance">🍓 ${s.berries.toLocaleString()}베리</b></div><div class="salon-tabs" role="group" aria-label="꾸미기 종류"><button data-beauty-tab="hairstyle" class="${kind === 'hairstyle' ? 'active' : ''}" aria-pressed="${kind === 'hairstyle'}">머리 모양</button><button data-beauty-tab="face" class="${kind === 'face' ? 'active' : ''}" aria-pressed="${kind === 'face'}">얼굴 표정</button></div><div class="salon-layout"><section class="salon-catalog"><h3 class="salon-ribbon">${kind === 'hairstyle' ? '머리 모양 고르기' : '얼굴 표정 고르기'}</h3><div class="salon-cards">${items.map((item, i) => `<button class="salon-card" data-look="${i}" aria-pressed="${id === i}">${s[kind] === i ? '<span class="salon-equipped">✓ 착용 중</span>' : ''}<span class="salon-portrait"><img data-salon-image="${i}" alt="${item.name} 미리 보기"></span><strong>${item.name}</strong><small>${owned[i] ? s[kind] === i ? '지금 나의 스타일' : '보유 · 무료 착용' : `🍓 ${item.price.toLocaleString()}베리`}</small></button>`).join('')}</div></section><aside class="salon-mirror" aria-label="선택한 스타일 미리 보기"><div id="shop-avatar" class="salon-stage"></div><h3 tabindex="-1">${items[id].name}</h3><p class="salon-description">${descriptions[id]}</p><button id="buy-look" class="primary wide" ${s[kind] === id ? 'disabled' : ''}>${s[kind] === id ? '✓ 지금 나의 스타일' : owned[id] ? '이 스타일로 바꾸기' : `🍓 ${items[id].price.toLocaleString()}베리로 구매·착용`}</button><p class="salon-note">미리 보기만으로는 베리가 줄지 않아요. 능력은 그대로 유지돼요.</p><p class="error" id="beauty-error" role="alert"></p></aside></div>`, 'shop-modal salon-modal');
  preview = new AvatarPreviewRuntime($('#shop-avatar'),s.settings.lowQuality);
  // Render the mirror immediately; software renderers can take several frames per portrait.
  const mirror = preview, portraits = [...document.querySelectorAll<HTMLImageElement>('[data-salon-image]')];
  const {character,outfit,hairstyle,face}=s;
  let thumbnails: typeof mirror | undefined;
  let portraitFrame = 0, cancelled = false;
  stopSalonThumbnails = () => { cancelled = true; cancelAnimationFrame(portraitFrame); thumbnails?.dispose(); thumbnails = undefined; };
  const renderPortrait = () => {
    if (cancelled) return;
    if (preview !== mirror || !portraits.length) { thumbnails?.dispose(); thumbnails = undefined; return; }
    const image = portraits.shift()!;
    const look = Number(image.dataset.salonImage);
    try {
      thumbnails ??= new AvatarPreviewRuntime(document.createElement('div'));
      image.src = thumbnails.salonPortrait(character, outfit, kind === 'hairstyle' ? look : hairstyle, kind === 'face' ? look : face);
    } catch {
      thumbnails?.dispose(); thumbnails = undefined;
      return;
    }
    portraitFrame = requestAnimationFrame(renderPortrait);
  };
  portraitFrame = requestAnimationFrame(renderPortrait);
  preview.showSalon(s.character, s.outfit, kind === 'hairstyle' ? id : s.hairstyle, kind === 'face' ? id : s.face);
  document.querySelectorAll<HTMLButtonElement>('[data-beauty-tab]').forEach(button => button.onclick = () => openBeauty(button.dataset.beautyTab as 'hairstyle' | 'face'));
  const cards = [...document.querySelectorAll<HTMLButtonElement>('[data-look]')];
  const heading = document.querySelector<HTMLElement>('.salon-mirror h3')!;
  const buyButton = $('#buy-look') as HTMLButtonElement;
  for (const card of cards) card.onclick = () => {
    const selected = Number(card.dataset.look);
    if (id !== selected) {
      id = selected;
      for (const choice of cards) choice.setAttribute('aria-pressed', String(choice === card));
      heading.replaceChildren(...[...card.querySelector('strong')!.childNodes].map(node => node.cloneNode(true)));
      $('.salon-description').textContent = descriptions[id];
      $('#beauty-error').textContent = '';
      buyButton.disabled = s[kind] === id;
      buyButton.textContent = buyButton.disabled ? '✓ 지금 나의 스타일' : owned[id] ? '이 스타일로 바꾸기' : '🍓 '+items[id].price.toLocaleString()+'베리로 구매·착용';
      requestAnimationFrame(() => {
        if (preview === mirror && id === selected) mirror.showSalon(s.character, s.outfit, kind === 'hairstyle' ? id : s.hairstyle, kind === 'face' ? id : s.face);
      });
    }
    if (matchMedia('(max-width: 680px)').matches) {
      $('#modal').scrollTop = heading.closest<HTMLElement>('.salon-mirror')!.offsetTop - 12;
      heading.focus({preventScroll:true});
    }
  };
  $('#buy-look').onclick = () => { try { const msg = buyLook(s, kind, id); audio.play('buy'); syncAvatar(); refresh(); persist(); const buy=$('#buy-look') as HTMLButtonElement;buy.disabled=true;buy.textContent='✓ 지금 나의 스타일';const balance=document.querySelector('.salon-balance');if(balance)balance.textContent='🍓 '+s.berries.toLocaleString()+'베리';document.querySelectorAll<HTMLButtonElement>('[data-look]').forEach(card=>{const look=Number(card.dataset.look);card.querySelector('.salon-equipped')?.remove();if(s[kind]===look){const label=document.createElement('span');label.className='salon-equipped';label.textContent='✓ 착용 중';card.prepend(label);}const small=card.querySelector('small');if(small)small.textContent=owned[look]?(s[kind]===look?'지금 나의 스타일':'보유 · 무료 착용'):'🍓 '+items[look].price.toLocaleString()+'베리';}); toast(msg); } catch (e) { $('#beauty-error').textContent = (e as Error).message; } };
}

function openSecretMerchant(proposed = "", error = "") {
  if (!state || !world.inMarket) return;
  const player = state;
  const price = NICKNAME_CHANGE_PRICE.toLocaleString();
  rememberMenu('secret-merchant', openSecretMerchant);
  openModal(title('살롱 옆 골목', '비밀상인 · 닉네임 변경') + `
    <p>새 모험가 이름을 새겨 드려요. 한 번 바꾸는 데 <b>${price}베리</b>가 들어요.</p>
    <p class="note">현재 이름 <b>${escape(player.nickname)}</b> · 보유 베리 <b>${player.berries.toLocaleString()}</b></p>
    <form id="nickname-change-form">
      <label class="name-label" for="new-nickname">새 닉네임 (1~10자)</label>
      <input type="text" id="new-nickname" maxlength="20" autocomplete="off" value="${escape(proposed)}">
      <p id="nickname-change-error" class="error" role="alert">${escape(error)}</p>
      <button class="primary wide" type="submit">변경 내용 확인하기</button>
    </form>`, 'secret-merchant-modal');
  const form = $('#nickname-change-form') as HTMLFormElement;
  const input = $('#new-nickname') as HTMLInputElement;
  form.onsubmit = event => {
    event.preventDefault();
    let next: string;
    try { next = quoteNicknameChange(player, input.value); }
    catch (error) { $('#nickname-change-error').textContent = (error as Error).message; input.focus(); return; }
    openModal(title('비밀상인', '이 닉네임으로 바꿀까요?') + `
      <p><b>${escape(player.nickname)}</b> → <b>${escape(next)}</b></p>
      <p>${price}베리를 사용해요.</p>
      <div class="confirm-row"><button class="secondary" id="rename-cancel">돌아가기</button><button class="primary" id="rename-confirm">닉네임 바꾸기</button></div>`);
    $('#rename-cancel').onclick = () => openSecretMerchant(next);
    $('#rename-confirm').onclick = () => {
      if (state !== player || !world.inMarket) return;
      const previous = player.nickname, balance = player.berries;
      try { changeNickname(player, next); }
      catch (error) { openSecretMerchant(next, (error as Error).message); return; }
      persist();
      if (saveStore.status === 'error') {
        player.nickname = previous; player.berries = balance;
        openSecretMerchant(next, '변경을 저장하지 못했어요. 저장 공간을 확인하고 다시 시도해 주세요.');
        return;
      }
      refresh(); audio.play('buy'); closeModal(); toast('닉네임을 바꿨어요!');
    };
  };
}

function exportUnreadable() {
  const copy = saveStore.preservedUnreadable, raw = copy && saveStore.unreadableRaw(copy); if (!raw) { toast('지켜 둔 기록을 찾지 못했어요.'); return; }
  const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = '베리숲-지켜둔기록.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('지켜 둔 기록을 파일로 받았어요. 선생님께 보여 주세요.');
}
// 2026-12-20 잠근 저장 파일(선생님 "뜯는 아이들이 있으니 json 파일을 꼭 암호화해"): 서버가 잠가 준 파일만 내려받아요.
// 파일을 열어 봐도 레벨·베리가 안 보여요. 인터넷이 안 되면 평문 파일을 만들지 않고 다시 눌러 달라고 해요.
let exporting = false;
const fileStamp = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
async function exportSave() {
  if (exporting) return; if (state) persist(); const s = state ?? saved; if (!s) return;
  exporting = true; toast('저장 파일을 만들고 있어요…');
  try {
    await flushPendingBumps();
    const packed = await packSaveFile(operatorCheckpoint(s));
    if (!packed) { toast('저장 파일은 인터넷이 있어야 만들 수 있어요. 인터넷이 연결되면 다시 눌러 주세요.'); return; }
    const url = URL.createObjectURL(new Blob([JSON.stringify(packed.file)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = `베리숲-모험저장-${fileStamp()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); markBackup(localStorage);
    toast('모험 저장 파일을 내려받았어요. 불러올 때는 가장 최근에 받은 파일을 골라요.');
  } finally { exporting = false; }
}
function confirmAction(heading: string, description: string, action: () => void, backup = false) {
  openModal(title('모험 기록', heading) + `<p>${description}</p>${backup ? '<button class="secondary wide" id="backup">현재 모험 내려받기</button>' : ''}<div class="confirm-row"><button class="secondary" data-close>취소</button><button class="primary" id="confirm-action">확인</button></div>`);
  if (backup) $('#backup').onclick = () => { void exportSave(); }; $('#confirm-action').onclick = action;
}
function openSettings() {
  if (!state) return;
  rememberMenu('settings', openSettings);
  if (!state) return; persist();
  const focusOptions = [{ id: 'all', name: '모든 단원 자유 선택' }, ...curriculumRegions().map(region => ({ id: region.id, name: `${region.icon} ${region.name}` }))];
  const teacherOptions = state.teacherMode ? `<div class="settings-list teacher-options">
    <label><span>오늘 집중할 단원<small>모험 지도에서 오늘의 단원으로 표시해요</small></span><select id="focus-unit">${focusOptions.map(option => `<option value="${option.id}" ${state!.settings.focusUnit === option.id ? 'selected' : ''}>${option.name}</option>`).join('')}</select></label>
    <label><span>이전 단원 복습<small>새 임무 문제의 약 20%에 이전 단원을 섞어요</small></span><input id="spiral-toggle" type="checkbox" ${state.settings.spiralReview ? 'checked' : ''}></label>
    ${operationsForGrade(state.grade).includes('division') ? `<label><span>나눗셈 문제 범위<small>자동은 지금 스테이지의 난이도를 따라요</small></span><select id="question-range"><option value="0" ${state.settings.maxDividend === 0 ? 'selected' : ''}>스테이지에 맞추기</option><option value="90" ${state.settings.maxDividend === 90 ? 'selected' : ''}>두 자리 수까지만</option><option value="180" ${state.settings.maxDividend === 180 ? 'selected' : ''}>180까지 허용</option></select></label>` : ''}
    ${operationsForGrade(state.grade).includes('multiplication') ? `<label><span>곱셈 문제 범위<small>구구단만을 고르면 어느 단계에서도 한 자리 수끼리 곱해요</small></span><select id="multiplication-range"><option value="stage" ${state.settings.multiplicationRange === 'stage' ? 'selected' : ''}>단계에 맞추기</option><option value="tables" ${state.settings.multiplicationRange === 'tables' ? 'selected' : ''}>구구단만</option></select></label>` : ''}
    <label><span>한 번의 수업 시간<small>시간이 끝나면 진행 중인 문제 뒤에 요약해요</small></span><select id="session-limit">${[0, 10, 15, 20, 30, 45, 60].map(n => `<option value="${n}" ${state!.settings.sessionMinutes === n ? 'selected' : ''}>${n ? `${n}분` : '시간 제한 없음'}</option>`).join('')}</select></label>
    <button id="notebook" class="secondary">📖 학습 요약과 틀린 문제 복습</button></div>` : '';
  openModal(title('설정', '내게 맞게 바꿔요') + `<div class="settings-scroll-tip">↓ 아래로 내려 더 보기</div><section class="settings-group" aria-labelledby="settings-screen"><h3 id="settings-screen">화면</h3><div class="settings-list"><label><span>그림책 배경</span><select id="berry-look" ${classic?'disabled':''}><option value="normal">보통</option><option value="weak">약하게</option><option value="classic">끄기</option></select></label><label><span>계절과 날씨 보기<small>낙엽과 눈비가 내려요</small></span><input id="ambience-toggle" type="checkbox" ${ambienceEnabled() ? 'checked' : ''}></label><label><span>실제 날씨 따라가기<small>동네 날씨와 맞춰요</small></span><select id="weather-region"><option value="">끄기</option>${Object.entries(WEATHER_REGION_NAMES).map(([id, name]) => `<option value="${id}" ${weatherRegion() === id ? 'selected' : ''}>${name}</option>`).join('')}</select></label><label><span>그래픽<small>이 기기 추천 · ${graphics[recommended].name}<br>느리면 한 단계 내려 보세요<br>윤곽 다듬기는 재시작 후 적용</small></span><select id="quality-toggle">${graphics.map(({name},i)=>`<option value="${i}" ${graphicsLevel===i?'selected':''}>${name}</option>`).reverse().join('')}</select></label></div></section><section class="settings-group" aria-labelledby="settings-sound"><h3 id="settings-sound">소리</h3><div class="settings-list"><label><span>배경음악<small>잔잔한 숲속 멜로디</small></span><input id="music-toggle" type="checkbox" ${state.settings.music ? 'checked' : ''}></label><label><span>효과음<small>베리와 정답 알림</small></span><input id="sound-toggle" type="checkbox" ${state.settings.sound ? 'checked' : ''}></label>${speechSupported() ? `<label><span>문제 읽어주기<small>새 문제가 나오면 소리 내어 읽어 줘요</small></span><input id="speech-toggle" type="checkbox" ${autoReadEnabled() ? 'checked' : ''}></label>` : ''}</div></section><section class="settings-group" aria-labelledby="settings-save"><h3 id="settings-save">내 모험 저장</h3><p class="note">저장 위치: <b>${escape(storageLocation())}</b><br>모험은 지금 주소와 브라우저에 자동으로 저장돼요. 다른 기기나 새 주소에서 이어 놀려면 저장 파일을 내려받아 그곳에서 불러와요. 가장 최근에 받은 파일만 불러올 수 있어요. 선생님 설정은 이 기기에만 남아요. ${storageError ? '<br>자동 저장을 사용할 수 없어요. 꼭 저장 파일을 내려받아 주세요.' : ''}</p><div class="settings-buttons"><button id="account-open" class="secondary">내 모험 보관하기 · 다른 기기에서 이어하기</button><button id="export" class="secondary">저장 파일 내려받기</button><button id="restore-checkpoint" class="secondary">이전의 안전한 기록 불러오기</button><button id="help" class="secondary">조작 방법 보기</button><button id="copyright-notice" class="secondary">© 저작권·이용 안내</button><button id="return-title" class="secondary">처음 화면으로</button></div></section><section class="settings-group" aria-labelledby="settings-friends"><h3 id="settings-friends">친구와 거래</h3><div class="settings-list">${speechSupported() ? `<label><span>거래 신청 받지 않기<small>켜 두면 광장에서 오는 거래 신청을 묻지 않고 바로 거절해요</small></span><input id="trade-refuse-toggle" type="checkbox" ${tradeRefused() ? 'checked' : ''}></label>` : ''}</div></section><div class="teacher-code ${state.teacherMode ? 'enabled' : ''}"><div><strong>${uiIcon('school')} 교사용 코드</strong><small>${state.teacherMode ? '선생님 모드 활성화됨 · 아래에서 수업 단원과 범위를 정할 수 있어요' : '수업 시연용 코드를 입력하세요'}</small></div><div class="teacher-input"><input id="teacher-code" type="password" autocomplete="off" placeholder="교사용 코드"><button id="teacher-unlock" class="secondary">입력</button></div><p class="error" id="teacher-error" role="alert"></p></div>${teacherOptions}`, 'settings-modal');
  const background=$<HTMLSelectElement>('#berry-look');
  background.value=readLook();
  background.onchange=()=>world.setBackground(background.value as Look);
  const quality = $<HTMLSelectElement>('#quality-toggle');
  quality.onchange = () => setGraphics(Number(quality.value));
  mountIntroReplay($('#modal-content'), () => { closeModal(); setIntroParticleScale(state?.settings.lowQuality ? .4 : 1); playIntro({ replay: true }); });
  for (const [id, key] of [['music', 'music'], ['sound', 'sound']] as const) {
    $<HTMLInputElement>(`#${id}-toggle`).onchange = e => {
      const checked = (e.target as HTMLInputElement).checked;
      state!.settings[key] = checked;
      refresh();
      persist();
    };
  }
  $<HTMLInputElement>('#ambience-toggle').onchange = e => { setAmbience((e.target as HTMLInputElement).checked); refreshAmbience(); };
  $<HTMLSelectElement>('#weather-region').onchange = e => { const region = (e.target as HTMLSelectElement).value; setWeatherRegion(region); refreshAmbience(!region); };
  const tradeRefuseToggle = document.querySelector<HTMLInputElement>('#trade-refuse-toggle'); if (tradeRefuseToggle) tradeRefuseToggle.onchange = () => { setTradeRefused(tradeRefuseToggle.checked); toast(tradeRefuseToggle.checked ? '이제 거래 신청을 받지 않아요.' : '다시 거래 신청을 받을 수 있어요.'); };
  const speechToggle = document.querySelector<HTMLInputElement>('#speech-toggle'); if (speechToggle) speechToggle.onchange = () => { setAutoRead(speechToggle.checked); if (!speechToggle.checked) stopSpeech(); const list=$('.settings-list'),panel=list.querySelector('.voice-controls'); if (speechToggle.checked && !panel) voiceControls(list); else if (!speechToggle.checked) panel?.remove(); };
  // 읽어주기를 켰을 때만, 접힌 한 줄로 보여 줘요.
  if(autoReadEnabled())voiceControls($('.settings-list'));
  const range = document.querySelector<HTMLSelectElement>('#question-range'); if (range) range.onchange = () => { state!.settings.maxDividend = Number(range.value) as 0 | 90 | 180; persist(); };
  const multiplicationRange = document.querySelector<HTMLSelectElement>('#multiplication-range'); if (multiplicationRange) multiplicationRange.onchange = () => { state!.settings.multiplicationRange = multiplicationRange.value as 'stage' | 'tables'; persist(); };
  const focusUnit = document.querySelector<HTMLSelectElement>('#focus-unit'); if (focusUnit) focusUnit.onchange = () => { state!.settings.focusUnit = focusUnit.value as Save['settings']['focusUnit']; persist(); };
  const spiral = document.querySelector<HTMLInputElement>('#spiral-toggle'); if (spiral) spiral.onchange = () => { state!.settings.spiralReview = spiral.checked; persist(); };
  const limit = document.querySelector<HTMLSelectElement>('#session-limit'); if (limit) limit.onchange = () => { state!.settings.sessionMinutes = Number(limit.value); sessionExpired = false; persist(); };
  const notebook = document.querySelector<HTMLButtonElement>('#notebook'); if (notebook) notebook.onclick = openNotebook;
  $('#restore-checkpoint').onclick = () => {
    const checkpoint = saveStore.checkpoint();
    if (!checkpoint) { toast('복구할 정상 기록이 아직 없어요. 기록이 이상하면 선생님께 알려 주세요.'); return; }
    confirmAction('직전 정상 기록으로 돌아갈까요?', `${escape(checkpoint.nickname)} · 레벨 ${checkpoint.level}. 최근 진행 일부가 되돌아갈 수 있어요. 현재 모험을 먼저 내려받을 수 있어요.`, () => begin(checkpoint, false, true), true);
  };
  $('#account-open').onclick=account.show;
  $('#export').onclick = () => { void exportSave(); }; $('#help').onclick = openGuide; $('#copyright-notice').onclick = openCopyrightNotice;
  if(plaza.operatorActive()){const load=document.createElement('button');load.className='secondary wide';load.id='operator-import';load.textContent='저장 파일 불러오기 (운영자 전용)';load.onclick=()=>$<HTMLInputElement>('#import-file').click();$('#modal-content').append(load);}
  else{const load=document.createElement('button');load.className='secondary';load.id='player-import';load.textContent='저장 파일 불러오기';load.onclick=()=>$<HTMLInputElement>('#import-file').click();$('#export').after(load);}
  if(plaza.operatorActive()){const logout=document.createElement('button');logout.className='secondary wide';logout.textContent='운영자 로그아웃';logout.onclick=async()=>{try{await plaza.logout();refresh();persist();openSettings();toast('운영자 인증을 해제했어요.');}catch{toast('서버에 연결하지 못했어요. 다시 시도해 주세요.');}};$('#modal-content').append(logout);const classIds=document.createElement('button');classIds.id='class-accounts-open';classIds.className='secondary wide';classIds.textContent='반 아이디 한꺼번에 만들기';classIds.onclick=()=>openClassAccounts({open:openModal,close:closeModal,toast,operatorToken:()=>plaza.operatorToken()});$('#modal-content').append(classIds);}
  const unlock = async () => { const input=$<HTMLInputElement>('#teacher-code'),code=input.value.trim();input.value='';try { const msg=applyTeacherCode(state!,code);audio.play('level');syncAvatar();refresh();persist();openSettings();toast(msg); }catch{const button=$<HTMLButtonElement>('#teacher-unlock');button.disabled=true;try{await plaza.authenticate(code);refresh();persist();openSettings();toast('운영자 인증이 완료되었어요. 현재 브라우저에서 7일간 유지돼요.');}catch(e){$('#teacher-error').textContent=(e as Error).message;}finally{button.disabled=false;}} }; $('#teacher-unlock').onclick = unlock; $<HTMLInputElement>('#teacher-code').onkeydown = e => { if (e.key === 'Enter') unlock(); };
  $('#return-title').onclick = () => { persist(); closeModal(); state = null; audio.music = false; showStart(); };
}
function openDaily() {
  if (!state) return;
  rememberMenu('daily', openDaily);
  if (!state) return; const s = state, d = ensureDaily(s), shown = dailyStampsShown(d.streak);
  const rows = dailyMissions(d.date).map((m, i) => { const done = d.progress[i] >= m.goal, claimed = d.claimed[i];
    return `<li class="daily-row ${claimed ? 'claimed' : done ? 'done' : ''}" data-kind="${m.kind}"><span class="daily-icon">${m.icon}</span><div><b>${m.label}</b><div class="daily-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${m.goal}" aria-valuenow="${d.progress[i]}"><i style="width:${Math.round(d.progress[i] / m.goal * 100)}%"></i></div><small>${d.progress[i]} / ${m.goal}</small></div><button class="primary" data-daily="${i}" ${done && !claimed ? '' : 'disabled'}>${claimed ? '받았어요' : `🍓 ${m.reward}`}</button></li>`; }).join('');
  const stamps = Array.from({ length: DAILY_STAMPS }, (_, i) => `<span class="daily-stamp ${i < shown ? 'on' : ''}">${i === DAILY_STAMPS - 1 ? '🎁' : i < shown ? '⭐' : '☆'}</span>`).join('');
  openModal(title('오늘의 미션', '하루 5분 모험') + `<p>미션을 완수하고 보상을 받아요! 하루가 지나면 새 미션이 열려요.</p><ul class="daily-list">${rows}</ul><p class="expedition-note">3개를 모두 받으면 보너스 🍓 ${DAILY_ALL_CLEAR_BONUS}!</p><h3 class="title-heading">📅 연속 출석 도장 · ${d.streak}일째</h3><div class="daily-stamps">${stamps}</div><p class="note">매일 한 번 이상 미션 보상을 받으면 도장이 찍혀요. 하루 쉬어도 괜찮아요, 다시 1일부터 모으면 돼요. 7일째 선물은 베리 물약이에요!</p>`);
  document.querySelectorAll<HTMLButtonElement>('[data-daily]').forEach(b => b.onclick = () => {
    try { const r = claimDaily(s, Number(b.dataset.daily)); audio.play(r.allClear || r.potion ? 'level' : 'buy'); refresh(); persist(); openDaily(); toast(`🍓 ${r.berries}베리를 받았어요!${r.stamp ? ` ⭐ ${r.streak}일째 출석 도장!` : ''}${r.potion ? ' 🧪 7일 선물 물약도 받았어요!' : ''}${r.allClear ? ' 🎉 오늘 미션 완료!' : ''}`); } catch (e) { toast((e as Error).message); }
  });
}
function bossBody(summary: BossSummary | null, unavailable = false) {
  const local = readBoss(localStorage), boss = bossOfWeek(local.week);
  if (!local.classCode) return `<div class="boss-card"><div class="boss-icon">${boss.icon}</div><h3>이번 주 보스 · ${boss.name}</h3><p>같은 반 친구들과 같은 <b>반 코드</b>를 쓰면 정답 하나하나가 보스의 체력을 함께 깎아요. 선생님이 알려 준 반 코드를 적어 보세요.</p></div>`;
  const hp = summary ? Math.max(0, summary.maxHp - summary.damage) : null, percent = summary ? Math.round(Math.min(1, summary.damage / summary.maxHp) * 100) : 0;
  const status = summary ? (summary.defeated ? `<p class="boss-win">🎉 우리 반이 ${boss.name}을 물리쳤어요!</p>` : `<p>친구 ${summary.members}명이 함께하고 있어요 · 남은 체력 <b>${hp}</b></p>`) : `<p class="note">${unavailable ? '협동 보스 서버가 준비 중이에요. 정답 수는 보관되니 잠시 후 새로고침해 주세요.' : '반 현황을 불러오는 중이에요…'}</p>`;
  return `<div class="boss-card"><div class="boss-icon">${boss.icon}</div><h3>이번 주 보스 · ${boss.name}</h3><div class="boss-hp" role="progressbar" aria-label="보스 체력" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${100 - percent}"><i style="width:${100 - percent}%"></i></div>${status}<p class="boss-mine">나의 이번 주 정답 <b>${local.damage}</b>개 · 반 코드 <b>${escape(local.classCode)}</b></p></div>`;
}
async function openBoss() {
  if (!state) return;
  const draw = (summary: BossSummary | null, unavailable = false) => {
    rememberMenu('boss', () => { void openBoss(); });
    openModal(title('우리 반 협동 보스', '정답이 모두 힘이 돼요') + bossBody(summary, unavailable) + `<label class="boss-code"><span>반 코드<small>2~12자의 글자·숫자 · 같은 반은 같은 코드를 써요</small></span><input id="boss-class-code" maxlength="12" autocomplete="off" value="${escape(readBoss(localStorage).classCode)}" placeholder="예: 3반"></label><p id="boss-error" class="error" role="alert"></p><button class="primary wide" id="boss-save">반 코드 저장하고 새로고침</button><button class="text-button wide" data-close>닫기</button>`, 'boss-modal');
    $('#boss-save').onclick = () => { const code = ($('#boss-class-code') as HTMLInputElement).value; if (setClassCode(localStorage, code) === null) { $('#boss-error').textContent = '반 코드는 2~12자의 글자나 숫자로 적어 주세요.'; return; } void openBoss(); };
  };
  draw(null);
  const summary = await syncBoss(localStorage);
  if (!($('#modal') as HTMLDialogElement).open || !document.querySelector('.boss-modal')) return;
  draw(summary, !summary && !!readBoss(localStorage).classCode);
  const reward = claimBossReward(localStorage, summary);
  if (reward && state) { state.berries += reward; audio.play('level'); refresh(); persist(); toast(`🎉 보스 격파 선물 🍓 ${reward}베리를 받았어요!`); }
}
$('#boss-open').onclick = () => { void openBoss(); };
$('#daily-open').onclick = openDaily;
$('#settings').onclick = openSettings;
$('#date-chip').onclick = openCalendar;updateDateChip();setInterval(updateDateChip,60000);
$('#stage-map').onclick = openNavigation;
$('#inventory').onclick = () => openInventory();
$('#codex-open').onclick = openNotebook;
// 선생님 결정(2026-12-18): 저장 파일 불러오기는 막았어요. 2026-12-20: 서버 도장이 맞는 파일만 아이에게 다시 열어요(아래).
const potionChip = mountPotionChip();
// 2026-12-19: 운영자 불러오기(확인 뒤 불러와요). 옛 평문 파일도 그대로 받아요.
// 2026-12-20: 아이도 다시 불러올 수 있어요. 서버가 풀어 본 잠근 파일만(한 글자라도 바뀐 파일·옛 파일은 막아요).
const IMPORT_REFUSED: Record<Exclude<OpenResult['kind'], 'ok'>, string> = {
  edited: '파일 내용이 바뀌어서 불러올 수 없어요. 선생님께 보여 주세요.',
  stale: '더 최근 파일이 있어요. 가장 최근에 받은 파일을 불러와 주세요.',
  plain: '예전 방식의 저장 파일은 선생님만 불러올 수 있어요. 선생님께 보여 주세요.',
  offline: '저장 파일은 인터넷이 있어야 불러올 수 있어요. 인터넷이 연결되면 다시 불러와 주세요.',
  denied: '운영자 인증을 다시 확인해 주세요.',
};
function refuseImport(kind: Exclude<OpenResult['kind'], 'ok'>) {
  openModal(title('모험 기록', '불러올 수 없어요') + `<p id="import-refused" class="seal-warning">${escape(IMPORT_REFUSED[kind])}</p><p class="note">지금 모험은 그대로예요.</p><button class="primary wide" data-close>알겠어요</button>`, 'import-refused-modal');
}
let importing = false;
$<HTMLInputElement>('#import-file').onchange = async e => {
  const input = e.target as HTMLInputElement, file = input.files?.[0]; input.value = ''; if (!file) return;
  if (importing) return;
  try { if (file.size > 600000) throw new Error('파일이 너무 커요. 베리숲 저장 파일을 골라 주세요.'); const parsed: unknown = JSON.parse(await file.text());
    if (plaza.operatorActive()) {
      let incoming: Save, importEdited = false;
      if (looksSealed(parsed)) {
        importing = true; let opened: OpenResult;
        try { opened = await openSaveFile(parsed, { operatorToken: plaza.operatorToken() }); } finally { importing = false; }
        if (opened.kind !== 'ok') { refuseImport(opened.kind); return; }
        incoming = validateSave(opened.save);
      } else { const old = openSealedFile(parsed); incoming = validateSave(old.value); importEdited = old.state === 'edited'; }
      confirmAction('저장된 모험을 불러올까요? (운영자)', `${escape(incoming.nickname)} · 레벨 ${incoming.level}의 모험으로 바뀌어요. 이 기기의 현재 모험은 덮어쓰게 됩니다.${importEdited ? `</p><p class="seal-warning">${escape(SEAL_FILE_WARNING)}` : ''}`, () => { if (!plaza.operatorActive()) { closeModal(); toast('운영자 로그인이 끝났어요. 다시 로그인해 주세요.'); return; } void Promise.resolve(begin(incoming, false, true)).then(() => { if (importEdited) saveStore.markEdited(state ?? incoming); }); }, !!(state ?? saved));
      return;
    }
    importing = true; toast('저장 파일을 확인하고 있어요…');
    let opened: OpenResult;
    try { opened = await openSaveFile(parsed); } finally { importing = false; }
    if (opened.kind !== 'ok') { refuseImport(opened.kind); return; }
    const incoming = validateSave(opened.save);
    const here = state ?? saved;
    if (here?.profileId === incoming.profileId && here.level > incoming.level) {
      toast('이 기기의 레벨이 더 높아서 그대로 두었어요.'); return;
    }
    confirmAction('저장된 모험을 불러올까요?', `${escape(incoming.nickname)} · 레벨 ${incoming.level}의 모험으로 바뀌어요. 지금 모험은 이 기기에 보관 사본으로 한 벌 남겨 두고 바꿔요.`, () => { if (!keepBeforeImport(localStorage, STORAGE) && (state ?? saved)) { toast('지금 모험을 먼저 보관하지 못했어요. 「현재 모험 내려받기」로 먼저 내려받아 주세요.'); return; } void begin(incoming, false, true); }, !!(state ?? saved));
  } catch (error) { toast(error instanceof SyntaxError ? '베리숲 저장 파일이 아니에요. 다른 파일을 골라 주세요.' : (error as Error).message); }
};
void flushPendingBumps();
let saveTick = 0;
setInterval(() => {
  refreshChristmas();
  if (state && world.active && !document.hidden && ((!($('#modal') as HTMLDialogElement).open && !tradeDialog.isOpen) || battle || curriculumRun)) {
    sessionElapsed++; state.learning.elapsedSeconds++;
    const limit = state.settings.sessionMinutes * 60;
    if (limit > 0 && sessionElapsed >= limit && !sessionExpired) { sessionExpired = true; if (!battle && !curriculumRun && !storyActivityOpen) showSessionSummary(); else toast('수업 시간이 다 되었어요. 지금 문제를 마치면 오늘 기록을 보여줄게요.'); }
  }
  if (state) { $('#weapon-effect').textContent = equipmentEffectText(state); $('#daily-open').classList.toggle('ready', dailyReady(state)); }
  potionChip.update(state);
  if (!document.hidden && ++saveTick % 5 === 0) {
    persist();
    if (state && world?.active && !state.teacherMode && !plaza.operatorActive()) {
      try { void reportGlobalRank(localStorage, getGlobalPlayerId(), state.nickname, state.expedition.completed).catch(() => {}); } catch { /* Online activity cannot interrupt local play. */ }
    }
  }
}, 1000); window.addEventListener('pagehide', persist); document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext) {
  const registerWorker = () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* 오프라인 기능만 빠지고 게임은 그대로 동작해요 */ }); };
  if (document.readyState === 'complete') registerWorker(); else window.addEventListener('load', registerWorker);
}

/** 시험 빌드 전용: 전투 시계를 멈추고 한 칸씩 진행해 시전·발사·명중·잔광 순간을 찍어요. 운영 빌드에는 들어가지 않아요. */
function combatFxTestHandle() {
  type Clocked = { clock: { getDelta: () => number }; useHuntSkill: (id: SkillId) => boolean; huntingStatus: unknown };
  const live = () => world as unknown as Clocked; let original: (() => number) | null = null, pending = 0;
  return {
    freeze(on = true) { const w = live(); if (!original) original = w.clock.getDelta.bind(w.clock); pending = 0;
      w.clock.getDelta = on ? () => { original!(); const d = Math.min(.04, pending); pending -= d; return d; } : original; },
    step(seconds: number) { pending += Math.max(0, Number(seconds) || 0); },
    pending: () => pending,
    cast: (id: SkillId) => live().useHuntSkill(id),
  };
}
if ((import.meta as unknown as { env?: { DEV?: boolean; VITE_BROWSER_TEST?: string } }).env?.DEV || import.meta.env.VITE_BROWSER_TEST === '1') {
  const devApi = { getWorld:()=>world, combatFx: combatFxTestHandle(), openPostbox, openFishing, openFishMerchant, openFarm, openFarmShop, openShopStreet, openDonation, openNoticeBoard, openExpeditionBoard, beginExpedition, openBank:openEnhancedBank, openCalendar, openStockMarket:openEnhancedStockMarket, openAdventureMap, openPotionWorkshop, careerSchool:()=>career.showSchool(),careerPractice:()=>career.showPractice(),careerRecords:()=>career.showRecords(),huntingMenu:()=>career.showHunting(), openArena, beginHuntBattle, openStageMap, openSettings, openDaily, openInventory, openShop, openPetShop, openGuide, openNotebook, openHomeHub, openRoom, openCurriculumUnit, switchStage, refresh, getState: () => state, begin, openReport, openBeauty, persist, openHomestead, enterHomeGarden, closeModal, testBattleQuestion: () => battle ? ({ answer: formatScaled(battle.encounter.question.answer, battle.encounter.question.places?.[2] ?? 0), remainder: battle.encounter.question.remainder }) : null, testHomeEditor: () => { if (state) showHomeEditor(state, homesteadHooks(), 0); } };
  Object.assign(window, { __berry: devApi }); void import('./dev-audit').then(module => module.installAudit(devApi as never));
}

// Optional browser agent access uses the same visible settings flow and state.
const context = (document as Document & { modelContext?: { registerTool: (tool: unknown, options?: unknown) => Promise<void> | void } }).modelContext;
const lifecycle = new AbortController();
if (context?.registerTool) {
  for (const tool of [
    { name: 'read_adventure_status', description: 'Read the current Berry Forest character, level, berries and arena best score.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true }, execute: (input: unknown) => { if (!input || typeof input !== 'object' || Object.keys(input).length) throw new Error('Expected an empty object'); return state ? { nickname: state.nickname, level: state.level, berries: state.berries, best: state.best } : { started: false }; } },
    { name: 'open_adventure_settings', description: 'Open the visible settings and save-file panel for an active adventure.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { readOnlyHint: false }, execute: (input: unknown) => { if (!input || typeof input !== 'object' || Object.keys(input).length) throw new Error('Expected an empty object'); if (!state || battle) throw new Error('Start an adventure and finish the encounter first'); openSettings(); return { opened: true }; } },
  ]) { try { Promise.resolve(context.registerTool(tool, { signal: lifecycle.signal })).catch(() => {}); } catch { /* Optional API unavailable. */ } }
}
window.addEventListener('pagehide', () => lifecycle.abort(), { once: true });
showStart();
// 처음 접속(저장된 모험 없음 + 본 기록 없음)이면 시네마틱 오프닝을 시작 화면 위에 한 번 띄운다. 시험(webdriver)에서는 ?intro=1 일 때만.
setIntroParticleScale(saved?.settings.lowQuality ? .4 : 1); maybePlayIntro(!!saved, storageError);

function openTrailLamp(lamp: number) {
  if (!state || !trailHere(state) || !Number.isInteger(lamp) || lamp < 0 || lamp > 2) return;
  const s = state, t = s.forestTrail;
  if (t.lit.includes(lamp)) { openModal(title('빛씨앗 오솔길', t.lit.length === 3 ? '우리 손으로 숲을 밝혔어요!' : '나무 등불이 환하게 빛나요') + `<p>${t.lit.length === 3 ? '세 나무 등불과 오솔길 끝의 큰 나무가 빛나고 있어요. 숲을 걸으며 달라진 모습을 구경해요!' : '다음 빛씨앗 묶음을 찾아 오솔길을 이어 볼까요?'}</p><button class="primary wide" data-close>숲 구경하기</button>`, 'trail-modal'); return; }
  if (lamp !== t.lit.length) { toast(`${t.lit.length + 1}번 나무 등불부터 차례로 밝혀요.`); return; }
  const [a, b] = trailPair(s.grade, lamp), prompt = `빛씨앗 ${a}개와 ${b}개를 합치면 모두 몇 개일까요?`;
  const dots = (count: number) => s.grade === 1 ? `<span aria-label="빛씨앗 ${count}개">${'✦ '.repeat(count)}</span>` : '';
  openModal(title(`빛씨앗 오솔길 · ${lamp + 1}/3`, '두 묶음의 빛으로 나무를 밝혀요') + `<p class="trail-intro">흩어진 빛을 모으면 어두운 오솔길이 환해져요. ${lamp === 0 ? '이 활동은 자유롭게 쉬었다가 이어 할 수 있어요.' : '다음 나무까지 빛을 이어 주세요.'}</p><p id="trail-prompt">${prompt}</p><div class="trail-bundles">${[a, b].map((count, side) => `<button class="secondary" data-trail-side="${side}"><b>${side ? '오른쪽' : '왼쪽'} 묶음 · ${count}개</b>${dots(count)}<span data-trail-action="${side}"></span></button>`).join('')}</div><div id="trail-bowl" class="trail-bowl" role="status" aria-live="polite"></div><label class="trail-answer">${a} + ${b} = ?<input id="trail-answer" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" aria-label="합친 빛씨앗의 수"></label><div class="trail-keypad">${['1','2','3','4','5','6','7','8','9','지우기','0','←'].map(key => `<button class="secondary" data-trail-key="${key}" aria-label="${key}">${key}</button>`).join('')}</div><button id="trail-check" class="primary wide">빛 합치고 나무 밝히기</button><p id="trail-status" class="trail-status" role="status" aria-live="polite"></p><button id="trail-hint" class="secondary wide">💡 도움말</button>${speechSupported() ? '<button id="trail-read" class="text-button wide">🔊 문제 읽어주기</button>' : ''}<button class="text-button wide" data-close>숲으로 돌아가기</button>`, 'trail-modal');
  const input = $('#trail-answer') as HTMLInputElement; input.value = t.drafts[lamp];
  const draw = () => {
    document.querySelectorAll<HTMLButtonElement>('[data-trail-side]').forEach(button => {
      const side = Number(button.dataset.trailSide), found = t.seeds.includes(lamp * 2 + side), placed = !!(t.placed[lamp] & (1 << side));
      button.disabled = !found; button.setAttribute('aria-pressed', String(placed));
      button.querySelector('[data-trail-action]')!.textContent = !found ? '숲에서 먼저 찾아요' : placed ? '그릇에 놓았어요 · 다시 누르면 꺼내기' : '눌러서 빛 그릇에 놓기';
    });
    const placed = t.placed[lamp]; $('#trail-bowl').textContent = !placed ? '빛 그릇 · 두 묶음을 옮겨 보세요' : placed === 3 ? '✦ 두 묶음이 모였어요. 모두 몇 개인지 답해 주세요.' : '✦ 한 묶음을 놓았어요. 나머지 묶음도 놓아 볼까요?';
  };
  const saveDraft = () => { input.value = input.value.replace(/[^0-9]/g, '').slice(0, 3); t.drafts[lamp] = input.value; persist(); };
  input.oninput = saveDraft;
  document.querySelectorAll<HTMLButtonElement>('[data-trail-key]').forEach(button => button.onclick = () => { const key = button.dataset.trailKey!; input.value = key === '지우기' ? '' : key === '←' ? input.value.slice(0, -1) : (input.value + key).slice(0, 3); saveDraft(); });
  document.querySelectorAll<HTMLButtonElement>('[data-trail-side]').forEach(button => button.onclick = () => { if (moveTrailBundle(s, lamp, Number(button.dataset.trailSide))) { persist(); draw(); audio.play('berry'); } });
  $('#trail-hint').onclick = () => { $('#trail-status').textContent = s.grade === 1 ? `첫 묶음 ${a}개에서 시작해 두 번째 묶음의 별을 하나씩 이어 세어 보세요.` : '각 묶음의 십과 일을 살펴보세요. 일끼리 더해 열 개가 되면 십 하나로 묶을 수 있어요.'; };
  if (speechSupported()) $('#trail-read').onclick = () => { speak(prompt); };
  if(speechSupported())voiceControls($('#trail-read').parentElement!);
  $('#trail-check').onclick = () => {
    if (state !== s || !trailHere(s) || t.lit.includes(lamp)) return;
    saveDraft();
    if (t.placed[lamp] !== 3) { $('#trail-status').textContent = '숲에서 찾은 두 묶음을 먼저 빛 그릇에 놓아 주세요.'; return; }
    if (!lightTrailLamp(s, lamp)) { $('#trail-status').textContent = '두 묶음을 함께 세어 볼까요? 빛씨앗은 그대로 있으니 다시 해 봐요.'; audio.play('wrong'); return; }
    persist(); world.refreshForestTrail(s); refresh(); audio.play('correct');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) world.celebrate();
    openModal(title('빛씨앗 오솔길', lamp === 2 ? '숲에 빛이 돌아왔어요!' : `${lamp + 1}번 나무 등불이 켜졌어요!`) + `<p>${a} + ${b} = ${a + b}. 모은 빛으로 ${lamp === 2 ? '오솔길 끝의 큰 나무까지 환하게 밝혔어요!' : '길이 밝아졌어요. 다음 빛씨앗을 찾아볼까요?'}</p><button class="primary wide" data-close>빛나는 숲으로 돌아가기</button>`, 'trail-modal');
  };
  input.onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); $('#trail-check').click(); } };
  draw(); if (autoReadEnabled()) speak(prompt);
}

function openForestWork(step: number) {
  if (!state || !fieldHere(state)) return; const s = state;
  showForestWork(s,step, {
    open: html => openModal(html,'trail-modal'), save: persist,
    changed: () => { world.refreshForestWork(s); refresh(); }, sound: kind => audio.play(kind),
    celebrate: () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) world.celebrate(); },
    active: () => state === s,
  });
}

function homesteadHooks(): HomeHooks { return {pop:()=>audio.play("berry"),cheer:()=>audio.play('victory'),
  open:html=>{rememberMenu(html.includes('data-home-editor')?'home-editor':'residents',html.includes('data-home-editor')?openHomestead:openResidents);openModal(html,html.includes('data-home-editor')?'homestead-modal home-editor-modal':'homestead-modal');},save:persist,changed:()=>{if(state&&world.inHomestead)world.enterHomestead(state,true);refresh();},
  enter:()=>{if(!state)return;if(world.inRoom||state.expedition.active){toast('방이나 진행 중인 원정을 마치고 나의 집에 들어와요.');return;}returnBasket(state,burningNow());const visitor=visit(state,burningNow());persist();world.enterHomestead(state);closeModal();refresh();persist();
    toast(visitor===undefined?'놓인 물건을 누르세요. 의자와 침대는 가까이 가서 쉬어요.':guests[visitor][0]+' 손님이 놀러 왔어요! '+guests[visitor][3]+' 장식을 선물로 받았어요.');},
  leave:leaveHomestead,full:()=>true,paywall:()=>toast('모든 도안을 무료로 즐길 수 있어요.'),notebook:openAdventureMap,back:previousMenu,
  react:()=>{audio.play('level');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)world.celebrate();},
}; }
function openHomestead(){if(state){rememberMenu('home-editor',openHomestead);syncDiscoveries(state);showHomestead(state,homesteadHooks());}}
function leaveHomestead(){if(!state)return;persist();state.homestead.inside=false;state.room.inside=false;switchStage(0);toast('마을 중앙 광장으로 돌아왔어요!');}
const lastVisitorLines=new Map<number,string>();
function openHomeVisitor(index=0){if(!state)return;const line=pickVisitorLine(state,index===0,lastVisitorLines.get(index));lastVisitorLines.set(index,line);openModal(homeHeading(escape(HOME_VISITORS[index]||'마을 주민'))+`<p class="visitor-speech">${escape(line)}</p><button id="home-visitor-requests" class="secondary wide">주민 부탁과 추억 보기</button><button class="primary wide" data-close>함께 더 둘러보기</button>`,'homestead-modal');$('#home-visitor-requests').onclick=openResidents;}
function interactHomeObject(uid:number){if(!state)return;const object=gardenObjects(state).find(o=>o.uid===uid);if(!object)return;const item=CATALOG[object.kind];world.playHome(object);audio.play("berry");toast(world.homeResponse);}
function discoveryHooks(){const s=state!;return {open:(html:string)=>openModal(html,'homestead-modal'),save:persist,changed:()=>{world.refreshDiscovery(s);refresh();},
 travel:(forest:ForestKind,stage:number)=>{if(!state||state.expedition.active){toast('진행 중인 원정을 마친 뒤 찾아가요.');return;}if(state.forest!==forest||journeyFor(state).stage!==stage||world.inHomestead||world.inRoom)switchStage(stage,forest);else closeModal();world.guideTo('discovery');toast('발자국과 표지판을 따라 숨은 장소를 찾아요.');},
 field:()=>{closeModal();world.guideTo(s.forest==='addition'?trailGoal(s).guide:'forestWork');},home:openHomeHub,
 react:()=>{audio.play('correct');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)world.celebrate();},active:()=>state===s,
};}
function openDiscoveryMap(){openAdventureBook('discover');}
function openCurrentDiscovery(){if(state)showDiscovery(state,discoveryHooks());}
