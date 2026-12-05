import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getPreviewAsset,
  PREVIEW_ASSETS,
  PROJECT_PREVIEW_CONFIGS,
} from "@/lib/preview-media";

describe("PRT-B.2 preview media manifest & scenes", () => {
  it("catalogs all 31 supplied assets across Nuvora (9), Talkyy (13), and Wordloom (9)", () => {
    const all = Object.values(PREVIEW_ASSETS);
    expect(all.length).toBe(31);

    const byProject = {
      nuvora: all.filter((a) => a.project === "nuvora"),
      talkyy: all.filter((a) => a.project === "talkyy"),
      wordloom: all.filter((a) => a.project === "wordloom"),
    };
    expect(byProject.nuvora.length).toBe(9);
    expect(byProject.talkyy.length).toBe(13);
    expect(byProject.wordloom.length).toBe(9);
  });

  it("ensures every original and optimized asset file exists on disk with valid dimensions", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    for (const asset of Object.values(PREVIEW_ASSETS)) {
      const origFile = path.join(publicDir, asset.originalPath);
      const srcFile = path.join(publicDir, asset.src);
      expect(existsSync(origFile)).toBe(true);
      expect(existsSync(srcFile)).toBe(true);
      expect(asset.width).toBeGreaterThan(0);
      expect(asset.height).toBeGreaterThan(0);
      expect(asset.aspectRatio).toBeCloseTo(asset.width / asset.height, 4);
    }
  });

  it("defines required scenes for Nuvora (6), Talkyy (7), and Wordloom (7) referencing valid assets", () => {
    expect(PROJECT_PREVIEW_CONFIGS.nuvora.scenes.map((s) => s.label)).toEqual([
      "Overview",
      "Desktop",
      "Mobile",
      "Intelligence",
      "Analytics",
      "Account",
    ]);
    expect(PROJECT_PREVIEW_CONFIGS.talkyy.scenes.map((s) => s.label)).toEqual([
      "Overview",
      "Desktop",
      "Mobile",
      "Groups & Polls",
      "Media & Voice",
      "Calling",
      "Security",
    ]);
    expect(PROJECT_PREVIEW_CONFIGS.wordloom.scenes.map((s) => s.label)).toEqual(
      ["Overview", "Desktop", "Mobile", "Discover", "Read", "Create", "Account"]
    );

    for (const cfg of Object.values(PROJECT_PREVIEW_CONFIGS)) {
      for (const scene of cfg.scenes) {
        expect(() => getPreviewAsset(scene.primaryAssetId)).not.toThrow();
        if (scene.secondaryAssetId) {
          expect(() => getPreviewAsset(scene.secondaryAssetId!)).not.toThrow();
        }
      }
    }
  });
});
