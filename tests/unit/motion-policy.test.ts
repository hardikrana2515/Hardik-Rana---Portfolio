import { describe, expect, it } from "vitest";
import { resolveMotionMode } from "@/motion/policy";

describe("resolveMotionMode", () => {
  it("always selects reduced when prefersReducedMotion is true", () => {
    expect(
      resolveMotionMode({
        prefersReducedMotion: true,
        viewportWidth: 1440,
        coarsePointer: false,
      })
    ).toBe("reduced");
  });

  it("selects adaptive on narrow viewports or coarse pointers", () => {
    expect(
      resolveMotionMode({
        prefersReducedMotion: false,
        viewportWidth: 390,
        coarsePointer: true,
      })
    ).toBe("adaptive");

    expect(
      resolveMotionMode({
        prefersReducedMotion: false,
        viewportWidth: 768,
        coarsePointer: false,
      })
    ).toBe("adaptive");
  });

  it("selects full on desktop fine-pointer without reduced motion", () => {
    expect(
      resolveMotionMode({
        prefersReducedMotion: false,
        viewportWidth: 1440,
        coarsePointer: false,
      })
    ).toBe("full");
  });
});
