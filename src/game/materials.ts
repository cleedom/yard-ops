import { Color, StandardMaterial } from 'playcanvas';

export const makeMaterial = (
    diffuse: [number, number, number],
    options?: { metalness?: number; gloss?: number; emissive?: [number, number, number] }
) => {
    const material = new StandardMaterial();
    material.diffuse = new Color(...diffuse);
    if (options?.metalness !== undefined) {
        material.useMetalness = true;
        material.metalness = options.metalness;
    }
    if (options?.gloss !== undefined) {
        material.gloss = options.gloss;
    }
    if (options?.emissive) {
        material.emissive = new Color(...options.emissive);
    }
    material.update();
    return material;
};

export const MATERIALS = {
    concrete: makeMaterial([0.28, 0.29, 0.27], { gloss: 0.18 }),
    wall: makeMaterial([0.22, 0.23, 0.21], { gloss: 0.12 }),
    rust: makeMaterial([0.42, 0.22, 0.12], { metalness: 0.45, gloss: 0.28 }),
    olive: makeMaterial([0.23, 0.28, 0.16], { metalness: 0.35, gloss: 0.3 }),
    navy: makeMaterial([0.16, 0.2, 0.26], { metalness: 0.4, gloss: 0.32 }),
    sand: makeMaterial([0.45, 0.38, 0.24], { metalness: 0.25, gloss: 0.22 }),
    crate: makeMaterial([0.36, 0.27, 0.16], { gloss: 0.2 }),
    barrel: makeMaterial([0.18, 0.2, 0.16], { metalness: 0.55, gloss: 0.4 }),
    dark: makeMaterial([0.08, 0.08, 0.08], { gloss: 0.35 }),
    skin: makeMaterial([0.62, 0.46, 0.34]),
    gun: makeMaterial([0.12, 0.12, 0.11], { metalness: 0.7, gloss: 0.45 }),
    flash: makeMaterial([1, 0.78, 0.32], { emissive: [1, 0.7, 0.2] })
};
