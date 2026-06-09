import { vec3, quat } from './cs380/gl-matrix.js';

// Catmull-Rom spline for vec3, t in [0,1] between p1 and p2
function catmullRom(out, p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    for (let i = 0; i < 3; i++) {
        out[i] = 0.5 * (
            (2 * p1[i]) +
            (-p0[i] + p2[i]) * t +
            (2*p0[i] - 5*p1[i] + 4*p2[i] - p3[i]) * t2 +
            (-p0[i] + 3*p1[i] - 3*p2[i] + p3[i]) * t3
        );
    }
    return out;
}

export class KeyframeAnimator {
    // keyframes: [{ time, position: [x,y,z], rotation: [x,y,z,w] }, ...]
    constructor(keyframes) {
        this.keyframes = [...keyframes].sort((a, b) => a.time - b.time);
        this._pos = vec3.create();
        this._rot = quat.create();
    }

    get duration() {
        const kfs = this.keyframes;
        return kfs.length > 0 ? kfs[kfs.length - 1].time : 0;
    }

    // returns { position, rotation } clamped to keyframe range
    sample(time) {
        const kfs = this.keyframes;
        if (kfs.length === 0) return null;

        if (time <= kfs[0].time) {
            vec3.copy(this._pos, kfs[0].position);
            quat.copy(this._rot, kfs[0].rotation);
            return { position: this._pos, rotation: this._rot };
        }
        if (time >= kfs[kfs.length - 1].time) {
            vec3.copy(this._pos, kfs[kfs.length - 1].position);
            quat.copy(this._rot, kfs[kfs.length - 1].rotation);
            return { position: this._pos, rotation: this._rot };
        }

        // find segment kfs[i-1] → kfs[i]
        let i = 1;
        while (i < kfs.length - 1 && kfs[i].time <= time) i++;

        const kf0 = kfs[Math.max(0, i - 2)];
        const kf1 = kfs[i - 1];
        const kf2 = kfs[i];
        const kf3 = kfs[Math.min(kfs.length - 1, i + 1)];

        const t = (time - kf1.time) / (kf2.time - kf1.time);

        catmullRom(this._pos, kf0.position, kf1.position, kf2.position, kf3.position, t);
        quat.slerp(this._rot, kf1.rotation, kf2.rotation, t);

        return { position: this._pos, rotation: this._rot };
    }
}
