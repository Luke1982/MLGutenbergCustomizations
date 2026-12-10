/**
 * Frontend engine for background parallax.
 *
 * The server marks blocks with data-ml-bg-parallax. Here the block's computed
 * background (image, size, position, repeat) is copied into CSS variables and
 * painted by a ::before layer behind the content, which then moves with the
 * scroll. The block itself keeps its background colour.
 *
 * - Without JavaScript nothing changes: the class that swaps the background
 *   onto the layer is only added here.
 * - The values are read again after a resize, so a different mobile
 *   background (size, focal point, hidden) is picked up.
 * - Only blocks in view are updated, once per animation frame.
 */

import { normalizeBgParallax, getBgParallaxOffset } from "./utils/bg-parallax";

const ACTIVE_CLASS = "is-ml-bg-parallax";

const PROPERTIES = {
  "--ml-bg-parallax-image": "background-image",
  "--ml-bg-parallax-size": "background-size",
  "--ml-bg-parallax-position": "background-position",
  "--ml-bg-parallax-repeat": "background-repeat",
};

const reduceMotion =
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const items = [];
const visible = new Set();
let frame = null;

function parseSettings(el) {
  try {
    return normalizeBgParallax(
      JSON.parse(el.getAttribute("data-ml-bg-parallax") || "{}"),
    );
  } catch (error) {
    return normalizeBgParallax({});
  }
}

/**
 * Copy the block's background onto the layer. The class comes off first, so
 * the stylesheet's own values (mobile background included) are what is read.
 */
function sync(item) {
  const { el } = item;

  el.classList.remove(ACTIVE_CLASS);

  const style = window.getComputedStyle(el);
  const image = style.getPropertyValue("background-image");

  if (!image || image === "none") {
    item.active = false;
    return;
  }

  Object.entries(PROPERTIES).forEach(([variable, property]) => {
    el.style.setProperty(variable, style.getPropertyValue(property));
  });

  if (style.getPropertyValue("position") === "static") {
    el.style.position = "relative";
  }

  el.classList.add(ACTIVE_CLASS);
  item.active = true;
}

function update() {
  frame = null;

  // Read every rect first, then write, so the browser lays out only once.
  const offsets = [];

  visible.forEach((item) => {
    if (item.active) {
      offsets.push([
        item,
        getBgParallaxOffset(item.el.getBoundingClientRect().top, item.speed),
      ]);
    }
  });

  offsets.forEach(([item, offset]) => {
    if (offset !== item.offset) {
      item.offset = offset;
      item.el.style.setProperty("--ml-bg-parallax-y", `${offset}px`);
    }
  });
}

function schedule() {
  if (frame === null) {
    frame = window.requestAnimationFrame(update);
  }
}

function init() {
  if (reduceMotion || !("IntersectionObserver" in window)) {
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const item = items.find((candidate) => candidate.el === entry.target);

      if (!item) {
        return;
      }

      if (entry.isIntersecting) {
        visible.add(item);
      } else {
        visible.delete(item);
      }
    });

    schedule();
  });

  document.querySelectorAll("[data-ml-bg-parallax]").forEach((el) => {
    const item = { el, speed: parseSettings(el).speed, offset: null, active: false };

    sync(item);
    items.push(item);
    observer.observe(el);
  });

  if (!items.length) {
    return;
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", () => {
    items.forEach(sync);
    schedule();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
