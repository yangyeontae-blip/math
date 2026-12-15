import { decorateUiIcons } from './ui-icons';

// 거래는 문제 풀이의 공용 모달을 교체하거나 닫지 않아요.
export function mountTradeDialog(h: {
  paused: () => boolean;
  setPaused: (paused: boolean) => void;
  keepPaused: () => boolean;
  cancel: () => void;
}) {
  const dialog = document.createElement('dialog');
  dialog.id = 'trade-dialog';
  dialog.setAttribute('aria-label', '광장 거래');
  document.body.append(dialog);
  let wasPaused = true;
  dialog.addEventListener('cancel', event => { event.preventDefault(); h.cancel(); });
  return {
    get isOpen() { return dialog.open; },
    open(html: string, cls = '') {
      if (!dialog.open) wasPaused = h.paused();
      dialog.className = cls;
      dialog.innerHTML = html;
      decorateUiIcons(dialog);
      h.setPaused(true);
      if (!dialog.open) dialog.showModal();
    },
    close() {
      if (!dialog.open) return;
      dialog.close();
      dialog.innerHTML = '';
      h.setPaused(wasPaused || h.keepPaused());
    },
  };
}
