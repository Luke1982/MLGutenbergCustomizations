import {
  normalizeBgParallax,
  hasBackgroundImage,
  getBgParallaxOffset,
} from "./bg-parallax";

describe("normalizeBgParallax", () => {
  it("is off with the default speed when nothing is stored", () => {
    expect(normalizeBgParallax(undefined)).toEqual({ enabled: false, speed: 0.4 });
    expect(normalizeBgParallax("nope")).toEqual({ enabled: false, speed: 0.4 });
  });

  it("keeps a valid speed and the switch", () => {
    expect(normalizeBgParallax({ enabled: true, speed: 0.25 })).toEqual({
      enabled: true,
      speed: 0.25,
    });
  });

  it("clamps the speed to 0.1 – 0.9", () => {
    expect(normalizeBgParallax({ speed: 0 }).speed).toBe(0.1);
    expect(normalizeBgParallax({ speed: 4 }).speed).toBe(0.9);
    expect(normalizeBgParallax({ speed: "0.333" }).speed).toBe(0.33);
  });

  it("falls back on a speed that is not a number", () => {
    expect(normalizeBgParallax({ enabled: true, speed: "fast" }).speed).toBe(0.4);
  });
});

describe("hasBackgroundImage", () => {
  it("needs an image url in the background style", () => {
    expect(
      hasBackgroundImage({ style: { background: { backgroundImage: { url: "a.jpg" } } } }),
    ).toBe(true);
    expect(hasBackgroundImage({ style: { color: { background: "#fff" } } })).toBe(false);
    expect(hasBackgroundImage(undefined)).toBe(false);
  });
});

describe("getBgParallaxOffset", () => {
  it("does not move while the block top is still on screen", () => {
    expect(getBgParallaxOffset(0, 0.4)).toBe(0);
    expect(getBgParallaxOffset(320, 0.4)).toBe(0);
  });

  it("lags behind once the top has scrolled past", () => {
    expect(getBgParallaxOffset(-100, 0.4)).toBe(40);
    expect(getBgParallaxOffset(-250, 0.9)).toBe(225);
  });

  it("ignores values that are not numbers", () => {
    expect(getBgParallaxOffset(NaN, 0.4)).toBe(0);
  });
});
