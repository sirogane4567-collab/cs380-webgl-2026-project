import { quat } from '../../cs380/gl-matrix.js';
import { KeyframeAnimator } from '../../keyframe_interpolation.js';

// euler [rx, ry, rz] to quat
const toQuat = (angles) => {
  const q = quat.create();
  quat.fromEuler(q, angles[0], angles[1], angles[2]);
  return q;
};

// --- POSES ---

// pose A
export const POSE_DB_A_A = {
  waist:         [0, 0, -10],
  neck:          [0, 0, 12],
  leftShoulder:  [-30, 0, -20],
  rightShoulder: [0, 0, 23],
  leftElbow:     [0, 0, 25],
  rightElbow:    [0, 0, -10],
  leftHip:       [-30, -30, 0],
  rightHip:      [-30, -30, 0],
  leftKnee:      [60, 0, 0],
  rightKnee:     [60, 0, 0],
  leftAnkle:     [-30, 15, 0],
  rightAnkle:    [-30, 15, 0],
};

export const POSE_DB_A_B = {
  waist:         [0, 0, 10],
  neck:          [0, 0, -12],
  leftShoulder:  [-30, 0, -10],
  rightShoulder: [0, 0, 8],
  leftElbow:     [0, 0, 20],
  rightElbow:    [0, 0, -5],
  leftHip:       [-30, 30, 0],
  rightHip:      [-30, 30, 0],
  leftKnee:      [60, 0, 0],
  rightKnee:     [60, 0, 0],
  leftAnkle:     [-30, -15, 0],
  rightAnkle:    [-30, -15, 0],
};

// pose B
export const POSE_DB_B_A = {
  waist:         [0, 0, -10],
  neck:          [0, 0, 12],
  leftShoulder:  [0, 0, -15],
  rightShoulder: [0, 0, 80],
  leftElbow:     [0, 0, -15],
  rightElbow:    [0, 0, 20],
  leftHip:       [-30, -30, 0],
  rightHip:      [-30, -30, 0],
  leftKnee:      [60, 0, 0],
  rightKnee:     [60, 0, 0],
  leftAnkle:     [-30, 15, 0],
  rightAnkle:    [-30, 15, 0],
};

export const POSE_DB_B_B = {
  waist:         [0, 0, 0],
  neck:          [0, 0, 0],
  leftShoulder:  [0, 0, -60],
  rightShoulder: [0, 0, 60],
  leftElbow:     [0, 0, -20],
  rightElbow:    [0, 0, 20],
  leftHip:       [-30, 0, 0],
  rightHip:      [-30, 0, 0],
  leftKnee:      [60, 0, 0],
  rightKnee:     [60, 0, 0],
  leftAnkle:     [-30, 15, 0],
  rightAnkle:    [-30, 15, 0],
};

export const POSE_DB_B_C = {
  waist:         [0, 0, 10],
  neck:          [0, 0, -12],
  leftShoulder:  [0, 0, -80],
  rightShoulder: [0, 0, 15],
  leftElbow:     [0, 0, -20],
  rightElbow:    [0, 0, 15],
  leftHip:       [-30, 30, 0],
  rightHip:      [-30, 30, 0],
  leftKnee:      [60, 0, 0],
  rightKnee:     [60, 0, 0],
  leftAnkle:     [-30, -15, 0],
  rightAnkle:    [-30, -15, 0],
};

// pose C: legs only
export const POSE_DB_C_A = {
  leftHip:       [-30, -30, 0],
  rightHip:      [-30, 30, 0],
  leftKnee:      [60, 0, 0],
  rightKnee:     [60, 0, 0],
  leftAnkle:     [0, 0, 0],
  rightAnkle:    [0, 0, 0],
};

export const POSE_DB_C_B = {
  leftHip:       [-10, 0, 0],
  rightHip:      [-10, 0, 0],
  leftKnee:      [20, 0, 0],
  rightKnee:     [20, 0, 0],
  leftAnkle:     [-10, 0, 0],
  rightAnkle:    [-10, 0, 0],
};

// pose D: arms only
export const POSE_DB_D_A = {
  leftShoulder:  [-30, 0, -12],
  rightShoulder: [0, 0, 12],
  leftElbow:     [0, 0, 25],
  rightElbow:    [0, 0, -10],
};

export const POSE_DB_D_B = {
  leftShoulder:  [0, 10, -12],
  rightShoulder: [0, -10, 12],
  leftElbow:     [-80, 0, 0],
  rightElbow:    [-80, 0, 0],
};

// pose EL / ER: arm gestures
export const POSE_DB_EL_A = { leftShoulder:  [0, -160, -50], leftElbow:  [0, 0,  70] };
export const POSE_DB_EL_B = { leftShoulder:  [0, -160, -30], leftElbow:  [0, 0,  100] };
export const POSE_DB_EL_C = { leftShoulder:  [20, 0, -50], leftElbow:  [-80,  50, 0] };
export const POSE_DB_EL_D = { leftShoulder:  [20, 0, -30], leftElbow:  [-80,  50, 0] };

export const POSE_DB_ER_A = { rightShoulder: [0,  160,  50], rightElbow: [0, 0, -70] };
export const POSE_DB_ER_B = { rightShoulder: [0,  160,  30], rightElbow: [0, 0, -100] };
export const POSE_DB_ER_C = { rightShoulder: [20, 0,  50], rightElbow: [-80, -50, 0] };
export const POSE_DB_ER_D = { rightShoulder: [20, 0,  30], rightElbow: [-80, -50, 0] };

// pose F: initialize / farm / leg
export const POSE_DB_F_Initialize = {
  leftHip:    [0, 0,  0], rightHip:   [0, 20, 0],
  leftKnee:   [0, 0,  0], rightKnee:  [0,  0, 0],
  leftAnkle:  [0, 0,  0], rightAnkle: [0,  0, 0],
};

export const POSE_DB_FARM_A = {
  waist:         [0, 0, 0],   neck:          [0, 0, 0],
  leftShoulder:  [0, -20, -90], rightShoulder: [0, 20, 90],
  leftElbow:     [0, 0,  20],  rightElbow:    [0, 0, -20],
};

export const POSE_DB_FARM_B = {
  waist:         [-20, 0, 0], neck:          [20, 0, 0],
  leftShoulder:  [30, -20, -70], rightShoulder: [30, 20, 70],
  leftElbow:     [0, 0,  20],   rightElbow:    [0, 0, -20],
};

export const POSE_DB_FARM_C = {
  waist:         [0, 0, 0],   neck:          [0, 0, 0],
  leftShoulder:  [0, -20, -45], rightShoulder: [0, 20, 45],
  leftElbow:     [0, 0,  20],  rightElbow:    [0, 0, -20],
};

export const POSE_DB_FARM_D = {
  leftShoulder:  [0, -20, -60], rightShoulder: [0, 20, 60],
  leftElbow:     [0, 0,  20],  rightElbow:    [0, 0, -20],
};

export const POSE_DB_FLEG_A = { rightHip: [0, 0, 0],   rightKnee: [0,  0, 0], rightAnkle: [0,  0, 0] };
export const POSE_DB_FLEG_B = { rightHip: [-10, 20, 0], rightKnee: [20, 0, 0], rightAnkle: [-10, 0, 0] };

// --- ANIMATORS ---

// A→B→A loop, 0.84s
export const Animator_DB_A = (jointA, jointB) => new KeyframeAnimator([
  { time: 0.0,  position: [0,0,0], rotation: toQuat(jointA) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jointB) },
  { time: 0.84, position: [0,0,0], rotation: toQuat(jointA) },
]);

// A→B→C→B→A, 0.84s
export const Animator_DB_B = (jointA, jointB, jointC) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jointA) },
  { time: 0.21, position: [0,0,0], rotation: toQuat(jointB) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jointC) },
  { time: 0.63, position: [0,0,0], rotation: toQuat(jointB) },
  { time: 0.84, position: [0,0,0], rotation: toQuat(jointA) },
]);

// legs only C_A ↔ C_B, 0.42s loop
export const Animator_DB_C_LEGS = (jointA, jointB) => new KeyframeAnimator([
  { time: 0.0,  position: [0,0,0], rotation: toQuat(jointA) },
  { time: 0.21, position: [0,0,0], rotation: toQuat(jointB) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jointA) },
]);

// ABABADCDCBABADCDA pattern, 0.21s steps, 3.36s one-shot
export const Animator_DB_E = (jA, jB, jC, jD) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jA) },
  { time: 0.21, position: [0,0,0], rotation: toQuat(jB) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jA) },
  { time: 0.63, position: [0,0,0], rotation: toQuat(jB) },
  { time: 0.84, position: [0,0,0], rotation: toQuat(jA) },
  { time: 1.05, position: [0,0,0], rotation: toQuat(jD) },
  { time: 1.26, position: [0,0,0], rotation: toQuat(jC) },
  { time: 1.47, position: [0,0,0], rotation: toQuat(jD) },
  { time: 1.68, position: [0,0,0], rotation: toQuat(jC) },
  { time: 1.89, position: [0,0,0], rotation: toQuat(jB) },
  { time: 2.10, position: [0,0,0], rotation: toQuat(jA) },
  { time: 2.31, position: [0,0,0], rotation: toQuat(jB) },
  { time: 2.52, position: [0,0,0], rotation: toQuat(jA) },
  { time: 2.73, position: [0,0,0], rotation: toQuat(jD) },
  { time: 2.94, position: [0,0,0], rotation: toQuat(jC) },
  { time: 3.15, position: [0,0,0], rotation: toQuat(jD) },
  { time: 3.36, position: [0,0,0], rotation: toQuat(jA) },
]);

// left arm variant: ACACDCDC pattern, non-uniform intervals
export const Animator_DB_EL2 = (jA, jC, jD) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jA) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jC) },
  { time: 1.26, position: [0,0,0], rotation: toQuat(jA) },
  { time: 2.10, position: [0,0,0], rotation: toQuat(jC) },
  { time: 2.52, position: [0,0,0], rotation: toQuat(jD) },
  { time: 2.94, position: [0,0,0], rotation: toQuat(jC) },
  { time: 3.15, position: [0,0,0], rotation: toQuat(jD) },
  { time: 3.36, position: [0,0,0], rotation: toQuat(jC) },
]);

// right arm variant matching EL2 pattern
export const Animator_DB_ER2 = (jA, jC, jD) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jA) },
  { time: 0.84, position: [0,0,0], rotation: toQuat(jC) },
  { time: 1.68, position: [0,0,0], rotation: toQuat(jA) },
  { time: 2.10, position: [0,0,0], rotation: toQuat(jC) },
  { time: 2.52, position: [0,0,0], rotation: toQuat(jD) },
  { time: 2.94, position: [0,0,0], rotation: toQuat(jC) },
  { time: 3.15, position: [0,0,0], rotation: toQuat(jD) },
  { time: 3.36, position: [0,0,0], rotation: toQuat(jC) },
]);

// A→B→C→A, 1.72s cycle
export const Animator_DB_FARM = (jointA, jointB, jointC) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jointA) },
  { time: 0.80, position: [0,0,0], rotation: toQuat(jointB) },
  { time: 1.60, position: [0,0,0], rotation: toQuat(jointC) },
  { time: 1.72, position: [0,0,0], rotation: toQuat(jointA) },
]);

// slow version: A→B→C→A, 2.6s cycle
export const Animator_DB_FARM_SLOW = (jointA, jointB, jointC) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jointA) },
  { time: 1.20, position: [0,0,0], rotation: toQuat(jointB) },
  { time: 2.40, position: [0,0,0], rotation: toQuat(jointC) },
  { time: 2.60, position: [0,0,0], rotation: toQuat(jointA) },
]);

// A→D→A→D→A, 1.0s one-shot
export const Animator_DB_FARM_ADADA = (jointA, jointD) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jointA) },
  { time: 0.25, position: [0,0,0], rotation: toQuat(jointD) },
  { time: 0.50, position: [0,0,0], rotation: toQuat(jointA) },
  { time: 0.75, position: [0,0,0], rotation: toQuat(jointD) },
  { time: 1.00, position: [0,0,0], rotation: toQuat(jointA) },
]);

// A→B→A loop, 0.42s
export const Animator_DB_FLEG = (jointA, jointB) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jointA) },
  { time: 0.21, position: [0,0,0], rotation: toQuat(jointB) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jointA) },
]);

// Y translation: C_A(-5.05) ↔ C_B(-5.0), 0.84s loop
export const Animator_DB_C_POS = new KeyframeAnimator([
  { time: 0.0,  position: [0, -5.05, 0], rotation: toQuat([0,0,0]) },
  { time: 0.42, position: [0, -5.0,  0], rotation: toQuat([0,0,0]) },
  { time: 0.84, position: [0, -5.05, 0], rotation: toQuat([0,0,0]) },
]);

// --- DATA ---

export const DATA_DB_A = {
  waist:         Animator_DB_A(POSE_DB_A_A.waist,         POSE_DB_A_B.waist),
  neck:          Animator_DB_A(POSE_DB_A_A.neck,          POSE_DB_A_B.neck),
  leftHip:       Animator_DB_A(POSE_DB_A_A.leftHip,       POSE_DB_A_B.leftHip),
  rightHip:      Animator_DB_A(POSE_DB_A_A.rightHip,      POSE_DB_A_B.rightHip),
  leftKnee:      Animator_DB_A(POSE_DB_A_A.leftKnee,      POSE_DB_A_B.leftKnee),
  rightKnee:     Animator_DB_A(POSE_DB_A_A.rightKnee,     POSE_DB_A_B.rightKnee),
  leftAnkle:     Animator_DB_A(POSE_DB_A_A.leftAnkle,     POSE_DB_A_B.leftAnkle),
  rightAnkle:    Animator_DB_A(POSE_DB_A_A.rightAnkle,    POSE_DB_A_B.rightAnkle),
  leftShoulder:  Animator_DB_A(POSE_DB_A_A.leftShoulder,  POSE_DB_A_B.leftShoulder),
  rightShoulder: Animator_DB_A(POSE_DB_A_A.rightShoulder, POSE_DB_A_B.rightShoulder),
  leftElbow:     Animator_DB_A(POSE_DB_A_A.leftElbow,     POSE_DB_A_B.leftElbow),
  rightElbow:    Animator_DB_A(POSE_DB_A_A.rightElbow,    POSE_DB_A_B.rightElbow),
};

export const DATA_DB_B = {
  waist:         Animator_DB_B(POSE_DB_B_A.waist,         POSE_DB_B_B.waist,         POSE_DB_B_C.waist),
  neck:          Animator_DB_B(POSE_DB_B_A.neck,          POSE_DB_B_B.neck,          POSE_DB_B_C.neck),
  leftHip:       Animator_DB_B(POSE_DB_B_A.leftHip,       POSE_DB_B_B.leftHip,       POSE_DB_B_C.leftHip),
  rightHip:      Animator_DB_B(POSE_DB_B_A.rightHip,      POSE_DB_B_B.rightHip,      POSE_DB_B_C.rightHip),
  leftKnee:      Animator_DB_B(POSE_DB_B_A.leftKnee,      POSE_DB_B_B.leftKnee,      POSE_DB_B_C.leftKnee),
  rightKnee:     Animator_DB_B(POSE_DB_B_A.rightKnee,     POSE_DB_B_B.rightKnee,     POSE_DB_B_C.rightKnee),
  leftAnkle:     Animator_DB_B(POSE_DB_B_A.leftAnkle,     POSE_DB_B_B.leftAnkle,     POSE_DB_B_C.leftAnkle),
  rightAnkle:    Animator_DB_B(POSE_DB_B_A.rightAnkle,    POSE_DB_B_B.rightAnkle,    POSE_DB_B_C.rightAnkle),
  leftShoulder:  Animator_DB_B(POSE_DB_B_A.leftShoulder,  POSE_DB_B_B.leftShoulder,  POSE_DB_B_C.leftShoulder),
  rightShoulder: Animator_DB_B(POSE_DB_B_A.rightShoulder, POSE_DB_B_B.rightShoulder, POSE_DB_B_C.rightShoulder),
  leftElbow:     Animator_DB_B(POSE_DB_B_A.leftElbow,     POSE_DB_B_B.leftElbow,     POSE_DB_B_C.leftElbow),
  rightElbow:    Animator_DB_B(POSE_DB_B_A.rightElbow,    POSE_DB_B_B.rightElbow,    POSE_DB_B_C.rightElbow),
};

export const DATA_DB_C_LEGS = {
  leftHip:    Animator_DB_C_LEGS(POSE_DB_C_A.leftHip,    POSE_DB_C_B.leftHip),
  rightHip:   Animator_DB_C_LEGS(POSE_DB_C_A.rightHip,   POSE_DB_C_B.rightHip),
  leftKnee:   Animator_DB_C_LEGS(POSE_DB_C_A.leftKnee,   POSE_DB_C_B.leftKnee),
  rightKnee:  Animator_DB_C_LEGS(POSE_DB_C_A.rightKnee,  POSE_DB_C_B.rightKnee),
  leftAnkle:  Animator_DB_C_LEGS(POSE_DB_C_A.leftAnkle,  POSE_DB_C_B.leftAnkle),
  rightAnkle: Animator_DB_C_LEGS(POSE_DB_C_A.rightAnkle, POSE_DB_C_B.rightAnkle),
};

export const DATA_DB_EL = {
  leftShoulder: Animator_DB_E(POSE_DB_EL_A.leftShoulder, POSE_DB_EL_B.leftShoulder, POSE_DB_EL_C.leftShoulder, POSE_DB_EL_D.leftShoulder),
  leftElbow:    Animator_DB_E(POSE_DB_EL_A.leftElbow,    POSE_DB_EL_B.leftElbow,    POSE_DB_EL_C.leftElbow,    POSE_DB_EL_D.leftElbow),
};

export const DATA_DB_EL2 = {
  leftShoulder: Animator_DB_EL2(POSE_DB_EL_A.leftShoulder, POSE_DB_EL_C.leftShoulder, POSE_DB_EL_D.leftShoulder),
  leftElbow:    Animator_DB_EL2(POSE_DB_EL_A.leftElbow,    POSE_DB_EL_C.leftElbow,    POSE_DB_EL_D.leftElbow),
};

export const DATA_DB_ER = {
  rightShoulder: Animator_DB_E(POSE_DB_ER_A.rightShoulder, POSE_DB_ER_B.rightShoulder, POSE_DB_ER_C.rightShoulder, POSE_DB_ER_D.rightShoulder),
  rightElbow:    Animator_DB_E(POSE_DB_ER_A.rightElbow,    POSE_DB_ER_B.rightElbow,    POSE_DB_ER_C.rightElbow,    POSE_DB_ER_D.rightElbow),
};

export const DATA_DB_ER2 = {
  rightShoulder: Animator_DB_ER2(POSE_DB_ER_A.rightShoulder, POSE_DB_ER_C.rightShoulder, POSE_DB_ER_D.rightShoulder),
  rightElbow:    Animator_DB_ER2(POSE_DB_ER_A.rightElbow,    POSE_DB_ER_C.rightElbow,    POSE_DB_ER_D.rightElbow),
};

export const DATA_DB_FARM = {
  waist:         Animator_DB_FARM(POSE_DB_FARM_A.waist,         POSE_DB_FARM_B.waist,         POSE_DB_FARM_C.waist),
  neck:          Animator_DB_FARM(POSE_DB_FARM_A.neck,          POSE_DB_FARM_B.neck,          POSE_DB_FARM_C.neck),
  leftShoulder:  Animator_DB_FARM(POSE_DB_FARM_A.leftShoulder,  POSE_DB_FARM_B.leftShoulder,  POSE_DB_FARM_C.leftShoulder),
  rightShoulder: Animator_DB_FARM(POSE_DB_FARM_A.rightShoulder, POSE_DB_FARM_B.rightShoulder, POSE_DB_FARM_C.rightShoulder),
  leftElbow:     Animator_DB_FARM(POSE_DB_FARM_A.leftElbow,     POSE_DB_FARM_B.leftElbow,     POSE_DB_FARM_C.leftElbow),
  rightElbow:    Animator_DB_FARM(POSE_DB_FARM_A.rightElbow,    POSE_DB_FARM_B.rightElbow,    POSE_DB_FARM_C.rightElbow),
};

export const DATA_DB_FARM_SLOW = {
  waist:         Animator_DB_FARM_SLOW(POSE_DB_FARM_A.waist,         POSE_DB_FARM_B.waist,         POSE_DB_FARM_C.waist),
  neck:          Animator_DB_FARM_SLOW(POSE_DB_FARM_A.neck,          POSE_DB_FARM_B.neck,          POSE_DB_FARM_C.neck),
  leftShoulder:  Animator_DB_FARM_SLOW(POSE_DB_FARM_A.leftShoulder,  POSE_DB_FARM_B.leftShoulder,  POSE_DB_FARM_C.leftShoulder),
  rightShoulder: Animator_DB_FARM_SLOW(POSE_DB_FARM_A.rightShoulder, POSE_DB_FARM_B.rightShoulder, POSE_DB_FARM_C.rightShoulder),
  leftElbow:     Animator_DB_FARM_SLOW(POSE_DB_FARM_A.leftElbow,     POSE_DB_FARM_B.leftElbow,     POSE_DB_FARM_C.leftElbow),
  rightElbow:    Animator_DB_FARM_SLOW(POSE_DB_FARM_A.rightElbow,    POSE_DB_FARM_B.rightElbow,    POSE_DB_FARM_C.rightElbow),
};

export const DATA_DB_FARM_ADADA = {
  leftShoulder:  Animator_DB_FARM_ADADA(POSE_DB_FARM_A.leftShoulder,  POSE_DB_FARM_D.leftShoulder),
  rightShoulder: Animator_DB_FARM_ADADA(POSE_DB_FARM_A.rightShoulder, POSE_DB_FARM_D.rightShoulder),
  leftElbow:     Animator_DB_FARM_ADADA(POSE_DB_FARM_A.leftElbow,     POSE_DB_FARM_D.leftElbow),
  rightElbow:    Animator_DB_FARM_ADADA(POSE_DB_FARM_A.rightElbow,    POSE_DB_FARM_D.rightElbow),
};

export const DATA_DB_FLEG = {
  rightHip:   Animator_DB_FLEG(POSE_DB_FLEG_A.rightHip,   POSE_DB_FLEG_B.rightHip),
  rightKnee:  Animator_DB_FLEG(POSE_DB_FLEG_A.rightKnee,  POSE_DB_FLEG_B.rightKnee),
  rightAnkle: Animator_DB_FLEG(POSE_DB_FLEG_A.rightAnkle, POSE_DB_FLEG_B.rightAnkle),
};
