import { InspectorControls } from "@wordpress/block-editor";
import { ToggleControl, RangeControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";

import {
  normalizeBgParallax,
  hasBackgroundImage,
  BG_PARALLAX_SPEED,
} from "../utils/bg-parallax";

/**
 * Parallax switch inside the block's own Background panel. Only shown once
 * the block has a background image.
 */
export default function BackgroundParallaxPanel({ attributes, setAttributes }) {
  if (!hasBackgroundImage(attributes)) {
    return null;
  }

  const stored = attributes.mlBgParallax || {};
  const parallax = normalizeBgParallax(stored);

  const update = (changes) =>
    setAttributes({ mlBgParallax: { ...stored, ...changes } });

  return (
    <InspectorControls group="background">
      <div style={{ gridColumn: "1 / -1", display: "grid", gap: "12px" }}>
        <ToggleControl
          label={__("Parallax", "ml-gutenberg-customizations")}
          help={__(
            "The image scrolls slower than the page once the top of the block leaves the screen. Visible on the site, not in the editor.",
            "ml-gutenberg-customizations",
          )}
          checked={parallax.enabled}
          onChange={(value) => update({ enabled: value })}
          __nextHasNoMarginBottom
        />

        {parallax.enabled && (
          <RangeControl
            label={__("Parallax strength", "ml-gutenberg-customizations")}
            help={__(
              "Higher is slower: at 100% the image would stand still.",
              "ml-gutenberg-customizations",
            )}
            value={Math.round(parallax.speed * 100)}
            onChange={(value) =>
              update({
                speed:
                  typeof value === "number"
                    ? value / 100
                    : BG_PARALLAX_SPEED.fallback,
              })
            }
            min={BG_PARALLAX_SPEED.min * 100}
            max={BG_PARALLAX_SPEED.max * 100}
            step={5}
            renderTooltipContent={(value) => `${value}%`}
            __nextHasNoMarginBottom
            __next40pxDefaultSize
          />
        )}
      </div>
    </InspectorControls>
  );
}
