import { quat } from '../../cs380/gl-matrix.js';
import { KeyframeAnimator } from '../../keyframe_interpolation.js';

const toQuat = (angles) => {
  const q = quat.create();
  quat.fromEuler(q, angles[0], angles[1], angles[2]);
  return q;
};

// elbow poses for guitar hold
export const POSE_G_A = { leftElbow: [50, 0, 0] };
export const POSE_G_B = { leftElbow: [30, 0, 0] };

// leg poses
export const POSE_G_RLEG_A = { rightHip: [0,    0, 0], rightKnee: [0,  0, 0], rightAnkle: [0,   0, 0] };
export const POSE_G_RLEG_B = { rightHip: [-10,  0, 0], rightKnee: [20, 0, 0], rightAnkle: [-10, 0, 0] };
export const POSE_G_LLEG_A = { leftHip:  [0,    0, 0], leftKnee:  [0,  0, 0], leftAnkle:  [0,   0, 0] };
export const POSE_G_LLEG_B = { leftHip:  [-10,  0, 0], leftKnee:  [20, 0, 0], leftAnkle:  [-10, 0, 0] };

// member3: higher knee lift
export const POSE_G_M3_RLEG_B = { rightHip: [-50, 0, 0], rightKnee: [60, 0, 0], rightAnkle: [-20, 0, 0] };
export const POSE_G_M3_LLEG_B = { leftHip:  [-50, 0, 0], leftKnee:  [60, 0, 0], leftAnkle:  [-20, 0, 0] };

// A→B→A, 0.42s loop
export const Animator_G = (jA, jB) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jA) },
  { time: 0.21, position: [0,0,0], rotation: toQuat(jB) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jA) },
]);

// A→B→A, 0.84s loop (member3)
export const Animator_G_Slow = (jA, jB) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jA) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jB) },
  { time: 0.84, position: [0,0,0], rotation: toQuat(jA) },
]);

export const DATA_G_RLEG = {
  rightHip:   Animator_G(POSE_G_RLEG_A.rightHip,   POSE_G_RLEG_B.rightHip),
  rightKnee:  Animator_G(POSE_G_RLEG_A.rightKnee,  POSE_G_RLEG_B.rightKnee),
  rightAnkle: Animator_G(POSE_G_RLEG_A.rightAnkle, POSE_G_RLEG_B.rightAnkle),
};

// left leg offset by 0.21s (alternates with right)
export const DATA_G_LLEG = {
  leftHip:   Animator_G(POSE_G_LLEG_A.leftHip,   POSE_G_LLEG_B.leftHip),
  leftKnee:  Animator_G(POSE_G_LLEG_A.leftKnee,  POSE_G_LLEG_B.leftKnee),
  leftAnkle: Animator_G(POSE_G_LLEG_A.leftAnkle, POSE_G_LLEG_B.leftAnkle),
};

// member3 intro: left leg lift, one-shot 0.42s
const _m3LegIntroL = (jA, jBig) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jA)   },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jBig) },
]);

// member3 main loop 1.68s: left starts high, alternates with right
const _m3LegAnimL = (jA, jBig, jSmall) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jBig)   },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jBig)   },
  { time: 0.84, position: [0,0,0], rotation: toQuat(jA)     },
  { time: 1.05, position: [0,0,0], rotation: toQuat(jSmall) },
  { time: 1.26, position: [0,0,0], rotation: toQuat(jA)     },
  { time: 1.68, position: [0,0,0], rotation: toQuat(jBig)   },
]);

const _m3LegAnimR = (jA, jBig, jSmall) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jA)     },
  { time: 0.21, position: [0,0,0], rotation: toQuat(jSmall) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jA)     },
  { time: 0.84, position: [0,0,0], rotation: toQuat(jBig)   },
  { time: 1.26, position: [0,0,0], rotation: toQuat(jBig)   },
  { time: 1.68, position: [0,0,0], rotation: toQuat(jA)     },
]);

export const DATA_G_M3_INTRO_L = {
  leftHip:   _m3LegIntroL(POSE_G_LLEG_A.leftHip,   POSE_G_M3_LLEG_B.leftHip),
  leftKnee:  _m3LegIntroL(POSE_G_LLEG_A.leftKnee,  POSE_G_M3_LLEG_B.leftKnee),
  leftAnkle: _m3LegIntroL(POSE_G_LLEG_A.leftAnkle, POSE_G_M3_LLEG_B.leftAnkle),
};

export const DATA_G_M3_LLEG = {
  leftHip:   _m3LegAnimL(POSE_G_LLEG_A.leftHip,   POSE_G_M3_LLEG_B.leftHip,   POSE_G_LLEG_B.leftHip),
  leftKnee:  _m3LegAnimL(POSE_G_LLEG_A.leftKnee,  POSE_G_M3_LLEG_B.leftKnee,  POSE_G_LLEG_B.leftKnee),
  leftAnkle: _m3LegAnimL(POSE_G_LLEG_A.leftAnkle, POSE_G_M3_LLEG_B.leftAnkle, POSE_G_LLEG_B.leftAnkle),
};

export const DATA_G_M3_RLEG = {
  rightHip:   _m3LegAnimR(POSE_G_RLEG_A.rightHip,   POSE_G_M3_RLEG_B.rightHip,   POSE_G_RLEG_B.rightHip),
  rightKnee:  _m3LegAnimR(POSE_G_RLEG_A.rightKnee,  POSE_G_M3_RLEG_B.rightKnee,  POSE_G_RLEG_B.rightKnee),
  rightAnkle: _m3LegAnimR(POSE_G_RLEG_A.rightAnkle, POSE_G_M3_RLEG_B.rightAnkle, POSE_G_RLEG_B.rightAnkle),
};

export const DATA_G = {
  leftElbow: Animator_G(POSE_G_A.leftElbow, POSE_G_B.leftElbow),
};

// dread arm poses
export const POSE_DR_ARM_A = { leftShoulder: [0,   0, 0], rightShoulder: [0,   0, 0] };
export const POSE_DR_ARM_B = { leftShoulder: [-90, 0, 0], rightShoulder: [-90, 0, 0] };
export const POSE_DR_ARM_C = { leftShoulder: [-70, 0, 0], rightShoulder: [-70, 0, 0] };

// A→B→C→B→A, 0.84s loop
const _drArmAnim = (jA, jB, jC) => new KeyframeAnimator([
  { time: 0.00, position: [0,0,0], rotation: toQuat(jA) },
  { time: 0.21, position: [0,0,0], rotation: toQuat(jB) },
  { time: 0.42, position: [0,0,0], rotation: toQuat(jC) },
  { time: 0.63, position: [0,0,0], rotation: toQuat(jB) },
  { time: 0.84, position: [0,0,0], rotation: toQuat(jA) },
]);

export const DATA_DR_LARM = {
  leftShoulder: _drArmAnim(POSE_DR_ARM_A.leftShoulder, POSE_DR_ARM_B.leftShoulder, POSE_DR_ARM_C.leftShoulder),
};

export const DATA_DR_RARM = {
  rightShoulder: _drArmAnim(POSE_DR_ARM_A.rightShoulder, POSE_DR_ARM_B.rightShoulder, POSE_DR_ARM_C.rightShoulder),
};
