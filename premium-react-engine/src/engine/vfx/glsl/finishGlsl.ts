/**
 * Acabamentos industriais por processo de fabricação (sem UV: tudo em espaço da válvula).
 * FINISH_ID: 0 neutro · 1 inox fundido CF8 · 2 inox usinado (torno) · 3 latão/bronze usinado
 *            4 alumínio fundido · 5 inox polido (haste, parafusos) · 6 bronze fundido usinado (castelo)
 * Variáveis prontas: fzN (ruído médio), fzF (ruído fino), vFPos, vFNrm.
 */
export const FINISH_ALBEDO_GLSL = /* glsl */ `
  float fnLathe = 0.0;
  #if FINISH_ID == 2 || FINISH_ID == 3 || FINISH_ID == 5 || FINISH_ID == 6
  {
    float rr = length(vFPos.xz);
    float face = smoothstep(0.55, 0.85, abs(vFNrm.y));
    float ph = mix(vFPos.y, rr, face) / 0.0009;
    float aa = 1.0 - smoothstep(0.18, 0.55, fwidth(ph));
    fnLathe = sin(ph * 6.2831853 + fzF.g * 2.5) * aa;
  }
  #endif
  #if FINISH_ID == 1
    diffuseColor.rgb *= 0.9 + 0.16 * fzN.r + 0.06 * (fzF.g - 0.5);
  #elif FINISH_ID == 2 || FINISH_ID == 5
    diffuseColor.rgb = max(diffuseColor.rgb, vec3(0.72)) * (0.98 + 0.02 * fnLathe + 0.05 * (fzN.r - 0.5));
  #elif FINISH_ID == 3 || FINISH_ID == 6
    diffuseColor.rgb *= mix(vec3(0.93, 0.96, 1.02), vec3(1.05, 1.0, 0.93), fzN.r);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.74, 0.8, 0.74), 0.1 * smoothstep(0.62, 0.92, fzN.r) * (1.0 - fzF.b));
    diffuseColor.rgb *= 0.99 + 0.015 * fnLathe;
  #elif FINISH_ID == 4
    diffuseColor.rgb *= 0.93 + 0.1 * fzF.g + 0.05 * fzN.r;
  #endif
`;

export const FINISH_ROUGH_GLSL = /* glsl */ `
  #if FINISH_ID == 1
    roughnessFactor = clamp(roughnessFactor * (0.78 + 0.5 * fzF.g) + 0.06 * fzN.r, 0.18, 0.75);
  #elif FINISH_ID == 2
    roughnessFactor = clamp(0.3 + 0.12 * fzF.g + 0.05 * fnLathe + 0.05 * fzN.r, 0.24, 0.5);
  #elif FINISH_ID == 3 || FINISH_ID == 6
    roughnessFactor = clamp(roughnessFactor * (0.8 + 0.4 * fzF.g) + 0.04 * fnLathe + 0.06 * smoothstep(0.6, 0.9, fzN.r), 0.14, 0.6);
  #elif FINISH_ID == 4
    roughnessFactor = clamp(0.36 + 0.22 * fzF.g + 0.08 * fzN.r, 0.3, 0.7);
  #elif FINISH_ID == 5
    roughnessFactor = clamp(roughnessFactor * (0.7 + 0.3 * fzF.g) + 0.025 * fnLathe, 0.07, 0.35);
  #endif
`;

export const FINISH_NORMAL_GLSL = /* glsl */ `
  #if FINISH_ID == 1
    normal = frostBump(normal, fzF.g * 0.7 + fzN.g * 0.3, 0.00034);
  #elif FINISH_ID == 2 || FINISH_ID == 5
    normal = frostBump(normal, fnLathe * 0.5 + fzF.g * 0.15, 0.00005);
  #elif FINISH_ID == 3 || FINISH_ID == 6
    normal = frostBump(normal, fnLathe * 0.35 + fzF.g * 0.3, 0.00006);
  #elif FINISH_ID == 4
    normal = frostBump(normal, fzF.g, 0.0003);
  #endif
`;
