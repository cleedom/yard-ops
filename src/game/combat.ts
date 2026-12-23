import type { AppBase, Entity, RaycastResult, RigidBodyComponentSystem } from 'playcanvas';
import { math, Vec3 } from 'playcanvas';

import type { Combatant, WeaponState } from './types';

const start = new Vec3();
const end = new Vec3();
const dir = new Vec3();
const muzzle = new Vec3();

export const findCombatant = (entity: Entity | null, combatants: Combatant[]) => {
    let current: Entity | null = entity;
    while (current) {
        const match = combatants.find((c) => c.entity === current);
        if (match) return match;
        current = current.parent as Entity | null;
    }
    return null;
};

export const eyePosition = (combatant: Combatant, out = new Vec3()) => {
    const p = combatant.entity.getPosition();
    out.set(p.x, p.y + 0.72, p.z);
    return out;
};

const applySpread = (forward: Vec3, spreadDeg: number) => {
    if (spreadDeg <= 0) {
        dir.copy(forward);
        return dir;
    }
    const yaw = (Math.random() - 0.5) * spreadDeg * math.DEG_TO_RAD;
    const pitch = (Math.random() - 0.5) * spreadDeg * math.DEG_TO_RAD;
    dir.set(forward.x + Math.sin(yaw), forward.y + Math.sin(pitch), forward.z).normalize();
    return dir;
};

export type ShotResult = {
    hit: boolean;
    killed: boolean;
    headshot: boolean;
    victim: Combatant | null;
    point: Vec3 | null;
};

export const fireWeapon = (
    app: AppBase,
    shooter: Combatant,
    origin: Vec3,
    forward: Vec3,
    weapon: WeaponState,
    aiming: boolean,
    combatants: Combatant[],
    extraSpread = 0
): ShotResult => {
    const sys = app.systems.rigidbody as RigidBodyComponentSystem;
    const spread = (aiming ? weapon.def.adsSpread : weapon.def.hipSpread) + extraSpread;
    const shotDir = applySpread(forward, spread).clone();
    start.copy(origin);
    end.copy(origin).add(shotDir.mulScalar(weapon.def.range));

    const ignore = new Set<Entity>();
    const collect = (entity: Entity) => {
        ignore.add(entity);
        for (const child of entity.children) collect(child as Entity);
    };
    collect(shooter.entity);

    const hit = sys.raycastFirst(start, end, {
        filterCallback: (entity: Entity) => !ignore.has(entity)
    }) as RaycastResult | null;

    if (!hit) {
        return { hit: false, killed: false, headshot: false, victim: null, point: null };
    }

    const victim = findCombatant(hit.entity, combatants);
    if (!victim || !victim.alive || victim === shooter || victim.spawnProtect > 0) {
        return { hit: true, killed: false, headshot: false, victim: null, point: hit.point.clone() };
    }

    const headY = victim.entity.getPosition().y + 0.62;
    const headshot = hit.point.y >= headY;
    const damage = weapon.def.damage * (headshot ? weapon.def.headMultiplier : 1);
    victim.health = Math.max(0, victim.health - damage);
    const killed = victim.health <= 0;
    if (killed) {
        victim.alive = false;
        victim.deaths += 1;
        shooter.kills += 1;
        victim.respawnTimer = 3;
        victim.healTimer = 0;
    }

    return { hit: true, killed, headshot, victim, point: hit.point.clone() };
};

export const muzzlePosition = (combatant: Combatant) => {
    const flash = combatant.model.findByName('muzzle-flash');
    if (flash) {
        muzzle.copy(flash.getPosition());
        return muzzle;
    }
    return eyePosition(combatant, muzzle);
};

export const tickWeapon = (weapon: WeaponState, dt: number) => {
    weapon.cooldown = Math.max(0, weapon.cooldown - dt);
    if (weapon.reloading > 0) {
        weapon.reloading = Math.max(0, weapon.reloading - dt);
        if (weapon.reloading === 0) {
            const need = weapon.def.magSize - weapon.mag;
            const take = Math.min(need, weapon.reserve);
            weapon.mag += take;
            weapon.reserve -= take;
        }
    }
};

export const beginReload = (weapon: WeaponState) => {
    if (weapon.def.melee) return;
    if (weapon.reloading > 0) return;
    if (weapon.mag >= weapon.def.magSize) return;
    if (weapon.reserve <= 0) return;
    weapon.reloading = weapon.def.reloadTime;
};

export const canFire = (weapon: WeaponState) =>
    weapon.cooldown <= 0 && weapon.reloading <= 0 && (weapon.def.melee || weapon.mag > 0);

export const consumeShot = (weapon: WeaponState) => {
    weapon.cooldown = weapon.def.fireInterval;
    if (!weapon.def.melee) weapon.mag -= 1;
};
