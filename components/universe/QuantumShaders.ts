import * as THREE from "three";

export function createVolumetricConeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#38e8ff") },
      uAccent: { value: new THREE.Color("#8b7bff") },
      uIntensity: { value: 0.22 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform vec3 uAccent;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(abs(dot(normalize(vNormalView), viewDir)), 1.6);
        float vertical = smoothstep(0.0, 0.2, vUv.y) * pow(1.0 - vUv.y, 1.85);
        float scan = 0.88 + 0.12 * sin(vUv.y * 24.0 - uTime * 1.4);
        vec3 col = mix(uColor, uAccent, smoothstep(0.35, 1.0, vUv.y) * 0.45);
        float alpha = fresnel * vertical * scan * uIntensity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createTelemetryDiscMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#45ebff") },
      uOpacity: { value: 0.48 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float angle = atan(p.y, p.x);

        float outerRing = smoothstep(0.012, 0.0, abs(r - 0.94));
        float midRing = smoothstep(0.008, 0.0, abs(r - 0.72));
        float innerRing = smoothstep(0.006, 0.0, abs(r - 0.48));

        float ticks = step(0.92, cos((angle + uTime * 0.08) * 36.0)) *
                      smoothstep(0.76, 0.78, r) * (1.0 - smoothstep(0.84, 0.86, r));

        float majorTicks = step(0.97, cos((angle - uTime * 0.05) * 12.0)) *
                           smoothstep(0.56, 0.58, r) * (1.0 - smoothstep(0.68, 0.70, r));

        float sweepAngle = mod(angle - uTime * 0.55 + 6.2831853, 6.2831853);
        float sweep = smoothstep(1.1, 0.0, sweepAngle) * 0.32 *
                      smoothstep(0.28, 0.48, r) * (1.0 - smoothstep(0.92, 0.95, r));

        float mask = outerRing + midRing * 0.65 + innerRing * 0.5 + ticks * 0.75 + majorTicks * 0.9 + sweep;
        float alpha = clamp(mask, 0.0, 1.0) * uOpacity;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

export function createHorizonDomeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color("#02050a") },
      uMid: { value: new THREE.Color("#071324") },
      uHorizon: { value: new THREE.Color("#0c2036") },
      uBottom: { value: new THREE.Color("#03070c") },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = mix(uBottom, uHorizon, smoothstep(-0.25, 0.02, h));
        col = mix(col, uMid, smoothstep(0.02, 0.28, h));
        col = mix(col, uTop, smoothstep(0.28, 0.8, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
