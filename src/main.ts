import {
    AppBase,
    AppOptions,
    CameraComponentSystem,
    CollisionComponentSystem,
    Color,
    Entity,
    FILLMODE_FILL_WINDOW,
    FOG_EXP2,
    LightComponentSystem,
    math,
    Quat,
    RenderComponentSystem,
    RESOLUTION_AUTO,
    RigidBodyComponentSystem,
    ScriptComponentSystem,
    TONEMAP_ACES,
    Vec3,
    WasmModule,
    createGraphicsDevice
} from 'playcanvas';

import { addThirdPersonController } from './controller';
import { updateBot } from './game/bots';
import { createSoldier, setSoldierVisible } from './game/character';
import { beginReload, canFire, consumeShot, fireWeapon, tickWeapon } from './game/combat';
import { Hud } from './game/hud';
import { GameInput } from './game/input';
import { HEALS, KITS } from './game/kits';
import { buildYard, SPAWNS } from './game/map';
import { prefersTouchControls, TouchControls } from './game/touch-controls';
import type { Combatant, KitId } from './game/types';
import { activeWeapon, createWeaponState } from './game/weapons';
import './starter.css';

const BOT_KITS: KitId[] = ['marksman', 'support', 'cqb', 'support', 'cqb'];
const BOT_COLORS: [number, number, number][] = [
    [0.38, 0.22, 0.16],
    [0.2, 0.24, 0.3],
    [0.28, 0.3, 0.18],
    [0.32, 0.26, 0.16],
    [0.18, 0.2, 0.18]
];
const SCORE_LIMIT = 20;
const tmpForward = new Vec3();
const tmpQ = new Quat();
const face = new Vec3();

WasmModule.setConfig('Ammo', {
    glueUrl: './ammo/ammo.wasm.js',
    wasmUrl: './ammo/ammo.wasm.wasm'
});
await new Promise<void>((resolve) => {
    WasmModule.getInstance('Ammo', () => resolve());
});

const canvas = document.getElementById('application-canvas') as HTMLCanvasElement;
const device = await createGraphicsDevice(canvas);
device.maxPixelRatio = Math.min(window.devicePixelRatio, 2);

const createOptions = new AppOptions();
createOptions.graphicsDevice = device;
createOptions.componentSystems = [
    RenderComponentSystem,
    CameraComponentSystem,
    LightComponentSystem,
    ScriptComponentSystem,
    CollisionComponentSystem,
    RigidBodyComponentSystem
];

const app = new AppBase(canvas);
app.init(createOptions);
app.start();
app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
app.setCanvasResolution(RESOLUTION_AUTO);

const resize = () => app.resizeCanvas();
window.addEventListener('resize', resize);
app.on('destroy', () => {
    window.removeEventListener('resize', resize);
});

app.scene.ambientLight = new Color(0.5, 0.52, 0.54);
app.scene.exposure = 1.2;
app.scene.fog.type = FOG_EXP2;
app.scene.fog.color = new Color(0.62, 0.65, 0.67);
app.scene.fog.density = 0.007;

buildYard(app);

const camera = new Entity('camera');
camera.addComponent('camera', {
    clearColor: new Color(0.62, 0.65, 0.67),
    fov: 62,
    farClip: 120,
    toneMapping: TONEMAP_ACES
});
camera.setPosition(-12.8, 3.4, -15.4);
camera.lookAt(-12.8, 2.4, -12.8);
app.root.addChild(camera);

const light = new Entity('light');
light.addComponent('light', {
    type: 'directional',
    intensity: 2.4,
    castShadows: true,
    shadowBias: 0.2,
    normalOffsetBias: 0.05,
    shadowDistance: 48
});
light.setEulerAngles(50, 35, 0);
app.root.addChild(light);

const fill = new Entity('fill');
fill.addComponent('light', {
    type: 'directional',
    intensity: 0.55,
    castShadows: false
});
fill.setEulerAngles(20, 210, 0);
app.root.addChild(fill);

const playerRig = createSoldier(app, 'player', SPAWNS[0], [0.24, 0.3, 0.18]);
playerRig.entity.rigidbody?.teleport(SPAWNS[0][0], SPAWNS[0][1], SPAWNS[0][2]);
const controller = addThirdPersonController(playerRig.entity, camera, playerRig.model);

const combatants: Combatant[] = [];

const makeCombatant = (
    id: string,
    name: string,
    isPlayer: boolean,
    kitId: KitId,
    rig: ReturnType<typeof createSoldier>,
    color: [number, number, number]
): Combatant => {
    const kit = KITS[kitId];
    return {
        id,
        name,
        isPlayer,
        entity: rig.entity,
        model: rig.model,
        kit,
        weapons: [createWeaponState(kit.primary), createWeaponState(kit.secondary)],
        activeSlot: 0,
        health: 100,
        maxHealth: 100,
        alive: true,
        kills: 0,
        deaths: 0,
        spawnProtect: 4,
        healTimer: 0,
        healCooldown: 0,
        respawnTimer: 0,
        color
    };
};

const player = makeCombatant('player', 'You', true, 'marksman', playerRig, [0.24, 0.3, 0.18]);
combatants.push(player);

const botRigs = BOT_KITS.map((kitId, i) => {
    const spawn = SPAWNS[(i + 1) % SPAWNS.length];
    const rig = createSoldier(app, `bot-${i}`, spawn, BOT_COLORS[i]);
    const bot = makeCombatant(`bot-${i}`, `Opfor ${i + 1}`, false, kitId, rig, BOT_COLORS[i]);
    combatants.push(bot);
    return { bot, rig };
});

const input = new GameInput(canvas);
const hud = new Hud();
const touch = new TouchControls(input, app);
hud.showKitSelect(true);
touch.setVisible(false);

let deployed = false;
let matchOver: string | null = null;
let feed = 'Select a kit to deploy.';
let feedTimer = 0;
let touchUi = prefersTouchControls();

window.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') touchUi = true;
});

const pickSpawn = (who: Combatant) => {
    let best = SPAWNS[0];
    let bestScore = -Infinity;
    for (const spawn of SPAWNS) {
        let nearest = Infinity;
        for (const other of combatants) {
            if (other === who || !other.alive) continue;
            const dx = other.entity.getPosition().x - spawn[0];
            const dz = other.entity.getPosition().z - spawn[2];
            nearest = Math.min(nearest, Math.hypot(dx, dz));
        }
        if (nearest > bestScore) {
            bestScore = nearest;
            best = spawn;
        }
    }
    return best;
};

const resetCombatant = (who: Combatant, kitId = who.kit.id) => {
    const kit = KITS[kitId];
    who.kit = kit;
    who.weapons = [createWeaponState(kit.primary), createWeaponState(kit.secondary)];
    who.activeSlot = 0;
    who.health = who.maxHealth;
    who.alive = true;
    who.spawnProtect = 4;
    who.healTimer = 0;
    who.respawnTimer = 0;
    const spawn = pickSpawn(who);
    who.entity.rigidbody?.teleport(spawn[0], spawn[1], spawn[2]);
    who.entity.enabled = true;
    setSoldierVisible(who.model, true);
    if (who.entity.collision) who.entity.collision.enabled = true;
    if (who.isPlayer) {
        controller._yaw = Math.atan2(spawn[0], spawn[2]) * math.RAD_TO_DEG;
        controller._pitch = 8;
    }
};

const applyKit = (kitId: KitId) => {
    resetCombatant(player, kitId);
    deployed = true;
    hud.showKitSelect(false);
    touch.setVisible(touchUi);
    feed = touchUi
        ? `${KITS[kitId].name} ready. Use the left stick to move and drag the right side to look.`
        : `${KITS[kitId].name} ready. Click the yard to fight.`;
};

hud.onKitSelected = (kitId) => applyKit(kitId);

const playerGrounded = () => Boolean((controller as { _grounded?: boolean })._grounded);

const faceCamera = () => {
    tmpQ.setFromEulerAngles(0, controller._yaw, 0);
    tmpQ.transformVector(Vec3.FORWARD, face);
    controller._modelYaw = Math.atan2(face.x, face.z) * math.RAD_TO_DEG;
    player.model.setLocalEulerAngles(0, controller._modelYaw, 0);
};

app.on('update', (dt: number) => {
    if (!deployed) {
        hud.showKitSelect(true);
        return;
    }

    const weapon = activeWeapon(player.weapons, player.activeSlot);
    tickWeapon(weapon, dt);
    player.spawnProtect = Math.max(0, player.spawnProtect - dt);
    player.healCooldown = Math.max(0, player.healCooldown - dt);
    feedTimer = Math.max(0, feedTimer - dt);
    if (feedTimer === 0) hud.setFeed(feed);

    touch.setVisible(touchUi);

    const aiming = input.rightDown && player.alive && player.healTimer <= 0;
    const sprinting = input.sprintHeld || input.keys.has('ShiftLeft') || input.keys.has('ShiftRight');
    controller.cameraDistance = aiming ? 1.7 : 3.1;
    controller._targetCameraDistance = controller.cameraDistance;
    controller.cameraHeight = aiming ? 1.68 : 1.62;
    if (camera.camera) camera.camera.fov = aiming ? (weapon.def.id === 'sniper' ? 32 : 48) : 62;

    if (!player.alive) {
        controller.speedGround = 0;
        player.respawnTimer = Math.max(0, player.respawnTimer - dt);
        setSoldierVisible(player.model, false);
        if (player.entity.collision) player.entity.collision.enabled = false;
        if (player.respawnTimer <= 0 && !matchOver) resetCombatant(player);
    } else if (player.healTimer > 0) {
        controller.speedGround = 12;
        player.healTimer = Math.max(0, player.healTimer - dt);
        if (player.healTimer === 0) {
            player.health = Math.min(player.maxHealth, player.health + HEALS[player.kit.heal].amount);
            player.healCooldown = 6;
        }
    } else {
        controller.speedGround = sprinting ? weapon.def.moveSpeed + 10 : weapon.def.moveSpeed;
    }

    const slot = input.consumeSlot();
    if (slot !== null && player.alive) player.activeSlot = slot;
    if (input.consumeSwap() && player.alive) player.activeSlot = player.activeSlot === 0 ? 1 : 0;
    if (input.consumeJump() && player.alive && player.healTimer <= 0 && playerGrounded()) {
        player.entity.rigidbody?.applyImpulse(0, controller.jumpForce, 0);
    }
    if (input.consumeReload() && player.alive) beginReload(activeWeapon(player.weapons, player.activeSlot));
    if (
        input.consumeHeal() &&
        player.alive &&
        player.healTimer <= 0 &&
        player.healCooldown <= 0 &&
        player.health < player.maxHealth
    ) {
        player.healTimer = HEALS[player.kit.heal].duration;
    }

    const current = activeWeapon(player.weapons, player.activeSlot);
    const firePressed = input.consumeFire();
    const wantsFire = current.def.automatic ? input.mouseDown || firePressed : firePressed;

    if (player.alive && player.healTimer <= 0 && wantsFire && canFire(current) && !matchOver) {
        consumeShot(current);
        tmpForward.copy(camera.forward);
        const origin = camera.getPosition();
        const flash = player.model.findByName('muzzle-flash');
        if (flash) flash.enabled = true;
        const result = fireWeapon(app, player, origin, tmpForward, current, aiming, combatants);
        controller._pitch = math.clamp(controller._pitch + current.def.recoil, -30, 75);
        if (result.victim) {
            hud.flashHit(result.headshot);
            if (result.killed) {
                feed = `You eliminated ${result.victim.name}`;
                feedTimer = 2.4;
                hud.setFeed(feed);
            }
        }
    } else {
        const flash = player.model.findByName('muzzle-flash');
        if (flash && current.cooldown < current.def.fireInterval - 0.04) flash.enabled = false;
    }

    for (const { bot } of botRigs) {
        const wasAlive = bot.alive;
        const before = combatants.map((c) => c.health);
        updateBot(app, bot, combatants, dt);
        if (!bot.alive) {
            setSoldierVisible(bot.model, false);
            if (bot.entity.collision) bot.entity.collision.enabled = false;
            bot.respawnTimer = Math.max(0, bot.respawnTimer - dt);
            if (bot.respawnTimer <= 0 && !matchOver) resetCombatant(bot);
        } else if (!wasAlive) {
            setSoldierVisible(bot.model, true);
        }
        for (let i = 0; i < combatants.length; i++) {
            if (before[i] > 0 && combatants[i].health <= 0 && combatants[i] !== player) {
                feed = `${combatants[i].name} is down`;
                feedTimer = 2;
                hud.setFeed(feed);
            }
        }
    }

    if (player.health <= 0 && player.alive) {
        player.alive = false;
        player.deaths += 1;
        player.respawnTimer = 3;
    }

    const leader = combatants.slice().sort((a, b) => b.kills - a.kills)[0];
    if (!matchOver && leader && leader.kills >= SCORE_LIMIT) {
        matchOver = `${leader.name} wins with ${leader.kills} eliminations`;
    }

    hud.render(player, combatants, aiming, matchOver);
});

app.on('postUpdate', () => {
    if (deployed && player.alive && (input.rightDown || input.mouseDown)) faceCamera();
});

app.on('destroy', () => {
    input.destroy();
    touch.destroy();
});
