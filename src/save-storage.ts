/** Recovery copies use separate keys and never accept unvalidated data. */
import { checkSeal, writeSeal, type SealState } from './save-seal';
type SealProgress = { level: number; berries: number; profileId: string };
export type SaveStatus = 'saved' | 'error' | 'recovered' | 'stale' | 'blocked';
type Store = Pick<Storage, 'getItem' | 'setItem'> & Partial<Pick<Storage, 'removeItem'>>;
/** 읽지 못한 저장 원본을 따로 지켜 두는 개수(2026-12-19). 넘치면 가장 오래된 사본 자리만 비워요. */
export const UNREADABLE_LIMIT = 3;
export type UnreadableCopy = { key: string; at: number; size: number };
export class SafeSaveStore<T> {
  status: SaveStatus = 'saved';
  private lastRaw: string | null = null;
  private loaded = false;
  private checkpointAt = 0;
  /** 이 창이 마지막으로 확인한 저장 원본(읽은 것·직접 쓴 것). 다른 탭이 바꿨는지 대조하는 기준이에요. */
  private baseRaw: string | null = null;
  /** 읽지 못한 원본을 따로 지키지 못했어요. 그 원본을 덮을 저장은 모두 막아요(2026-12-19). */
  private unprotected = false;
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
    this.loaded = true; this.unprotected = false;
    let raw: string | null = null;
    try { raw = this.storage().getItem(this.key); this.baseRaw = raw; const value = this.parse(raw); if(value){this.lastRaw=raw;this.status='saved';this.sealLoaded(raw!,value);return value;} const backup=this.checkpoint();this.lastRaw=null;this.status=backup?'recovered':this.storage().getItem(this.key+'-checkpoint')?'error':'saved';return backup; }
    catch {
      // 2026-12-19: 읽지 못한 원본은 새 모험·직전 사본 이어하기가 덮기 전에 따로 지켜 둬요(저장 키·형식은 그대로).
      if (raw && !this.preserveUnreadable(raw)) this.unprotected = true;
      const backup = this.checkpoint(); this.status = backup ? 'recovered' : this.unprotected ? 'blocked' : 'error'; return backup;
    }
  }
  /** 이번에 읽지 못해 따로 지켜 둔 원본이 있는지(시작 화면 안내·새 모험 재확인용). */
  preservedUnreadable: UnreadableCopy | null = null;
  private unreadableList(): UnreadableCopy[] {
    try { const list = JSON.parse(this.storage().getItem(`${this.key}-unreadable`) ?? '[]'); return Array.isArray(list) ? list.filter(v => v && typeof v.key === 'string' && Number.isFinite(v.at)) : []; } catch { return []; }
  }
  /** 따로 지켜 둔 읽지 못한 원본 목록(오래된 것부터). */
  unreadableCopies(): UnreadableCopy[] { return this.unreadableList(); }
  unreadableRaw(copy: UnreadableCopy): string | null { try { return this.storage().getItem(copy.key); } catch { return null; } }
  /** 사본이 이미 있거나 새로 지켰으면 true, 지키지 못했으면 false예요. */
  private preserveUnreadable(raw: string, now = Date.now()): boolean {
    try {
      const store = this.storage(), list = this.unreadableList();
      const same = list.find(c => store.getItem(c.key) === raw);
      if (same) { this.preservedUnreadable = same; return true; }
      let at = now; while (list.some(c => c.at === at)) at++;
      const copy: UnreadableCopy = { key: `${this.key}-unreadable-${at}`, at, size: raw.length };
      store.setItem(copy.key, raw);
      list.push(copy);
      while (list.length > UNREADABLE_LIMIT) { const oldest = list.shift()!; try { store.removeItem?.(oldest.key); } catch { /* 목록에서만 빼요. */ } }
      store.setItem(`${this.key}-unreadable`, JSON.stringify(list));
      this.preservedUnreadable = copy;
      return true;
    } catch { this.preservedUnreadable = null; return false; }
  }
  /** 지금 저장 칸에 들어 있는 글 그대로(원본 내려받기용). */
  currentRaw(): string | null { try { return this.storage().getItem(this.key); } catch { return null; } }
  /** 이 창이 마지막으로 확인한 뒤 다른 창(탭)이 저장 칸을 바꿨는지(새 모험이 남의 모험을 덮지 않게). */
  changedSinceLoad(): boolean {
    if (!this.loaded) return false;
    const now = this.currentRaw();
    return now !== null && now !== this.baseRaw;
  }
  write(value: T, now = Date.now(), options?: { force?: boolean }): boolean {
    try {
      const raw = JSON.stringify(value);
      const store = this.storage(), previous = store.getItem(this.key);
      if (this.loaded && previous !== null && previous !== this.baseRaw && !options?.force) {
        this.status = 'stale';
        return false;
      }
      if (this.unprotected) { this.status = 'blocked'; return false; }
      // 레벨이 같아도 이름·주식·베리가 달라질 수 있어요. 읽은 뒤 다른 창이
      // 바꾼 정상 기록은 덮어쓰지 않아요. 명시적인 불러오기만 force로 허용해요.
      if (!options?.force && previous && previous !== this.lastRaw && this.isOlder) {
        try {
          const existing = this.parse(previous);
          if (existing && (this.loaded || this.lastRaw !== null || this.isOlder(value, existing))) {
            this.status = 'stale';
            return false;
          }
        } catch { if (!options?.force && !this.preserveUnreadable(previous, now)) { this.unprotected = true; this.status = 'blocked'; return false; } /* 손상된 기존 기록은 따로 지켜 둔 뒤에만 정상 저장으로 복구 허용 */ }
      }
      if (raw === this.lastRaw && this.status === 'saved') return false;
      // A broken current record must never replace a valid recovery copy.
      if (previous && previous !== raw && (!this.checkpointAt || now - this.checkpointAt >= 30_000)) {
        try { this.parse(previous); store.setItem(`${this.key}-checkpoint`, previous); this.checkpointAt = now; } catch { /* Keep the previous checkpoint. */ }
      }
      store.setItem(this.key, raw); this.lastRaw = raw; this.baseRaw = raw; this.status = 'saved';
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
