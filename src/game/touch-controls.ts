import type { AppBase } from 'playcanvas';

import type { GameInput } from './input';

const el = (id: string) => {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing touch node #${id}`);
    return node;
};

export const prefersTouchControls = () =>
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(hover: none)').matches ||
    navigator.maxTouchPoints > 0;

export class TouchControls {
    private input: GameInput;
    private app: AppBase;
    private root: HTMLElement;
    private stick: HTMLElement;
    private knob: HTMLElement;
    private visible = false;

    constructor(input: GameInput, app: AppBase) {
        this.input = input;
        this.app = app;
        this.root = el('touch-controls');
        this.stick = el('stick-left');
        this.knob = el('stick-left-knob');

        this.bindHold(
            'btn-fire',
            () => this.input.setFire(true),
            () => this.input.setFire(false)
        );
        this.bindHold(
            'btn-aim',
            () => this.input.setAim(true),
            () => this.input.setAim(false)
        );
        this.bindHold(
            'btn-sprint',
            () => this.input.setSprint(true),
            () => this.input.setSprint(false)
        );
        this.bindPress('btn-jump', () => this.input.pressJump());
        this.bindPress('btn-reload', () => this.input.pressReload());
        this.bindPress('btn-heal', () => this.input.pressHeal());
        this.bindPress('btn-swap', () => this.input.pressSwap());

        this.app.on('joystick:left', this.onLeftStick);
        window.addEventListener('pointerdown', this.onFirstTouch);
        this.resetStick();
    }

    setVisible(visible: boolean) {
        this.visible = visible;
        this.root.hidden = !visible;
        document.body.classList.toggle('touch-ui', visible);
        if (!visible) this.resetStick();
    }

    destroy() {
        this.app.off('joystick:left', this.onLeftStick);
        window.removeEventListener('pointerdown', this.onFirstTouch);
    }

    private bindHold(id: string, down: () => void, up: () => void) {
        const button = el(id);
        const release = (event: PointerEvent) => {
            event.preventDefault();
            up();
        };
        button.addEventListener('pointerdown', (event) => {
            event.preventDefault();
            try {
                button.setPointerCapture(event.pointerId);
            } catch {
                // Capture can fail for an already-released pointer; the press still counts.
            }
            down();
        });
        button.addEventListener('pointerup', release);
        button.addEventListener('pointercancel', release);
    }

    private bindPress(id: string, press: () => void) {
        el(id).addEventListener('pointerdown', (event) => {
            event.preventDefault();
            press();
        });
    }

    private onLeftStick = (bx: number, by: number, sx: number, sy: number) => {
        if (!this.visible) return;
        if (bx < 0) {
            this.resetStick();
            return;
        }
        this.stick.style.left = `${bx}px`;
        this.stick.style.top = `${by}px`;
        this.stick.style.bottom = 'auto';
        this.knob.style.translate = `calc(-50% + ${sx - bx}px) calc(-50% + ${sy - by}px)`;
        this.stick.classList.add('active');
    };

    private resetStick() {
        this.stick.style.left = '';
        this.stick.style.top = '';
        this.stick.style.bottom = '';
        this.knob.style.translate = '';
        this.stick.classList.remove('active');
    }

    private onFirstTouch = (event: PointerEvent) => {
        if (event.pointerType === 'touch' && !this.root.hidden) {
            document.body.classList.add('touch-ui');
        }
    };
}
