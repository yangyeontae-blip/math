/** Recovery copies use separate keys and never accept unvalidated data. */
import { checkSeal, writeSeal, type SealState } from './save-seal';
type SealProgress = { level: number; berries: number; profileId: string };
export type SaveStatus = 'saved' | 'error' | 'recovered' | 'stale';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
export class SafeSaveStore<T> {
  status: SaveStatus = 'saved';
  private lastRaw: string | null = null;
  private loaded = false;
  private checkpointAt = 0;
  /** 마지막으로 읽은 저장의 무결성 표시 결과(2026-12-18). 'edited'면 게임 밖에서 크게 바뀐 흔적이에요. 경고만 하고 막지는 않아요. */
  seal: SealState = 'unsealed';
  constructor(
    private storage: () => Store,
    readonly key: string,
    private validate: (value: unknown) => T,
    private isOlder?: (incoming: T, existing: T) => boolean,
    private progress?: (value: T) => SealProgress,
  ) {}
  private parse(raw: string | null): T | null { return raw ? this.validate(JSON.parse(raw)) : null; }
  checkpoint(): T | null { try { return this.parse(this.storage().getItem(`${this.key}-checkpoint`)); } catch { return null; } }
  load(): T | null {
    this.loaded = true;
    try { const raw = this.storage().getItem(this.key); const value = this.parse(raw); if(value){this.lastRaw=raw;this.status='saved';this.sealLoaded(raw!,value);return value;} const backup=this.checkpoint();this.lastRaw=null;this.status=backup?'recovered':this.storage().getItem(this.key+'-checkpoint')?'error':'saved';return backup; }
    catch { const backup = this.checkpoint(); this.status = backup ? 'recovered' : 'error'; return backup; }
  }
  write(value: T, now = Date.now(), options?: { force?: boolean }): boolean {
    try {
      const raw = JSON.stringify(value);
      const store = this.storage(), previous = store.getItem(this.key);
      // 레벨이 같아도 이름·주식·베리가 달라질 수 있어요. 읽은 뒤 다른 창이
      // 바꾼 정상 기록은 덮어쓰지 않아요. 명시적인 불러오기만 force로 허용해요.
      if (!options?.force && previous && previous !== this.lastRaw && this.isOlder) {
        try {
          const existing = this.parse(previous);
          if (existing && (this.loaded || this.lastRaw !== null || this.isOlder(value, existing))) {
            this.status = 'stale';
            return false;
          }
        } catch { /* 손상된 기존 기록은 정상 저장으로 복구 허용 */ }
      }
      if (raw === this.lastRaw && this.status === 'saved') return false;
      // A broken current record must never replace a valid recovery copy.
      if (previous && previous !== raw && (!this.checkpointAt || now - this.checkpointAt >= 30_000)) {
        try { this.parse(previous); store.setItem(`${this.key}-checkpoint`, previous); this.checkpointAt = now; } catch { /* Keep the previous checkpoint. */ }
      }
      store.setItem(this.key, raw); this.lastRaw = raw; this.status = 'saved';
      if (this.progress) writeSeal(store, this.key, raw, this.progress(value));
      return true;
    } catch { this.status = 'error'; return false; }
  }
  private sealLoaded(raw: string, value: T) {
    if (!this.progress) return;
    try { const store = this.storage(), progress = this.progress(value); this.seal = checkSeal(store, this.key, raw, progress); writeSeal(store, this.key, raw, progress, this.seal === 'edited'); } catch { this.seal = 'unsealed'; }
  }
  /** 내려받은 뒤 바뀐 저장 파일을 불러왔을 때 흔적만 남겨요(불러오기는 그대로 돼요). */
  markEdited(value: T) {
    if (!this.progress || this.lastRaw === null) return;
    try { writeSeal(this.storage(), this.key, this.lastRaw, this.progress(value), true); this.seal = 'edited'; } catch { /* 흔적을 못 남겨도 게임은 계속돼요. */ }
  }
}
