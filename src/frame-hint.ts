// Three consecutive one-second samples below 20 fps. Ignore long stalls
// (tab suspension, loading) and reset on a paused world.
export const freshSample = { seconds: 0, frames: 0, slowWindows: 0 };

export function sampleFrame(previous: typeof freshSample, seconds: number) {
  if (!(seconds > 0 && seconds < 1)) return freshSample;
  const elapsed = previous.seconds + seconds;
  const frames = previous.frames + 1;
  if (elapsed < 1) return { seconds: elapsed, frames, slowWindows: previous.slowWindows };
  return frames < elapsed * 20 - 1e-8
    ? { ...freshSample, slowWindows: previous.slowWindows + 1 }
    : freshSample;
}

export function frameHint(canShow: () => boolean, lighten: () => void) {
  const key = 'berry-frame-hint';
  try { if (sessionStorage.getItem(key)) return; } catch { /* Page lifetime only. */ }
  let sample = freshSample;
  let shown = false;
  let card: HTMLElement | undefined;
  function close() {
    card?.remove();
    card = undefined;
  }
  return (seconds: number) => {
    if (shown && !card) return;
    if (!seconds || !canShow()) {
      sample = freshSample;
      close();
      return;
    }
    if (shown) return;
    sample = sampleFrame(sample, seconds);
    if (sample.slowWindows < 3) return;
    shown = true;
    try { sessionStorage.setItem(key, '1'); } catch { /* Page lifetime only. */ }
    card = document.createElement('aside');
    card.className = 'frame-hint';
    card.setAttribute('aria-live', 'polite');
    card.innerHTML = `<div>화면이 느려졌어요.<br><button type="button">그래픽 가볍게</button>를 누르면 부드러워져요.</div>
      <button type="button" aria-label="안내 닫기">×</button>`;
    const [apply, dismiss] = card.querySelectorAll('button');
    apply.onclick = () => { close(); if (canShow()) lighten(); };
    dismiss.onclick = close;
    document.body.append(card);
    window.setTimeout(close, 6000);
  };
}
