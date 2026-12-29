// Optional rebuild. Pass the local YHMX checkout (with three and esbuild installed).
// Example: node build-array.mjs ../YHMX
import {createRequire} from "node:module";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
const project=dirname(fileURLToPath(import.meta.url));
if(!process.argv[2])throw new Error("Pass the path of the YHMX checkout.");
const upstream=resolve(process.argv[2]);
const {build}=createRequire(resolve(upstream,"package.json"))("esbuild");
await build({
  stdin:{contents:`
    export {observatory} from "./src/architecture/station.js";
    export {array} from "./src/architecture/array.js";
    export {landscape} from "./src/architecture/range.js";
    export {sunPath} from "./src/architecture/air.js";
    export {ambient} from "./src/architecture/ambient.js";
    export {rollerTurn} from "./src/architecture/yoke.js";
    export {DirectionalLight, HemisphereLight, Scene, Group, WebGLRenderer, WebGLRenderTarget, PerspectiveCamera,OrthographicCamera,
      DepthTexture, PlaneGeometry, Mesh, ShaderMaterial, Fog, PCFShadowMap, SRGBColorSpace, Color} from 'three';
  `,resolveDir:upstream},
  outfile:resolve(project,"highlands.js"),bundle:true,minify:true,format:"iife",globalName:"ArraySite",
  banner:{js:"/*! Summit observatory and radio array adapted from Yhmx6/YHMX (c) 2026 YHMX. Three.js (MIT). See assets/LICENSE-YHMX.txt & assets/LICENSE-three.txt. */"}
});