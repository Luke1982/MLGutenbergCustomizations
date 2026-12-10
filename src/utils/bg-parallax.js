/**
 * Background parallax: the block's own background image scrolls slower than
 * the page.
 *
 * Mirrored in ML_Gutenberg_Customizations::normalize_bg_parallax() — keep
 * both in sync.
 */

export const BG_PARALLAX_SPEED = { min: 0.1, max: 0.9, fallback: 0.4 };

/**
 * Sanitize the stored mlBgParallax attribute.
 *
 * @param {Object} raw Stored attribute.
 * @return {{enabled: boolean, speed: number}} Settings.
 */
export function normalizeBgParallax(raw) {
  const value = raw && typeof raw === "object" ? raw : {};
  const speed = Number(value.speed);
  const { min, max, fallback } = BG_PARALLAX_SPEED;

  return {
    enabled: Boolean(value.enabled),
    speed: Number.isFinite(speed)
      ? Math.round(Math.min(max, Math.max(min, speed)) * 100) / 100
      : fallback,
  };
}

/**
 * Whether the block has a background image set in its own Background panel.
 *
 * @param {Object} attributes Block attributes.
 * @return {boolean} True with an image.
 */
export function hasBackgroundImage(attributes) {
  return Boolean(attributes?.style?.background?.backgroundImage?.url);
}

/**
 * How far the image moves down, in px, for a block whose top edge is `top`
 * px below the top of the viewport.
 *
 * Nothing moves until the top edge has scrolled past the top of the screen,
 * so the image never leaves an empty strip at the top of the block. From
 * there the image lags behind by `speed`: at 0.4 it travels 60% of the
 * scroll distance.
 *
 * @param {number} top   Block top relative to the viewport.
 * @param {number} speed Normalized speed.
 * @return {number} Offset in px, 0 or more.
 */
export function getBgParallaxOffset(top, speed) {
  if (!Number.isFinite(top) || top >= 0) {
    return 0;
  }

  return Math.round(-top * speed * 100) / 100;
}
