"use client";

import * as React from "react";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";

// Ported from the Framer Marketplace "Floating Animation" component's own
// source (framerusercontent.com/modules/A3bu6ZFgbc7Mg8VXV5kQ/.../
// Floating_Animation.js, supplied directly) — an aurora-style glowing wave
// built from 2D simplex noise and a 3-stop colour ramp, same math, same
// uniforms (uTime/uAmplitude/uColorStops/uResolution/uBlend). The original
// renders through `ogl` (a WebGL2-only micro-framework) with its own
// full-screen triangle and #version 300 es shaders; this project already
// has three.js for exactly this kind of ported shader (see
// VideoPerlinReveal), so this reuses that rather than adding a second WebGL
// library for one component — same noise function and colour-ramp logic,
// just three's own full-screen plane/camera setup and classic
// (gl_FragColor) shader syntax instead of GLSL3's `in`/`out`.
const vertexShader = `
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  uniform float uTime;
  uniform float uAmplitude;
  uniform vec3 uColorStops[3];
  uniform vec2 uResolution;
  uniform float uBlend;

  vec3 permute(vec3 x) {
    return mod(((x * 34.0) + 1.0) * x, 289.0);
  }

  float snoise(vec2 v) {
    const vec4 C = vec4(
        0.211324865405187, 0.366025403784439,
        -0.577350269189626, 0.024390243902439
    );
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);

    vec3 p = permute(
        permute(i.y + vec3(0.0, i1.y, 1.0))
      + i.x + vec3(0.0, i1.x, 1.0)
    );

    vec3 m = max(
        0.5 - vec3(
            dot(x0, x0),
            dot(x12.xy, x12.xy),
            dot(x12.zw, x12.zw)
        ),
        0.0
    );
    m = m * m;
    m = m * m;

    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  struct ColorStop {
    vec3 color;
    float position;
  };

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;

    ColorStop colors[3];
    colors[0] = ColorStop(uColorStops[0], 0.0);
    colors[1] = ColorStop(uColorStops[1], 0.5);
    colors[2] = ColorStop(uColorStops[2], 1.0);

    int index = 0;
    for (int i = 0; i < 2; i++) {
      ColorStop currentColor = colors[i];
      bool isInBetween = currentColor.position <= uv.x;
      index = int(mix(float(index), float(i), float(isInBetween)));
    }
    ColorStop currentColor = colors[index];
    ColorStop nextColor = colors[index + 1];
    float range = nextColor.position - currentColor.position;
    float lerpFactor = (uv.x - currentColor.position) / range;
    vec3 rampColor = mix(currentColor.color, nextColor.color, lerpFactor);

    float height = snoise(vec2(uv.x * 2.0 + uTime * 0.1, uTime * 0.25)) * 0.5 * uAmplitude;
    height = exp(height);
    height = (uv.y * 2.0 - height + 0.2);
    float intensity = 0.6 * height;

    float midPoint = 0.20;
    float animationAlpha = smoothstep(midPoint - uBlend * 0.5, midPoint + uBlend * 0.5, intensity);

    gl_FragColor = vec4(rampColor * animationAlpha, animationAlpha);
  }
`;

// The site's own pink pill gradient (.hero-donate-link in globals.css),
// reused here so this reads as the same brand pink, not a new one.
const DEFAULT_COLOR_STOPS: [string, string, string] = ["#ff5a96", "#ff2d78", "#ff0052"];

export default function FloatingAnimation({
  colorStops = DEFAULT_COLOR_STOPS,
  amplitude = 1,
  blend = 0.5,
  speed = 1,
  height = "100%",
  className = "",
}: {
  colorStops?: [string, string, string];
  amplitude?: number;
  blend?: number;
  speed?: number;
  height?: string;
  className?: string;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || reduceMotion) return;

    let destroyed = false;
    let rafId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.001, 1000);
    camera.position.z = 2;

    const uniforms = {
      uTime: { value: 0 },
      uAmplitude: { value: amplitude },
      uColorStops: { value: colorStops.map((c) => new THREE.Color(c)) },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uBlend: { value: blend },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
    });
    const geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    function handleResize() {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const fov = 50;
      const distance = camera.position.z;
      const vFov = (fov * Math.PI) / 180;
      const planeHeight = 2 * Math.tan(vFov / 2) * distance;
      const planeWidth = planeHeight * (w / h);
      mesh.scale.set(planeWidth, planeHeight, 1);
      uniforms.uResolution.value.set(w, h);
    }
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    handleResize();

    function animate() {
      rafId = requestAnimationFrame(animate);
      uniforms.uTime.value += 0.016 * speed;
      renderer.render(scene, camera);
    }

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (destroyed) return;
        if (entry.isIntersecting) {
          if (!rafId) rafId = requestAnimationFrame(animate);
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "200px 0px" },
    );
    visibilityObserver.observe(container);

    return () => {
      destroyed = true;
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(rafId);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [colorStops, amplitude, blend, speed, reduceMotion]);

  if (reduceMotion) return null;

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: "100%", height, overflow: "hidden" }}
      aria-hidden="true"
    />
  );
}
