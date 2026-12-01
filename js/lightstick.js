/* =========================================================
   SUMMERAWARDS 2027 — страница лайтстика (lightstick.js)
   3D-модель на Three.js: BTS Lightstick (Army Bomb Ver.4)
   ========================================================= */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

(() => {
  'use strict';

  const hero      = document.getElementById('ls-hero');
  const stage     = document.getElementById('ls-stage');
  const gridCv    = document.getElementById('ls-grid');
  const statusEl  = document.getElementById('ls-status');
  const battery   = document.getElementById('ls-battery');
  const connect   = document.getElementById('ls-connect');
  const connText  = document.getElementById('ls-connect-text');
  const connHint  = document.getElementById('ls-connect-hint');
  const colorsEl  = document.getElementById('ls-colors');

  if (!stage) return;

  /* 1. Сцена, камера, рендерер */
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 3, 10);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.appendChild(renderer.domElement);

  // Окружение для отражений на стекле и металле
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  /* 2. Свет сцены */
  scene.add(new THREE.AmbientLight(0xffffff, 0.2));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(5, 10, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -2;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9D3BFF, 1.2);
  rimLight.position.set(-6, 4, -5);
  scene.add(rimLight);

  /* 3. Модели лайтстиков */
  const mk = (geo, mat, x = 0, y = 0, z = 0, p) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = true; p.add(m); return m;
  };
  const std = (c, r = 0.5, m = 0.1, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
  const glassMat = () => new THREE.MeshPhysicalMaterial({
    color: 0xdfe6ff, roughness: 0.04, transparent: true, opacity: 0.2, clearcoat: 1,
    clearcoatRoughness: 0.03, envMapIntensity: 1.6, depthWrite: false
  });
  function glassSphere(p, y, R, theta = Math.PI) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48, 0, Math.PI * 2, 0, theta), glassMat());
    m.position.y = y; m.renderOrder = 10; p.add(m); return m;
  }
  const cylZ = (r, h, mat, x, y, z, p, seg = 64) => {
    const m = mk(new THREE.CylinderGeometry(r, r, h, seg), mat, x, y, z, p); m.rotation.x = Math.PI / 2; return m;
  };
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    x.fillStyle = x.strokeStyle = '#fff'; draw(x, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  // Светящийся рисунок (emissiveMap + alphaMap)
  const decalMat = (tex, base) => new THREE.MeshStandardMaterial({
    color: base, roughness: 0.4, metalness: 0.4, emissive: new THREE.Color(0), emissiveMap: tex,
    alphaMap: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
  });
  // Круглая кнопка вровень с ручкой: кусок её цилиндрической поверхности, обрезанный по кругу (без ободка)
  const circleTex = canvasTex(128, 128, (c, w, h) => { c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2); c.fill(); });
  const embedBtn = (p, y, R, r, mat) => {
    const m = new THREE.MeshStandardMaterial({
      color: mat.color, roughness: mat.roughness, metalness: mat.metalness, alphaMap: circleTex,
      transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    const th = 2 * r / R;
    mk(new THREE.CylinderGeometry(R + 0.002, R + 0.002, 2 * r, 32, 1, true, -th / 2, th), m, 0, y, 0, p).castShadow = false;
  };
  const light = (p, x, y, z, c = 0xffffff) => { const l = new THREE.PointLight(c, 0, 6, 2); l.position.set(x, y, z); p.add(l); return l; };
  const metal = () => std(0x8d9096, 0.3, 0.9);

  /* --- BTS: Army Bomb Ver.4 --- */
  function buildBTS() {
  const group = new THREE.Group();

  // Размеры
  const SPHERE_Y = 4.2, SPHERE_R = 1.2;
  const PLATFORM_Y = 3.42;

  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.55, metalness: 0.3 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.3, metalness: 0.85 });

  const add = (geo, mat, x, y, z, parent = group) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  // --- 3.1. Ручка (чёрная, матовая, прямая) ---
  add(new THREE.CylinderGeometry(0.3, 0.3, 2.9, 48), blackMat, 0, 1.45, 0).receiveShadow = true;
  // Нижняя крышка (батарейный отсек)
  add(new THREE.CylinderGeometry(0.32, 0.32, 0.35, 48), darkMetalMat, 0, 0.18, 0);
  // Кольцо под чашей
  add(new THREE.CylinderGeometry(0.5, 0.36, 0.22, 48), darkMetalMat, 0, 3.0, 0);

  // --- 3.2. Чаша-основание под сферой ---
  add(new THREE.CylinderGeometry(0.93, 0.6, 0.32, 64), darkMetalMat, 0, 3.26, 0);

  // --- 3.3. Эмблема на ручке: нарисована на участке цилиндра, повторяющем изгиб ручки ---
  const HANDLE_R = 0.3;
  const EMB_W = 0.5, EMB_H = 0.7; // ширина по дуге и высота участка, в единицах сцены

  const embCanvas = document.createElement('canvas');
  embCanvas.width = 256;
  embCanvas.height = Math.round(256 * EMB_H / EMB_W);
  {
    const c = embCanvas.getContext('2d');
    const W = embCanvas.width, H = embCanvas.height;
    c.fillStyle = '#000';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = '#fff';
    c.lineWidth = 24;
    c.lineJoin = 'miter';
    const hw = 96, hh = 146, m = hh * 0.22, cx = W / 2, cy = H / 2;
    c.beginPath();
    [[-hw, hh - m], [0, hh], [hw, hh - m], [hw, -hh + m], [0, -hh], [-hw, -hh + m]]
      .forEach(([x, y], i) => i ? c.lineTo(cx + x, cy + y) : c.moveTo(cx + x, cy + y));
    c.closePath();
    c.moveTo(cx, cy - hh);
    c.lineTo(cx, cy + hh);
    c.stroke();
  }
  const embTex = new THREE.CanvasTexture(embCanvas);
  embTex.colorSpace = THREE.SRGBColorSpace;
  embTex.anisotropy = 8;

  const emblemMat = new THREE.MeshStandardMaterial({
    color: 0x3a3d45, roughness: 0.4, metalness: 0.5,
    emissive: new THREE.Color(0x000000), emissiveIntensity: 0,
    emissiveMap: embTex,
    alphaMap: embTex,
    transparent: true,
    alphaTest: 0.02,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
  });
  const embArc = EMB_W / HANDLE_R;
  const emblem = new THREE.Mesh(
    new THREE.CylinderGeometry(HANDLE_R + 0.002, HANDLE_R + 0.002, EMB_H, 64, 1, true, -embArc / 2, embArc),
    emblemMat
  );
  emblem.position.y = 2.3;
  emblem.renderOrder = 5;
  group.add(emblem);

  // --- 3.4. Стеклянная сфера ---
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xdfe6ff,
    metalness: 0,
    roughness: 0.04,
    transparent: true,
    opacity: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.6,
    depthWrite: false,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(SPHERE_R, 64, 64), orbMat);
  orb.position.y = SPHERE_Y;
  orb.renderOrder = 10;
  group.add(orb);

  // --- 3.5. Платформа внутри сферы с «часовыми» насечками ---
  const podiumMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f6, roughness: 0.45, metalness: 0.1, emissive: new THREE.Color(0x000000), emissiveIntensity: 0
  });
  const podiumGroup = new THREE.Group();
  podiumGroup.position.set(0, PLATFORM_Y, 0);
  group.add(podiumGroup);
  add(new THREE.CylinderGeometry(0.86, 0.86, 0.05, 64), podiumMat, 0, 0, 0, podiumGroup);

  const tickMat = new THREE.MeshStandardMaterial({ color: 0x30323a, roughness: 0.5, metalness: 0.4 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tick = add(new THREE.BoxGeometry(0.16, 0.012, 0.045), tickMat, Math.cos(a) * 0.73, 0.03, Math.sin(a) * 0.73, podiumGroup);
    tick.rotation.y = -a;
    tick.castShadow = false;
  }

  // --- 3.6. Логотип BTS: рамка + светящиеся панели ---
  const logoGroup = new THREE.Group();
  logoGroup.position.set(0, PLATFORM_Y + 0.045, 0);
  group.add(logoGroup);

  // Левая панель; правая — зеркальное отражение
  const LEFT = [[-0.64, 1.3], [-0.04, 1.0], [-0.04, 0], [-0.64, 0.3]];
  const mirror = (pts) => pts.map(([x, y]) => [-x, y]).reverse();

  function scaled(pts, k) {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  }
  function polyShape(pts) {
    const sh = new THREE.Shape();
    pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    sh.closePath();
    return sh;
  }
  // Рамка с вырезом под панель
  function frameShape(pts, k) {
    const sh = polyShape(pts);
    const hole = new THREE.Path();
    scaled(pts, k).reverse().forEach(([x, y], i) => i ? hole.lineTo(x, y) : hole.moveTo(x, y));
    hole.closePath();
    sh.holes.push(hole);
    return sh;
  }

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4a4e58, roughness: 0.3, metalness: 0.85 });
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0xe6e8f5, roughness: 0.35, metalness: 0.05, emissive: new THREE.Color(0x000000), emissiveIntensity: 0
  });

  [LEFT, mirror(LEFT)].forEach((pts) => {
    // Рамка (с отверстием) — панель целиком лежит внутри выреза и утоплена глубже
    const fg = new THREE.ExtrudeGeometry(frameShape(pts, 0.8), { depth: 0.16, bevelEnabled: false });
    fg.translate(0, 0, -0.08);
    add(fg, frameMat, 0, 0, 0, logoGroup);

    const pg = new THREE.ExtrudeGeometry(polyShape(scaled(pts, 0.81)), { depth: 0.12, bevelEnabled: false });
    pg.translate(0, 0, -0.06);
    add(pg, panelMat, 0, 0, 0, logoGroup).castShadow = false;
  });

  // Алиасы для логики подсветки
  const logoMat = panelMat;

  // --- 3.7. Источники света ---
  const logoLight = new THREE.PointLight(0xff2d95, 0, 8, 2);
  logoLight.position.set(0, 0.7, 0.5);
  logoGroup.add(logoLight);

  const podiumLight = new THREE.PointLight(0xff2d95, 0, 5, 2);
  podiumLight.position.set(0, 0.25, 0);
  podiumGroup.add(podiumLight);

  // --- 3.8. Кнопка на сфере (сверху справа, с красным светодиодом) ---
  const ANG = 0.75; // угол от вертикали, рад
  const topCapGroup = new THREE.Group();
  topCapGroup.position.set(
    Math.sin(ANG) * (SPHERE_R + 0.04),
    SPHERE_Y + Math.cos(ANG) * (SPHERE_R + 0.04),
    0
  );
  topCapGroup.rotation.z = -ANG; // ось цилиндра смотрит по радиусу сферы
  group.add(topCapGroup);

  const capMat = new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.3, metalness: 0.7 });
  add(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 48), capMat, 0, 0.08, 0, topCapGroup);
  // светлый ободок
  add(new THREE.TorusGeometry(0.3, 0.012, 8, 48), darkMetalMat, 0, 0.16, 0, topCapGroup).rotation.x = Math.PI / 2;

  const btnLedMat = new THREE.MeshStandardMaterial({
    color: 0xc00000, emissive: new THREE.Color(0xe00000), emissiveIntensity: 0.7, roughness: 0.25,
    toneMapped: false // иначе ACES сдвигает яркий красный в оранжевый
  });
  const btnLed = add(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 24), btnLedMat, 0.06, 0.17, 0, topCapGroup);
  btnLed.castShadow = false;

  return {
    group,
    glow: [[panelMat, 0.9, 0.25], [podiumMat, 0.7, 0.25], [emblemMat, 1.4, 0], [orbMat, 0.05, 0]],
    lights: [[logoLight, 4], [podiumLight, 2]]
  };
  }


  // Логотип aespa (белое на чёрном, как маска прозрачности)
  const AE_LOGO_RATIO = 0.3703;
  const AE_LOGO = 'data:image/png;base64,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';

  /* --- SEVENTEEN: Carat Bong --- */
  function buildSVT() {
    const g = new THREE.Group();
    const holo = new THREE.MeshPhysicalMaterial({ color: 0x9aa7b8, metalness: 1, roughness: 0.2, iridescence: 1, iridescenceIOR: 1.9, flatShading: true });
    // Ручка: цилиндр с ромбовым узором граней (вершины в шахматном порядке выдвинуты наружу)
    const RS = 16, hg = new THREE.CylinderGeometry(0.34, 0.34, 3, RS, 16, true), pos = hg.attributes.position;
    for (let n = 0; n < pos.count; n++) {
      const j = Math.floor(n / (RS + 1)), i = n % (RS + 1);
      if ((i + j) % 2 === 0) { pos.setX(n, pos.getX(n) * 1.13); pos.setZ(n, pos.getZ(n) * 1.13); }
    }
    hg.computeVertexNormals();
    mk(hg, holo, 0, 1.5, 0, g);
    mk(new THREE.CylinderGeometry(0.36, 0.36, 0.1, RS), holo, 0, 0.05, 0, g);
    // Верхняя часть: граненый конус-переход и кольцо с панелями под куполом
    mk(new THREE.CylinderGeometry(1.1, 0.4, 0.45, 24), holo, 0, 3.2, 0, g);
    mk(new THREE.CylinderGeometry(1.24, 1.12, 0.32, 24), holo, 0, 3.55, 0, g);
    mk(new THREE.TorusGeometry(1.2, 0.03, 8, 48), std(0xdfe3ea, 0.2, 1), 0, 3.71, 0, g).rotation.x = Math.PI / 2;
    const platMat = std(0xf2f2f6, 0.4, 0.1, { emissive: new THREE.Color(0) });
    mk(new THREE.CylinderGeometry(1.05, 1.05, 0.06, 48), platMat, 0, 3.74, 0, g);
    // Прозрачный алмаз
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8f4ff, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.35, flatShading: true,
      clearcoat: 1, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide
    });
    const edge = new THREE.LineBasicMaterial({ color: 0xd5deea });
    [[new THREE.CylinderGeometry(0.36, 0.62, 0.3, 8), 4.7, 0], [new THREE.ConeGeometry(0.62, 0.7, 8), 4.2, Math.PI]].forEach(([geo, y, rx]) => {
      const m = mk(geo, gemMat, 0, y, 0, g); m.rotation.x = rx; m.castShadow = false; m.renderOrder = 5;
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge));
    });
    glassSphere(g, 4.14, 1.2, Math.PI * 0.62); // больше полусферы
    const l = light(g, 0, 4.0, 0);
    return { group: g, glow: [[platMat, 1.2, 0.3]], lights: [[l, 5]] };
  }

  /* --- STRAY KIDS: Nachimbong --- */
  function buildSKZ() {
    const g = new THREE.Group(), white = std(0xf4f4f6, 0.45, 0.05);
    mk(new THREE.CylinderGeometry(0.42, 0.36, 3.2, 48), white, 0, 1.6, 0, g);
    mk(new THREE.CylinderGeometry(0.5, 0.42, 0.3, 48), white, 0, 3.15, 0, g);
    embedBtn(g, 2.85, 0.413, 0.13, std(0xffffff, 0.3, 0)); // круглая кнопка сверху ножки
    // Наклонённая панель — не светится
    mk(new THREE.CylinderGeometry(1.35, 1.35, 0.14, 64), white, 0, 3.3, 0, g).rotation.set(0.14, 0, -0.06);
    // Ровная панель стоит прямо на скошенной (нижняя часть утоплена в неё)
    const plateMat = std(0xf4f4f6, 0.45, 0.05, { emissive: new THREE.Color(0) });
    // материалы цилиндра: [боковина, верхняя грань, низ] — светится только верхняя грань
    mk(new THREE.CylinderGeometry(0.86, 0.86, 0.38, 64), [white, plateMat, white], 0, 3.51, 0, g);
    glassSphere(g, 4.4, 1.1, Math.PI * 0.72); // округлая, больше полусферы; край по краю панели
    mk(new THREE.TorusGeometry(0.58, 0.12, 24, 64), std(0xd01020, 0.35, 0.1), 0, 4.42, 0, g);
    cylZ(0.5, 0.12, std(0x0b0b0d, 0.4, 0.3), 0, 4.42, -0.02, g, 48);
    const s = new THREE.Shape();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 0.11 : (i % 4 === 0 ? 0.5 : 0.32), a = i * Math.PI / 8;
      i ? s.lineTo(Math.sin(a) * r, Math.cos(a) * r) : s.moveTo(0, r);
    }
    mk(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelSize: 0.015, bevelThickness: 0.025, bevelSegments: 2 }), std(0xe0e0e6, 0.2, 1), 0, 4.42, 0.06, g);
    const l = light(g, 0, 3.95, 0.5);
    return { group: g, glow: [[plateMat, 1.1, 0.35]], lights: [[l, 4]] };
  }

  /* --- BLACKPINK: Hammer Bong --- */
  function buildBP() {
    const g = new THREE.Group(), black = std(0x0d0d10, 0.6, 0.1); // матовый: без бликов-«точек»
    const pts = [[0.01, 0], [0.55, 0], [0.5, 0.15], [0.3, 0.55], [0.23, 1.2], [0.21, 3.1], [0.27, 3.6], [0.46, 4.0], [0.56, 4.35], [0.52, 4.7], [0.32, 5.0], [0.01, 5.1]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    mk(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(120), 48), black, 0, 0, 0, g);
    // Розовый выступ и маленькая круглая кнопка под ним — одного цвета
    const pinkMat = std(0xff7fa5, 0.3, 0.5);
    mk(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 32), pinkMat, 0, 3.25, 0, g);
    embedBtn(g, 2.95, 0.212, 0.07, pinkMat);
    const hs = new THREE.Shape();
    hs.moveTo(0, -0.7); hs.bezierCurveTo(-0.2, -0.5, -0.85, -0.15, -0.85, 0.3);
    hs.bezierCurveTo(-0.85, 0.75, -0.2, 0.85, 0, 0.45); hs.bezierCurveTo(0.2, 0.85, 0.85, 0.75, 0.85, 0.3);
    hs.bezierCurveTo(0.85, -0.15, 0.2, -0.5, 0, -0.7);
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
    hg.center();
    const pink = std(0xff9cb8, 0.6, 0.05, { emissive: new THREE.Color(0) });
    [-1, 1].forEach(sd => [0, 1, 2].forEach(i => {
      const h = mk(hg, pink, sd * (0.72 + i * 0.2), 4.4, 0, g);
      h.rotation.y = sd * Math.PI / 2; h.scale.setScalar(0.8 + i * 0.1);
    }));
    return { group: g, glow: [[pink, 0.9, 0.4]], lights: [] };
  }

  /* --- TWICE: Candy Bong --- */
  function buildTW() {
    const g = new THREE.Group(), silver = std(0xb8bcc4, 0.3, 0.9);
    mk(new THREE.CylinderGeometry(0.36, 0.3, 3.1, 48), silver, 0, 1.55, 0, g);
    mk(new THREE.CylinderGeometry(0.5, 0.36, 0.6, 48), silver, 0, 3.4, 0, g); // верх шеи = низ головы (3.7)
    const Y = 4.75, R = 1.05;
    const head = std(0xf4f4f6, 0.5, 0.05, { emissive: new THREE.Color(0) });
    cylZ(R, 0.55, head, 0, Y, 0, g);
    cylZ(0.8, 0.2, std(0x0a0a0c, 0.35, 0.3), 0, Y, 0.3, g);
    [0.68, 0.46].forEach(r => mk(new THREE.TorusGeometry(r, 0.03, 8, 64), std(0x2a2b30, 0.4, 0.5), 0, Y, 0.4, g));
    const tex = canvasTex(256, 200, (c, w, h) => {
      c.font = 'italic 900 170px "Brush Script MT", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TW', w / 2, h / 2);
    });
    const logo = decalMat(tex, 0x8a8d95);
    mk(new THREE.PlaneGeometry(0.82, 0.64), logo, 0, Y, 0.42, g).castShadow = false;
    const l = light(g, 0, Y, 0.9);
    return { group: g, glow: [[head, 0.8, 0.4], [logo, 1.5, 0]], lights: [[l, 3]] };
  }

  /* --- aespa --- */
  function buildAE() {
    const g = new THREE.Group(), body = std(0xe6e8ec, 0.4, 0.05);
    mk(new THREE.CylinderGeometry(0.42, 0.3, 3.1, 48), body, 0, 1.55, 0, g);
    embedBtn(g, 2.3, 0.39, 0.13, std(0xf8f8fa, 0.3, 0.2)); // кнопка встроена в ручку
    mk(new THREE.CylinderGeometry(0.98, 0.55, 0.55, 64), body, 0, 3.3, 0, g);
    mk(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 48), std(0xc9ccd2, 0.7, 0.2), 0, 3.6, 0, g);
    const disc = std(0xeeeeff, 0.4, 0.1, { emissive: new THREE.Color(0) });
    mk(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 32), disc, 0, 3.68, 0, g);
    glassSphere(g, 4.55, 1.25);
    // Логотип из картинки: стеклянные буквы (маска прозрачности), при подключении светятся
    const tex = new THREE.TextureLoader().load(AE_LOGO);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const logo = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2,
      transparent: true, opacity: 0.38, alphaMap: tex, alphaTest: 0.02, depthWrite: false,
      emissive: new THREE.Color(0), emissiveMap: tex, side: THREE.FrontSide
    });
    const pg = new THREE.PlaneGeometry(2.0, 2.0 * AE_LOGO_RATIO);
    const front = mk(pg, logo, 0, 4.5, 0.001, g), back = mk(pg, logo, 0, 4.5, -0.001, g);
    back.rotation.y = Math.PI; // читается и сзади
    [front, back].forEach(m => { m.castShadow = false; m.renderOrder = 9; });
    const l = light(g, 0, 4.5, 0.6);
    return { group: g, glow: [[logo, 1.6, 0], [disc, 1, 0.3]], lights: [[l, 4]] };
  }

  /* --- NEWJEANS: голова-кролик (светится только голова) --- */
  function buildNJ() {
    const g = new THREE.Group(), white = std(0xf6f6f8, 0.45, 0);
    const headMat = std(0xf6f6f8, 0.45, 0, { emissive: new THREE.Color(0) });
    mk(new THREE.CylinderGeometry(0.3, 0.3, 3.1, 48), white, 0, 1.55, 0, g);
    mk(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 48), std(0xd8dade, 0.5, 0.2), 0, 0.12, 0, g);
    embedBtn(g, 2.75, 0.3, 0.1, std(0xffffff, 0.3, 0)); // круглая кнопка сверху ножки
    mk(new THREE.SphereGeometry(1, 48, 32), headMat, 0, 4.0, 0, g).scale.set(1.25, 1, 0.75);
    const eye = std(0x08080a, 0.3);
    [-1, 1].forEach(s => {
      mk(new THREE.CapsuleGeometry(0.42, 0.55, 8, 24), headMat, s * 0.68, 4.85, 0, g).scale.z = 0.8;
      [0.7, -0.7].forEach(z => mk(new THREE.SphereGeometry(0.16, 24, 16), eye, s * 0.55, 4.1, z, g).scale.z = 0.5);
    });
    return { group: g, glow: [[headMat, 0.55, 0.45]], lights: [] };
  }

  /* --- ENHYPEN --- */
  function buildEN() {
    const g = new THREE.Group(), sil = metal(), dark = std(0x26272b, 0.6, 0.4);
    mk(new THREE.CylinderGeometry(0.38, 0.38, 3.1, 48), sil, 0, 1.55, 0, g);
    // Углубления (канавки) внизу вместо чёрного выступа
    const groove = std(0x1c1d21, 0.7, 0.3);
    [0.1, 0.62].forEach(y => mk(new THREE.TorusGeometry(0.38, 0.016, 8, 48), groove, 0, y, 0, g).rotation.x = Math.PI / 2);
    // Кнопки вровень с поверхностью ручки
    const btn = std(0x1c1d21, 0.7, 0.3, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    [2.58, 2.22].forEach(y => { mk(new THREE.CylinderGeometry(0.383, 0.383, 0.32, 24, 1, true, -0.35, 0.7), btn, 0, y, 0, g).castShadow = false; });
    mk(new THREE.CylinderGeometry(0.95, 0.95, 0.8, 64), sil, 0, 3.5, 0, g);
    const tex = canvasTex(512, 100, (c, w, h) => {
      c.font = '900 80px Arial Black, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ENHYPEN', w / 2, h / 2);
    });
    const tm = new THREE.MeshStandardMaterial({ color: 0x2c2d31, alphaMap: tex, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2 });
    mk(new THREE.CylinderGeometry(0.955, 0.955, 0.3, 48, 1, true, -0.95, 1.9), tm, 0, 3.5, 0, g).castShadow = false;
    glassSphere(g, 4.8, 1.15);
    mk(new THREE.CylinderGeometry(0.55, 0.55, 0.2, 48), sil, 0, 5.92, 0, g);
    const tube = std(0xf0f0f4, 0.4, 0, { emissive: new THREE.Color(0) });
    mk(new THREE.CylinderGeometry(0.3, 0.3, 1.9, 32), tube, 0, 4.95, 0, g);
    mk(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 32), sil, 0, 3.98, 0, g);
    const l = light(g, 0, 4.9, 0.9);
    return { group: g, glow: [[tube, 1.3, 0.3]], lights: [[l, 5]] };
  }

  // Теневая плоскость
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.4 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* 4. OrbitControls */
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.5;
  controls.target.set(0, 2.7, 0);
  controls.minDistance = 4;
  controls.maxDistance = 14;
  controls.minPolarAngle = Math.PI * 0.2;
  controls.maxPolarAngle = Math.PI * 0.8;
  controls.enablePan = false;

  /* 5. Группы, подключение, цвет */
  const GROUPS = {
    bts:      { name: 'BTS',        model: 'ARMY BOMB',      color: '#9D3BFF', build: buildBTS },
    seventeen:{ name: 'SEVENTEEN',  model: 'CARAT BONG', color: '#7FA8FF', build: buildSVT },
    skz:      { name: 'STRAY KIDS', model: 'NACHIMBONG', color: '#FF2D3B', build: buildSKZ },
    blackpink:{ name: 'BLACKPINK',  model: 'HAMMER BONG',color: '#FF2D95', build: buildBP },
    twice:    { name: 'TWICE',      model: 'CANDY BONG', color: '#FFE02D', build: buildTW },
    aespa:    { name: 'AESPA',      model: 'SYNK',       color: '#2DFFB0', build: buildAE },
    newjeans: { name: 'NEWJEANS',   model: 'BUNNY',      color: '#2DE8FF', build: buildNJ },
    enhypen:  { name: 'ENHYPEN',    model: 'LIGHT STICK',color: '#FF8A2D', build: buildEN }
  };
  const $ = (id) => document.getElementById(id);
  const groupsEl = $('ls-groups');
  let cur = null;
  let connected = false;
  let pulseT = 0;
  const currentColor = new THREE.Color('#9D3BFF');

  function setColor(hex) {
    currentColor.set(hex);
    document.documentElement.style.setProperty('--ls-color', hex);
    colorsEl?.querySelectorAll('.ls-color').forEach(b =>
      b.classList.toggle('is-active', b.dataset.color.toLowerCase() === hex.toLowerCase()));
    apply();
  }

  // Применить состояние (вкл/выкл + цвет) ко всем светящимся частям текущей модели
  function apply(k = 1) {
    if (!cur) return;
    cur.glow.forEach(([m, b, t]) => {
      if (connected) {
        m.emissive.copy(currentColor);
        m.emissiveIntensity = b * k;
        if (t) m.color.copy(currentColor).multiplyScalar(t);
      } else {
        m.emissive.setHex(0x000000);
        m.emissiveIntensity = 0;
        m.color.copy(m.userData.c0);
      }
    });
    cur.lights.forEach(([l, b]) => { l.color.copy(currentColor); l.intensity = connected ? b * k : 0; });
  }

  function showGroup(id) {
    const d = GROUPS[id];
    if (!d) return;
    if (cur) scene.remove(cur.group);
    if (!d.m) {
      d.m = d.build();
      d.m.glow.forEach(([m]) => { m.userData.c0 = m.color.clone(); });
    }
    cur = d.m;
    scene.add(cur.group);
    groupsEl?.querySelectorAll('.ls-group').forEach(b => {
      const on = b.dataset.group === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    if ($('ls-group-label')) $('ls-group-label').textContent = d.name;
    if ($('ls-model-label')) $('ls-model-label').textContent = d.model;
    if ($('ls-device')) $('ls-device').textContent = 'Device · ' + d.name + ' Official Lightstick';
    if ($('ls-model')) $('ls-model').textContent = 'Model / ' + d.model + ' · Signal 2.4 GHz';
    setColor(d.color);
  }

  groupsEl?.addEventListener('click', (e) => {
    const b = e.target.closest('.ls-group');
    if (b) showGroup(b.dataset.group);
  });

  function setConnected(on) {
    connected = on;
    hero.classList.toggle('is-connected', on);
    if (statusEl) {
      statusEl.textContent = on ? 'Статус: подключён' : 'Статус: не подключён';
      statusEl.classList.toggle('label--pink', on);
    }
    if (battery) battery.textContent = on ? 'Battery 98%' : 'Battery 100%';
    if (connText) {
      connText.innerHTML = on
        ? 'Лайтстик подключён <span class="arrow">✓</span>'
        : 'Подключить лайтстик <span class="arrow">↗</span>';
    }
    if (connHint) connHint.textContent = on ? 'Синхронизация активна' : 'Готов к синхронизации';
    controls.autoRotateSpeed = on ? 2.5 : 1.5;
    apply();
    if (window.SA && typeof window.SA.toast === 'function') {
      window.SA.toast(on ? 'Лайтстик подключён к шоу' : 'Соединение сброшено');
    }
  }

  connect?.addEventListener('click', () => {
    if (!connected) {
      if (connHint) connHint.textContent = 'Поиск сигнала…';
      setTimeout(() => setConnected(true), 600);
    } else {
      setConnected(false);
    }
  });

  colorsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('.ls-color');
    if (btn && btn.dataset.color) setColor(btn.dataset.color);
  });

  showGroup('bts');

  /* 7. Ресайз */
  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  setTimeout(resize, 60);

  /* 8. Анимация */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    pulseT += dt;

    if (connected) apply(1 + Math.sin(pulseT * 3.0) * 0.1);

    if (cur) cur.group.position.y = Math.sin(pulseT * 0.8) * 0.05;

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  /* 9. Фоновая сетка (canvas) */
  if (gridCv) {
    const ctx = gridCv.getContext('2d');
    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resizeGrid() {
      const r = gridCv.parentElement.getBoundingClientRect();
      w = r.width; h = r.height;
      gridCv.width = w * dpr;
      gridCv.height = h * dpr;
      gridCv.style.width = w + 'px';
      gridCv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeGrid();
    window.addEventListener('resize', resizeGrid);

    let t = 0;
    function drawGrid() {
      t += 0.006;
      ctx.clearRect(0, 0, w, h);

      const cols = 12, rows = 8;
      const cw = w / cols, ch = h / rows;

      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= cols; i++) {
        ctx.beginPath(); ctx.moveTo(i * cw, 0); ctx.lineTo(i * cw, h); ctx.stroke();
      }
      for (let j = 0; j <= rows; j++) {
        ctx.beginPath(); ctx.moveTo(0, j * ch); ctx.lineTo(w, j * ch); ctx.stroke();
      }

      const color = getComputedStyle(document.documentElement)
        .getPropertyValue('--ls-color').trim() || '#FF2D95';

      for (let i = 0; i <= cols; i++) {
        const y = (Math.sin(t + i * 0.7) * 0.5 + 0.5) * h;
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.3;
        ctx.arc(i * cw, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      const g = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.4, w * 0.4);
      g.addColorStop(0, connected ? hexToRgba(color, 0.08) : 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      requestAnimationFrame(drawGrid);
    }
    drawGrid();
  }

  function hexToRgba(hex, a) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    const n = parseInt(hex, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* 10. Reveal */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  }

  if (window.SA && typeof window.SA.toast === 'function') {
    setTimeout(() => window.SA.toast('Модель обновлена. Включи свет!'), 900);
  }
})();