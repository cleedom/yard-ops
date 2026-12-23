declare module 'playcanvas/scripts/esm/third-person-controller.mjs' {
    import type { Entity, Script as PcScript } from 'playcanvas';
    import { Script } from 'playcanvas';

    export class ThirdPersonController extends Script {
        camera: Entity;
        characterModel: Entity | null;
        lookSens: number;
        invertLookY: boolean;
        speedGround: number;
        speedAir: number;
        cameraDistance: number;
        cameraHeight: number;
        cameraDistanceMin: number;
        cameraDistanceMax: number;
        initialPitch: number;
        jumpForce: number;
        _yaw: number;
        _pitch: number;
        _modelYaw: number;
        _targetCameraDistance: number;
    }

    export type ThirdPersonControllerScript = PcScript;
}
