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

// Up to 6 analytical convex dome nodes: xy = normalized pos, z = sigma, w = amplitude [0..1]
uniform vec4 uDomes[6];
uniform vec2 uVelocity; // smoothed normalized pointer velocity
uniform vec2 uResolution;
uniform float uChapter; // 0.0 Hero -> 1.0 Nuvora -> 2.0 Talkyy -> 3.0 Wordloom

in vec2 vUv;
out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Sampled P06 boundary match (#010101-#020202 in Hero) -> coherent near-black (#050606) in Exhibitions
  float heroBlend = clamp(1.0 - uChapter * 1.25, 0.0, 1.0);
  vec3 colHeroBlack = vec3(0.0059, 0.0059, 0.0059); // ~#010101-#020202
  vec3 colNearBlack = vec3(0.0196, 0.0235, 0.0235); // #050606
  vec3 baseBg = mix(colNearBlack, colHeroBlack, heroBlend);

  // Theme tokens: Carbon Surface (#272824), Brass (#C7A66B), Focus Brass (#D8BC87)
  vec3 carbonSurface = vec3(0.1529, 0.1569, 0.1412);
  vec3 brass = vec3(0.7804, 0.6510, 0.4200);
  vec3 brassFocus = vec3(0.8471, 0.7373, 0.5294);

  // Smooth radial P06 protection so portrait & rim light stay untouched
  vec2 p06Delta = (uv - vec2(0.5, 0.34)) * vec2(aspect, 1.0);
  float p06Mask = smoothstep(0.22, 0.54, length(p06Delta));
  float p06Protection = mix(1.0, p06Mask, heroBlend);

  // Exact per-pixel C-infinity analytical heightfield & gradient (zero 48x28 grid blur/quantization)
  float hTotal = 0.0;
  vec2 grad = vec2(0.0);

  for (int i = 0; i < 6; i++) {
    vec4 d = uDomes[i];
    if (d.w <= 0.001) continue;
    vec2 delta = (uv - d.xy) * vec2(aspect, 1.0);
    float sigma = max(d.z, 0.02);
    float inv2S2 = 1.0 / (2.0 * sigma * sigma);
    float r2 = dot(delta, delta);
    if (r2 > sigma * sigma * 11.0) continue;

    float h = d.w * exp(-r2 * inv2S2);
    hTotal += h;
    // Exact analytical derivative dh/dx, dh/dy
    grad += -h * delta / (sigma * sigma);
  }

  // Clamp combined dome height cleanly so overlapping trail nodes merge into one smooth convex ridge
  float hClamped = tanh(hTotal);
  float gradScale = 1.0 / max(1.0, hTotal * hTotal + 1.0);
  vec2 dH = grad * gradScale * 0.11;

  vec3 normal = normalize(vec3(-dH.x, -dH.y, 1.0));
  vec3 lightDir = normalize(vec3(-0.45, -0.58, 0.68));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(lightDir + viewDir);

  float diff = max(dot(normal, lightDir), 0.0);
  float spec = pow(max(dot(normal, halfVec), 0.0), 42.0);
  float slope = length(normal.xy);
  vec2 normXY = slope > 0.0001 ? normal.xy / slope : vec2(0.0);
  float lightFacing = pow(max(dot(normXY, normalize(lightDir.xy)), 0.0), 2.0);

  // Clean convex Carbon dome body + crisp metallic Brass crescent on the light-facing curvature
  float activeMask = smoothstep(0.015, 0.18, hClamped);
  float microGrain = (hash21(floor(uv * uResolution * 0.5)) - 0.5) * 0.004;

  float domeShade = smoothstep(0.04, 0.45, hClamped) * (0.35 + 0.65 * diff) * activeMask;
  vec3 surface = mix(baseBg, carbonSurface, domeShade * 0.42 * p06Protection);
  surface += microGrain * mix(0.15, 0.6, p06Protection);

  float rimBand = lightFacing * smoothstep(0.05, 0.28, slope) * activeMask;
  float brassMix = clamp((rimBand * 0.62 + spec * activeMask * 0.95) * p06Protection, 0.0, 0.82);
  vec3 brassTone = mix(brass, brassFocus, clamp(spec * 1.4, 0.0, 1.0));

  vec3 finalColor = mix(surface, brassTone, brassMix);
  outColor = vec4(finalColor, 1.0);
}
`;
