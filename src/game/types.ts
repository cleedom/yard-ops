import type { Entity } from 'playcanvas';

export type WeaponId = 'sniper' | 'pistol' | 'lmg' | 'smg' | 'knife';
export type HealId = 'bandage' | 'medkit';
export type KitId = 'marksman' | 'support' | 'cqb';

export type WeaponDef = {
    id: WeaponId;
    name: string;
    slot: 1 | 2;
    damage: number;
    headMultiplier: number;
    fireInterval: number;
    magSize: number;
    reserve: number;
    reloadTime: number;
    range: number;
    hipSpread: number;
    adsSpread: number;
    recoil: number;
    automatic: boolean;
    melee: boolean;
    moveSpeed: number;
};

export type HealDef = {
    id: HealId;
    name: string;
    duration: number;
    amount: number;
};

export type KitDef = {
    id: KitId;
    name: string;
    role: string;
    primary: WeaponId;
    secondary: WeaponId;
    heal: HealId;
};

export type WeaponState = {
    def: WeaponDef;
    mag: number;
    reserve: number;
    cooldown: number;
    reloading: number;
};

export type Combatant = {
    id: string;
    name: string;
    isPlayer: boolean;
    entity: Entity;
    model: Entity;
    kit: KitDef;
    weapons: WeaponState[];
    activeSlot: 0 | 1;
    health: number;
    maxHealth: number;
    alive: boolean;
    kills: number;
    deaths: number;
    spawnProtect: number;
    healTimer: number;
    healCooldown: number;
    respawnTimer: number;
    color: [number, number, number];
};
