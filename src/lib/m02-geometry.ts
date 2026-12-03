/**
 * Exact, immutable geometry constants extracted from assets-staging/brand/m02-hr.svg.
 * SHA-256: E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F
 */
export const M02_SOURCE = {
  viewBox: "0 0 300 190",
  width: 300,
  height: 190,
  outerPath:
    "M73 37 H95 V83 H134 V37 H183 Q228 37 228 75 Q228 100 201 110 L232 153 H205 L165 101 V153 H134 V105 H95 V153 H73Z",
  counterPath: "M156 57 H181 Q205 57 205 76 Q205 94 181 94 H156Z",
  crossbar: {
    x: 95,
    y: 83,
    width: 39,
    height: 22,
  },
  fills: {
    ivory: "#E6E0D4",
    canvas: "#131414",
    brass: "#C7A66B",
  },
} as const;

export const M02_METRICS = {
  bounds: { minX: 73, maxX: 232, minY: 37, maxY: 153, width: 159, height: 116 },
  leftStemWidth: 95 - 73, // 22
  sharedStemUpperWidth: 156 - 134, // 22
  sharedStemLowerWidth: 165 - 134, // 31 (below y=101 crotch step)
  crossbarWidth: 134 - 95, // 39
  crossbarHeight: 105 - 83, // 22
  rTopBarThickness: 57 - 37, // 20
  rCounterBounds: {
    minX: 156,
    maxX: 205,
    minY: 57,
    maxY: 94,
    width: 49,
    height: 37,
  },
  rBowlRightThickness: 228 - 205, // 23
  rFootWidth: 232 - 205, // 27
} as const;

export const M02_CONTROL_POINTS = [
  {
    id: "Q1-ctrl",
    x: 228,
    y: 37,
    kind: "outer-ctrl",
    label: "Q1 ctrl (228,37)",
  },
  { id: "Q1-end", x: 228, y: 75, kind: "outer-end", label: "Q1 end (228,75)" },
  {
    id: "Q2-ctrl",
    x: 228,
    y: 100,
    kind: "outer-ctrl",
    label: "Q2 ctrl (228,100)",
  },
  {
    id: "Q2-end",
    x: 201,
    y: 110,
    kind: "outer-end",
    label: "Q2 end (201,110)",
  },
  {
    id: "C1-ctrl",
    x: 205,
    y: 57,
    kind: "counter-ctrl",
    label: "C1 ctrl (205,57)",
  },
  {
    id: "C1-end",
    x: 205,
    y: 76,
    kind: "counter-end",
    label: "C1 end (205,76)",
  },
  {
    id: "C2-ctrl",
    x: 205,
    y: 94,
    kind: "counter-ctrl",
    label: "C2 ctrl (205,94)",
  },
  {
    id: "C2-end",
    x: 181,
    y: 94,
    kind: "counter-end",
    label: "C2 end (181,94)",
  },
] as const;

export const M02_KEY_VERTICES = [
  { id: "H-tl", x: 73, y: 37, label: "(73,37)" },
  { id: "S-tl", x: 134, y: 37, label: "(134,37)" },
  { id: "R-crotch", x: 165, y: 101, label: "(165,101)" },
  { id: "R-foot-in", x: 205, y: 153, label: "(205,153)" },
  { id: "R-foot-out", x: 232, y: 153, label: "(232,153)" },
] as const;
