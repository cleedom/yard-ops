import type { WeaponDef, WeaponId, WeaponState } from './types';

export const WEAPONS: Record<WeaponId, WeaponDef> = {
    sniper: {
        id: 'sniper',
        name: 'M24',
        slot: 1,
        damage: 78,
        headMultiplier: 2.1,
        fireInterval: 1.15,
        magSize: 5,
        reserve: 25,
        reloadTime: 2.8,
        range: 90,
        hipSpread: 4.8,
        adsSpread: 0.12,
        recoil: 3.4,
        automatic: false,
        melee: false,
        moveSpeed: 48
    },
    pistol: {
        id: 'pistol',
        name: 'M9',
        slot: 2,
        damage: 24,
        headMultiplier: 1.8,
        fireInterval: 0.18,
        magSize: 15,
        reserve: 60,
        reloadTime: 1.5,
        range: 32,
        hipSpread: 1.8,
        adsSpread: 0.45,
        recoil: 0.7,
        automatic: false,
        melee: false,
        moveSpeed: 62
    },
    lmg: {
        id: 'lmg',
        name: 'M249',
        slot: 1,
        damage: 20,
        headMultiplier: 1.5,
        fireInterval: 0.085,
        magSize: 80,
        reserve: 160,
        reloadTime: 4.4,
        range: 48,
        hipSpread: 2.6,
        adsSpread: 0.7,
        recoil: 0.55,
        automatic: true,
        melee: false,
        moveSpeed: 42
    },
    smg: {
        id: 'smg',
        name: 'MP5',
        slot: 1,
        damage: 17,
        headMultiplier: 1.55,
        fireInterval: 0.072,
        magSize: 30,
        reserve: 120,
        reloadTime: 2.1,
        range: 26,
        hipSpread: 2.1,
        adsSpread: 0.55,
        recoil: 0.42,
        automatic: true,
        melee: false,
        moveSpeed: 64
    },
    knife: {
        id: 'knife',
        name: 'Combat Knife',
        slot: 2,
        damage: 55,
        headMultiplier: 1.4,
        fireInterval: 0.55,
        magSize: 1,
        reserve: 0,
        reloadTime: 0,
        range: 2.3,
        hipSpread: 0,
        adsSpread: 0,
        recoil: 0,
        automatic: false,
        melee: true,
        moveSpeed: 70
    }
};

export const createWeaponState = (id: WeaponId): WeaponState => {
    const def = WEAPONS[id];
    return {
        def,
        mag: def.magSize,
        reserve: def.reserve,
        cooldown: 0,
        reloading: 0
    };
};

export const activeWeapon = (weapons: WeaponState[], slot: 0 | 1) => weapons[slot];
