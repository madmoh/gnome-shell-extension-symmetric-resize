import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const directions = new Map([
    [Meta.GrabOp.RESIZING_NW, [-1, -1]],
    [Meta.GrabOp.RESIZING_N, [0, -1]],
    [Meta.GrabOp.RESIZING_NE, [1, -1]],
    [Meta.GrabOp.RESIZING_E, [1, 0]],
    [Meta.GrabOp.RESIZING_SE, [1, 1]],
    [Meta.GrabOp.RESIZING_S, [0, 1]],
    [Meta.GrabOp.RESIZING_SW, [-1, 1]],
    [Meta.GrabOp.RESIZING_W, [-1, 0]],
]);

export default class extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._begin = global.display.connect('grab-op-begin', (_, window, op) => {
            const direction = directions.get(op);
            if (direction)
                this._start(window, ...direction);
        });
        this._end = global.display.connect('grab-op-end', () => {
            const finish = this._finish;
            this._clear();
            finish?.(...global.get_pointer());
        });
    }

    _start(window, horizontal, vertical) {
        const center = this._settings.get_enum('center-modifier');
        const aspect = this._settings.get_enum('aspect-modifier');
        const actor = global.stage.get_grab_actor();
        if (!actor || !(center | aspect))
            return;

        const frame = window.get_frame_rect();
        const [startX, startY] = global.get_pointer();
        const resize = (x, y, state) => {
            const centered = state & center;
            const factor = centered ? 2 : 1;
            const dx = horizontal * (x - startX) * factor;
            const dy = vertical * (y - startY) * factor;
            let width = frame.width + dx;
            let height = frame.height + dy;
            if (state & aspect) {
                const sx = dx / frame.width;
                const sy = dy / frame.height;
                const scale = 1 + (Math.abs(sx) >= Math.abs(sy) ? sx : sy);
                width = frame.width * scale;
                height = frame.height * scale;
            }

            width = Math.max(1, Math.round(width));
            height = Math.max(1, Math.round(height));
            const anchorX = centered ? 0.5 : (1 - horizontal) / 2;
            const anchorY = centered ? 0.5 : (1 - vertical) / 2;
            window.move_resize_frame(true,
                Math.round(frame.x + anchorX * (frame.width - width)),
                Math.round(frame.y + anchorY * (frame.height - height)),
                width, height);
        };

        this._actor = actor;
        this._motion = actor.connect('captured-event', (_, event) => {
            if (event.type() !== Clutter.EventType.MOTION)
                return Clutter.EVENT_PROPAGATE;

            const modifiers = event.get_state() & (center | aspect);
            // Restore the native geometry once when the last modifier is released.
            if (!modifiers && !this._finish)
                return Clutter.EVENT_PROPAGATE;
            this._finish = modifiers ? resize : null;
            resize(...event.get_coords(), modifiers);
            return Clutter.EVENT_STOP;
        });
        this._destroy = actor.connect('destroy', () => {
            this._actor = null;
        });
    }

    _clear() {
        this._actor?.disconnect(this._motion);
        this._actor?.disconnect(this._destroy);
        this._actor = null;
        this._finish = null;
    }

    disable() {
        global.display.disconnect(this._begin);
        global.display.disconnect(this._end);
        this._clear();
        this._settings = null;
    }
}
