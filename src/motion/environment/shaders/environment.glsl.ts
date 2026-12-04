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
uniform sampler2D uEngravedTex;
uniform vec2 uResolution;
uniform vec2 uTexelSize;
uniform int uMode; // 0 = BG-A Magnetic Carbon, 1 = BG-B Contours, 2 = BG-C Engraved
uniform float uChapter; // 0.0 Hero -> 1.0 Nuvora -> 2.0 Talkyy -> 3.0 Wordloom
uniform float uVisibility;
uniform float uBrass;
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
  float scrollOffset = uScrollY * 0.00035;

  // Hero: quiet wide horizontal datum strata
  float hHero = sin((p.y + scrollOffset) * 22.0) * 0.25;
  // Nuvora: structured computational pathways
  float hNuv = sin(p.x * 34.0) * 0.35 + cos((p.y + scrollOffset) * 16.0) * 0.2;
  // Talkyy: intersecting opposing signal waves
  float hTalk = sin((p.x + p.y + scrollOffset) * 26.0) * 0.3 + sin((p.x - p.y) * 26.0) * 0.3;
  // Wordloom: editorial vertical column & baseline grooves
  float hWord = cos(p.x * 24.0) * 0.28 + sin((p.y + scrollOffset) * 40.0) * 0.18;

  return wHero * hHero + wNuv * hNuv + wTalk * hTalk + wWord * hWord;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Seamless base transition: #020202 in Hero -> #131414 in Exhibitions
  float heroBlend = clamp(1.0 - uChapter * 1.35, 0.0, 1.0);
  vec3 colHeroBlack = vec3(0.0078, 0.0078, 0.0078); // #020202
  vec3 colCarbon = vec3(0.0745, 0.0784, 0.0784);    // #131414
  vec3 baseBg = mix(colCarbon, colHeroBlack, heroBlend);
  vec3 brass = vec3(0.7804, 0.6510, 0.4200);        // #C7A66B
  vec3 ivory = vec3(0.9020, 0.8784, 0.8314);        // #E6E0D4

  // Protect P06 portrait focal region in Hero so #020202 integration stays seamless
  vec2 p06Delta = (uv - vec2(0.5, 0.34)) * vec2(aspect, 1.0);
  float p06Mask = smoothstep(0.18, 0.42, length(p06Delta));
  float p06Protection = mix(1.0, p06Mask, heroBlend);

  vec3 fCenter = sampleField(uv);
  vec2 vel = fCenter.xy;
  float hField = fCenter.z;
  float energy = clamp(length(vel) * 1.35 + abs(hField) * 0.9, 0.0, 1.5);

  if (uMode == 1) {
    // BG-B: Architectural Contour Plane
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
    float scrollShift = uScrollY * 0.00028;

    float wHero = max(0.0, 1.0 - abs(uChapter - 0.0));
    float wNuv = max(0.0, 1.0 - abs(uChapter - 1.0));
    float wTalk = max(0.0, 1.0 - abs(uChapter - 2.0));
    float wWord = max(0.0, 1.0 - abs(uChapter - 3.0));

    float fieldHero = p.y * 5.0 + sin(p.x * 2.2) * 0.12;
    float fieldNuv = length(p * vec2(1.1, 1.8)) * 4.5 + p.x * 1.4;
    float fieldTalk = sin(p.x * 4.2 + scrollShift * 3.0) * 0.55 + p.y * 4.5;
    float fieldWord = p.x * 4.0 + p.y * 1.2 + scrollShift * 1.5;

    float phi = wHero * fieldHero + wNuv * fieldNuv + wTalk * fieldTalk + wWord * fieldWord;
    // Bend contours smoothly around pointer displacement
    phi += hField * 0.65 + dot(vel, vec2(0.45, -0.45));

    float freq = 3.2;
    float coord = phi * freq;
    float fw = max(fwidth(coord), 0.0005);
    float distLine = abs(fract(coord) - 0.5) / fw;
    float line = 1.0 - smoothstep(0.4, 1.35, distLine);

    float majorCoord = (phi * freq) * 0.25;
    float fwMajor = max(fwidth(majorCoord), 0.0005);
    float majorLine = 1.0 - smoothstep(0.45, 1.45, abs(fract(majorCoord) - 0.5) / fwMajor);

    vec3 contourColor = mix(vec3(0.27, 0.28, 0.25), brass, clamp(majorLine * 0.65 + energy * uBrass * 0.85, 0.0, 1.0));
    float contourAlpha = (line * 0.22 + majorLine * 0.16 + energy * line * 0.32) * uVisibility * p06Protection;

    // Deliberate negative space fade near extreme edges
    float edgeMask = smoothstep(0.0, 0.12, uv.x) * smoothstep(0.0, 0.12, 1.0 - uv.x);
    outColor = vec4(mix(baseBg, contourColor, clamp(contourAlpha * edgeMask, 0.0, 0.85)), 1.0);
    return;
  }

  // BG-A (0) & BG-C (2): Machined Carbon Heightfield with finite-difference normals
  vec2 eps = uTexelSize * 1.25;
  float hL = sampleField(uv - vec2(eps.x, 0.0)).z;
  float hR = sampleField(uv + vec2(eps.x, 0.0)).z;
  float hD = sampleField(uv - vec2(0.0, eps.y)).z;
  float hU = sampleField(uv + vec2(0.0, eps.y)).z;

  float reliefC = chapterRelief(uv, aspect, uChapter);
  float reliefR = chapterRelief(uv + vec2(0.003, 0.0), aspect, uChapter);
  float reliefU = chapterRelief(uv + vec2(0.0, 0.003), aspect, uChapter);

  float microGrain = (hash21(floor(uv * uResolution * 0.5)) - 0.5) * 0.015;
  float engravedMask = 0.0;
  float engravedGradX = 0.0;
  float engravedGradY = 0.0;

  if (uMode == 2) {
    // Sample procedural stack heightmap deformed by live displacement field
    vec2 tileUv = uv * vec2(aspect * 1.65, 1.65) + vec2(0.0, uScrollY * 0.00022);
    vec2 warpedUv = fract(tileUv - vel * 0.055 - vec2(hR - hL, hU - hD) * 0.03);
    float eC = texture(uEngravedTex, warpedUv).r;
    float eR = texture(uEngravedTex, fract(warpedUv + vec2(0.004, 0.0))).r;
    float eU = texture(uEngravedTex, fract(warpedUv + vec2(0.0, 0.004))).r;

    // Suppress engraved symbols behind P06 in Hero
    float symbolExclusion = mix(1.0, smoothstep(0.28, 0.52, length(p06Delta)), heroBlend);
    engravedMask = eC * symbolExclusion;
    engravedGradX = (eR - eC) * symbolExclusion;
    engravedGradY = (eU - eC) * symbolExclusion;
  }

  float dx = (hR - hL) * 2.4 + (reliefR - reliefC) * 0.25 - engravedGradX * 0.55;
  float dy = (hU - hD) * 2.4 + (reliefU - reliefC) * 0.25 - engravedGradY * 0.55;
  vec3 normal = normalize(vec3(-dx * uVisibility, -dy * uVisibility, 1.0));

  vec3 lightDir = normalize(vec3(-0.35, -0.55, 0.75));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(lightDir + viewDir);

  float diff = max(dot(normal, lightDir), 0.0);
  float spec = pow(max(dot(normal, halfVec), 0.0), 22.0);
  float slope = length(normal.xy);

  // Matte Carbon surface modulation
  vec3 carbonLit = baseBg + vec3(0.022, 0.023, 0.020) * (diff - 0.55) * uVisibility * p06Protection;
  carbonLit += microGrain * mix(0.2, 0.85, p06Protection);

  // Restrained Brass specular along displaced ridges & engraved bevels
  float kineticBrass = clamp((spec * 0.75 + slope * 0.65) * (0.18 + energy * 1.45), 0.0, 1.0);
  carbonLit = mix(carbonLit, brass, kineticBrass * 0.28 * uBrass * uVisibility * p06Protection);

  if (uMode == 2 && engravedMask > 0.01) {
    float bevel = clamp(length(vec2(engravedGradX, engravedGradY)) * 1.8, 0.0, 1.0);
    vec3 etchCol = mix(ivory * 0.14, brass * 0.42, clamp(energy * 1.6 + bevel * 0.5, 0.0, 1.0) * uBrass);
    carbonLit = mix(carbonLit, etchCol, engravedMask * (0.045 + energy * 0.14) * uVisibility);
  }

  outColor = vec4(carbonLit, 1.0);
}
`;
