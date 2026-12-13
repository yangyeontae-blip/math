import {operatorAccess} from './operator-access';
import type {Save} from './rules';
import {parsePlazaProfile,type PlazaProfile} from './plaza-protocol';
export function plazaProfile(s:Save):PlazaProfile|null {
 return parsePlazaProfile({
  selectedTitleId:s.selectedTitleId,nickname:s.nickname,level:s.level,character:s.character,outfit:s.outfit>=35?1:s.outfit,weapon:s.weapon>=45?1:s.weapon,
  outfitLevel:s.outfits[s.outfit]??0,weaponLevel:Math.min(3,s.weapons[s.weapon]??0),hairstyle:s.hairstyle,face:s.face,pet:s.pet>=26?0:s.pet,ride:s.ride>=26?0:s.ride,
  job:s.career.job??'novice',rank:s.career.job?s.career.ranks[s.career.job]:0,achievement:s.expedition.selectedTitle,
  gradeTitle:s.curriculum.graduationClaimed?s.grade:0,multiplicationTitle:s.multiplicationCompleted,
 },operatorAccess());
}
