import { vec3, quat, glMatrix } from "../cs380/gl-matrix.js";
import * as cs380 from "../cs380/cs380.js";

// base proportions at scale=1 (world units)
// cylinder: y=0 (bottom) ~ y=height (top), centered on x/z
// cube/sphere: centered at origin
const BASE = {
  torsoW: 0.36, torsoH: 0.48, torsoD: 0.20,
  headRx: 0.12, headRy: 0.13, headRz: 0.11,
  neckR:  0.04, neckH:  0.08,
  uArmR:  0.05, uArmH:  0.22,
  lArmR:  0.04, lArmH:  0.18,
  handR:  0.05,
  hipW:   0.28, hipH:   0.14, hipD:  0.18,
  uLegR:  0.06, uLegH:  0.34,
  lLegR:  0.05, lLegH:  0.32,
  footW:  0.09, footH:  0.06, footD: 0.16,
};

const SUIT = vec3.fromValues(0.82, 0.82, 0.80);
const SKIN = vec3.fromValues(0.76, 0.56, 0.44);
const SHOE = vec3.fromValues(0.12, 0.10, 0.10);
const DARK = vec3.fromValues(0.05, 0.05, 0.05);

// face presets: each entry is an array of sticks { x, y, angle }
// x, y: offset from anchor in units of (headRx, headRy)
// angle: Z-axis rotation in degrees
export const EYE = {
  normal: [{ x: 0,     y: 0,    angle:  -8 }],
  arch:   [{ x: -0.18, y: 0.08, angle:  38 },
            { x:  0.18, y: 0.08, angle: -38 }],
};

export const MOUTH = {
  neutral: [{ x: 0,     y: 0,    angle:   0 }],
  smile:   [{ x: -0.22, y: 0.06, angle: -22 },
             { x:  0.22, y: 0.06, angle:  22 }],
};

export class Character {
  constructor() {
    this.thingsToClear = [];
    this.bodyParts = [];
    this.pivots    = {};
    this.anchors   = {};
  }

  // colors: optional { suit, skin, shoe, larm, lleg } as [r,g,b]
  async initialize(shader, pickingShader, lights, startPickId = 10, scale = 1.0, colors = {}) {
    const pid = startPickId; // all body parts share one picking id

    const b = {};
    for (const [k, v] of Object.entries(BASE)) b[k] = v * scale;
    this._b = b;
    this._shader = shader;
    this._pickingShader = pickingShader;
    this._lights = lights;
    this._faceObjs = [];

    const SUIT_C = colors.suit ? vec3.fromValues(...colors.suit) : SUIT;
    const SKIN_C = colors.skin ? vec3.fromValues(...colors.skin) : SKIN;
    const SHOE_C = colors.shoe ? vec3.fromValues(...colors.shoe) : SHOE;
    const LARM_C = colors.larm ? vec3.fromValues(...colors.larm) : SKIN_C;
    const LLEG_C = colors.lleg ? vec3.fromValues(...colors.lleg) : SUIT_C;

    const cube   = cs380.Mesh.fromData(cs380.primitives.generateCube());
    const sphere = cs380.Mesh.fromData(cs380.primitives.generateSphere(16, 12));
    const cyl    = cs380.Mesh.fromData(cs380.primitives.generateCylinder(16));
    this._cubeMesh = cube;
    this.thingsToClear.push(cube, sphere, cyl);

    const make = (mesh, color, id) => {
      const obj = new cs380.PickableObject(mesh, shader, pickingShader, id);
      obj.uniforms.invertNormal = 1.0;
      obj.uniforms.lights = lights;
      obj.uniforms.mainColor = vec3.clone(color);
      this.thingsToClear.push(obj);
      this.bodyParts.push(obj);
      return obj;
    };

    // root: set localPosition to place character in world
    this.root = new cs380.Transform();
    vec3.set(this.root.localPosition, 0, -5, 0);

    // waist pivot at bottom of torso
    const waistY = b.footH + b.lLegH + b.uLegH + b.hipH;
    this.pivots.waist = mkPivot(this.root, 0, waistY, 0);

    const torsoExtH = b.torsoH + b.hipH / 2;
    const torsoY    = b.torsoH / 2 - b.hipH / 4;

    // torso
    this.torso = make(cube, SUIT_C, pid);
    vec3.set(this.torso.transform.localScale, b.torsoW, torsoExtH, b.torsoD);
    this.torso.transform.setParent(this.pivots.waist);
    vec3.set(this.torso.transform.localPosition, 0, torsoY, 0);

    const torsoTop = b.torsoH / 2;

    // neck
    this.pivots.neck = mkPivot(this.torso.transform, 0, torsoTop, 0);
    this.neck = make(cyl, SKIN_C, pid);
    vec3.set(this.neck.transform.localScale, b.neckR, b.neckH, b.neckR);
    this.neck.transform.setParent(this.pivots.neck);
    vec3.set(this.neck.transform.localPosition, 0, 0, 0);

    // head
    this.head = make(sphere, SKIN_C, pid);
    vec3.set(this.head.transform.localScale, b.headRx, b.headRy, b.headRz);
    this.head.transform.setParent(this.pivots.neck);
    vec3.set(this.head.transform.localPosition, 0, b.neckH + b.headRy, 0);

    // arms
    const shoulderY = torsoTop;
    const shoulderX = b.torsoW / 2 + b.uArmR * 0.6;

    for (const side of [-1, 1]) {
      const L = side === -1 ? 'left' : 'right';

      this.pivots[`${L}Shoulder`] = mkPivot(this.torso.transform, side * shoulderX, shoulderY, 0);

      this[`${L}UpperArm`] = make(cyl, SUIT_C, pid);
      vec3.set(this[`${L}UpperArm`].transform.localScale, b.uArmR, b.uArmH, b.uArmR);
      this[`${L}UpperArm`].transform.setParent(this.pivots[`${L}Shoulder`]);
      vec3.set(this[`${L}UpperArm`].transform.localPosition, 0, -b.uArmH, 0);

      this.pivots[`${L}Elbow`] = mkPivot(this.pivots[`${L}Shoulder`], 0, -b.uArmH, 0);

      this[`${L}LowerArm`] = make(cyl, LARM_C, pid);
      vec3.set(this[`${L}LowerArm`].transform.localScale, b.lArmR, b.lArmH, b.lArmR);
      this[`${L}LowerArm`].transform.setParent(this.pivots[`${L}Elbow`]);
      vec3.set(this[`${L}LowerArm`].transform.localPosition, 0, -b.lArmH, 0);

      this.pivots[`${L}Wrist`] = mkPivot(this.pivots[`${L}Elbow`], 0, -b.lArmH, 0);

      this[`${L}Hand`] = make(sphere, SKIN_C, pid);
      vec3.set(this[`${L}Hand`].transform.localScale, b.handR, b.handR, b.handR);
      this[`${L}Hand`].transform.setParent(this.pivots[`${L}Wrist`]);
      vec3.set(this[`${L}Hand`].transform.localPosition, 0, -b.handR, 0);
    }

    // hip
    this.hip = make(cube, SUIT_C, pid);
    vec3.set(this.hip.transform.localScale, b.hipW, b.hipH, b.hipD);
    this.hip.transform.setParent(this.root);
    vec3.set(this.hip.transform.localPosition, 0, waistY - b.hipH / 2, 0);

    // legs
    const hipJointY = -b.hipH / 2;
    const legSpread = b.hipW * 0.32;

    for (const side of [-1, 1]) {
      const L = side === -1 ? 'left' : 'right';

      this.pivots[`${L}Hip`] = mkPivot(this.hip.transform, side * legSpread, hipJointY, 0);

      this[`${L}UpperLeg`] = make(cyl, SUIT_C, pid);
      vec3.set(this[`${L}UpperLeg`].transform.localScale, b.uLegR, b.uLegH, b.uLegR);
      this[`${L}UpperLeg`].transform.setParent(this.pivots[`${L}Hip`]);
      vec3.set(this[`${L}UpperLeg`].transform.localPosition, 0, -b.uLegH, 0);

      this.pivots[`${L}Knee`] = mkPivot(this.pivots[`${L}Hip`], 0, -b.uLegH, 0);

      this[`${L}LowerLeg`] = make(cyl, LLEG_C, pid);
      vec3.set(this[`${L}LowerLeg`].transform.localScale, b.lLegR, b.lLegH, b.lLegR);
      this[`${L}LowerLeg`].transform.setParent(this.pivots[`${L}Knee`]);
      vec3.set(this[`${L}LowerLeg`].transform.localPosition, 0, -b.lLegH, 0);

      this.pivots[`${L}Ankle`] = mkPivot(this.pivots[`${L}Knee`], 0, -b.lLegH, 0);

      this[`${L}Foot`] = make(cube, SHOE_C, pid);
      vec3.set(this[`${L}Foot`].transform.localScale, b.footW, b.footH, b.footD);
      this[`${L}Foot`].transform.setParent(this.pivots[`${L}Ankle`]);
      vec3.set(this[`${L}Foot`].transform.localPosition, 0, -b.footH / 2, b.footD * 0.25);
    }

    // anchors
    this.anchors = {
      torso:         this.torso.transform,
      hip:           this.hip.transform,
      head:          this.head.transform,
      leftShoulder:  this.pivots.leftShoulder,
      rightShoulder: this.pivots.rightShoulder,
      leftElbow:     this.pivots.leftElbow,
      rightElbow:    this.pivots.rightElbow,
      leftWrist:     this.pivots.leftWrist,
      rightWrist:    this.pivots.rightWrist,
      leftHip:       this.pivots.leftHip,
      rightHip:      this.pivots.rightHip,
      leftKnee:      this.pivots.leftKnee,
      rightKnee:     this.pivots.rightKnee,
      leftAnkle:     this.pivots.leftAnkle,
      rightAnkle:    this.pivots.rightAnkle,
      headTop:      mkPivot(this.head.transform,         0,  b.headRy,    0),
      leftHandTip:  mkPivot(this.pivots.leftWrist,       0, -b.handR * 2, 0),
      rightHandTip: mkPivot(this.pivots.rightWrist,      0, -b.handR * 2, 0),
    };

    this._addNose();

    return pid;
  }

  // set eye and mouth shape; keys from EYE / MOUTH
  setFace(eyeShape = 'normal', mouthShape = 'neutral') {
    for (const obj of this._faceObjs) {
      const idx = this.bodyParts.indexOf(obj);
      if (idx !== -1) this.bodyParts.splice(idx, 1);
    }
    this._faceObjs = [];

    const b = this._b;
    const eyeSticks   = EYE[eyeShape]   ?? EYE.normal;
    const mouthSticks = MOUTH[mouthShape] ?? MOUTH.neutral;

    const eyeW  = b.headRx * 0.38;
    const eyeH  = b.headRy * 0.07;
    const eyeZ  = b.headRz * 0.93;
    const eyeY  = b.headRy * 0.12;
    const eyeXc = b.headRx * 0.38;

    for (const side of [-1, 1]) {
      for (const st of eyeSticks) {
        const wx = side === -1 ? -st.x : st.x;
        const wa = side === -1 ?  st.angle : -st.angle;
        const isClosed = eyeShape === 'closed';
        this._addStick(
          this.head.transform,
          side * eyeXc + wx * b.headRx,
          eyeY + st.y * b.headRy,
          eyeZ,
          eyeW * (st.wScale ?? 1.0),
          isClosed ? eyeH * 0.4 : eyeH,
          wa,
        );
      }
    }

    const mouthW  = b.headRx * 0.50;
    const mouthH  = b.headRy * 0.07;
    const mouthZ  = b.headRz * 0.93;
    const mouthY  = -b.headRy * 0.35;
    const isOpen  = mouthShape === 'open';

    for (const st of mouthSticks) {
      this._addStick(
        this.head.transform,
        st.x * b.headRx,
        mouthY + st.y * b.headRy,
        mouthZ,
        mouthW * (isOpen ? 1.3 : 1.0) * (st.wScale ?? 1.0),
        isOpen ? mouthH * 1.8 : mouthH,
        st.angle,
      );
    }
  }

  _addNose() {
    const b = this._b;
    this._addStick(
      this.head.transform,
      0, -b.headRy * 0.06, b.headRz * 0.95,
      b.headRx * 0.06,
      b.headRy * 0.16,
      0,
    );
  }

  // thin cube stick used for face features
  _addStick(parent, x, y, z, width, height, angleDeg) {
    const obj = new cs380.PickableObject(
      this._cubeMesh, this._shader, this._pickingShader, 0
    );
    obj.uniforms.invertNormal = 1.0;
    obj.uniforms.lights  = this._lights;
    obj.uniforms.mainColor = vec3.clone(DARK);

    const depth = Math.min(width, height) * 0.8;
    vec3.set(obj.transform.localScale, width, height, depth);
    obj.transform.setParent(parent);
    vec3.set(obj.transform.localPosition, x, y, z);
    quat.fromEuler(obj.transform.localRotation, 0, 0, angleDeg);

    this._faceObjs.push(obj);
    this.bodyParts.push(obj);
    this.thingsToClear.push(obj);
    return obj;
  }

  // attach accessory to named anchor; options.render includes it in render pass
  attach(anchorName, object, offset = [0, 0, 0], options = {}) {
    const anchor = this.anchors[anchorName];
    if (!anchor) throw new Error(`Unknown anchor "${anchorName}"`);
    const t = object.transform ?? object;
    t.setParent(anchor);
    vec3.set(t.localPosition, ...offset);

    if (options.render)            this.bodyParts.push(object);
    if (options.finalize !== false) this.thingsToClear.push(object);

    return this;
  }

  render(camera) {
    for (const obj of this.bodyParts) obj.render(camera);
  }

  renderPicking(camera) {
    for (const obj of this.bodyParts) obj.renderPicking(camera);
  }

  finalize() {
    this.thingsToClear.forEach(it => it.finalize());
  }
}

function mkPivot(parent, x, y, z) {
  const t = new cs380.Transform();
  t.setParent(parent);
  vec3.set(t.localPosition, x, y, z);
  return t;
}
