/**
 * MoltenMetal page bootstrap.
 * Falls back to the static hero gradient when WebGL is unavailable
 * or the user prefers reduced motion.
 */
import { MoltenMetal } from './molten-metal.js';

const DEFAULT_OPTS = {
  color1: '#5B6BFF',
  color2: '#3DD7E5',
  color3: '#F2F4F8',
  speed: 0.3,
  scale: 2.5,
  detail: 3,
  glow: 2.2,
  coreSize: 0.15,
  swirl: 1,
  fold: -0.2,
  blackPoint: 0.0,
  brightness: 2.5,
  colorMode: 'molten',
  grain: true,
  grainIntensity: 0.05,
  mouseInteraction: true,
  mouseStrength: 0.3,
  opacity: 1.0,
};

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function canCreateWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function initMolten() {
  const containers = document.querySelectorAll('.molten-hero');
  if (!containers.length) return;

  const reduceMotion = prefersReducedMotion();
  const webglAvailable = canCreateWebGL();

  containers.forEach((container) => {
    if (reduceMotion || !webglAvailable) {
      container.classList.add('molten-fallback');
      return;
    }

    const data = container.dataset;
    const opts = Object.assign({}, DEFAULT_OPTS, {
      color1: data.color1 || DEFAULT_OPTS.color1,
      color2: data.color2 || DEFAULT_OPTS.color2,
      color3: data.color3 || DEFAULT_OPTS.color3,
      speed: data.speed !== undefined ? parseFloat(data.speed) : DEFAULT_OPTS.speed,
      detail: data.detail !== undefined ? parseFloat(data.detail) : DEFAULT_OPTS.detail,
      opacity: data.opacity !== undefined ? parseFloat(data.opacity) : DEFAULT_OPTS.opacity,
      mouseInteraction: !reduceMotion,
    });

    try {
      new MoltenMetal(container, opts);
      container.dataset.moltenOk = 'true';
    } catch (error) {
      console.warn('[MoltenMetal] 初始化失败,使用静态背景:', error);
      container.dataset.moltenError = String(error && error.message ? error.message : error);
      container.classList.add('molten-fallback');
    }
  });
}
