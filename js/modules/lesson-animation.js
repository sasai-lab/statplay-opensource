import { debouncedResize } from '../utils.js';

// A click from autoplay is untrusted. Only the run reaching its final frame
// invokes this callback, so cancellation cannot turn into a completion.
export function manualSimulation(event) {
  if (!event?.isTrusted) return () => {};
  const control = event.currentTarget;
  const notify = phase => control.dispatchEvent(new CustomEvent('statplay:simulation', {
    bubbles: true, detail: phase
  }));
  notify('start');
  return () => notify('complete');
}

// Enter once per visit; crossing the start threshold again during the same
// visit should not restart an experiment. Leaving completely arms it again.
export function observeLessonView(canvas, threshold, enter, leave) {
  if (window.__REDUCED_MOTION || !window.IntersectionObserver) return null;
  let active = false;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        if (active) leave?.();
        active = false;
      } else if (!active && entry.intersectionRatio >= threshold && !window.__REDUCED_MOTION) {
        active = true;
        enter();
      }
    }
  }, {threshold: [0, threshold]});
  observer.observe(canvas);
  return observer;
}

// A lesson on the long hub page should start when its plot can actually be seen.
// If the reader has already acted, their experiment takes precedence.
export function onLessonView(canvas, start) {
  const panel = canvas.closest('.lesson-panel');
  const observer = observeLessonView(canvas, 0.40, () => {
    cancel();
    start();
  });
  if (!observer) return;
  function cancel() {
    observer.disconnect();
    panel.removeEventListener('pointerdown', cancel, true);
    panel.removeEventListener('keydown', cancel, true);
    panel.removeEventListener('click', cancel, true);
  }
  panel.addEventListener('pointerdown', cancel, true);
  panel.addEventListener('keydown', cancel, true);
  panel.addEventListener('click', cancel, true);
}

// Keep one drawing timeline per lesson. Input changes and reset cancel its next frame.
export function lessonAnimation(redraw) {
  let frame = 0;
  let generation = 0;
  function stop() {
    generation++;
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function play(duration, update) {
    stop();
    const run = generation;
    const start = performance.now();
    function tick(now) {
      const t = window.__REDUCED_MOTION ? 1 : Math.min(1, (now - start) / duration);
      update(t);
      if (t < 1 && run === generation) frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  window.addEventListener('resize', debouncedResize(redraw));
  return { play, stop };
}
