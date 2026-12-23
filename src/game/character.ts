import type { AppBase, StandardMaterial } from 'playcanvas';
import { Entity, Vec3 } from 'playcanvas';

import { makeMaterial, MATERIALS } from './materials';

const part = (
    parent: Entity,
    name: string,
    position: [number, number, number],
    scale: [number, number, number],
    material: StandardMaterial
) => {
    const entity = new Entity(name);
    entity.addComponent('render', { type: 'box', material });
    entity.setLocalPosition(...position);
    entity.setLocalScale(...scale);
    parent.addChild(entity);
    return entity;
};

const limb = (
    model: Entity,
    name: string,
    position: [number, number, number],
    offset: number,
    scale: [number, number, number],
    material: StandardMaterial
) => {
    const joint = new Entity(name);
    joint.setLocalPosition(...position);
    model.addChild(joint);
    part(joint, `${name}-mesh`, [0, offset, 0], scale, material);
};

export const createSoldier = (
    app: AppBase,
    name: string,
    position: [number, number, number],
    cloth: [number, number, number]
) => {
    const shirt = makeMaterial(cloth, { gloss: 0.2 });
    const pants = makeMaterial([cloth[0] * 0.7, cloth[1] * 0.7, cloth[2] * 0.7], { gloss: 0.18 });
    const helmet = makeMaterial([cloth[0] * 0.55, cloth[1] * 0.6, cloth[2] * 0.45], { metalness: 0.3, gloss: 0.35 });

    const entity = new Entity(name);
    app.root.addChild(entity);
    entity.setPosition(...position);
    entity.addComponent('collision', {
        type: 'box',
        halfExtents: new Vec3(0.4, 1.2, 0.4),
        linearOffset: new Vec3(0, 0.2, 0)
    });
    entity.addComponent('rigidbody', {
        type: 'dynamic',
        mass: 70,
        angularFactor: Vec3.ZERO,
        friction: 0.4,
        restitution: 0
    });

    const model = new Entity('character');
    model.setLocalPosition(0, 0.3, 0);
    part(model, 'body', [0, 0, 0], [0.56, 0.88, 0.38], shirt);
    part(model, 'head', [0, 0.76, 0], [0.42, 0.42, 0.42], MATERIALS.skin);
    part(model, 'helmet', [0, 0.92, 0], [0.5, 0.22, 0.5], helmet);
    limb(model, 'left-arm', [-0.38, 0.44, 0], -0.44, [0.18, 0.88, 0.32], shirt);
    limb(model, 'right-arm', [0.38, 0.44, 0], -0.44, [0.18, 0.88, 0.32], shirt);
    limb(model, 'left-leg', [-0.15, -0.44, 0], -0.43, [0.24, 0.86, 0.34], pants);
    limb(model, 'right-leg', [0.15, -0.44, 0], -0.43, [0.24, 0.86, 0.34], pants);

    // Controller and bot yaw use atan2(x, z), which faces local +Z. Keep the gun on that axis
    // so it sits in front of the soldier instead of out the back.
    const gun = part(model, 'weapon', [0.28, 0.08, 0.42], [0.08, 0.1, 0.72], MATERIALS.gun);
    const flash = part(model, 'muzzle-flash', [0.28, 0.1, 0.82], [0.08, 0.08, 0.12], MATERIALS.flash);
    flash.enabled = false;

    entity.addChild(model);
    return { entity, model, gun, flash };
};

export const setSoldierVisible = (model: Entity, visible: boolean) => {
    model.enabled = visible;
};
