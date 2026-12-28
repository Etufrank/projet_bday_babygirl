import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function initCake({ container, isActive, onBlowChange }) {
    if (!container || container.dataset.ready === 'true') return;
    container.dataset.ready = 'true';

    const getSize = () => ({
        w: Math.max(container.clientWidth, 1),
        h: Math.max(container.clientHeight, 1)
    });
    let { w, h } = getSize();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1c080d);
    scene.fog = new THREE.FogExp2(0x1c080d, 0.032);

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    const baseTarget = new THREE.Vector3(0, 0.95, 0);
    const baseCamPos = new THREE.Vector3(0, 2.75, 7.2);
    camera.position.copy(baseCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.6;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.zoomSpeed = 0.9;
    controls.target.copy(baseTarget);
    controls.minDistance = 2.6;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.56;
    renderer.domElement.style.touchAction = 'none';

    scene.add(new THREE.HemisphereLight(0xffdbe3, 0x2a0d10, 0.55));
    const keyLight = new THREE.SpotLight(0xffe6d2, 85);
    keyLight.position.set(3.5, 6.5, 4.5);
    keyLight.angle = Math.PI / 4;
    keyLight.penumbra = 0.85;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0xff4d79, 28, 14);
    rimLight.position.set(-3.5, 2.8, -3.2);
    scene.add(rimLight);
    const candleLight = new THREE.PointLight(0xffa347, 12, 7.5);
    candleLight.position.set(0, 2.55, 0);
    scene.add(candleLight);

    const physical = (color, roughness, extra = {}) =>
        new THREE.MeshPhysicalMaterial({ color, roughness, ...extra });
    const chocoMat = physical(0x3b1a0f, 0.55, { sheen: 0.4, sheenColor: new THREE.Color(0x8a4a2c) });
    const ganacheMat = physical(0x1f0a05, 0.16, { clearcoat: 1, clearcoatRoughness: 0.12 });
    const velvetMat = physical(0x8c0f24, 0.85, { sheen: 1, sheenColor: new THREE.Color(0xff4a62) });
    const creamMat = physical(0xf7eadc, 0.6, { sheen: 0.4 });
    const roseMat = physical(0xb3122f, 0.6, { side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color(0xff7088) });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe0b16f, metalness: 0.9, roughness: 0.24 });

    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    function add(geo, mat, x = 0, y = 0, z = 0, parent = cakeGroup) {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    }
    const cyl = (top, bottom, height) => new THREE.CylinderGeometry(top, bottom, height, 64);
    const ring = (radius, tube, mat, y) => {
        add(new THREE.TorusGeometry(radius, tube, 12, 96), mat, 0, y).rotation.x = Math.PI / 2;
    };

    add(cyl(2.3, 2.5, 0.16), physical(0x2a0b12, 0.3, { clearcoat: 0.8 }), 0, -0.32, 0, scene);
    ring(2.28, 0.025, goldMat, -0.24);

    add(cyl(1.55, 1.58, 0.92), chocoMat, 0, 0.22);
    add(cyl(1.12, 1.14, 0.72), velvetMat, 0, 1.04);
    [0.92, 1.16].forEach((y) => ring(1.13, 0.028, creamMat, y));
    ring(1.15, 0.055, creamMat, 0.7);

    function ganache(radius, y, count, maxLength) {
        add(cyl(radius + 0.02, radius + 0.02, 0.09), ganacheMat, 0, y);
        for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2;
            const len = 0.08 + Math.abs(Math.sin(i * 2.7)) * maxLength;
            add(new THREE.CapsuleGeometry(0.055, len, 4, 10), ganacheMat,
                Math.cos(a) * radius, y - len / 2, Math.sin(a) * radius);
        }
    }
    ganache(1.55, 0.66, 34, 0.14);
    ganache(1.12, 1.41, 26, 0.22);

    const pearlGeo = new THREE.SphereGeometry(0.052, 14, 12);
    for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        add(pearlGeo, goldMat, Math.cos(a) * 1.0, 1.49, Math.sin(a) * 1.0);
    }
    const shavingGeo = new THREE.BoxGeometry(0.13, 0.025, 0.05);
    for (let i = 0; i < 90; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.22 + Math.random() * 0.25;
        add(shavingGeo, chocoMat, Math.cos(a) * r, 0.725, Math.sin(a) * r)
            .rotation.set(Math.random(), Math.random() * 3, Math.random());
    }

    const petalShell = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 1.15, Math.PI * 0.42, Math.PI * 0.55);
    function rose(x, y, z, size) {
        const group = new THREE.Group();
        group.position.set(x, y, z);
        group.scale.setScalar(size);
        cakeGroup.add(group);
        add(new THREE.SphereGeometry(0.05, 10, 8), roseMat, 0, 0.07, 0, group);
        for (let i = 0; i < 12; i++) {
            const petal = add(petalShell, roseMat, 0, 0.1, 0, group);
            petal.scale.setScalar(0.07 + i * 0.012);
            petal.rotation.y = i * 2.4;
        }
    }
    rose(-0.55, 1.45, 0.55, 1.35);
    rose(-0.2, 1.45, 0.74, 0.95);
    rose(-0.8, 1.45, 0.2, 0.9);
    for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        if (Math.sin(a) > 0.7) continue;
        rose(Math.cos(a) * 1.82, -0.22, Math.sin(a) * 1.82, 1.05);
    }

    const label = document.createElement('canvas');
    label.width = 1024;
    label.height = 115;
    const pen = label.getContext('2d');
    const message = new THREE.CanvasTexture(label);
    message.colorSpace = THREE.SRGBColorSpace;
    message.anisotropy = maxAnisotropy;
    function writeMessage() {
        pen.fillStyle = '#f7eadc';
        pen.fillRect(0, 0, 1024, 115);
        pen.fillStyle = '#8c0f24';
        pen.textAlign = 'center';
        pen.textBaseline = 'middle';
        pen.font = '82px "Great Vibes", "Snell Roundhand", "Segoe Script", cursive';
        pen.fillText('Happy Birthday Love \u2665', 512, 62, 980);
        message.needsUpdate = true;
    }
    writeMessage();
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap';
    font.onload = () => document.fonts.load('82px "Great Vibes"').then(writeMessage);
    document.head.appendChild(font);
    add(new THREE.CylinderGeometry(1.6, 1.6, 0.34, 64, 1, true, -0.95, 1.9),
        physical(0xffffff, 0.6, { map: message }), 0, 0.12);

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.5);
    heartShape.bezierCurveTo(-0.95, 0.1, -0.5, 0.75, 0, 0.3);
    heartShape.bezierCurveTo(0.5, 0.75, 0.95, 0.1, 0, -0.5);
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
        depth: 0.14, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4
    });
    heartGeo.center();
    [[0.42, 1.95, 0.34, -0.2], [0.72, 1.8, 0.24, -0.45]].forEach(([x, y, size, tilt]) => {
        add(cyl(0.01, 0.01, y - 1.45), goldMat, x, (y + 1.45) / 2);
        const heart = add(heartGeo, velvetMat, x, y);
        heart.scale.setScalar(size);
        heart.rotation.z = tilt;
    });

    add(cyl(0.075, 0.075, 0.72), creamMat, 0, 1.8);
    add(cyl(0.012, 0.012, 0.12), chocoMat, 0, 2.2);
    const flameGroup = new THREE.Group();
    flameGroup.position.y = 2.36;
    cakeGroup.add(flameGroup);
    const flame = (radius, color, y, z) => {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 16),
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 }));
        mesh.scale.y = 2;
        mesh.position.set(0, y, z);
        flameGroup.add(mesh);
    };
    flame(0.085, 0xff8a2a, 0.04, 0);
    flame(0.042, 0xfff4c2, 0.0, 0.055);

    const loader = new THREE.TextureLoader();
    const photoConfigs = [
        { src: 'assets/img/elle_1.jpg', x: -2.65, y: 1.45, z: 0.65, yaw: 0.42, tilt: 0.08, phase: 0.0 },
        { src: 'assets/img/elle_2.jpg', x: 2.65, y: 1.55, z: 0.55, yaw: -0.44, tilt: -0.07, phase: 1.6 },
        { src: 'assets/img/elle_3.jpg', x: -2.2, y: 0.55, z: -1.65, yaw: 0.85, tilt: -0.05, phase: 3.1 },
        { src: 'assets/img/elle_4.jpg', x: 2.25, y: 0.65, z: -1.55, yaw: -0.82, tilt: 0.06, phase: 4.7 }
    ];
    const frameGeo = new THREE.BoxGeometry(1.08, 1.32, 0.045);
    const photoGeo = new THREE.PlaneGeometry(0.94, 1.02);
    const frameMat = physical(0xfaf3ea, 0.72);
    const floatingPhotos = photoConfigs.map((cfg) => {
        const group = new THREE.Group();
        group.position.set(cfg.x, cfg.y, cfg.z);
        group.rotation.set(0, cfg.yaw, cfg.tilt);

        const card = new THREE.Mesh(frameGeo, frameMat);
        card.castShadow = true;
        group.add(card);

        const tex = loader.load(cfg.src, (loaded) => {
            loaded.colorSpace = THREE.SRGBColorSpace;
            loaded.generateMipmaps = true;
            loaded.minFilter = THREE.LinearMipmapLinearFilter;
            loaded.magFilter = THREE.LinearFilter;
            loaded.anisotropy = maxAnisotropy;
            loaded.needsUpdate = true;
        });
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;

        const photoMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false });
        const front = new THREE.Mesh(photoGeo, photoMat);
        front.position.set(0, 0.08, 0.026);
        group.add(front);

        const back = new THREE.Mesh(photoGeo, photoMat);
        back.position.set(0, 0.08, -0.026);
        back.rotation.y = Math.PI;
        group.add(back);

        scene.add(group);
        return { group, baseY: cfg.y, baseYaw: cfg.yaw, baseTilt: cfg.tilt, phase: cfg.phase };
    });

    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(0.5, 'rgba(255,255,255,0.45)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 64, 64);
    const positions = [];
    for (let i = 0; i < 160; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 7 + Math.random() * 4;
        positions.push(Math.cos(a) * r, Math.random() * 5 - 0.5, Math.sin(a) * r);
    }
    const lightsGeo = new THREE.BufferGeometry();
    lightsGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const lights = new THREE.Points(lightsGeo, new THREE.PointsMaterial({
        map: new THREE.CanvasTexture(canvas), color: 0xffa989, size: 0.38,
        transparent: true, opacity: 0.7, depthWrite: false, fog: false,
        blending: THREE.AdditiveBlending
    }));
    scene.add(lights);

    const fallingGeo = new THREE.ShapeGeometry(heartShape);
    const petals = Array.from({ length: calm ? 12 : 55 }, () => {
        const mesh = new THREE.Mesh(fallingGeo, roseMat);
        mesh.scale.setScalar(0.07 + Math.random() * 0.06);
        scene.add(mesh);
        return {
            mesh,
            x: (Math.random() - 0.5) * 7,
            z: (Math.random() - 0.5) * 6,
            offset: Math.random(),
            speed: 0.04 + Math.random() * 0.05
        };
    });

    const loveMat = new THREE.MeshBasicMaterial({ color: 0xff5c7f, transparent: true });
    const loveHearts = Array.from({ length: 24 }, (_, i) => {
        const mesh = new THREE.Mesh(heartGeo, loveMat);
        mesh.visible = false;
        scene.add(mesh);
        return { mesh, delay: i * 0.09, angle: i * 2.4, radius: 0.2 + Math.random() * 1.1 };
    });

    const smokeGeo = new THREE.SphereGeometry(0.04, 10, 10);
    const smoke = Array.from({ length: 12 }, (_, i) => {
        const mesh = new THREE.Mesh(smokeGeo,
            new THREE.MeshBasicMaterial({ color: 0xe8d9de, transparent: true, depthWrite: false }));
        mesh.visible = false;
        scene.add(mesh);
        return { mesh, offset: i / 12 };
    });

    let isLit = true;
    let blownAt = 0;
    const clock = new THREE.Clock();

    function setLit(nextLit) {
        if (nextLit === isLit) return;
        isLit = nextLit;
        flameGroup.visible = isLit;
        blownAt = clock.getElapsedTime();
        if (isLit) [...smoke, ...loveHearts].forEach((p) => { p.mesh.visible = false; });
        if (typeof onBlowChange === 'function') onBlowChange(!isLit);
    }

    let down = null;
    let lastTap = 0;
    renderer.domElement.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' && e.isPrimary) down = [e.clientX, e.clientY];
        else if (e.pointerType !== 'touch') down = [e.clientX, e.clientY];
    });
    renderer.domElement.addEventListener('pointerup', (e) => {
        if (!down) return;
        const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]);
        down = null;
        if (moved < 8) {
            const now = Date.now();
            if (now - lastTap < 320) {
                camera.position.copy(baseCamPos);
                controls.target.copy(baseTarget);
                controls.update();
                lastTap = 0;
                return;
            }
            lastTap = now;
            setLit(false);
        }
    });

    function animate() {
        requestAnimationFrame(animate);
        if (!isActive()) return;
        const t = clock.getElapsedTime();
        cakeGroup.rotation.y = calm ? 0 : Math.sin(t * 0.35) * 0.18;
        lights.rotation.y = calm ? 0 : t * 0.012;

        floatingPhotos.forEach((p) => {
            if (calm) return;
            p.group.position.y = p.baseY + Math.sin(t * 1.15 + p.phase) * 0.14;
            p.group.rotation.y = p.baseYaw + Math.sin(t * 0.65 + p.phase) * 0.12;
            p.group.rotation.z = p.baseTilt + Math.cos(t * 0.9 + p.phase) * 0.04;
        });

        petals.forEach((p) => {
            const prog = (p.offset + t * p.speed) % 1;
            p.mesh.position.set(p.x + Math.sin(t + p.offset * 9) * 0.25, 4.6 - prog * 4.9, p.z);
            p.mesh.rotation.set(t * 0.8 + p.offset * 6, t * 0.5, p.offset * 6);
        });

        if (isLit) {
            const flicker = 1 + Math.sin(t * 14) * 0.07 + Math.cos(t * 23) * 0.04;
            flameGroup.scale.set(1 / Math.sqrt(flicker), flicker, 1 / Math.sqrt(flicker));
            candleLight.intensity = 12 + Math.sin(t * 16) * 1.8;
        } else {
            const since = t - blownAt;
            candleLight.intensity = THREE.MathUtils.lerp(candleLight.intensity, 2.5, 0.08);
            smoke.forEach((p) => {
                const prog = (since * 0.4 + p.offset) % 1;
                p.mesh.visible = since < 3;
                p.mesh.position.set(Math.sin(prog * 7) * 0.12 * prog, 2.3 + prog * 1.3, 0);
                p.mesh.scale.setScalar(0.6 + prog * 2);
                p.mesh.material.opacity = Math.sin(prog * Math.PI) * 0.3 * Math.max(0, 1 - since / 3);
            });
            loveHearts.forEach((p) => {
                const age = since - p.delay;
                p.mesh.visible = age > 0;
                if (age <= 0) return;
                const prog = (age * 0.22) % 1;
                p.mesh.position.set(
                    Math.cos(p.angle) * p.radius * (0.3 + prog),
                    2.2 + prog * 2.6,
                    Math.sin(p.angle) * p.radius * (0.3 + prog)
                );
                p.mesh.scale.setScalar(0.18 * Math.sin(prog * Math.PI));
                p.mesh.rotation.y = age * 1.5 + p.angle;
            });
        }

        controls.update();
        renderer.render(scene, camera);
    }
    animate();

    function resize() {
        const size = getSize();
        if (size.w === w && size.h === h) return;
        w = size.w;
        h = size.h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(container);
    window.addEventListener('resize', resize);

    return {
        blow: () => setLit(false),
        relight: () => setLit(true),
        resetView: () => {
            camera.position.copy(baseCamPos);
            controls.target.copy(baseTarget);
            controls.update();
        }
    };
}