import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function initFlowers({ container, isActive }) {
    let seed = 20261215;
    const rand = () => {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const rr = (a, b) => a + (b - a) * rand();
    const smooth = (a, b, x) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
    };
    const GOLDEN = 2.399963;

    function canvasTexture(w, h, draw, srgb = true) {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        draw(c.getContext('2d'), w, h);
        const tex = new THREE.CanvasTexture(c);
        if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        return tex;
    }

    const getSize = () => ({
        w: Math.max(container.clientWidth, 1),
        h: Math.max(container.clientHeight, 1)
    });
    let { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x140d11);
    scene.fog = new THREE.FogExp2(0x140d11, 0.03);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    const baseDirection = new THREE.Vector3(0, 2.9, 7.8).normalize();
    const baseDistance = Math.sqrt(2.9 * 2.9 + 7.8 * 7.8);
    const target = new THREE.Vector3(0, 1.35, 0);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.target.copy(target);
    controls.maxPolarAngle = Math.PI * 0.62;
    renderer.domElement.style.touchAction = 'pan-y';

    function fitCamera() {
        const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
        const needW = 2.5 / (Math.tan(halfFov) * camera.aspect);
        const needH = 2.45 / Math.tan(halfFov);
        const dist = Math.max(baseDistance, needW, needH);
        camera.position.copy(target).addScaledVector(baseDirection, dist);
        controls.minDistance = Math.min(4, dist * 0.6);
        controls.maxDistance = dist * 1.6;
    }
    fitCamera();

    scene.add(new THREE.HemisphereLight(0xffe6ee, 0x26181e, 0.55));

    const keyLight = new THREE.SpotLight(0xfff0e2, 150);
    keyLight.position.set(4.5, 8.5, 6);
    keyLight.angle = Math.PI / 4.2;
    keyLight.penumbra = 0.7;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(w < 700 ? 1024 : 2048, w < 700 ? 1024 : 2048);
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.camera.near = 3;
    keyLight.shadow.camera.far = 25;
    keyLight.target.position.set(0, 1.2, 0);
    scene.add(keyLight, keyLight.target);

    const rimLight = new THREE.PointLight(0xff7597, 30, 18);
    rimLight.position.set(-4.5, 4.5, -4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xffd6e0, 14, 15);
    fillLight.position.set(3.5, 2, -3.5);
    scene.add(fillLight);

    const FLOOR_Y = -1.15;
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200),
        new THREE.MeshStandardMaterial({ color: 0x170e13, roughness: 0.85, metalness: 0.05, envMapIntensity: 0.2 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    floor.receiveShadow = true;
    scene.add(floor);

    const haloTex = canvasTexture(256, 256, (g, W, H) => {
        const grd = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
        grd.addColorStop(0, 'rgba(255,120,150,0.55)');
        grd.addColorStop(0.5, 'rgba(160,40,70,0.18)');
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grd;
        g.fillRect(0, 0, W, H);
    });
    const halo = new THREE.Mesh(
        new THREE.CircleGeometry(4.2, 64),
        new THREE.MeshBasicMaterial({
            map: haloTex, transparent: true, opacity: 0.35,
            blending: THREE.AdditiveBlending, depthWrite: false, fog: false
        })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = FLOOR_Y + 0.01;
    scene.add(halo);

    const petalBump = canvasTexture(128, 256, (g, W, H) => {
        g.fillStyle = '#808080';
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 70; i++) {
            const x0 = rr(W * 0.35, W * 0.65);
            const x1 = W / 2 + (x0 - W / 2) * rr(2.0, 3.2);
            g.strokeStyle = `rgba(${rand() > 0.5 ? 175 : 85},${rand() > 0.5 ? 175 : 85},${rand() > 0.5 ? 175 : 85},0.35)`;
            g.lineWidth = rr(0.6, 1.8);
            g.beginPath();
            g.moveTo(x0, H);
            g.quadraticCurveTo((x0 + x1) / 2 + rr(-6, 6), H * 0.5, x1, 0);
            g.stroke();
        }
    }, false);

    const leafTex = canvasTexture(256, 512, (g, W, H) => {
        const grd = g.createLinearGradient(0, 0, W, 0);
        grd.addColorStop(0, '#173d20');
        grd.addColorStop(0.5, '#2d6a39');
        grd.addColorStop(1, '#173d20');
        g.fillStyle = grd;
        g.fillRect(0, 0, W, H);

        const vg = g.createLinearGradient(0, H, 0, 0);
        vg.addColorStop(0, 'rgba(120,150,60,0.35)');
        vg.addColorStop(0.6, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(0,0,0,0.25)');
        g.fillStyle = vg;
        g.fillRect(0, 0, W, H);

        g.lineCap = 'round';
        for (let y = H - 30; y > 40; y -= 26) {
            for (const s of [-1, 1]) {
                g.strokeStyle = 'rgba(150,205,140,0.45)';
                g.lineWidth = 2;
                g.beginPath();
                g.moveTo(W / 2, y);
                g.quadraticCurveTo(W / 2 + s * 60, y - 20, W / 2 + s * 112, y - 78);
                g.stroke();
            }
        }
        g.strokeStyle = 'rgba(170,220,160,0.75)';
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(W / 2, H);
        g.lineTo(W / 2, 0);
        g.stroke();
    });

    const kraftTex = canvasTexture(512, 512, (g, W, H) => {
        g.fillStyle = '#d6bb96';
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 5000; i++) {
            const l = rr(0, 1);
            g.fillStyle = `rgba(${l > 0.5 ? 235 : 170},${l > 0.5 ? 215 : 135},${l > 0.5 ? 180 : 95},${rr(0.05, 0.22)})`;
            g.fillRect(rr(0, W), rr(0, H), rr(1, 3), rr(1, 3));
        }
        for (let i = 0; i < 160; i++) {
            g.strokeStyle = `rgba(${rand() > 0.5 ? 255 : 90},${rand() > 0.5 ? 240 : 70},${rand() > 0.5 ? 210 : 40},0.07)`;
            g.lineWidth = rr(0.5, 1.4);
            g.beginPath();
            const x = rr(0, W), y = rr(0, H);
            g.moveTo(x, y);
            g.lineTo(x + rr(-50, 50), y + rr(-50, 50));
            g.stroke();
        }
    });
    kraftTex.wrapS = kraftTex.wrapT = THREE.RepeatWrapping;
    kraftTex.repeat.set(3, 1.5);

    const petalMat = new THREE.MeshPhysicalMaterial({
        vertexColors: true, roughness: 0.62, metalness: 0,
        sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xd04a68),
        bumpMap: petalBump, bumpScale: 0.6, side: THREE.DoubleSide, envMapIntensity: 0.4
    });
    const leafMat = new THREE.MeshStandardMaterial({
        map: leafTex, bumpMap: leafTex, bumpScale: 1.2,
        roughness: 0.42, metalness: 0.02, side: THREE.DoubleSide, envMapIntensity: 0.5
    });
    const sepalMat = new THREE.MeshStandardMaterial({ color: 0x2f6034, roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.4 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x2c5a31, roughness: 0.5, envMapIntensity: 0.4 });
    const thornMat = new THREE.MeshStandardMaterial({ color: 0x5a2a28, roughness: 0.6 });

    function makePetal({ k, curl, wave, cup }) {
        const geo = new THREE.PlaneGeometry(1, 1, 14, 20);
        const pos = geo.attributes.position;
        const shade = new Float32Array(pos.count);

        for (let i = 0; i < pos.count; i++) {
            const u = pos.getX(i) * 2;
            const v = pos.getY(i) + 0.5;
            const prof = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 1.5))), 0.4);
            const widthV = 0.08 + 0.92 * prof;
            const x = u * 0.5 * 1.2 * widthV;
            let y = v - 0.035 * Math.pow(v, 8) * Math.exp(-u * u * 9);
            let z = -k * x * x;
            z += cup * Math.sin(Math.PI * Math.min(1, v * 0.95)) * (1 - u * u * 0.8);
            z += curl * Math.pow(Math.max(0, v - 0.58) / 0.42, 2.2) * (0.55 + 0.45 * Math.abs(u));
            z += wave * Math.sin(u * 4.5 + v * 2) * Math.pow(v, 3);
            pos.setXYZ(i, x, y, z);
            shade[i] = (0.38 + 0.62 * smooth(0, 0.62, v)) * (1 + 0.14 * smooth(0.86, 1, v));
        }
        geo.computeVertexNormals();
        geo.userData.shade = shade;
        return geo;
    }

    const petalVariants = [
        makePetal({ k: 1.3, curl: 0.00, wave: 0.000, cup: 0.14 }),
        makePetal({ k: 1.1, curl: 0.08, wave: 0.008, cup: 0.12 }),
        makePetal({ k: 0.75, curl: 0.22, wave: 0.020, cup: 0.10 }),
        makePetal({ k: 0.5, curl: 0.40, wave: 0.035, cup: 0.08 })
    ];

    function makeLeafGeometry(len, wid, { serr = 0.07, fold = 0.22, arch = 0.3, taper = 0.7, segU = 8, segV = 40 } = {}) {
        const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const u = pos.getX(i) * 2;
            const v = pos.getY(i) + 0.5;
            let lw = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, taper))), 0.8);
            lw *= 1 + serr * (Math.abs(Math.sin(v * 40)) - 0.5);
            const x = u * 0.5 * wid * lw;
            const y = v * len;
            const z = Math.abs(u) * lw * fold * wid - arch * len * v * v;
            pos.setXYZ(i, x, y, z);
        }
        geo.computeVertexNormals();
        return geo;
    }

    const leafGeo = makeLeafGeometry(0.62, 0.34);
    const sepalGeo = makeLeafGeometry(0.34, 0.075, { serr: 0, fold: 0.1, arch: 0.18, taper: 1.05, segU: 2, segV: 10 });

    function leafCluster(scale = 1) {
        const g = new THREE.Group();
        const add = (yaw, tilt, s, ox, oy) => {
            const m = new THREE.Mesh(leafGeo, leafMat);
            m.rotation.set(tilt, yaw, 0, 'YXZ');
            m.position.set(ox, oy, 0);
            m.scale.setScalar(s * scale);
            m.castShadow = true;
            m.receiveShadow = true;
            g.add(m);
        };
        add(0, 1.05, 1.0, 0, 0.12 * scale);
        add(0.85, 1.2, 0.72, 0, 0.02);
        add(-0.85, 1.2, 0.72, 0, 0.02);
        return g;
    }

    function createRose(palette, scale, openness) {
        const rose = new THREE.Group();
        const cInner = new THREE.Color(palette.innerColor);
        const cOuter = new THREE.Color(palette.outerColor);
        const tmp = new THREE.Color();
        const N = 38;
        const geos = [];
        const mRy = new THREE.Matrix4(), mT = new THREE.Matrix4(), mRx = new THREE.Matrix4(), mRz = new THREE.Matrix4(), mS = new THREE.Matrix4();

        for (let i = 0; i < N; i++) {
            const t = i / (N - 1);
            const variant = t < 0.2 ? 0 : t < 0.45 ? 1 : t < 0.75 ? 2 : 3;
            const angle = i * GOLDEN + rr(-0.06, 0.06);
            const radius = 0.04 + 0.19 * Math.pow(t, 0.9);
            const tilt = (0.03 + 0.85 * Math.pow(t, 1.5)) * openness + rr(-0.04, 0.04);
            const size = 0.34 + 0.2 * Math.pow(t, 0.8);
            const y = 0.14 * Math.pow(1 - t, 1.5) - 0.03 * t;

            const geo = petalVariants[variant].clone();
            const shade = petalVariants[variant].userData.shade;
            tmp.copy(cInner).lerp(cOuter, Math.pow(t, 0.8));
            const jitter = rr(0.92, 1.08);
            const colors = new Float32Array(shade.length * 3);
            for (let j = 0; j < shade.length; j++) {
                const f = shade[j] * jitter;
                colors[j * 3] = tmp.r * f;
                colors[j * 3 + 1] = tmp.g * f;
                colors[j * 3 + 2] = tmp.b * f;
            }
            geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            mRy.makeRotationY(angle);
            mT.makeTranslation(0, y, radius);
            mRx.makeRotationX(tilt);
            mRz.makeRotationZ(rr(-0.06, 0.06));
            mS.makeScale(size * rr(0.94, 1.06), size, size);
            geo.applyMatrix4(new THREE.Matrix4().multiply(mRy).multiply(mT).multiply(mRx).multiply(mRz).multiply(mS));
            geos.push(geo);
        }

        const petals = new THREE.Mesh(mergeGeometries(geos), petalMat);
        petals.castShadow = true;
        petals.receiveShadow = true;
        rose.add(petals);

        const core = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 12), new THREE.MeshStandardMaterial({ color: palette.innerColor, roughness: 0.6 }));
        core.position.y = 0.2;
        rose.add(core);

        const receptacle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), sepalMat);
        receptacle.scale.set(1, 0.7, 1);
        receptacle.position.y = -0.07;
        rose.add(receptacle);

        for (let i = 0; i < 5; i++) {
            const sepal = new THREE.Mesh(sepalGeo, sepalMat);
            sepal.rotation.set(1.95 + rr(-0.15, 0.15), (i / 5) * Math.PI * 2 + rr(-0.2, 0.2), 0, 'YXZ');
            sepal.position.y = -0.06;
            sepal.castShadow = true;
            rose.add(sepal);
        }
        rose.scale.setScalar(scale);
        return rose;
    }

    const bouquet = new THREE.Group();
    scene.add(bouquet);

    const palettes = [
        { innerColor: 0x430311, outerColor: 0x9a0a26 },
        { innerColor: 0x560519, outerColor: 0xb2162f },
        { innerColor: 0x6e0b22, outerColor: 0xc92e4a },
        { innerColor: 0x7e1630, outerColor: 0xd8566f },
        { innerColor: 0x380210, outerColor: 0x84081f }
    ];

    const roseConfigs = [
        { r: 0, theta: 0, y: 2.66, scale: 0.97, open: 1.0 },
        ...Array.from({ length: 3 }, (_, i) => ({
            r: 0.66, theta: (i / 3) * Math.PI * 2 + 0.35,
            y: 2.44 + Math.sin(i * 2) * 0.05, scale: 0.9, open: 0.98
        })),
        ...Array.from({ length: 6 }, (_, i) => ({
            r: 1.2, theta: (i / 6) * Math.PI * 2,
            y: 2.12 + Math.cos(i * 3) * 0.07, scale: 0.88, open: 0.95
        }))
    ];

    const UP = new THREE.Vector3(0, 1, 0);
    const thornMatrices = [];
    const thornGeo = new THREE.ConeGeometry(0.016, 0.07, 5);
    thornGeo.translate(0, 0.035, 0);

    roseConfigs.forEach((cfg, idx) => {
        const palette = palettes[idx % palettes.length];
        const rose = createRose(palette, cfg.scale, cfg.open);
        const x = Math.cos(cfg.theta) * cfg.r;
        const z = Math.sin(cfg.theta) * cfg.r;
        const dir = new THREE.Vector3(x * 0.3 + rr(-0.05, 0.05), 1, z * 0.3 + rr(-0.05, 0.05)).normalize();
        rose.position.set(x, cfg.y, z);
        rose.quaternion.setFromUnitVectors(UP, dir);
        rose.rotateY(rr(0, 6.28));
        bouquet.add(rose);

        const base = new THREE.Vector3(x, cfg.y, z);
        const curve = new THREE.CatmullRomCurve3([
            base.clone().addScaledVector(dir, -0.08),
            base.clone().addScaledVector(dir, -0.55),
            new THREE.Vector3(x * 0.42, 1.25, z * 0.42),
            new THREE.Vector3(x * 0.07, 0.3, z * 0.07),
            new THREE.Vector3(-x * 0.15, -0.75, -z * 0.15)
        ]);
        const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.034, 8, false), stemMat);
        stem.castShadow = true;
        bouquet.add(stem);

        for (let k = 0; k < 5; k++) {
            const t = rr(0.06, 0.5);
            const p = curve.getPointAt(t);
            const tan = curve.getTangentAt(t);
            const perp = tan.clone().cross(new THREE.Vector3(rr(-1, 1), rr(-1, 1), rr(-1, 1))).normalize();
            const tdir = perp.clone().multiplyScalar(0.85).addScaledVector(tan, 0.5).normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(UP, tdir);
            thornMatrices.push(new THREE.Matrix4().compose(p.clone().addScaledVector(perp, 0.028), q, new THREE.Vector3(1, 1, 1)));
        }

        if ((idx > 0 && idx % 2 === 1) || idx >= 6) {
            const t = rr(0.2, 0.3);
            const p = curve.getPointAt(t);
            const cl = leafCluster(rr(0.95, 1.15));
            cl.position.copy(p);
            cl.rotation.y = Math.atan2(p.x, p.z) + rr(-0.5, 0.5);
            bouquet.add(cl);
        }
    });

    const thorns = new THREE.InstancedMesh(thornGeo, thornMat, thornMatrices.length);
    thornMatrices.forEach((m, i) => thorns.setMatrixAt(i, m));
    bouquet.add(thorns);

    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + rr(-0.15, 0.15);
        const rad = rr(1.3, 1.5);
        const cl = leafCluster(rr(1.1, 1.35));
        cl.position.set(Math.sin(a) * rad, rr(1.38, 1.55), Math.cos(a) * rad);
        cl.rotation.y = a;
        bouquet.add(cl);
    }

    const twigMat = new THREE.MeshStandardMaterial({ color: 0x6f8660, roughness: 0.7 });
    const flowerMatrices = [];
    const flowerColors = [];
    const flowerGeo = new THREE.SphereGeometry(0.03, 7, 6);

    function addTwig(from, to, radius) {
        const mid = from.clone().lerp(to, 0.5);
        mid.y += 0.05;
        const c = new THREE.CatmullRomCurve3([from, mid, to]);
        bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, radius, 4, false), twigMat));
    }

    const roseVolumes = roseConfigs.map(c => ({
        p: new THREE.Vector3(Math.cos(c.theta) * c.r, c.y + 0.2, Math.sin(c.theta) * c.r),
        r: 0.62 * c.scale
    }));
    const insideRose = (pt) => roseVolumes.some(v => v.p.distanceTo(pt) < v.r);

    function addFlowerCluster(p, n) {
        for (let i = 0; i < n; i++) {
            const pos = p.clone().add(new THREE.Vector3(rr(-0.07, 0.07), rr(-0.05, 0.07), rr(-0.07, 0.07)));
            if (insideRose(pos)) continue;
            const s = rr(0.7, 1.35);
            flowerMatrices.push(new THREE.Matrix4().compose(pos, new THREE.Quaternion(), new THREE.Vector3(s, s, s)));
            flowerColors.push(new THREE.Color().setHSL(rand() > 0.7 ? 0.97 : 0.95, rand() > 0.7 ? 0.6 : 0.25, rr(0.88, 0.96)));
        }
    }

    for (let k = 0; k < 22; k++) {
        const a = k * GOLDEN;
        const R = rr(0.85, 1.95);
        const Y = rr(2.3, 3.1) - Math.max(0, R - 1.5) * 0.7;
        const from = new THREE.Vector3(Math.cos(a) * 0.1, 1.2, Math.sin(a) * 0.1);
        const tip = new THREE.Vector3(Math.cos(a) * R, Y, Math.sin(a) * R);
        const ctrl = from.clone().lerp(tip, 0.55);
        ctrl.y += 0.35;
        const branch = new THREE.CatmullRomCurve3([from, ctrl, tip]);
        bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(branch, 24, 0.008, 4, false), twigMat));
        addFlowerCluster(tip, 6);
        for (let j = 0; j < 5; j++) {
            const t = rr(0.55, 0.95);
            const p = branch.getPointAt(t);
            const end = p.clone().add(new THREE.Vector3(rr(-0.28, 0.28), rr(0.12, 0.3), rr(-0.28, 0.28)));
            addTwig(p, end, 0.005);
            addFlowerCluster(end, 5);
        }
    }

    const flowers = new THREE.InstancedMesh(flowerGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, envMapIntensity: 0.6 }), flowerMatrices.length);
    flowerMatrices.forEach((m, i) => {
        flowers.setMatrixAt(i, m);
        flowers.setColorAt(i, flowerColors[i]);
    });
    flowers.castShadow = true;
    bouquet.add(flowers);

    const eucMatrices = [];
    const eucGeo = new THREE.CircleGeometry(0.075, 14);
    for (let k = 0; k < 8; k++) {
        const a = k * GOLDEN + 0.6;
        const R = rr(1.7, 2.3);
        const Y = rr(1.75, 2.55);
        const from = new THREE.Vector3(Math.cos(a) * 0.15, 1.15, Math.sin(a) * 0.15);
        const tip = new THREE.Vector3(Math.cos(a) * R, Y, Math.sin(a) * R);
        const ctrl = from.clone().lerp(tip, 0.5);
        ctrl.y += 0.7;
        const branch = new THREE.CatmullRomCurve3([from, ctrl, tip]);
        bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(branch, 24, 0.012, 5, false), twigMat));
        const nodes = 9;
        for (let n = 0; n < nodes; n++) {
            const t = 0.35 + (n / nodes) * 0.65;
            const p = branch.getPointAt(t);
            const tan = branch.getTangentAt(t);
            const sc = (0.6 + 0.6 * Math.sin(Math.PI * Math.min(1, t * 0.95))) * rr(0.8, 1.2);
            for (const side of [-1, 1]) {
                const side3 = new THREE.Vector3().crossVectors(tan, UP).normalize().multiplyScalar(side);
                const lp = p.clone().addScaledVector(side3, 0.1 * sc);
                const nrm = side3.clone().multiplyScalar(rr(0.3, 0.8)).addScaledVector(UP, rr(0.4, 0.9)).addScaledVector(tan, rr(-0.5, 0.5)).normalize();
                const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), nrm);
                eucMatrices.push(new THREE.Matrix4().compose(lp, q, new THREE.Vector3(sc, sc * 1.1, sc)));
            }
        }
    }

    const eucalyptus = new THREE.InstancedMesh(eucGeo, new THREE.MeshStandardMaterial({ color: 0x7ea592, roughness: 0.45, side: THREE.DoubleSide, envMapIntensity: 0.5 }), eucMatrices.length);
    eucMatrices.forEach((m, i) => eucalyptus.setMatrixAt(i, m));
    eucalyptus.castShadow = true;
    bouquet.add(eucalyptus);

    const CONE_H = 2.22, CONE_RB = 0.32, CONE_RT = 1.62, CONE_Y = 0.25;
    const SLOPE = (CONE_RT - CONE_RB) / CONE_H;
    function paperDisp(angle, nY) {
        const folds = Math.sin(angle * 5 + 0.3) * 0.08 + Math.cos(angle * 9) * 0.03 + (Math.pow(Math.abs(Math.sin(angle * 3.5 + 0.9)), 0.7) - 0.55) * 0.07;
        return folds * nY;
    }
    function coneRadius(localY, angle) {
        const nY = (localY + CONE_H / 2) / CONE_H;
        return CONE_RB + SLOPE * (localY + CONE_H / 2) + paperDisp(angle, nY);
    }

    const TIS_H = CONE_H + 0.38, TIS_RB = CONE_RB - 0.22, TIS_RT = TIS_RB + SLOPE * TIS_H + 0.1;
    const tissueGeo = new THREE.CylinderGeometry(TIS_RT, TIS_RB, TIS_H, 96, 28, true);
    {
        const p = tissueGeo.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
            const a = Math.atan2(vz, vx);
            const nY = (vy + TIS_H / 2) / TIS_H;
            const f = 1 + (Math.sin(a * 7 + 1.2) * 0.06 + Math.cos(a * 13) * 0.025) * Math.pow(nY, 3);
            const lift = (Math.sin(a * 6 + 0.5) * 0.1 + Math.sin(a * 11) * 0.045) * Math.pow(nY, 8);
            p.setXYZ(i, vx * f, vy + lift, vz * f);
        }
        tissueGeo.computeVertexNormals();
    }
    const tissue = new THREE.Mesh(tissueGeo, new THREE.MeshStandardMaterial({ color: 0xe8b6c0, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.3 }));
    tissue.position.set(0, CONE_Y - CONE_H / 2 + TIS_H / 2, 0);
    tissue.castShadow = true;
    tissue.receiveShadow = true;
    bouquet.add(tissue);

    const kraftGeo = new THREE.CylinderGeometry(CONE_RT, CONE_RB, CONE_H, 96, 28, true);
    {
        const p = kraftGeo.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
            const a = Math.atan2(vz, vx);
            const nY = (vy + CONE_H / 2) / CONE_H;
            const r0 = Math.hypot(vx, vz);
            const r1 = r0 + paperDisp(a, nY);
            const lift = Math.sin(a * 8 + 2.0) * 0.045 * Math.pow(nY, 10);
            p.setXYZ(i, vx * r1 / r0, vy + lift, vz * r1 / r0);
        }
        kraftGeo.computeVertexNormals();
    }
    const kraft = new THREE.Mesh(kraftGeo, new THREE.MeshStandardMaterial({ map: kraftTex, bumpMap: kraftTex, bumpScale: 0.8, roughness: 0.82, side: THREE.DoubleSide, envMapIntensity: 0.3 }));
    kraft.position.set(0, CONE_Y, 0);
    kraft.castShadow = true;
    kraft.receiveShadow = true;
    bouquet.add(kraft);

    {
        const LAB_Y = 0.8, LAB_H = 0.5, spanA = 0.58;
        const geo = new THREE.CylinderGeometry(1, 1, LAB_H, 48, 6, true, -spanA, spanA * 2);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
            const ang = Math.atan2(vx, vz);
            const worldY = LAB_Y + vy;
            const r = coneRadius(worldY - CONE_Y, Math.PI / 2 - ang) + 0.008;
            p.setXYZ(i, Math.sin(ang) * r, worldY, Math.cos(ang) * r);
        }
        geo.computeVertexNormals();

        const tex = canvasTexture(1024, 400, (g, W, H) => {
            g.clearRect(0, 0, W, H);
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.shadowColor = 'rgba(80,10,25,0.25)';
            g.shadowBlur = 6;
            g.fillStyle = '#48091b';
            g.font = 'italic 230px Georgia, serif';
            g.fillText('For Maya', W / 2, H / 2 - 12);
            g.shadowBlur = 0;
            g.strokeStyle = 'rgba(106,18,40,0.55)';
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(W * 0.28, H - 38); g.lineTo(W * 0.46, H - 38);
            g.moveTo(W * 0.54, H - 38); g.lineTo(W * 0.72, H - 38);
            g.stroke();
            g.fillStyle = '#6a1228';
            g.font = '34px Georgia, serif';
            g.fillText('♥', W / 2, H - 38);
        });
        tex.anisotropy = 8;

        const label = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.FrontSide, toneMapped: false }));
        bouquet.add(label);
    }

    const ribbonMat = new THREE.MeshPhysicalMaterial({ color: 0x7a1230, roughness: 0.32, metalness: 0.1, sheen: 1, sheenColor: new THREE.Color(0xff6f8e), sheenRoughness: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.7 });
    const RIB_Y = 0.2;

    {
        const pts = [];
        for (let i = 0; i < 120; i++) {
            const a = (i / 120) * Math.PI * 2;
            const r = coneRadius(RIB_Y - CONE_Y, a) + 0.03;
            pts.push(new THREE.Vector3(Math.cos(a) * r, RIB_Y, Math.sin(a) * r));
        }
        const ring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.05, 10, true), ribbonMat);
        ring.scale.set(1, 1.9, 1);
        ring.position.y = RIB_Y - RIB_Y * 1.9;
        ring.castShadow = true;
        bouquet.add(ring);
    }

    {
        const front = coneRadius(RIB_Y - CONE_Y, Math.PI / 2) + 0.06;
        const bow = new THREE.Group();
        bow.position.set(0, RIB_Y, front);
        bow.rotation.x = Math.atan(SLOPE);
        bow.scale.setScalar(1.25);
        bouquet.add(bow);

        function loopShape(side) {
            const s = new THREE.Shape();
            s.absellipse(side * 0.2, 0, 0.21, 0.13, 0, Math.PI * 2, false, 0);
            const hole = new THREE.Path();
            hole.absellipse(side * 0.2, 0, 0.14, 0.066, 0, Math.PI * 2, true, 0);
            s.holes.push(hole);
            return s;
        }
        for (const side of [-1, 1]) {
            const loop = new THREE.Mesh(new THREE.ExtrudeGeometry(loopShape(side), { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 28 }), ribbonMat);
            loop.rotation.z = side * 0.32;
            loop.castShadow = true;
            bow.add(loop);
        }

        function tailShape(side) {
            const s = new THREE.Shape();
            s.moveTo(0, 0);
            s.lineTo(side * 0.12, 0);
            s.lineTo(side * 0.15, -0.5);
            s.lineTo(side * 0.105, -0.43);
            s.lineTo(side * 0.03, -0.5);
            s.lineTo(0, 0);
            return s;
        }
        for (const side of [-1, 1]) {
            const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape(side), { depth: 0.012, bevelEnabled: false }), ribbonMat);
            tail.position.set(side * 0.02, -0.02, 0.005);
            tail.rotation.z = side * 0.14;
            tail.rotation.x = -0.1;
            tail.castShadow = true;
            bow.add(tail);
        }

        const knot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), ribbonMat);
        knot.scale.set(1.1, 0.95, 0.75);
        knot.position.z = 0.02;
        bow.add(knot);

        const goldMat = new THREE.MeshStandardMaterial({ color: 0xc69b55, metalness: 0.8, roughness: 0.25 });
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 5), goldMat);
        cord.position.set(0.05, -0.15, 0.02);
        bow.add(cord);
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 14), goldMat);
        bead.position.set(0.05, -0.27, 0.02);
        bow.add(bead);
    }

    bouquet.rotation.y = -0.15;

    function looseGeometry(variant, col) {
        const geo = petalVariants[variant].clone();
        const shade = petalVariants[variant].userData.shade;
        const colors = new Float32Array(shade.length * 3);
        for (let j = 0; j < shade.length; j++) {
            const f = shade[j];
            colors[j * 3] = col.r * f;
            colors[j * 3 + 1] = col.g * f;
            colors[j * 3 + 2] = col.b * f;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geo;
    }

    const looseCols = [new THREE.Color(0xa00a26), new THREE.Color(0xc61c3d), new THREE.Color(0x850820)];
    for (let i = 0; i < 7; i++) {
        const m = new THREE.Mesh(looseGeometry(2 + (i % 2), looseCols[i % 3]), petalMat);
        const a = rr(0, 6.28), r = rr(1.9, 3.6);
        m.position.set(Math.cos(a) * r, FLOOR_Y + 0.03, Math.sin(a) * r);
        m.rotation.set(-Math.PI / 2 + rr(-0.12, 0.12), 0, rr(0, 6.28), 'XYZ');
        m.scale.setScalar(rr(0.3, 0.42));
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m);
    }

    const falling = [];
    for (let i = 0; i < 7; i++) {
        const m = new THREE.Mesh(looseGeometry(3, looseCols[i % 3]), petalMat);
        m.scale.setScalar(rr(0.13, 0.2));
        falling.push({
            mesh: m, x: rr(-2.8, 2.8), z: rr(-2.8, 0.8), y: rr(-1, 5.5),
            speed: rr(0.14, 0.26), sway: rr(0.2, 0.5), phase: rr(0, 6.28),
            spin: new THREE.Vector3(rr(-0.8, 0.8), rr(-0.5, 0.5), rr(-0.8, 0.8))
        });
        scene.add(m);
    }

    const dustCount = 70;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = rr(-4, 4);
        dustPos[i * 3 + 1] = rr(-1, 5);
        dustPos[i * 3 + 2] = rr(-4, 3);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
        color: 0xffd9a0, size: 0.035, transparent: true, opacity: 0.55,
        depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    scene.add(dust);

    const clock = new THREE.Clock();
    let last = 0;

    function animate() {
        requestAnimationFrame(animate);
        if (!isActive()) { last = clock.getElapsedTime(); return; }
        const t = clock.getElapsedTime();
        const dt = Math.min(0.05, t - last);
        last = t;

        bouquet.rotation.y = -0.15 + Math.sin(t * 0.25) * 0.03;
        bouquet.position.y = Math.sin(t * 0.8) * 0.02;

        falling.forEach(f => {
            f.y -= f.speed * dt * 3;
            if (f.y < FLOOR_Y + 0.05) {
                f.y = 5.5;
                f.x = rr(-2.8, 2.8);
                f.z = rr(-2.8, 0.8);
            }
            f.mesh.position.set(
                f.x + Math.sin(t * 0.6 + f.phase) * f.sway,
                f.y,
                f.z + Math.cos(t * 0.5 + f.phase) * f.sway
            );
            f.mesh.rotation.x += f.spin.x * dt;
            f.mesh.rotation.y += f.spin.y * dt;
            f.mesh.rotation.z += f.spin.z * dt;
        });

        dust.rotation.y = t * 0.02;
        dust.position.y = Math.sin(t * 0.3) * 0.1;

        controls.update();
        renderer.render(scene, camera);
    }
    animate();

    function resize() {
        const size = getSize();
        if (size.w === w && size.h === h) return;
        w = size.w; h = size.h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        fitCamera();
    }

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(container);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 250));
}