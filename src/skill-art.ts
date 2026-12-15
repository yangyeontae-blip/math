export const DAWN_SKILL_ART_IDS=["earthsong","moonseed","bloomring","ancientGrove","worldroot","sparkFlask","frostFlask","prismBurst","auroraSeal","starforge","dawnCrown","galaxyNova","skyTempest","solarOath","cosmicGenesis","celestialHunt","everbloom","astralCrucible","noteBolt","chordRing","moonSonata","auroraAnthem","starlitFinale","oceanSymphony"] as const;
/** Berry Forest 2.0: each of these twelve skills now has its own painting
 * (public/art/remaster/skills/<id>.png, 256×256 RGBA, one file per skill, not a sheet). */
export const REMASTER_SKILL_ART_IDS=["sunBlade","crownBell","starPearl","galaxyNet","eagleShot","skyNet","thornSeed","flowerVine","flashDrop","iceJar","highNote","waveSong"] as const;
export type RemasterSkillArtId=typeof REMASTER_SKILL_ART_IDS[number];
/** Only a safety net: the dawn cell shown when a remaster painting is missing or fails to load. */
const fallbackArt:Record<RemasterSkillArtId,typeof DAWN_SKILL_ART_IDS[number]>={
  sunBlade: "solarOath",
  crownBell: "dawnCrown",
  starPearl: "cosmicGenesis",
  galaxyNet: "galaxyNova",
  eagleShot: "skyTempest",
  skyNet: "celestialHunt",
  thornSeed: "earthsong",
  flowerVine: "everbloom",
  flashDrop: "sparkFlask",
  iceJar: "frostFlask",
  highNote: "noteBolt",
  waveSong: "oceanSymphony",
};
export function isRemasterSkillArt(id:string):id is RemasterSkillArtId{return (REMASTER_SKILL_ART_IDS as readonly string[]).includes(id);}
/** Path relative to the app base (BASE_URL); the caller resolves it. */
export function remasterSkillArtPath(id:string){return isRemasterSkillArt(id)?`art/remaster/skills/${id}.png`:null;}
/** Percentage background positions work at every combat/HUD icon size. */
export function dawnSkillArt(id:string){const i=(DAWN_SKILL_ART_IDS as readonly string[]).indexOf(isRemasterSkillArt(id)?fallbackArt[id]:id);return i<0?null:{column:i%4,row:Math.floor(i/4),x:i%4*100/3,y:Math.floor(i/4)*20};}

/** 2026-12-16 새 스킬 그림: 스킬마다 한 장씩 그린 투명 webp(256×256, public/art/skill2/<id>.webp).
 * 옛 그림(격자판·remaster PNG)은 그대로 두고, 새 그림이 없거나 못 불러오면 옛 그림이 보여요. id는 그대로예요. */
export const SKILL2_ART_IDS=["attack","shield", "wind", "lantern", "crescent", "charge", "roots", "guardian", "acornRush", "vinePull", "dawnSlash", "dawnCrown", "sunBlade", "solarOath", "crownBell", "starbolt", "frost", "vortex", "starfall", "leafOrb", "thunderChain", "comet", "galaxyNova", "cosmicGenesis", "starPearl", "galaxyNet", "arrow", "pierce", "trap", "storm", "tripleShot", "galeShot", "moonArrow", "skyTempest", "eagleShot", "celestialHunt", "skyNet", "earthsong", "moonseed", "bloomring", "ancientGrove", "worldroot", "everbloom", "thornSeed", "flowerVine", "sparkFlask", "frostFlask", "prismBurst", "auroraSeal", "starforge", "astralCrucible", "flashDrop", "iceJar", "noteBolt", "chordRing", "moonSonata", "auroraAnthem", "starlitFinale", "oceanSymphony", "highNote", "waveSong"] as const;
export type Skill2ArtId=typeof SKILL2_ART_IDS[number];
export function isSkill2Art(id:string):id is Skill2ArtId{return (SKILL2_ART_IDS as readonly string[]).includes(id);}
/** 앱 기준 경로(BASE_URL은 부르는 쪽에서 붙여요). */
export function skill2ArtPath(id:string){return isSkill2Art(id)?`art/skill2/${id}.webp`:null;}
/** 직업 대표 그림(전직 화면·직업 고르기): public/art/skill2/job-<직업>.webp, 가로 배너는 job-<직업>-banner.webp */
export const SKILL2_JOB_IDS=["knight","mage","ranger","druid","alchemist","bard"] as const;
export function skill2JobPortraitPath(job:string){return (SKILL2_JOB_IDS as readonly string[]).includes(job)?`art/skill2/job-${job}.webp`:null;}
export function skill2JobBannerPath(job:string){return (SKILL2_JOB_IDS as readonly string[]).includes(job)?`art/skill2/job-${job}-banner.webp`:null;}
