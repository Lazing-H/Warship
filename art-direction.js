import * as THREE from 'three';

const palette = {
    armor: 0xd5e3e9,
    white: 0xf4f2e9,
    navy: 0x172c40,
    dark: 0x091420,
    cyan: 0x6de6ed,
    amber: 0xf3b65b,
    red: 0xeb5a55,
    violet: 0xa18bfa
};

const geometries = new Map();
const materials = new Map();

function surface(color, glow = false) {
    const key = `${color}-${glow}`;
    if (!materials.has(key)) {
        materials.set(key, glow
            ? new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.1), toneMapped: false })
            : new THREE.MeshStandardMaterial({ color, metalness: 0.48, roughness: 0.46 }));
    }
    return materials.get(key);
}

function box(parent, size, position, color, glow = false, rotation = 0) {
    const key = size.join(',');
    if (!geometries.has(key)) geometries.set(key, new THREE.BoxGeometry(...size));
    const mesh = new THREE.Mesh(geometries.get(key), surface(color, glow));
    mesh.position.set(...position);
    mesh.rotation.z = rotation;
    parent.add(mesh);
    return mesh;
}

function plate(parent, points, depth, position, color) {
    const key = `${JSON.stringify(points)}-${depth}`;
    if (!geometries.has(key)) {
        const shape = new THREE.Shape();
        shape.moveTo(...points[0]);
        points.slice(1).forEach(point => shape.lineTo(...point));
        shape.closePath();
        geometries.set(key, new THREE.ExtrudeGeometry(shape, {
            depth, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1
        }));
    }
    const mesh = new THREE.Mesh(geometries.get(key), surface(color));
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
}

function ring(parent, radius, thickness, color, position, opacity = 1) {
    const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(radius, thickness, 6, 64),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false })
    );
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
}

function tube(parent, radius, height, position, color, glow = false, rotation = [0, 0, 0], segments = 14) {
    const key = `tube-${radius}-${height}-${segments}-${color}-${glow}`;
    if (!geometries.has(key)) geometries.set(key, new THREE.CylinderGeometry(radius, radius, height, segments));
    const mesh = new THREE.Mesh(geometries.get(key), surface(color, glow));
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    parent.add(mesh);
    return mesh;
}

function glowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.15, 'rgba(255,255,255,0.8)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.18)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
}

export function buildPlayerModel(target) {
    const group = target.mesh;
    box(group, [1.05, 1.35, 0.65], [0, 0.35, 0], palette.navy);
    plate(group, [[-0.65, 0.85], [0.65, 0.85], [0.48, -0.55], [0, -0.8], [-0.48, -0.55]], 0.35, [0, 0.3, 0.3], palette.armor);
    box(group, [0.65, 0.5, 0.1], [0, 0.9, 0.72], palette.navy);
    box(group, [0.4, 0.12, 0.12], [0, 0.92, 0.83], palette.cyan, true);
    box(group, [0.25, 0.42, 0.22], [0, 0.15, 0.69], palette.red);
    box(group, [0.7, 0.68, 0.62], [0, 1.72, 0.3], palette.white);
    box(group, [0.52, 0.14, 0.1], [0, 1.78, 0.66], palette.cyan, true);
    box(group, [0.2, 0.3, 0.14], [0, 1.52, 0.69], palette.red);
    box(group, [0.13, 1.1, 0.13], [-0.29, 2.24, 0.5], palette.amber, false, -0.65);
    box(group, [0.13, 1.1, 0.13], [0.29, 2.24, 0.5], palette.amber, false, 0.65);

    for (const side of [-1, 1]) {
        const wing = plate(group, [[0, 0.7], [side * 2.3, -0.55], [side * 2.8, -1.65], [side * 0.4, -0.8]], 0.22, [side * 0.6, 0.1, -0.6], palette.armor);
        wing.rotation.y = side * 0.12;
        plate(group, [[0, 0.4], [side * 1.9, -0.7], [side * 2.05, -1.1], [side * 0.15, -0.65]], 0.1, [side * 0.7, 0, -0.28], palette.navy);
        box(group, [0.12, 1.25, 0.14], [side * 2.5, -0.72, -0.13], palette.cyan, true, side * 0.65);
        box(group, [1.15, 0.75, 0.7], [side * 1.16, 0.67, 0.1], palette.white, false, side * -0.18);
        box(group, [0.68, 0.13, 0.74], [side * 1.2, 0.97, 0.14], palette.red);
        box(group, [0.12, 0.36, 0.76], [side * 1.67, 0.65, 0.12], palette.navy);
        box(group, [0.45, 0.8, 0.46], [side * 1.15, -0.12, 0.05], palette.navy);
        box(group, [0.67, 0.88, 0.67], [side * 1.17, -0.77, 0.18], palette.armor);
        box(group, [0.35, 1.85, 0.35], [side * 1.2, -0.28, 0.68], palette.navy);
        box(group, [0.24, 0.27, 0.24], [side * 1.2, 0.77, 0.68], palette.cyan, true);
        box(group, [0.53, 0.76, 0.52], [side * 0.4, -1.23, 0], palette.navy);
        plate(group, [[-0.34, 0.38], [0.34, 0.38], [0.28, -0.55], [-0.3, -0.55]], 0.37, [side * 0.4, -1.29, 0.25], palette.white);
        box(group, [0.65, 0.84, 0.7], [side * 0.43, -2.05, 0.12], palette.armor);
        box(group, [0.46, 0.19, 0.78], [side * 0.43, -2.5, 0.35], palette.red);
        box(group, [0.26, 0.11, 0.13], [side * 0.43, -2.1, 0.54], palette.cyan, true);
        box(group, [0.64, 1.2, 0.68], [side * 0.8, -0.95, -0.7], palette.navy);
    }
    target.engineL = box(group, [0.3, 1.15, 0.3], [-0.8, -2, -0.7], palette.cyan, true);
    target.engineR = box(group, [0.3, 1.15, 0.3], [0.8, -2, -0.7], palette.cyan, true);
    target.shieldMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(3, 1),
        new THREE.MeshBasicMaterial({ color: palette.cyan, transparent: true, opacity: 0, wireframe: true, depthWrite: false })
    );
    group.add(target.shieldMesh);
    group.scale.setScalar(0.72);
}

export function buildEnemyModel(type) {
    const group = new THREE.Group();
    const color = type === 'fast' ? palette.amber : type === 'shooter' ? palette.violet : palette.red;
    const armor = type === 'tank' ? 0x774650 : 0x344353;
    const wide = type === 'tank' ? 1.4 : 1;
    const body = box(group, [0.85 * wide, 1.25, 0.55], [0, 0, 0], armor);
    plate(group, [[-0.45, 0.7], [0.45, 0.7], [0.3, -0.75], [0, -1.15], [-0.3, -0.75]], 0.25, [0, 0, 0.25], armor);
    const core = box(group, [0.5, 0.17, 0.12], [0, -0.38, 0.6], color, true);
    for (const side of [-1, 1]) {
        const reach = type === 'fast' ? 1.65 : type === 'tank' ? 1.55 : 1.1;
        plate(group, [[0, 0.55], [side * reach, 0.75], [side * (reach + 0.2), -0.15], [side * 0.25, -0.5]], 0.26, [side * 0.35, 0, 0], armor);
        box(group, [0.16, 0.6, 0.14], [side * reach, 0.32, 0.34], color, true);
        box(group, [0.25, 0.45, 0.28], [side * 0.55, 0.9, 0], color, true);
        if (type === 'tank') box(group, [0.3, 1.4, 0.38], [side * 1.25, -0.48, 0.35], palette.dark);
    }
    const cannon = type === 'shooter' ? box(group, [0.26, 1.45, 0.3], [0, -0.75, 0.58], palette.dark) : null;
    group.scale.setScalar(type === 'tank' ? 0.9 : 0.8);
    return { group, body, core, cannon };
}

export function upgradeIcon(identifier) {
    const paths = {
        damage_up: 'M6 26 25 7 M19 5l8 8 M5 21l6 6 M9 19l4 4',
        hp_up: 'M16 4 27 9v9c0 5-11 10-11 10S5 23 5 18V9Z M16 10v12 M10 16h12',
        aspd_up: 'M9 5v22 M16 5v22 M23 5v22 M5 10h22 M5 22h22',
        lane: 'M16 28V10 M12 14l4-4 4 4 M6 28V10 M2 14l4-4 4 4 M26 28V10 M22 14l4-4 4 4',
        lane2: 'M16 28V4 M11 9l5-5 5 5 M6 28V12 M2 16l4-4 4 4 M26 28V12 M22 16l4-4 4 4',
        speed_up: 'M5 9h10 M3 16h9 M5 23h10 M16 5l12 11-12 11 M19 11l6 5-6 5',
        spread: 'M16 27V8 M6 23 3 8 M26 23l3-15 M12 10l4-5 4 5',
        pierce: 'M16 28V4 M10 10l6-6 6 6 M5 16h22 M5 21h22',
        crit: 'M16 3l3 9 10 4-10 4-3 9-3-9-10-4 10-4Z',
        vamp: 'M16 3S6 14 6 20a10 10 0 0 0 20 0C26 14 16 3 16 3Z M11 20c0 3 2 5 5 5',
        laser: 'M16 3v26 M12 3v26 M20 3v26 M4 16h24',
        homing: 'M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24 M16 10a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M16 1v7 M16 24v7 M1 16h7 M24 16h7',
        mega_hp: 'M16 3 28 8v10c0 5-12 11-12 11S4 23 4 18V8Z M16 8 23 11v7l-7 6-7-6v-7Z',
        rapid: 'M7 5v22 M16 5v22 M25 5v22 M3 9l4-4 4 4 M12 9l4-4 4 4 M21 9l4-4 4 4',
        god_mode: 'M4 10l7 5 5-10 5 10 7-5-3 15H7Z M8 29h16',
        infinity: 'M16 16S11 8 7 8a8 8 0 0 0 0 16c4 0 9-8 9-8s5-8 9-8a8 8 0 0 1 0 16c-4 0-9-8-9-8Z'
    };
    return `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${paths[identifier] || paths.crit}"/></svg>`;
}

// BOSS：重型要塞级机甲。多层装甲 + 双联肩炮 + 悬浮推进器 + 相位核心
export function buildBossModel(target) {
    const group = target.mesh;
    const steel = 0x3b4761;
    const steelLight = 0x5b6885;
    const steelDark = 0x1e2637;
    const trim = 0x78849f;

    // ── 躯干：三层叠甲，带内凹胸甲
    box(group, [5.6, 3.7, 1.6], [0, 0, 0], steelDark);
    box(group, [5.0, 3.0, 0.7], [0, 0.1, 0.75], steel);
    box(group, [4.2, 1.05, 0.4], [0, 1.6, 0.55], trim);
    plate(group, [[-2.6, 1.3], [2.6, 1.3], [2.0, -1.5], [0, -2.45], [-2.0, -1.5]], 0.55, [0, 0.15, 1.02], steelLight);
    plate(group, [[-1.45, 0.42], [1.45, 0.42], [1.05, -0.92], [0, -1.5], [-1.05, -0.92]], 0.26, [0, 0.1, 1.5], 0x2f3a4f);
    // 胸口散热缝（贴在装甲外表面，否则会被埋进实体里看不见）
    for (const side of [-1, 1]) {
        box(group, [0.09, 2.5, 0.06], [side * 2.34, 0.05, 1.63], palette.cyan, true, side * 0.05);
        box(group, [0.6, 0.08, 0.08], [side * 1.85, -1.35, 1.63], palette.cyan, true);
    }
    // 胸甲中线能量导管
    box(group, [0.14, 2.0, 0.06], [0, 0.75, 1.62], palette.cyan, true);
    box(group, [1.5, 0.1, 0.06], [0, 1.35, 1.62], palette.cyan, true);

    // 躯干侧面液压管
    for (const side of [-1, 1]) {
        tube(group, 0.1, 2.6, [side * 2.72, -0.1, 0.5], 0x4b5568, false);
        box(group, [0.26, 0.26, 0.26], [side * 2.72, 1.2, 0.5], trim);
        box(group, [0.26, 0.26, 0.26], [side * 2.72, -1.4, 0.5], trim);
    }

    // ── 相位核心：八面体主核 + 线框外壳 + 双层光环
    const corePosition = new THREE.Vector3(0, -0.1, 1.86);
    // 内凹基座：让核心不直接贴在大平面上
    box(group, [2.5, 2.5, 0.1], [0, -0.1, 1.72], 0x090d15);
    ring(group, 1.42, 0.06, 0x2b3346, [0, -0.1, 1.79], 1);
    target.core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.74, 0),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.violet).multiplyScalar(1.35), toneMapped: false })
    );
    target.core.position.copy(corePosition);
    group.add(target.core);
    target.coreShell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.12, 0),
        new THREE.MeshBasicMaterial({ color: palette.violet, wireframe: true, transparent: true, opacity: 0.38, toneMapped: false })
    );
    target.coreShell.position.copy(corePosition);
    group.add(target.coreShell);
    target.coreHalo = new THREE.Mesh(
        new THREE.TorusGeometry(1.35, 0.03, 5, 48),
        new THREE.MeshBasicMaterial({ color: palette.violet, transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false })
    );
    target.coreHalo.position.copy(corePosition);
    group.add(target.coreHalo);

    // ── 内环（正对镜头，缓慢反向旋转）
    target.ring2 = new THREE.Group();
    target.ring2.position.z = 1.9;
    ring(target.ring2, 1.62, 0.045, palette.violet, [0, 0, 0], 0.8);
    for (let index = 0; index < 8; index++) {
        const angle = index / 8 * Math.PI * 2;
        box(target.ring2, [0.34, 0.09, 0.09], [Math.cos(angle) * 1.62, Math.sin(angle) * 1.62, 0], palette.violet, true, angle);
    }

    // ── 外环（悬浮装甲环，带六组挂载舱）
    target.ring1 = new THREE.Group();
    ring(target.ring1, 4.45, 0.05, palette.red, [0, 0, 0.15], 0.5);
    for (let index = 0; index < 6; index++) {
        const angle = index / 6 * Math.PI * 2;
        const x = Math.cos(angle) * 4.45;
        const y = Math.sin(angle) * 4.45;
        box(target.ring1, [0.95, 0.42, 0.34], [x, y, 0.15], steelLight, false, angle);
        box(target.ring1, [0.5, 0.09, 0.09], [x, y, 0.4], palette.red, true, angle);
    }
    // ── 最外层警示光环
    target.ring3 = new THREE.Group();
    ring(target.ring3, 5.5, 0.028, palette.cyan, [0, 0, -0.2], 0.28);
    for (let index = 0; index < 12; index++) {
        const angle = index / 12 * Math.PI * 2;
        box(target.ring3, [0.22, 0.05, 0.05], [Math.cos(angle) * 5.5, Math.sin(angle) * 5.5, -0.2], palette.cyan, true, angle);
    }
    group.add(target.ring1, target.ring2, target.ring3);

    // ── 头部：装甲头冠 + 单条猩红面罩
    // 颈部
    box(group, [1.0, 0.5, 0.9], [0, 1.7, 0.72], steelDark);
    // 头部整体下俯 24°，让面罩正对下方玩家
    const head = new THREE.Group();
    head.position.set(0, 2.45, 0.5);
    head.rotation.x = 0.55;
    group.add(head);
    box(head, [2.4, 1.45, 1.4], [0, 0.1, 0.2], 0x76839c);
    box(head, [2.1, 0.42, 0.5], [0, 0.62, 0.76], steelDark);
    plate(head, [[-0.72, 0], [0.72, 0], [0.5, 0.55], [0, 0.9], [-0.5, 0.55]], 0.24, [0, 0.82, 0.3], trim);
    // 面罩：外发光底 + 高亮灯带
    target.eyeGlow = box(head, [2.15, 0.66, 0.06], [0, 0.04, 0.95], 0xff5566, true);
    target.eye = box(head, [1.88, 0.34, 0.2], [0, 0.04, 1.02], palette.red, true);
    // 眉脊（压在面罩上方，形成眉骨阴影）
    box(head, [2.3, 0.26, 0.3], [0, 0.34, 0.9], steelDark);
    box(head, [1.4, 0.16, 0.12], [0, -0.32, 1.0], steelDark);
    plate(head, [[-1.0, 0], [1.0, 0], [0.7, -0.55], [0, -0.85], [-0.7, -0.55]], 0.32, [0, -0.52, 0.5], trim);
    box(head, [0.08, 1.05, 0.08], [-0.98, 1.05, 0.02], palette.amber, true, 0.26);
    box(head, [0.08, 1.05, 0.08], [0.98, 1.05, 0.02], palette.amber, true, -0.26);

    // ── 肩部与双联炮
    for (const side of [-1, 1]) {
        const shoulderX = side * 3.2;
        box(group, [2.35, 2.05, 1.85], [shoulderX, 1.05, 0], steel, false, side * -0.08);
        box(group, [2.55, 0.5, 2.05], [shoulderX, 1.98, 0], steelLight, false, side * -0.08);
        box(group, [2.6, 0.11, 0.16], [shoulderX, 1.74, 1.02], palette.amber, true);
        box(group, [0.5, 1.5, 1.9], [shoulderX + side * 1.22, 1.0, 0], steelLight, false, side * -0.08);
        box(group, [0.12, 1.1, 0.12], [shoulderX + side * 1.48, 1.0, 0.9], palette.cyan, true);
        // 散热格栅
        for (let index = 0; index < 3; index++) {
            box(group, [1.65, 0.07, 0.07], [shoulderX, 0.28 + index * 0.3, 0.96], 0x7d879e, true);
        }
        // 炮座
        box(group, [1.45, 1.35, 1.55], [shoulderX, -0.72, 0.45], steelDark);
        box(group, [1.55, 0.22, 1.62], [shoulderX, -0.05, 0.45], trim);
        // 双炮管
        tube(group, 0.19, 2.35, [shoulderX - 0.35, -2.3, 0.6], trim, false);
        tube(group, 0.19, 2.35, [shoulderX + 0.35, -2.3, 0.6], trim, false);
        tube(group, 0.26, 0.3, [shoulderX - 0.35, -3.4, 0.6], steelDark, false);
        tube(group, 0.26, 0.3, [shoulderX + 0.35, -3.4, 0.6], steelDark, false);
        box(group, [0.3, 0.08, 0.3], [shoulderX - 0.35, -3.56, 0.6], palette.red, true);
        box(group, [0.3, 0.08, 0.3], [shoulderX + 0.35, -3.56, 0.6], palette.red, true);

        // ── 侧翼：斜切装甲板 + 发光刃边
        plate(group, [[0, 1.05], [side * 3.1, 1.75], [side * 3.9, -0.55], [side * 0.7, -1.3]], 0.36, [shoulderX, 0.35, -0.72], steel);
        plate(group, [[0, 0.6], [side * 2.6, 1.2], [side * 3.2, -0.2], [side * 0.5, -0.8]], 0.16, [shoulderX, 0.3, -0.36], steelLight);
        box(group, [3.3, 0.07, 0.07], [shoulderX + side * 1.65, 0.86, -0.55], palette.cyan, true, side * 0.2);
        box(group, [3.1, 0.09, 0.09], [shoulderX + side * 2.0, 1.5, -0.55], palette.cyan, true, side * 0.42);
        box(group, [1.1, 0.1, 0.1], [shoulderX + side * 3.35, -0.35, -0.55], palette.cyan, true, side * 1.1);

        // ── 上方推进器
        tube(group, 0.4, 1.05, [side * 1.55, 2.95, -0.55], steelDark, false);
        tube(group, 0.3, 0.24, [side * 1.55, 3.52, -0.55], palette.amber, true);
        box(group, [0.85, 0.1, 0.85], [side * 1.55, 3.66, -0.55], palette.amber, true);

        // ── 下方机械臂
        box(group, [0.68, 2.3, 0.68], [side * 2.45, -2.45, 0.05], steel);
        box(group, [0.98, 0.52, 0.92], [side * 2.45, -3.7, 0.1], steelLight);
        box(group, [0.2, 0.14, 0.2], [side * 2.45, -3.98, 0.45], palette.cyan, true);
    }

    // ══ 精修细节层：分缝 / 铆钉 / 散热百叶 / 传感器 / 天线 / 外环推进器 ══
    // 主装甲分缝（z=1.66，贴在装甲外表面才不会被埋掉）
    for (const side of [-1, 1]) {
        box(group, [0.045, 2.3, 0.03], [side * 2.08, 0.05, 1.66], 0x131a28);
        box(group, [0.9, 0.045, 0.03], [side * 1.76, 1.12, 1.66], 0x131a28);
        box(group, [0.9, 0.045, 0.03], [side * 1.76, -0.92, 1.66], 0x131a28);
    }
    // 装甲铆钉
    for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
            box(group, [0.07, 0.07, 0.05], [side * 2.3, 1.0 - i * 0.5, 1.63], trim);
        }
    }
    // 内胸甲散热百叶（内胸甲外表面 z≈1.82）
    for (let i = 0; i < 4; i++) {
        box(group, [1.5, 0.05, 0.04], [0, -0.7 - i * 0.18, 1.82], i % 2 ? 0x232c3d : 0x2f3a4f);
    }
    // 腰部警示带（分段）
    for (let i = 0; i < 5; i++) {
        box(group, [0.4, 0.1, 0.04], [-1.0 + i * 0.5, -2.3, 1.64], palette.amber, true);
    }
    // 上胸传感器阵列
    for (const side of [-1, 1]) {
        box(group, [0.2, 0.2, 0.06], [side * 1.74, 1.44, 1.64], 0x0d121c);
        box(group, [0.1, 0.1, 0.05], [side * 1.74, 1.44, 1.68], palette.cyan, true);
    }
    // 头部：面罩分段 / 颊部散热
    for (const x of [-0.6, 0, 0.6]) {
        box(head, [0.06, 0.28, 0.08], [x, 0.04, 1.12], 0x1a1f2b);
    }
    for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
            box(head, [0.1, 0.05, 0.2], [side * 1.14, 0.16 - i * 0.14, 0.72], palette.amber, true);
        }
        box(head, [0.16, 0.5, 0.5], [side * 1.2, -0.28, 0.56], steel);
    }
    // 肩部：通信天线 / 弹药链 / 副装甲片
    for (const side of [-1, 1]) {
        const sx = side * 3.2;
        box(group, [0.06, 1.25, 0.06], [sx + side * 0.9, 2.7, -0.3], palette.cyan, true, side * 0.12);
        box(group, [0.16, 0.16, 0.16], [sx + side * 0.9, 3.3, -0.3], trim);
        for (let i = 0; i < 4; i++) {
            box(group, [0.5, 0.1, 0.1], [sx + side * 0.55, 0.55 + i * 0.22, 0.98], 0x8c7a5e);
        }
        box(group, [1.1, 0.9, 0.16], [sx + side * 0.85, 1.2, 0.95], steelLight);
    }
    // 背部主散热鳍
    for (let i = 0; i < 3; i++) {
        box(group, [2.6 - i * 0.4, 0.5, 0.12], [0, 0.9 - i * 0.5, -0.95], i % 2 ? 0x2a3346 : 0x3c4862);
    }
    // 外环：加装姿态推进器与刻度灯
    for (let index = 0; index < 12; index++) {
        const a = index / 12 * Math.PI * 2 + Math.PI / 12;
        box(target.ring1, [0.12, 0.34, 0.22], [Math.cos(a) * 4.45, Math.sin(a) * 4.45, -0.18], 0x59657d, false, a);
        box(target.ring1, [0.07, 0.09, 0.07], [Math.cos(a) * 4.45, Math.sin(a) * 4.45, 0.02], palette.amber, true, a);
    }
}

function seededRandom(seed) {
    let value = seed;
    return () => {
        value = (value * 1664525 + 1013904223) >>> 0;
        return value / 4294967296;
    };
}

export const ArtDirector = {
    city: [],
    effects: [],
    elapsed: 0,
    quality: 'high',
    init(engine) {
        this.engine = engine;
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.texture = glowTexture();
        const random = seededRandom(90210);
        const scene = engine.scene;
        const starPositions = new Float32Array(600 * 3);
        for (let index = 0; index < starPositions.length; index += 3) {
            starPositions[index] = (random() - 0.5) * 190;
            starPositions[index + 1] = random() * 210 - 50;
            starPositions[index + 2] = -45 - random() * 50;
        }
        const starGeometry = new THREE.BufferGeometry();
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({
            color: 0x94bccd, size: 0.23, transparent: true, opacity: 0.7, sizeAttenuation: true
        })));

        const planet = new THREE.Mesh(
            new THREE.SphereGeometry(19, 48, 32),
            new THREE.MeshStandardMaterial({ color: 0x193e55, roughness: 1, metalness: 0.05 })
        );
        planet.position.set(32, 104, -75);
        scene.add(planet);
        const atmosphere = new THREE.Mesh(
            new THREE.SphereGeometry(19.7, 48, 32),
            new THREE.ShaderMaterial({
                transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
                vertexShader: 'varying vec3 worldNormal; varying vec3 viewDirection; void main(){ vec4 worldPosition = modelMatrix * vec4(position,1.0); worldNormal = normalize(mat3(modelMatrix) * normal); viewDirection = normalize(cameraPosition - worldPosition.xyz); gl_Position = projectionMatrix * viewMatrix * worldPosition; }',
                fragmentShader: 'varying vec3 worldNormal; varying vec3 viewDirection; void main(){ float rim = pow(1.0 - abs(dot(normalize(worldNormal),normalize(viewDirection))),3.0); gl_FragColor = vec4(0.2,0.68,0.85,rim * 0.6); }'
            })
        );
        atmosphere.position.copy(planet.position);
        scene.add(atmosphere);
        this.orbit = new THREE.Group();
        ring(this.orbit, 24, 0.07, 0x528897, [0, 0, 0], 0.38);
        this.orbit.position.copy(planet.position);
        this.orbit.rotation.set(0.7, 0.3, -0.3);
        scene.add(this.orbit);

        const fadeCanvas = document.createElement('canvas');
        fadeCanvas.width = 2;
        fadeCanvas.height = 128;
        const fadeContext = fadeCanvas.getContext('2d');
        const fadeGradient = fadeContext.createLinearGradient(0, 0, 0, 128);
        fadeGradient.addColorStop(0, '#000');
        fadeGradient.addColorStop(0.22, '#fff');
        fadeGradient.addColorStop(1, '#fff');
        fadeContext.fillStyle = fadeGradient;
        fadeContext.fillRect(0, 0, 2, 128);
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(140, 110),
            new THREE.MeshStandardMaterial({
                color: 0x0a1824, roughness: 0.88, metalness: 0.35,
                transparent: true, alphaMap: new THREE.CanvasTexture(fadeCanvas), depthWrite: false
            })
        );
        floor.position.set(0, -20, -17);
        scene.add(floor);
        const gridPositions = [];
        for (let column = -60; column <= 60; column += 6) gridPositions.push(column, -65, -16.95, column, 35, -16.95);
        for (let row = -65; row <= 35; row += 6) gridPositions.push(-60, row, -16.95, 60, row, -16.95);
        const gridGeometry = new THREE.BufferGeometry();
        gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(gridPositions, 3));
        this.grid = new THREE.LineSegments(gridGeometry, new THREE.LineBasicMaterial({ color: 0x224251, transparent: true, opacity: 0.27 }));
        scene.add(this.grid);

        for (const side of [-1, 1]) {
            for (let index = 0; index < 14; index++) {
                const station = new THREE.Group();
                const height = 3 + random() * 7;
                const width = 3 + random() * 4;
                box(station, [width + 1.2, 5.5, 0.8], [0, 0, -0.5], palette.dark);
                box(station, [width, 4.2, height], [0, 0, height * 0.5], index % 3 === 0 ? 0x25394b : 0x1a2939);
                box(station, [width + 0.25, 4.5, 0.3], [0, 0, height], 0x314859);
                box(station, [0.13, 3.8, 0.1], [side * width * 0.35, 0, height + 0.22], index % 4 === 0 ? palette.amber : 0x3c818a, true);
                for (let windowIndex = 0; windowIndex < 3; windowIndex++) {
                    box(station, [0.55, 0.1, 0.08], [-width * 0.22, -1.3 + windowIndex * 0.8, height + 0.22], 0x86a3aa, true);
                }
                station.position.set(side * (20 + random() * 16), index * 10 - 55, -16);
                scene.add(station);
                this.city.push(station);
            }
            const rail = box(scene, [0.09, 170, 0.1], [side * 17, 10, -16.5], 0x478d98, true);
            rail.material = new THREE.MeshBasicMaterial({ color: 0x396875, transparent: true, opacity: 0.5 });
        }
        const platform = new THREE.Group();
        ring(platform, 5.7, 0.035, palette.cyan, [0, 0, 0], 0.28);
        ring(platform, 5.4, 0.02, palette.cyan, [0, 0, 0], 0.18);
        for (let index = 0; index < 24; index++) {
            const angle = index / 24 * Math.PI * 2;
            box(platform, [0.07, index % 3 === 0 ? 0.55 : 0.22, 0.05], [Math.cos(angle) * 5.9, Math.sin(angle) * 5.9, 0], 0x487885, true, angle - Math.PI / 2);
        }
        platform.position.set(7, 1, -2);
        scene.add(platform);
        this.platform = platform;
        this.preview = { mesh: new THREE.Group() };
        buildPlayerModel(this.preview);
        this.preview.mesh.position.set(7, 2, 3.2);
        this.preview.mesh.scale.setScalar(1.95);
        this.preview.mesh.rotation.set(-0.12, -0.32, -0.16);
        scene.add(this.preview.mesh);

        for (let index = 0; index < 18; index++) {
            const effect = new THREE.Group();
            const halo = ring(effect, 1, 0.045, palette.amber, [0, 0, 0]);
            const flash = new THREE.Sprite(new THREE.SpriteMaterial({
                map: this.texture, color: palette.amber, transparent: true,
                blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
            }));
            flash.scale.setScalar(4);
            effect.add(flash);
            effect.visible = false;
            scene.add(effect);
            this.effects.push({ group: effect, halo, flash, life: 0, duration: 0, radius: 1 });
        }
    },
    burst(position, color = palette.amber, radius = 2.2) {
        const effect = this.effects.find(item => item.life <= 0);
        if (!effect) return;
        effect.group.position.copy(position);
        effect.group.visible = true;
        effect.life = effect.duration = radius > 5 ? 0.65 : 0.38;
        effect.radius = radius;
        effect.halo.material.color.setHex(color);
        effect.flash.material.color.setHex(color);
    },
    update(dt, state) {
        if (state === 0 || state === 1) this.elapsed += dt;
        const inMenu = state === 0;
        this.preview.mesh.visible = inMenu;
        this.platform.visible = inMenu;
        if (inMenu) {
            const decorativeTime = this.reducedMotion ? 0 : this.elapsed;
            this.preview.mesh.position.y = 2 + Math.sin(decorativeTime * 0.8) * 0.24;
            this.preview.mesh.rotation.y = -0.32 + Math.sin(decorativeTime * 0.35) * 0.18;
            this.preview.engineL.scale.y = this.preview.engineR.scale.y = 1 + Math.sin(decorativeTime * 8) * 0.16;
            this.platform.rotation.z = decorativeTime * 0.025;
            const narrow = window.innerWidth < 760;
            // 矮屏横屏（手机横放）时把机体挪到右侧，给左侧文案留出空间
            const short = window.innerHeight < 480;
            const narrowShort = narrow && short;
            this.preview.mesh.position.x = narrowShort ? 5.2 : (narrow ? 0 : 7);
            this.preview.mesh.position.y += narrowShort ? 2.6 : (narrow ? 7 : 0);
            this.preview.mesh.scale.setScalar(narrowShort ? 1.45 : (narrow ? 1.2 : 1.95));
            this.platform.position.x = narrowShort ? 5.2 : (narrow ? 0 : 7);
            this.platform.position.y = narrowShort ? 2.6 : (narrow ? 7 : 1);
        }
        if (state === 0 || state === 1) {
            const speed = state === 0 ? (this.reducedMotion ? 0 : 0.65) : 3;
            this.city.forEach(station => {
                station.position.y -= dt * speed;
                if (station.position.y < -65) station.position.y += 140;
            });
            this.grid.position.y = -(this.elapsed * speed) % 6;
            this.orbit.rotation.z += dt * 0.015;
        }
        if (state !== 1) return;
        for (const effect of this.effects) {
            if (effect.life <= 0) continue;
            effect.life -= dt;
            const progress = 1 - Math.max(effect.life, 0) / effect.duration;
            effect.halo.scale.setScalar(0.15 + progress * effect.radius);
            effect.halo.material.opacity = (1 - progress) * 0.8;
            effect.flash.scale.setScalar(effect.radius * (0.6 + progress));
            effect.flash.material.opacity = Math.pow(1 - progress, 3) * 0.8;
            if (effect.life <= 0) effect.group.visible = false;
        }
    },
    reset() {
        this.effects.forEach(effect => {
            effect.life = 0;
            effect.group.visible = false;
        });
    },
    setQuality(quality) {
        this.quality = quality;
        this.engine.renderer.setPixelRatio(quality === 'high' ? Math.min(window.devicePixelRatio, 1.5) : 1);
        this.engine.composer.setPixelRatio(this.engine.renderer.getPixelRatio());
        this.engine.bloomPass.enabled = quality === 'high';
    }
};
