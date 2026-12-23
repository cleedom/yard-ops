import { HEALS, KIT_LIST } from './kits';
import type { Combatant, KitId } from './types';
import { activeWeapon } from './weapons';

const el = (id: string) => {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing HUD node #${id}`);
    return node;
};

export class Hud {
    onKitSelected: ((kit: KitId) => void) | null = null;

    constructor() {
        const kits = el('kit-list');
        kits.replaceChildren();
        for (const kit of KIT_LIST) {
            const button = document.createElement('button');
            button.type = 'button';
            button.innerHTML = `<strong>${kit.name}</strong><span>${kit.role}</span>`;
            button.addEventListener('click', () => this.onKitSelected?.(kit.id));
            kits.appendChild(button);
        }
    }

    showKitSelect(visible: boolean) {
        el('kit-select').hidden = !visible;
        el('play-hud').hidden = visible;
    }

    setFeed(text: string) {
        el('kill-feed').textContent = text;
    }

    flashHit(headshot: boolean) {
        const marker = el('hit-marker');
        marker.classList.toggle('head', headshot);
        marker.classList.add('show');
        window.setTimeout(() => marker.classList.remove('show'), 90);
    }

    render(player: Combatant, combatants: Combatant[], aiming: boolean, matchOver: string | null) {
        const weapon = activeWeapon(player.weapons, player.activeSlot);
        const heal = HEALS[player.kit.heal];
        el('health-fill').style.width = `${(player.health / player.maxHealth) * 100}%`;
        el('health-text').textContent = `${Math.ceil(player.health)}`;
        el('kit-name').textContent = player.kit.name;
        el('weapon-name').textContent = weapon.def.name;
        el('ammo-text').textContent = weapon.def.melee
            ? 'MELEE'
            : weapon.reloading > 0
              ? 'RELOADING'
              : `${weapon.mag} / ${weapon.reserve}`;
        const healHint = document.body.classList.contains('touch-ui') ? '' : '  [Q]';
        el('heal-text').textContent =
            player.healTimer > 0 ? `${heal.name} ${player.healTimer.toFixed(1)}s` : `${heal.name}${healHint}`;
        el('score-text').textContent = `${player.kills} kills`;
        el('crosshair').classList.toggle('ads', aiming);
        el('death-banner').hidden = player.alive;
        el('death-banner').textContent = player.alive ? '' : `Down  ·  respawn in ${player.respawnTimer.toFixed(1)}s`;
        el('match-banner').hidden = !matchOver;
        el('match-banner').textContent = matchOver ?? '';

        const board = combatants
            .slice()
            .sort((a, b) => b.kills - a.kills)
            .map((c) => `${c.name}  ${c.kills}`)
            .join('\n');
        el('scoreboard').textContent = board;
    }
}
