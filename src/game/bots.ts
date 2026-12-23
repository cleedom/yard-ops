import type { AppBase, Entity, RigidBodyComponentSystem } from 'playcanvas';
import { math, Vec3 } from 'playcanvas';

import { beginReload, canFire, consumeShot, eyePosition, fireWeapon, tickWeapon } from './combat';
import { HEALS } from './kits';
import type { Combatant } from './types';
import { activeWeapon } from './weapons';

const wish = new Vec3();
const toTarget = new Vec3();
const eye = new Vec3();
const targetEye = new Vec3();

const livingEnemies = (self: Combatant, combatants: Combatant[]) => combatants.filter((c) => c !== self && c.alive);

const nearestEnemy = (self: Combatant, combatants: Combatant[]) => {
    const enemies = livingEnemies(self, combatants);
    let best: Combatant | null = null;
    let bestDist = Infinity;
    const origin = self.entity.getPosition();
    for (const enemy of enemies) {
        const dist = origin.distance(enemy.entity.getPosition());
        if (dist < bestDist) {
            best = enemy;
            bestDist = dist;
        }
    }
    return best;
};

const hasLineOfSight = (app: AppBase, self: Combatant, target: Combatant, combatants: Combatant[]) => {
    const sys = app.systems.rigidbody as RigidBodyComponentSystem;
    eyePosition(self, eye);
    eyePosition(target, targetEye);
    const hit = sys.raycastFirst(eye, targetEye, {
        filterCallback: (entity: Entity) => {
            let current: Entity | null = entity;
            while (current) {
                if (current === self.entity) return false;
                current = current.parent as Entity | null;
            }
            return true;
        }
    });
    if (!hit) return false;
    let current: Entity | null = hit.entity;
    while (current) {
        if (current === target.entity) return true;
        current = current.parent as Entity | null;
    }
    return combatants.some((c) => c.entity === hit.entity && c === target);
};

export const updateBot = (app: AppBase, bot: Combatant, combatants: Combatant[], dt: number) => {
    const weapon = activeWeapon(bot.weapons, bot.activeSlot);
    tickWeapon(weapon, dt);
    bot.spawnProtect = Math.max(0, bot.spawnProtect - dt);
    bot.healCooldown = Math.max(0, bot.healCooldown - dt);

    const body = bot.entity.rigidbody;
    if (!body) return;

    if (!bot.alive) {
        body.linearVelocity = Vec3.ZERO;
        return;
    }

    if (bot.healTimer > 0) {
        bot.healTimer = Math.max(0, bot.healTimer - dt);
        body.linearVelocity = new Vec3(0, body.linearVelocity.y, 0);
        if (bot.healTimer === 0) {
            bot.health = Math.min(bot.maxHealth, bot.health + HEALS[bot.kit.heal].amount);
            bot.healCooldown = 8;
        }
        return;
    }

    if (bot.health < 42 && bot.healCooldown <= 0) {
        bot.healTimer = HEALS[bot.kit.heal].duration;
        return;
    }

    const enemy = nearestEnemy(bot, combatants);
    if (!enemy) {
        body.linearVelocity = new Vec3(0, body.linearVelocity.y, 0);
        return;
    }

    const pos = bot.entity.getPosition();
    const enemyPos = enemy.entity.getPosition();
    toTarget.sub2(enemyPos, pos);
    const distance = Math.hypot(toTarget.x, toTarget.z);
    const yaw = Math.atan2(toTarget.x, toTarget.z) * math.RAD_TO_DEG;
    bot.model.setLocalEulerAngles(0, yaw, 0);

    const los = hasLineOfSight(app, bot, enemy, combatants);
    const inRange = distance <= weapon.def.range * 0.92;
    const preferClose = weapon.def.melee || weapon.def.id === 'smg';
    const holdDistance = preferClose ? 6 : weapon.def.id === 'sniper' ? 16 : 11;

    if (!los || distance > holdDistance) {
        wish.set(toTarget.x, 0, toTarget.z);
        if (wish.length() > 0.001) wish.normalize();
        const speed = weapon.def.moveSpeed * 0.075;
        body.linearVelocity = new Vec3(wish.x * speed, body.linearVelocity.y, wish.z * speed);
    } else {
        const strafe = Math.sin(performance.now() / 400 + bot.entity.getPosition().x) * 2.4;
        body.linearVelocity = new Vec3(strafe, body.linearVelocity.y, 0);
    }

    if (weapon.mag <= 0) beginReload(weapon);

    if (los && inRange && canFire(weapon)) {
        consumeShot(weapon);
        eyePosition(bot, eye);
        toTarget.sub2(targetEye, eye).normalize();
        const flash = bot.model.findByName('muzzle-flash');
        if (flash) flash.enabled = true;
        fireWeapon(app, bot, eye, toTarget, weapon, false, combatants, 3.5);
    } else {
        const flash = bot.model.findByName('muzzle-flash');
        if (flash && weapon.cooldown < weapon.def.fireInterval - 0.05) flash.enabled = false;
    }
};
