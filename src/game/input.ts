export class GameInput {
    readonly keys = new Set<string>();
    mouseDown = false;
    rightDown = false;
    firePressed = false;
    reloadPressed = false;
    healPressed = false;
    jumpPressed = false;
    swapPressed = false;
    sprintHeld = false;
    slotPressed: 0 | 1 | null = null;

    private canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        canvas.addEventListener('pointerdown', this.onPointerDown);
        window.addEventListener('pointerup', this.onPointerUp);
        canvas.addEventListener('contextmenu', this.onContextMenu);
    }

    consumeFire() {
        const pressed = this.firePressed;
        this.firePressed = false;
        return pressed;
    }

    consumeReload() {
        const pressed = this.reloadPressed;
        this.reloadPressed = false;
        return pressed;
    }

    consumeHeal() {
        const pressed = this.healPressed;
        this.healPressed = false;
        return pressed;
    }

    consumeJump() {
        const pressed = this.jumpPressed;
        this.jumpPressed = false;
        return pressed;
    }

    consumeSlot() {
        const slot = this.slotPressed;
        this.slotPressed = null;
        return slot;
    }

    consumeSwap() {
        const pressed = this.swapPressed;
        this.swapPressed = false;
        return pressed;
    }

    setFire(down: boolean) {
        this.mouseDown = down;
        if (down) this.firePressed = true;
    }

    setAim(down: boolean) {
        this.rightDown = down;
    }

    setSprint(down: boolean) {
        this.sprintHeld = down;
    }

    pressJump() {
        this.jumpPressed = true;
    }

    pressReload() {
        this.reloadPressed = true;
    }

    pressHeal() {
        this.healPressed = true;
    }

    pressSwap() {
        this.swapPressed = true;
    }

    destroy() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        this.canvas.removeEventListener('pointerdown', this.onPointerDown);
        window.removeEventListener('pointerup', this.onPointerUp);
        this.canvas.removeEventListener('contextmenu', this.onContextMenu);
    }

    private onKeyDown = (event: KeyboardEvent) => {
        this.keys.add(event.code);
        if (event.code === 'KeyR') this.reloadPressed = true;
        if (event.code === 'KeyQ') this.healPressed = true;
        if (event.code === 'Digit1') this.slotPressed = 0;
        if (event.code === 'Digit2') this.slotPressed = 1;
    };

    private onKeyUp = (event: KeyboardEvent) => {
        this.keys.delete(event.code);
    };

    private onPointerDown = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        if (event.button === 0) {
            this.mouseDown = true;
            this.firePressed = true;
        }
        if (event.button === 2) this.rightDown = true;
    };

    private onPointerUp = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        if (event.button === 0) this.mouseDown = false;
        if (event.button === 2) this.rightDown = false;
    };

    private onContextMenu = (event: Event) => {
        event.preventDefault();
    };
}
