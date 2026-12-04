import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class BracketViewer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe2e8f0);

    const width = this.container.clientWidth || 600;
    const height = this.container.clientHeight || 460;

    this.camera = new THREE.PerspectiveCamera(40, width / height, 1, 2000);
    this.camera.position.set(160, 120, 240);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(60, 70, 10);

    this._setupLights();
    this._setupHelpers();

    this.bracketGroup = new THREE.Group();
    this.scene.add(this.bracketGroup);

    this.markersGroup = new THREE.Group();
    this.scene.add(this.markersGroup);

    this.glbModel = null;
    this.currentThickness = null;

    window.addEventListener('resize', () => this._onResize());
    this._animate();
  }

  _setupLights() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambient);

    const dir1 = new THREE.DirectionalLight(0xffffff, 0.95);
    dir1.position.set(150, 250, 200);
    this.scene.add(dir1);

    const dir2 = new THREE.DirectionalLight(0xffffff, 0.5);
    dir2.position.set(-150, -100, -150);
    this.scene.add(dir2);
  }

  _setupHelpers() {
    const wallGeo = new THREE.PlaneGeometry(60, 180);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.rotation.y = Math.PI / 2;
    wallMesh.position.set(-0.5, 67.5, 10);
    this.scene.add(wallMesh);

    const axes = new THREE.AxesHelper(30);
    this.scene.add(axes);
  }

  _createGreySteelMaterial() {
    return new THREE.MeshStandardMaterial({
      color: 0x7c858e,
      metalness: 0.55,
      roughness: 0.38
    });
  }

  loadBracketGLB(url = 'models/shelf_bracket.glb') {
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        const model = gltf.scene;

        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);

        if (size.x < 1 && size.y < 1) {
          model.scale.set(1000, 1000, 1000);
        }

        const steelMat = this._createGreySteelMaterial();
        model.traverse((child) => {
          if (child.isMesh) {
            child.material = steelMat;
          }
        });

        this.glbModel = model;
        this.bracketGroup.clear();
        this.bracketGroup.add(model);
        this.currentThickness = 4;
      },
      undefined,
      () => {
        this._buildFallbackGeometry();
      }
    );
  }

  updateBracketGeometry(params) {
    const t = params.thickness;
    if (this.currentThickness === t) return;
    this.currentThickness = t;

    this.bracketGroup.clear();

    if (t === 4 && this.glbModel) {
      this.bracketGroup.add(this.glbModel);
      return;
    }

    const steelMat = this._createGreySteelMaterial();

    const H = params.plateHeight;
    const L = params.armLength;
    const b = params.width;
    const R = params.filletRadius;
    const rOut = t + R;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(t, 0);
    shape.lineTo(t, H - rOut);
    shape.absarc(rOut, H - rOut, R, Math.PI, Math.PI / 2, true);
    shape.lineTo(L, H - t);
    shape.lineTo(L, H);
    shape.lineTo(rOut, H);
    shape.absarc(rOut, H - rOut, rOut, Math.PI / 2, Math.PI, false);
    shape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: b,
      bevelEnabled: false,
      curveSegments: 24
    });

    const mesh = new THREE.Mesh(extrudeGeo, steelMat);
    this.bracketGroup.add(mesh);
  }

  _buildFallbackGeometry() {
    this.updateBracketGeometry({
      thickness: 4,
      plateHeight: 135,
      armLength: 130,
      width: 20,
      filletRadius: 3
    });
  }

  updateMarkers(params, showVectors) {
    this.markersGroup.clear();
    if (!showVectors) return;

    // Downward Load Arrow at x = loadPos, y = 135, z = width/2
    const arrowOrigin = new THREE.Vector3(params.loadPos, params.plateHeight + 38, params.width / 2);
    const arrowDir = new THREE.Vector3(0, -1, 0);
    const arrowHelper = new THREE.ArrowHelper(arrowDir, arrowOrigin, 38, 0xdc2626, 10, 6);
    this.markersGroup.add(arrowHelper);

    // Two Ø6 mm Wall Mounting Screw Indicators at y = 35 mm and y = 115 mm
    [params.holeLowerY, params.holeLowerY + params.holeSpacingY].forEach((hy) => {
      const pinGeo = new THREE.CylinderGeometry(3, 3, params.thickness + 8, 16);
      const pinMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8 });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(params.thickness / 2, hy, params.width / 2);
      this.markersGroup.add(pin);
    });
  }

  resetCamera() {
    this.camera.position.set(160, 120, 240);
    this.controls.target.set(60, 70, 10);
    this.controls.update();
  }

  _onResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}