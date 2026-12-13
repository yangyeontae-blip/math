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
