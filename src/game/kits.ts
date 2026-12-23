import type { HealDef, HealId, KitDef, KitId } from './types';

export const HEALS: Record<HealId, HealDef> = {
    bandage: {
        id: 'bandage',
        name: 'Bandage Kit',
        duration: 2,
        amount: 40
    },
    medkit: {
        id: 'medkit',
        name: 'Med Kit',
        duration: 4,
        amount: 100
    }
};

export const KITS: Record<KitId, KitDef> = {
    marksman: {
        id: 'marksman',
        name: 'Kit 1  Marksman',
        role: 'Sniper, pistol, bandage kit',
        primary: 'sniper',
        secondary: 'pistol',
        heal: 'bandage'
    },
    support: {
        id: 'support',
        name: 'Kit 2  Support',
        role: 'LMG, SMG, med kit',
        primary: 'lmg',
        secondary: 'smg',
        heal: 'medkit'
    },
    cqb: {
        id: 'cqb',
        name: 'Kit 3  CQB',
        role: 'SMG, knife, med kit',
        primary: 'smg',
        secondary: 'knife',
        heal: 'medkit'
    }
};

export const KIT_LIST: KitDef[] = [KITS.marksman, KITS.support, KITS.cqb];
