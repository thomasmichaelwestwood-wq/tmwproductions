---
name: threejs
description: Build, embed and debug three.js 3D and WebGL/WebGPU scenes on a static HTML site with no build step. Use when a task mentions three.js, Three, WebGL, WebGPU, TSL, a 3D logo, a shader or particle background, a rotating object, GLTF/GLB models, or a 3D effect behind a headline, even if the library is not named.
license: MIT (three.js is MIT, copyright three.js authors)
---

# three.js

three.js is a JavaScript 3D library with WebGL and WebGPU renderers. Release this skill was written against: **r188 (npm `three@0.188.0`)**. Check the current release before installing and pin whatever version you test.

Official docs for AI tools, read these before using an API you are not sure of:
- https://threejs.org/docs/llms.txt (index)
- https://threejs.org/docs/llms-full.txt (full inline docs, including TSL)
- Examples: https://threejs.org/examples/ and Manual: https://threejs.org/manual/

Never invent a class, option or addon path. If you cannot reach the docs, say what you could not verify.

## Decide first: does this need 3D?

A 3D scene costs download size, GPU time and battery, mostly on phones. Use it when the depth or motion explains something (an object people should turn, light that leads the eye to a headline). If a CSS gradient, an image or a short video does the same job, use that. Ask what someone should remember after five seconds, then design toward that.

## Loading on a site without a bundler

Use an import map with a pinned version. Keep `three` and `three/addons/` on the same version.

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/"
  }
}
</script>
<script type="module" src="js/scene.js"></script>
```

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
```

- The WebGPU build is `three/webgpu` and TSL is `three/tsl` (map them to `build/three.webgpu.js` and `build/three.tsl.js`). WebGPU renderer setup is async: `await renderer.init()` before the first render. Default to `WebGLRenderer` unless the task needs WebGPU or TSL.
- To self-host instead of a CDN, copy the files you use into the repo (for example `js/vendor/three/`) with the MIT licence, and point the import map there.
- On a project with npm and a bundler, `npm i three` and import the same specifiers.
- Never copy three.js's own repo files (its `package.json`, lockfile, eslint or vitest config) into a project. They configure the library's development, not your site.

## Minimal scene inside a section

The section owns the canvas. Never `position: fixed` a 3D background.

```js
import * as THREE from 'three';

const host = document.querySelector('.hero-3d');          // position: relative; the canvas fills it
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
host.appendChild(renderer.domElement);
renderer.domElement.setAttribute('aria-hidden', 'true');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
camera.position.set(0, 0, 6);

function resize() {
  const { width, height } = host.getBoundingClientRect();
  renderer.setSize(width, height, false);   // false: CSS controls the canvas size
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);

renderer.setAnimationLoop((time) => {
  if (!visible) return;
  if (!reduce.matches) { /* update objects from time (ms) */ }
  renderer.render(scene, camera);
});
```

CSS: `.hero-3d { position: relative; isolation: isolate; } .hero-3d canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }`. Keep text in normal HTML above the canvas, never drawn into the scene.

## Rules that prevent most bugs

- **One loop.** Use `renderer.setAnimationLoop`. Do not also run your own `requestAnimationFrame` render.
- **Pixel ratio.** Cap at 2 (1 for heavy shaders). Doubling the ratio quadruples the pixels shaded.
- **Colour.** Renderer output is sRGB by default. Set `texture.colorSpace = THREE.SRGBColorSpace` on colour textures (not on normal, roughness or data maps). Brand hex values go straight into `new THREE.Color('#722E80')`.
- **Resize from the host element**, not the window, and pass `false` to `setSize` so CSS keeps control.
- **Pause when hidden.** Skip rendering off screen and when the tab is hidden. Render one still frame for reduced motion instead of animating.
- **Clean up.** On teardown call `renderer.setAnimationLoop(null)`, `dispose()` geometries, materials, textures and the renderer, disconnect observers, and remove the canvas.
- **Fallback.** If WebGL is unavailable or the context is lost (`webglcontextlost`), leave a CSS gradient or image in place. The page must read and work with no canvas at all.
- **Models.** Prefer compressed GLB (Draco or Meshopt, KTX2 textures). Load with `GLTFLoader` and the matching decoder from `three/addons/`. Reserve the space so nothing shifts when it arrives.
- **Lights and materials.** `MeshStandardMaterial` needs light; use an `AmbientLight` plus a `DirectionalLight`, or an environment map. `MeshBasicMaterial` ignores lights. A black object usually means no light or a missing environment.
- **Performance.** Reuse geometries and materials, use `InstancedMesh` for many copies, keep draw calls low, and avoid creating objects inside the loop. Check `renderer.info` while tuning.
- **Scroll.** Read scroll position, do not write layout in the loop. If Lenis is on the page, follow the Lenis skill and render after Lenis updates.

## Verify

- Open the page on a phone-sized viewport and desktop. Check first paint (before the module loads), a moving frame, and the settled frame.
- Turn on reduced motion and confirm a still frame. Block WebGL (or force context loss) and confirm the fallback.
- Watch the console for errors and warnings. Check the network tab for the three.js and model download sizes.
- Report what you rendered and saw, what you only read in code, and what you could not test.

## TMW Productions notes

The site is static HTML on Netlify with no bundler, so use the import map route and keep scenes in `js/`. Use the brand colours (Purple Clarity `#722E80`, Purple Mist `#BA8DBD`, the dark canvas `#0d0014`) and keep effects calm and confident. No glow-for-its-own-sake, no autoplaying sound, and nothing that delays the headline or the "Check your date" action. Test on a 390px-wide phone first.
