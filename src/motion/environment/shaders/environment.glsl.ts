export const ENVIRONMENT_VERTEX_SHADER = `#version 300 es
precision highp float;

const vec2 QUAD[4] = vec2[4](
  vec2(-1.0, -1.0),
  vec2( 1.0, -1.0),
  vec2(-1.0,  1.0),
  vec2( 1.0,  1.0)
);

out vec2 vUv;

void main() {
  vec2 pos = QUAD[gl_VertexID];
  vUv = pos * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export const ENVIRONMENT_FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform sampler2D uField;
uniform vec2 uResolution;
uniform vec2 uTexelSize;
uniform float uChapter; // 0.0 Hero -> 1.0 Nuvora -> 2.0 Talkyy -> 3.0 Wordloom
uniform float uScrollY;

in vec2 vUv;
out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 sampleField(vec2 uv) {
  return texture(uField, clamp(uv, 0.001, 0.999)).rgb * 2.0 - 1.0;
}

float chapterRelief(vec2 uv, float aspect, float chapter) {
  float wHero = max(0.0, 1.0 - abs(chapter - 0.0));
  float wNuv = max(0.0, 1.0 - abs(chapter - 1.0));
  float wTalk = max(0.0, 1.0 - abs(chapter - 2.0));
  float wWord = max(0.0, 1.0 - abs(chapter - 3.0));

  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  float scrollOffset = uScrollY * 0.00032;

  float hHero = sin((p.y + scrollOffset) * 20.0) * 0.14;
  float hNuv = sin(p.x * 30.0) * 0.24 + cos((p.y + scrollOffset) * 16.0) * 0.14;
  float hTalk = sin((p.x + p.y + scrollOffset) * 24.0) * 0.2 + sin((p.x - p.y) * 24.0) * 0.2;
  float hWord = cos(p.x * 22.0) * 0.18 + sin((p.y + scrollOffset) * 34.0) * 0.12;

  return wHero * hHero + wNuv * hNuv + wTalk * hTalk + wWord * hWord;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Sampled P06 boundary match (#010101-#020202 in Hero) -> coherent near-black (#050606) in Exhibitions
  float heroBlend = clamp(1.0 - uChapter * 1.25, 0.0, 1.0);
  vec3 colHeroBlack = vec3(0.0059, 0.0059, 0.0059); // ~#010101-#020202
  vec3 colNearBlack = vec3(0.0196, 0.0235, 0.0235); // #050606
  vec3 baseBg = mix(colNearBlack, colHeroBlack, heroBlend);
  vec3 brass = vec3(0.7804, 0.6510, 0.4200);        // #C7A66B

  // Smooth radial P06 protection so portrait & rim light stay untouched with zero rectangular mask
  vec2 p06Delta = (uv - vec2(0.5, 0.34)) * vec2(aspect, 1.0);
  float p06Mask = smoothstep(0.20, 0.50, length(p06Delta));
  float p06Protection = mix(1.0, p06Mask, heroBlend);

  vec3 fCenter = sampleField(uv);
  vec2 vel = fCenter.xy;
  float hField = fCenter.z;
  float energy = clamp(length(vel) * 1.4 + abs(hField) * 0.95, 0.0, 1.5);

  vec2 eps = uTexelSize * 1.25;
  float hL = sampleField(uv - vec2(eps.x, 0.0)).z;
  float hR = sampleField(uv + vec2(eps.x, 0.0)).z;
  float hD = sampleField(uv - vec2(0.0, eps.y)).z;
  float hU = sampleField(uv + vec2(0.0, eps.y)).z;

  float reliefC = chapterRelief(uv, aspect, uChapter);
  float reliefR = chapterRelief(uv + vec2(0.003, 0.0), aspect, uChapter);
  float reliefU = chapterRelief(uv + vec2(0.0, 0.003), aspect, uChapter);

  float dx = (hR - hL) * 2.8 + (reliefR - reliefC) * 0.14;
  float dy = (hU - hD) * 2.8 + (reliefU - reliefC) * 0.14;
  vec3 normal = normalize(vec3(-dx, -dy, 1.0));

  vec3 lightDir = normalize(vec3(-0.32, -0.52, 0.78));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(lightDir + viewDir);

  float diff = max(dot(normal, lightDir), 0.0);
  float specSharp = pow(max(dot(normal, halfVec), 0.0), 44.0);
  float slope = length(normal.xy);

  // Subtle machined micro-grain (zero brightening at rest)
  float microGrain = (hash21(floor(uv * uResolution * 0.5)) - 0.5) * 0.006;
  vec3 surface = baseBg + vec3(0.005, 0.005, 0.004) * (diff - 0.65) * p06Protection;
  surface += microGrain * mix(0.15, 0.7, p06Protection);

  // Refined metallic Brass (#C7A66B) specular along displaced ridges, settling cleanly to 0 at rest
  float energyGate = smoothstep(0.015, 0.26, energy);
  float ridgeHighlight = clamp(specSharp * 0.85 + smoothstep(0.05, 0.34, slope) * 0.52, 0.0, 1.0);
  float brassAmount = ridgeHighlight * energyGate * 0.42 * p06Protection;

  vec3 finalColor = mix(surface, brass, clamp(brassAmount, 0.0, 0.65));
  outColor = vec4(finalColor, 1.0);
}
`;
