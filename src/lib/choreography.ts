/**
 * Shared Embers-style choreography curves and helpers using the Web Animations API.
 */

export const QOUT = "cubic-bezier(.25, 1, .5, 1)";
export const COUT = "cubic-bezier(.33, 1, .68, 1)";
export const CIN = "cubic-bezier(.32, 0, .67, 0)";

export const INTRO_DONE_EVENT = "hepatoscan:intro-done";

export const WORDMARK_STAGGER_ORDER = [0, 5, 2, 7, 1, 8, 4, 9, 3, 6];

declare global {
  interface Window {
    __hepatoIntroDone?: boolean;
  }
}

export function notifyIntroDone() {
  if (typeof window === "undefined") return;
  window.__hepatoIntroDone = true;
  window.dispatchEvent(new CustomEvent(INTRO_DONE_EVENT));
}

/**
 * Generates the exact 55-keyframe glide-then-settle curve over 1800ms:
 *   t = (k / 54) * 1.8
 *   f(t) = 1 - 1.506 * t                          when t < 0.47
 *   f(t) = 0.293 * Math.exp(-(t - 0.47) / 0.232)  when t >= 0.47
 *   f(k = 54) = 0
 */
export function buildGlideSettleKeyframes(distancePx = 320): Keyframe[] {
  const frames: Keyframe[] = [];
  for (let k = 0; k <= 54; k++) {
    const t = (k / 54) * 1.8;
    const f =
      k === 54
        ? 0
        : t < 0.47
          ? 1 - 1.506 * t
          : 0.293 * Math.exp(-(t - 0.47) / 0.232);
    const y = (f * distancePx).toFixed(2);
    const opacity = k >= 8 ? 1 : Number((k / 8).toFixed(3));
    frames.push({
      transform: `translate3d(0, ${y}px, 0)`,
      opacity,
      offset: k / 54,
    });
  }
  return frames;
}

/**
 * Waits for the full-screen LogoRevealIntro to finish fading out (when present)
 * plus web fonts and initial Hero images, with a strict failsafe timeout.
 */
export function waitForHeroReady(timeoutMs = 3400): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();

  const introReady = window.__hepatoIntroDone
    ? Promise.resolve()
    : new Promise<void>((res) => {
        window.addEventListener(INTRO_DONE_EVENT, () => res(), { once: true });
      });

  const fontsReady = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();
  const images = Array.from(document.querySelectorAll<HTMLImageElement>("img[data-hero-asset]"));
  const imagesReady = Promise.all(
    images.map(
      (img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((res) => {
              img.addEventListener("load", () => res(), { once: true });
              img.addEventListener("error", () => res(), { once: true });
            })
    )
  ).then(() => undefined);

  const timeout = new Promise<void>((res) => window.setTimeout(res, timeoutMs));
  return Promise.race([
    Promise.all([introReady, fontsReady, imagesReady]).then(() => undefined),
    timeout,
  ]);
}
