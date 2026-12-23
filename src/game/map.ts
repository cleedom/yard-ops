import type { AppBase, StandardMaterial } from 'playcanvas';
import { Entity, Vec3 } from 'playcanvas';

import { MATERIALS } from './materials';

export const MAP_HALF = 16;
export const SPAWNS: [number, number, number][] = [
    [-12.8, 1.15, -12.8],
    [12.8, 1.15, -12.8],
    [-12.8, 1.15, 12.8],
    [12.8, 1.15, 12.8],
    [0, 1.15, -13.6],
    [0, 1.15, 13.6]
];

const addStaticBox = (
    app: AppBase,
    name: string,
    position: [number, number, number],
    scale: [number, number, number],
    material: StandardMaterial,
    yaw = 0
) => {
    const entity = new Entity(name);
    app.root.addChild(entity);
    entity.setPosition(...position);
    entity.setEulerAngles(0, yaw, 0);
    entity.setLocalScale(...scale);
    entity.addComponent('render', { type: 'box', material });
    entity.addComponent('collision', {
        type: 'box',
        halfExtents: new Vec3(scale[0] / 2, scale[1] / 2, scale[2] / 2)
    });
    entity.addComponent('rigidbody', { type: 'static', friction: 0.8 });
    return entity;
};

const addContainer = (
    app: AppBase,
    name: string,
    position: [number, number, number],
    yaw: number,
    material: StandardMaterial,
    open: boolean
) => {
    const length = 6.06;
    const height = 2.59;
    const width = 2.44;
    const y = height / 2;

    if (!open) {
        addStaticBox(app, name, [position[0], y, position[2]], [length, height, width], material, yaw);
        return;
    }

    const root = new Entity(name);
    app.root.addChild(root);
    root.setPosition(position[0], 0, position[2]);
    root.setEulerAngles(0, yaw, 0);

    const wall = 0.12;
    const parts: { suffix: string; local: [number, number, number]; scale: [number, number, number] }[] = [
        { suffix: 'floor', local: [0, wall / 2, 0], scale: [length, wall, width] },
        { suffix: 'roof', local: [0, height - wall / 2, 0], scale: [length, wall, width] },
        { suffix: 'left', local: [0, height / 2, width / 2 - wall / 2], scale: [length, height, wall] },
        { suffix: 'right', local: [0, height / 2, -width / 2 + wall / 2], scale: [length, height, wall] }
    ];

    for (const part of parts) {
        const entity = new Entity(`${name}-${part.suffix}`);
        root.addChild(entity);
        entity.setLocalPosition(...part.local);
        entity.setLocalScale(...part.scale);
        entity.addComponent('render', { type: 'box', material });
        entity.addComponent('collision', {
            type: 'box',
            halfExtents: new Vec3(part.scale[0] / 2, part.scale[1] / 2, part.scale[2] / 2)
        });
        entity.addComponent('rigidbody', { type: 'static', friction: 0.8 });
    }
};

export const buildYard = (app: AppBase) => {
    addStaticBox(app, 'ground', [0, -0.1, 0], [MAP_HALF * 2, 0.2, MAP_HALF * 2], MATERIALS.concrete);

    const wallH = 4.2;
    const wallT = 0.5;
    const wallY = wallH / 2;
    addStaticBox(app, 'wall-n', [0, wallY, MAP_HALF], [MAP_HALF * 2 + wallT, wallH, wallT], MATERIALS.wall);
    addStaticBox(app, 'wall-s', [0, wallY, -MAP_HALF], [MAP_HALF * 2 + wallT, wallH, wallT], MATERIALS.wall);
    addStaticBox(app, 'wall-e', [MAP_HALF, wallY, 0], [wallT, wallH, MAP_HALF * 2], MATERIALS.wall);
    addStaticBox(app, 'wall-w', [-MAP_HALF, wallY, 0], [wallT, wallH, MAP_HALF * 2], MATERIALS.wall);

    addContainer(app, 'center-nw', [-3.3, 0, 3.3], 0, MATERIALS.olive, false);
    addContainer(app, 'center-ne', [3.3, 0, 3.3], 0, MATERIALS.rust, true);
    addContainer(app, 'center-sw', [-3.3, 0, -3.3], 0, MATERIALS.navy, true);
    addContainer(app, 'center-se', [3.3, 0, -3.3], 0, MATERIALS.sand, false);

    addContainer(app, 'north-west', [-7.4, 0, 10.4], 18, MATERIALS.navy, true);
    addContainer(app, 'north-east', [7.4, 0, 10.4], -18, MATERIALS.olive, false);
    addContainer(app, 'south-west', [-7.4, 0, -10.4], -18, MATERIALS.sand, false);
    addContainer(app, 'south-east', [7.4, 0, -10.4], 18, MATERIALS.rust, true);
    addContainer(app, 'west-north', [-10.6, 0, 5.6], 90, MATERIALS.rust, false);
    addContainer(app, 'west-south', [-10.6, 0, -5.6], 90, MATERIALS.olive, true);
    addContainer(app, 'east-north', [10.6, 0, 5.6], 90, MATERIALS.sand, true);
    addContainer(app, 'east-south', [10.6, 0, -5.6], 90, MATERIALS.navy, false);

    addStaticBox(app, 'crate-nw', [-14.5, 0.55, 14.4], [1.2, 1.1, 1.2], MATERIALS.crate, 12);
    addStaticBox(app, 'crate-ne', [14.5, 0.55, 14.4], [1.2, 1.1, 1.2], MATERIALS.crate, -8);
    addStaticBox(app, 'crate-sw', [-14.5, 0.55, -14.4], [1.2, 1.1, 1.2], MATERIALS.crate, 20);
    addStaticBox(app, 'crate-se', [14.5, 0.55, -14.4], [1.2, 1.1, 1.2], MATERIALS.crate, -16);
    addStaticBox(app, 'crate-mid-w', [-8.8, 0.5, 0], [1.2, 1, 1.2], MATERIALS.crate);
    addStaticBox(app, 'crate-mid-e', [8.8, 0.5, 0], [1.2, 1, 1.2], MATERIALS.crate);
    addStaticBox(app, 'stack-a', [-3.3, 0.5, 0.2], [1.3, 1, 1.3], MATERIALS.crate);
    addStaticBox(app, 'stack-b', [-3.3, 1.5, 0.2], [1.2, 1, 1.2], MATERIALS.crate);
    addStaticBox(app, 'barrel-n', [1.6, 0.55, 8.4], [0.7, 1.1, 0.7], MATERIALS.barrel);
    addStaticBox(app, 'barrel-s', [-1.8, 0.55, -8.2], [0.7, 1.1, 0.7], MATERIALS.barrel);
    addStaticBox(app, 'jersey-w', [-6.2, 0.45, 0.2], [0.5, 0.9, 2.4], MATERIALS.wall);
    addStaticBox(app, 'jersey-e', [6.2, 0.45, -0.2], [0.5, 0.9, 2.4], MATERIALS.wall);
};
