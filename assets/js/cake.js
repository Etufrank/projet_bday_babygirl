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

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x140d11);
    scene.fog = new THREE.FogExp2(0x140d11, 0.035);

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    const target = new THREE.Vector3(0, 0.85, 0);
    camera.position.set(0, 2.55, 6.4);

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
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.target.copy(target);
    controls.minDistance = 4.2;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI * 0.56;
    renderer.domElement.style.touchAction = 'pan-y';

    scene.add(new THREE.HemisphereLight(0xffe9ef, 0x241419, 0.6));

    const keyLight = new THREE.SpotLight(0xfff1e0, 95);
    keyLight.position.set(3.5, 6.5, 4.5);
    keyLight.angle = Math.PI / 4;
    keyLight.penumbra = 0.75;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff7d9c, 18, 14);
    rimLight.position.set(-3.5, 2.8, -3.2);
    scene.add(rimLight);

    const candleLight = new THREE.PointLight(0xffb454, 14, 7.5);
    candleLight.position.set(0, 2.55, 0);
    scene.add(candleLight);

    const floor = new THREE.Mesh(
        new THREE.CylinderGeometry(3.4, 3.6, 0.22, 48),
        new THREE.MeshStandardMaterial({ color: 0x2b151b, roughness: 0.55, metalness: 0.15 })
    );
    floor.position.y = -0.35;
    floor.receiveShadow = true;
    scene.add(floor);

    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    const creamMat = new THREE.MeshPhysicalMaterial({
        color: 0xf4e9dc,
        roughness: 0.58,
        sheen: 0.4,
        sheenColor: new THREE.Color(0xfff7ee)
    });
    const wineMat = new THREE.MeshPhysicalMaterial({
        color: 0x6f172d,
        roughness: 0.42,
        sheen: 0.7,
        sheenColor: new THREE.Color(0xd04a68)
    });
    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xc9a36b,
        metalness: 0.82,
        roughness: 0.26
    });

    const baseTier = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.62, 0.92, 48), creamMat);
    baseTier.position.y = 0.22;
    baseTier.castShadow = true;
    baseTier.receiveShadow = true;
    cakeGroup.add(baseTier);

    const baseBand = new THREE.Mesh(new THREE.CylinderGeometry(1.57, 1.59, 0.18, 48, 1, true), wineMat);
    baseBand.position.y = 0.22;
    cakeGroup.add(baseBand);

    const topTier = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.72, 48), wineMat);
    topTier.position.y = 1.04;
    topTier.castShadow = true;
    topTier.receiveShadow = true;
    cakeGroup.add(topTier);

    const topFrost = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 0.12, 48), creamMat);
    topFrost.position.y = 1.38;
    topFrost.castShadow = true;
    cakeGroup.add(topFrost);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.035, 16, 64), goldMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = 0.68;
    cakeGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.03, 16, 64), goldMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 1.41;
    cakeGroup.add(ring2);

    const berryGeo = new THREE.SphereGeometry(0.085, 14, 12);
    for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const berry = new THREE.Mesh(berryGeo, i % 2 === 0 ? wineMat : goldMat);
        berry.position.set(Math.cos(angle) * 1.03, 1.46, Math.sin(angle) * 1.03);
        berry.castShadow = true;
        cakeGroup.add(berry);
    }

    const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.72, 24),
        new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.45 })
    );
    candle.position.y = 1.78;
    candle.castShadow = true;
    cakeGroup.add(candle);

    const wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8),
        new THREE.MeshStandardMaterial({ color: 0x261a19, roughness: 0.9 })
    );
    wick.position.y = 2.18;
    cakeGroup.add(wick);

    const flameGroup = new THREE.Group();
    flameGroup.position.y = 2.34;
    cakeGroup.add(flameGroup);

    const flameOuter = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.34, 16),
        new THREE.MeshBasicMaterial({ color: 0xff9f38 })
    );
    flameOuter.position.y = 0.08;
    flameGroup.add(flameOuter);

    const flameInner = new THREE.Mesh(
        new THREE.ConeGeometry(0.055, 0.22, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff4c2 })
    );
    flameInner.position.y = 0.06;
    flameGroup.add(flameInner);

    const smokeParticles = [];
    const smokeGeo = new THREE.SphereGeometry(0.06, 10, 10);
    for (let i = 0; i < 14; i++) {
        const mat = new THREE.MeshBasicMaterial({
            color: 0xd9cfd3,
            transparent: true,
            opacity: 0
        });
        const mesh = new THREE.Mesh(smokeGeo, mat);
        mesh.position.set(0, 2.25, 0);
        scene.add(mesh);
        smokeParticles.push({
            mesh,
            offset: i / 14,
            driftX: (Math.random() - 0.5) * 0.45,
            driftZ: (Math.random() - 0.5) * 0.45
        });
    }

    let isLit = true;
    let smokeTimer = 0;

    function setLit(nextLit) {
        isLit = nextLit;
        flameGroup.visible = isLit;
        if (!isLit) {
            smokeTimer = 1;
        } else {
            smokeTimer = 0;
            smokeParticles.forEach((p) => {
                p.mesh.material.opacity = 0;
            });
        }
        if (typeof onBlowChange === 'function') {
            onBlowChange(!isLit);
        }
    }

    renderer.domElement.addEventListener('click', () => {
        if (isLit) setLit(false);
    });

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        if (!isActive()) return;

        const t = clock.getElapsedTime();
        cakeGroup.rotation.y = Math.sin(t * 0.35) * 0.14;

        if (isLit) {
            const flicker = 1 + Math.sin(t * 14) * 0.08 + Math.cos(t * 23) * 0.05;
            flameGroup.scale.set(1 / Math.sqrt(flicker), flicker, 1 / Math.sqrt(flicker));
            candleLight.intensity = 13 + Math.sin(t * 16) * 2.2;
        } else {
            candleLight.intensity = THREE.MathUtils.lerp(candleLight.intensity, 0, 0.12);
            if (smokeTimer > 0) {
                smokeTimer = Math.max(0, smokeTimer - 0.006);
                smokeParticles.forEach((p) => {
                    const prog = ((t * 0.35 + p.offset) % 1);
                    p.mesh.position.set(
                        p.driftX * prog * 2.2,
                        2.25 + prog * 1.6,
                        p.driftZ * prog * 2.2
                    );
                    const s = 0.6 + prog * 2.4;
                    p.mesh.scale.setScalar(s);
                    p.mesh.material.opacity = Math.sin(prog * Math.PI) * 0.38 * smokeTimer;
                });
            }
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
        relight: () => setLit(true)
    };
}