/* Entry point. Mounts the healthcare experience into #s2s-root (created if the host page has none). */
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import './app/styles.css';
import markup from './app/markup.html?raw';
import { startApp } from './app/hospital.js';
import { createRenderHooks } from './render/pipeline.js';

/* The scene was authored with explicit sRGB-to-linear colour conversion, so keep three's automatic management off. */
T.ColorManagement.enabled = false;
const THREE = Object.assign({}, T, { OrbitControls, RoomEnvironment, RoundedBoxGeometry });

let root = document.getElementById('s2s-root');
if (!root) { root = document.createElement('div'); root.id = 's2s-root'; document.body.appendChild(root); }
root.innerHTML = markup;
document.documentElement.classList.add('s2s');

startApp(THREE, createRenderHooks(THREE));
