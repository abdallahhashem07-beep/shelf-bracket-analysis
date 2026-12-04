import { readAndValidateInputs } from './controls.js';
import { calculateLoads } from './calculations.js';
import { calculateStresses } from './stress.js';
import { BracketViewer } from './model.js';
import { updateUIResults } from './visualization.js';

const viewer = new BracketViewer('canvas-container');
viewer.loadBracketGLB('models/shelf_bracket.glb');

function runAnalysis() {
  const params = readAndValidateInputs();
  if (!params) return;

  const loads = calculateLoads(params);
  const stresses = calculateStresses(params, loads);

  const showVectors = document.getElementById('toggle-vectors').checked;

  updateUIResults(params, loads, stresses);
  viewer.updateBracketGeometry(params);
  viewer.updateMarkers(params, showVectors);
}

const inputIds = [
  'force-input',
  'pos-input',
  'thickness-input',
  'toggle-vectors'
];

inputIds.forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener('input', runAnalysis);
  el.addEventListener('change', runAnalysis);
});

document.getElementById('btn-reset-cam').addEventListener('click', () => {
  viewer.resetCamera();
});

document.getElementById('btn-case1').addEventListener('click', () => {
  document.getElementById('force-input').value = 95.6;
  document.getElementById('pos-input').value = 130;
  document.getElementById('thickness-input').value = 4;
  runAnalysis();
});

document.getElementById('btn-case2').addEventListener('click', () => {
  document.getElementById('force-input').value = 50;
  document.getElementById('pos-input').value = 80;
  document.getElementById('thickness-input').value = 4;
  runAnalysis();
});

runAnalysis();