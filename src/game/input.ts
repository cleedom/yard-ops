export class GameInput {
    readonly keys = new Set<string>();
    mouseDown = false;
    rightDown = false;
    firePressed = false;
    reloadPressed = false;
    healPressed = false;
    slotPressed: 0 | 1 | null = null;

    private canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        canvas.addEventListener('mousedown', this.onMouseDown);
        window.addEventListener('mouseup', this.onMouseUp);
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

    consumeSlot() {
        const slot = this.slotPressed;
        this.slotPressed = null;
        return slot;
    }

    destroy() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        this.canvas.removeEventListener('mousedown', this.onMouseDown);
        window.removeEventListener('mouseup', this.onMouseUp);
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

    private onMouseDown = (event: MouseEvent) => {
        if (event.button === 0) {
            this.mouseDown = true;
            this.firePressed = true;
        }
        if (event.button === 2) this.rightDown = true;
    };

    private onMouseUp = (event: MouseEvent) => {
        if (event.button === 0) this.mouseDown = false;
        if (event.button === 2) this.rightDown = false;
    };

    private onContextMenu = (event: Event) => {
        event.preventDefault();
    };
}
