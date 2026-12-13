import type { SchoolGrade } from './rules';

export type StartChoices = { nickname: string; grade: SchoolGrade; character: number };

export function restoreStartChoices(raw: string | null, characterCount: number): StartChoices | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (typeof value?.nickname !== 'string' || value.nickname.length > 10 ||
        !Number.isInteger(value.grade) || value.grade < 1 || value.grade > 6 ||
        !Number.isInteger(value.character) || value.character < 0 || value.character >= characterCount) return null;
    return { nickname: value.nickname, grade: value.grade, character: value.character };
  } catch { return null; }
}

// The forest renderer needs WebGL 2. Keep DOM and driver calls outside the decision.
export function supportsForest(context: { lost: boolean } | null): boolean {
  return context?.lost === false;
}

export function checkForestGraphics(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    const ready = supportsForest(gl && { lost: gl.isContextLost() });
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ready;
  } catch { return false; }
}

const choicesKey = 'berry-start-choices';
const moveKey = 'berry-move-2027-01-01-closed';
export function readChoices(count: number) {
  try { return restoreStartChoices(sessionStorage.getItem(choicesKey), count); }
  catch { return null; }
}
export function rememberChoices(value: StartChoices | null) {
  try {
    if (value) sessionStorage.setItem(choicesKey, JSON.stringify(value));
    else sessionStorage.removeItem(choicesKey);
  } catch { /* Keep the form usable when storage is blocked. */ }
}
let dismissed = false;
export function moveDismissed() {
  try { return dismissed || sessionStorage.getItem(moveKey) === '1'; }
  catch { return dismissed; }
}
export function dismissMove() {
  dismissed = true;
  try { sessionStorage.setItem(moveKey, '1'); } catch { /* In memory only. */ }
}
