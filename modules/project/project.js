import gl from "../gl.js";
import { vec3, mat4, quat, glMatrix } from "../cs380/gl-matrix.js";

import * as cs380 from "../cs380/cs380.js";

import { LightType, Light } from "../light.js";
import { GodRayShader } from "../god_ray.js";
import { ScreenShader } from "../screen_shader.js";
import { VertexColorShader } from "../vertex_color_shader.js";
import { OrenNayarShader } from "../oren_nayar_shader.js";
import { LightningEffect } from "./lightning_effect.js";
import { Character, EYE, MOUTH } from "./character.js";
import { KeyframeAnimator } from "../keyframe_interpolation.js";
import { DATA_DB_A, DATA_DB_B, DATA_DB_C_LEGS, DATA_DB_EL, DATA_DB_EL2, DATA_DB_ER, DATA_DB_ER2, Animator_DB_C_POS,
         POSE_DB_A_A, POSE_DB_B_A, POSE_DB_C_A, POSE_DB_D_A, POSE_DB_D_B,
         POSE_DB_EL_A, POSE_DB_ER_A,
         POSE_DB_EL_C, POSE_DB_ER_C,
         POSE_DB_EL_D, POSE_DB_ER_D,
         POSE_DB_FARM_A, POSE_DB_F_Initialize,
         DATA_DB_FARM, DATA_DB_FARM_SLOW, DATA_DB_FARM_ADADA, DATA_DB_FLEG } from "./pose/db_POSE.js";
import { DATA_G, DATA_G_RLEG, DATA_G_LLEG, DATA_G_M3_RLEG, DATA_G_M3_LLEG, DATA_G_M3_INTRO_L,
         DATA_DR_LARM, DATA_DR_RARM } from "./pose/guitar_POSE.js";

// -------------------import end---------------------------------------------

export default class ProjectApp extends cs380.BaseApp {
  async initialize() {
    const { width, height } = gl.canvas.getBoundingClientRect();
    const aspectRatio = width / height;

    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    this.camera = new cs380.Camera();
    vec3.set(this.camera.transform.localPosition, 0, 6, 16);
    mat4.perspective(
      this.camera.projectionMatrix,
      glMatrix.toRadian(60),
      aspectRatio,
      0.01,
      200
    );
    this.thingsToClear = [];

    const orbitControlCenter = vec3.fromValues(0, 0, 0);
    this.simpleOrbitControl = new cs380.utils.SimpleOrbitControl(
      this.camera,
      orbitControlCenter
    );
    this.thingsToClear.push(this.simpleOrbitControl);

    // camera2: animated cinematic camera
    this.camera2 = new cs380.Camera();
    mat4.perspective(
      this.camera2.projectionMatrix,
      glMatrix.toRadian(60),
      aspectRatio,
      0.01,
      200
    );

    // helper: position + lookAt target → { pos, rot }
    const _camLookAt = (px, py, pz, tx, ty, tz) => {
      const pos = vec3.fromValues(px, py, pz);
      const target = vec3.fromValues(tx, ty, tz);
      const dir = vec3.create();
      vec3.subtract(dir, target, pos);
      vec3.normalize(dir, dir);
      const tmpTransform = new cs380.Transform();
      vec3.copy(tmpTransform.localPosition, pos);
      tmpTransform.lookAt(dir);
      return { pos: [px, py, pz], rot: quat.clone(tmpTransform.localRotation) };
    };
    const cam2PoseA     = _camLookAt( 6,  3, 12,  2, 0.5,  4);
    const cam2PoseM     = _camLookAt( 0,  6, 16,  0, 0.5,  4);
    const cam2PoseB     = _camLookAt(-6,  3, 12, -2, 0.5,  4);
    // closeup poses: original / mirror per character
    const cam2PoseCloseDreadB       = _camLookAt( -6, -1,  3,  -7,  -2,  0);
    const cam2PoseCloseDreadBMirror = _camLookAt( -8, -1,  3,  -7,  -2,  0);
    const cam2PoseCloseDreadA       = _camLookAt( -3, -1,  3,  -4,  -2,  0);
    const cam2PoseCloseDreadAMirror = _camLookAt( -5, -1,  3,  -4,  -2,  0);
    const cam2PoseClose             = _camLookAt(  1, -1,  3,   0,  -2,  0);
    const cam2PoseCloseMirror       = _camLookAt( -1, -1,  3,   0,  -2,  0);
    const cam2PoseCloseTina         = _camLookAt(  3, -1,  3,   4,  -2,  0);
    const cam2PoseCloseTinaOrig     = _camLookAt(  5, -1,  3,   4,  -2,  0);
    const cam2PoseCloseMember3      = _camLookAt(  6, -1,  3,   7,  -2,  0);
    const cam2PoseCloseMember3Orig  = _camLookAt(  8, -1,  3,   7,  -2,  0);

    // camera3 closeup map: character id → pose (left to right on stage)
    this._closeupPoses = {
      1: cam2PoseClose,             // david original
      2: cam2PoseCloseTina,         // tina mirror
      3: cam2PoseCloseMember3Orig,  // member3 original
      4: cam2PoseCloseDreadAMirror, // dreadA mirror
      5: cam2PoseCloseDreadB,       // dreadB original
    };

    // camera3: screen-only closeup camera, default david
    this.camera3 = new cs380.Camera();
    mat4.perspective(this.camera3.projectionMatrix, glMatrix.toRadian(60), aspectRatio, 0.01, 200);
    const _initPose = this._closeupPoses[1];
    vec3.set(this.camera3.transform.localPosition, ..._initPose.pos);
    quat.copy(this.camera3.transform.localRotation, _initPose.rot);

    // screenCamera: defaults to camera2, switches to camera3 on click
    this.screenCamera = this.camera2;

    // fixed position, only rotation changes
    const _camLookAtFixed = (tx, ty, tz) =>
      _camLookAt(cam2PoseB.pos[0], cam2PoseB.pos[1], cam2PoseB.pos[2], tx, ty, tz);

    const cam2PoseDreadB   = _camLookAtFixed(-7, -5, 0);
    const cam2PoseDreadA   = _camLookAtFixed(-4, -5, 0);
    const cam2PoseDavid    = _camLookAtFixed( 0, -5, 0);
    const cam2PoseTina     = _camLookAtFixed( 4, -5, 0);
    const cam2PoseMember3  = _camLookAtFixed( 7, -5, 0);

    // ------------------camera animatioin------------------------------------------------

    this.camera2Anim = new KeyframeAnimator([
      { time:  0, position: cam2PoseA.pos,      rotation: cam2PoseA.rot },
      { time:  5, position: cam2PoseM.pos,      rotation: cam2PoseM.rot },
      { time: 10, position: cam2PoseB.pos,      rotation: cam2PoseB.rot },
      { time: 12, position: cam2PoseB.pos,      rotation: cam2PoseDreadB.rot },
      { time: 14, position: cam2PoseB.pos,      rotation: cam2PoseDreadA.rot },
      { time: 16, position: cam2PoseB.pos,      rotation: cam2PoseDavid.rot },
      { time: 18, position: cam2PoseB.pos,      rotation: cam2PoseTina.rot },
      { time: 20, position: cam2PoseB.pos,      rotation: cam2PoseMember3.rot },
      { time: 28, position: cam2PoseA.pos,      rotation: cam2PoseA.rot },
      { time: 31.0, position: cam2PoseClose.pos,             rotation: cam2PoseClose.rot },
      { time: 32.5, position: cam2PoseCloseMirror.pos,       rotation: cam2PoseCloseMirror.rot },
      { time: 34.0, position: cam2PoseCloseTina.pos,         rotation: cam2PoseCloseTina.rot },
      { time: 35.5, position: cam2PoseCloseTinaOrig.pos,     rotation: cam2PoseCloseTinaOrig.rot },
      { time: 37.0, position: cam2PoseCloseDreadB.pos,       rotation: cam2PoseCloseDreadB.rot },
      { time: 38.5, position: cam2PoseCloseDreadA.pos,       rotation: cam2PoseCloseDreadA.rot },
      { time: 40.0, position: cam2PoseCloseDreadAMirror.pos, rotation: cam2PoseCloseDreadAMirror.rot },
      { time: 41.5, position: cam2PoseCloseMember3.pos,      rotation: cam2PoseCloseMember3.rot },
      { time: 43.0, position: cam2PoseCloseMember3Orig.pos,  rotation: cam2PoseCloseMember3Orig.rot },
      { time: 44.5, position: cam2PoseClose.pos,             rotation: cam2PoseClose.rot },
      { time: 46.5, position: cam2PoseA.pos,                rotation: cam2PoseA.rot },
    ]);

    // ------------------camera animatioin end------------------------------------------------

    this.activeCamera = this.camera;

    // Picking
    const pickingShader = await cs380.buildShader(cs380.PickingShader);
    this.pickingBuffer = new cs380.PickingBuffer();
    this.pickingBuffer.initialize(width, height);
    this.thingsToClear.push(pickingShader, this.pickingBuffer);

    // RTT framebuffer: camera2 view → screen texture
    this.screenFBO = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.screenFBO);

    this.screenTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.screenTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, width, height, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.screenTexture, 0);

    this._screenDepthRBO = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, this._screenDepthRBO);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this._screenDepthRBO);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    // Screen quad mesh + shader (behind the band, near back wall)
    this.screenShader = await cs380.buildShader(ScreenShader);
    const screenMeshData = cs380.primitives.generatePlane(1, 1);
    const screenMesh = cs380.Mesh.fromData(screenMeshData);
    this.screenObject = new cs380.RenderObject(screenMesh, this.screenShader);
    vec3.set(this.screenObject.transform.localPosition, 0, 0, -8.5);
    vec3.set(this.screenObject.transform.localScale, 6, 6, 1);
    // rotate 180° around Y so the plane faces +z (toward the audience)
    quat.rotateY(this.screenObject.transform.localRotation, quat.create(), Math.PI);
    this.thingsToClear.push(this.screenShader, screenMesh);

    // side screens + lightning: 3 bolts per side
    this.vcShader = await cs380.buildShader(VertexColorShader);
    const _mkL = (xOff) => { const e = new LightningEffect(this.vcShader); e.setTransform(-7, 0, -7.5, 210, xOff); return e; };
    const _mkR = (xOff) => { const e = new LightningEffect(this.vcShader); e.setTransform( 7, 0, -7.5, 150, xOff); return e; };
    this.lightningsL = [-0.7, 0, 0.7].map(_mkL);
    this.lightningsR = [-0.7, 0, 0.7].map(_mkR);
    const allLightnings = [...this.lightningsL, ...this.lightningsR];
    this.thingsToClear.push(this.vcShader, ...allLightnings);

    // dark background quad for each side screen
    const _makeDarkQuad = (px, py, pz, rotDeg) => {
      const mesh = new cs380.Mesh();
      mesh.addAttribute(3); // position
      mesh.addAttribute(3); // color
      const c = [0.03, 0.03, 0.06];
      mesh.addVertexData(-0.5, -0.5, 0, ...c);
      mesh.addVertexData( 0.5, -0.5, 0, ...c);
      mesh.addVertexData( 0.5,  0.5, 0, ...c);
      mesh.addVertexData(-0.5, -0.5, 0, ...c);
      mesh.addVertexData( 0.5,  0.5, 0, ...c);
      mesh.addVertexData(-0.5,  0.5, 0, ...c);
      mesh.drawMode = gl.TRIANGLES;
      mesh.initialize();
      this.thingsToClear.push(mesh);
      const obj = new cs380.RenderObject(mesh, this.vcShader);
      vec3.set(obj.transform.localPosition, px, py, pz);
      vec3.set(obj.transform.localScale, 5, 5, 1);
      quat.rotateY(obj.transform.localRotation, quat.create(), glMatrix.toRadian(rotDeg));
      return obj;
    };

    this.leftScreenObj  = _makeDarkQuad(-7, 0, -7.5, 210);
    this.rightScreenObj = _makeDarkQuad( 7, 0, -7.5, 150);


    // Lights
    this.lights = [];

    // Ambient
    const ambientLight = new Light();
    ambientLight.illuminance = vec3.fromValues(0.09, 0.09, 0.09);
    ambientLight.type = LightType.AMBIENT;
    this.lights.push(ambientLight);

    // Weak point light at room center
    const pointLight = new Light();
    pointLight.illuminance = vec3.fromValues(3, 3, 3);
    pointLight.type = LightType.POINT;
    vec3.set(pointLight.transform.localPosition, 0, 0, 0);
    this.lights.push(pointLight);

    // Three spotlights
    this.spotlights = [-6, 0, 6].map(x => {
      const light = new Light();
      light.illuminance = vec3.fromValues(25, 25, 22);
      light.type = LightType.SPOTLIGHT;
      light.angle = Math.PI / 14;
      light.angleSmoothness = 0.05;
      vec3.set(light.transform.localPosition, x, 4.8, 0);
      quat.fromEuler(light.transform.localRotation, -90, 0, 0);
      this.lights.push(light);
      return light;
    });

    // Shaders
    const matteShader = await cs380.buildShader(OrenNayarShader);
    this.godRayShader = await cs380.buildShader(GodRayShader);
    this.thingsToClear.push(matteShader, this.godRayShader);

    // Room x=[-10,10], y=[-5,5], z=[-7.5,7.5]
    const roomMesh = cs380.Mesh.fromData(cs380.primitives.generateCube());
    this.thingsToClear.push(roomMesh);
    this.room = new cs380.PickableObject(roomMesh, matteShader, pickingShader, 0);
    this.room.uniforms.invertNormal = -1.0;
    this.room.uniforms.roughness    = 0.85;
    vec3.set(this.room.transform.localPosition, 0, 0, 0);
    vec3.set(this.room.transform.localScale, 20, 10, 18);
    this.room.uniforms.lights    = this.lights;
    this.room.uniforms.mainColor = vec3.fromValues(0.10, 0.12, 0.20);

    // Stage platform
    const stageMesh = cs380.Mesh.fromData(cs380.primitives.generateCube());
    this.thingsToClear.push(stageMesh);
    this.stage = new cs380.PickableObject(stageMesh, matteShader, pickingShader, 1);
    this.stage.uniforms.invertNormal = 1.0;
    this.stage.uniforms.roughness    = 0.85;
    this.stage.transform.setParent(this.room.transform);
    vec3.set(this.stage.transform.localPosition, 0, -4.25, -5);
    vec3.set(this.stage.transform.localScale, 16, 1.5, 6);
    this.stage.uniforms.lights    = this.lights;
    this.stage.uniforms.mainColor = vec3.fromValues(0.18, 0.16, 0.15);

    // characters
    // David Byrne — center stage
    this.davidByrne = new Character();
    await this.davidByrne.initialize(matteShader, pickingShader, this.lights, 1, 2.0);
    vec3.set(this.davidByrne.root.localPosition, 0, -5, 0);
    this.davidByrne.setFace('normal', 'neutral');

    // david hair: 가르마
    const hemMesh = cs380.Mesh.fromData(cs380.primitives.generateHemisphere(16, 8));
    this.thingsToClear.push(hemMesh);
    const HAIR_COLOR = vec3.fromValues(0.13, 0.10, 0.08);

    const mkHair = () => {
      const obj = new cs380.PickableObject(hemMesh, matteShader, pickingShader, 1);
      obj.uniforms.invertNormal = 1.0;
      obj.uniforms.lights = this.lights;
      obj.uniforms.mainColor = vec3.clone(HAIR_COLOR);
      this.thingsToClear.push(obj);
      return obj;
    };

    const hairRoot = mkHair();
    vec3.set(hairRoot.transform.localScale, 0.25, 0.08, 0.23);

    const hairLeft = mkHair();
    vec3.set(hairLeft.transform.localScale, 0.13, 0.26, 0.23);
    hairLeft.transform.setParent(hairRoot.transform);
    vec3.set(hairLeft.transform.localPosition, -0.09, 0.08, 0);
    quat.fromEuler(hairLeft.transform.localRotation, -4, 0, 24);

    const hairRight = mkHair();
    vec3.set(hairRight.transform.localScale, 0.18, 0.26, 0.23);
    hairRight.transform.setParent(hairRoot.transform);
    vec3.set(hairRight.transform.localPosition, 0.05, 0.08, 0);
    quat.fromEuler(hairRight.transform.localRotation, -4, 0, -14);

    this.davidByrne.attach('headTop', hairRoot, [0, -0.20, 0]);
    this.davidByrne.bodyParts.push(hairLeft, hairRight);
    this.thingsToClear.push(this.davidByrne);

    // Tina Weymouth — stage left
    this.tinaWey = new Character();
    await this.tinaWey.initialize(matteShader, pickingShader, this.lights, 2, 2.0, {
      suit: [0.50, 0.50, 0.48],
      skin: [0.76, 0.56, 0.44],
      shoe: [0.10, 0.09, 0.09],
      larm: [0.50, 0.50, 0.48],   // long sleeve color
    });
    vec3.set(this.tinaWey.root.localPosition, 4, -5, 0);
    this.tinaWey.setFace('arch', 'smile');

    // bass playing pose
    const tPivots = this.tinaWey.pivots;
    quat.fromEuler(tPivots.leftShoulder.localRotation, 60, 240, -90);
    quat.fromEuler(tPivots.rightShoulder.localRotation, 0, 0, 30);
    quat.fromEuler(tPivots.rightElbow.localRotation, -100, 0, 0);
    quat.fromEuler(tPivots.leftElbow.localRotation,    50, 0,   0);

    // Pants overlay
    {
      const cubeMesh = cs380.Mesh.fromData(cs380.primitives.generateCube());
      this.thingsToClear.push(cubeMesh);
      const GRAY = vec3.fromValues(0.47, 0.47, 0.45);
      const mkBaggy = (anchorName, sx, sy, sz, ox, oy, oz) => {
        const obj = new cs380.PickableObject(cubeMesh, matteShader, pickingShader, 2);
        obj.uniforms.invertNormal = 1.0;
        obj.uniforms.lights = this.lights;
        obj.uniforms.mainColor = vec3.clone(GRAY);
        vec3.set(obj.transform.localScale, sx, sy, sz);
        this.tinaWey.attach(anchorName, obj, [ox, oy, oz], { render: true });
        this.thingsToClear.push(obj);
      };
      const b = this.tinaWey._b;
      mkBaggy('hip',      b.hipW * 1.35, b.hipH * 1.1,  b.hipD * 1.3,  0, 0, 0);
      mkBaggy('leftHip',  b.uLegR * 2.6, b.uLegH * 0.95, b.uLegR * 2.6, 0, -b.uLegH * 0.5, 0);
      mkBaggy('rightHip', b.uLegR * 2.6, b.uLegH * 0.95, b.uLegR * 2.6, 0, -b.uLegH * 0.5, 0);
    }

    // Hair
    {
      const hemMesh2 = cs380.Mesh.fromData(cs380.primitives.generateHemisphere(16, 8));
      this.thingsToClear.push(hemMesh2);
      const BLONDE = vec3.fromValues(0.88, 0.78, 0.38);
      const b = this.tinaWey._b;

      const mkBlonde = (mesh) => {
        const obj = new cs380.PickableObject(mesh, matteShader, pickingShader, 2);
        obj.uniforms.invertNormal = 1.0;
        obj.uniforms.lights = this.lights;
        obj.uniforms.mainColor = vec3.clone(BLONDE);
        this.thingsToClear.push(obj);
        return obj;
      };
      const mkStrand = () => mkBlonde(cs380.Mesh.fromData(cs380.primitives.generateCube()));

      const hairCap = mkBlonde(hemMesh2);
      vec3.set(hairCap.transform.localScale, b.headRx * 1.12, b.headRy * 0.82, b.headRz * 1.10);
      this.tinaWey.attach('headTop', hairCap, [0, -0.18, 0], { render: true });

      const addStrand = (x, y, z, w, h, d, rx, rz) => {
        const s = mkStrand();
        vec3.set(s.transform.localScale, w, h, d);
        s.transform.setParent(hairCap.transform);
        vec3.set(s.transform.localPosition, x, y, z);
        quat.fromEuler(s.transform.localRotation, rx, 0, rz);
        this.tinaWey.bodyParts.push(s);
      };

      const sw = 0.055, sh = 0.40, sd = 0.055;
      const sy = -(sh / 2 + 0.01);

      addStrand(-b.headRx * 0.82, sy,  b.headRz * 0.22, sw, sh, sd,  6,  8);
      addStrand(-b.headRx * 0.92, sy,  0,               sw, sh, sd,  2, 12);
      addStrand(-b.headRx * 0.88, sy, -b.headRz * 0.28, sw, sh, sd, -4, 10);
      addStrand(-b.headRx * 0.66, sy, -b.headRz * 0.52, sw * 0.9, sh * 0.85, sd, -8, 5);

      addStrand( b.headRx * 0.82, sy,  b.headRz * 0.22, sw, sh, sd,  6, -8);
      addStrand( b.headRx * 0.92, sy,  0,               sw, sh, sd,  2,-12);
      addStrand( b.headRx * 0.88, sy, -b.headRz * 0.28, sw, sh, sd, -4,-10);
      addStrand( b.headRx * 0.66, sy, -b.headRz * 0.52, sw * 0.9, sh * 0.85, sd, -8, -5);
    }

    this.thingsToClear.push(this.tinaWey);

    // member3 — afro hair
    this.member3 = new Character();
    await this.member3.initialize(matteShader, pickingShader, this.lights, 3, 2.0, {
      skin: [0.28, 0.20, 0.16],
      larm: [0.82, 0.82, 0.80],   // long sleeve suit color
    });
    vec3.set(this.member3.root.localPosition, 7, -5, 0);
    this.member3.setFace('normal', 'neutral');

    // afro hair
    {
      const afroMesh = cs380.Mesh.fromData(cs380.primitives.generateHemisphere(8, 4));
      this.thingsToClear.push(afroMesh);
      const DARK_HAIR = vec3.fromValues(0.08, 0.06, 0.05);
      const b = this.member3._b;

      const addBump = (theta, phi) => {
        // spherical coords to head surface offset
        const x = b.headRx * 1.08 * Math.sin(phi) * Math.cos(theta);
        const y = b.headRy * 1.08 * Math.cos(phi);
        const z = b.headRz * 1.08 * Math.sin(phi) * Math.sin(theta);
        // skip face region
        if (z > b.headRz * 0.55 && y < b.headRy * 0.35) return;

        const hem = new cs380.PickableObject(afroMesh, matteShader, pickingShader, 3);
        hem.uniforms.invertNormal = 1.0;
        hem.uniforms.lights = this.lights;
        hem.uniforms.mainColor = vec3.clone(DARK_HAIR);
        vec3.set(hem.transform.localScale, 0.072, 0.058, 0.072);
        hem.transform.setParent(this.member3.head.transform);
        vec3.set(hem.transform.localPosition, x, y, z);
        // rotate dome toward outward normal
        quat.rotationTo(hem.transform.localRotation,
          vec3.fromValues(0, 1, 0),
          vec3.normalize(vec3.create(), vec3.fromValues(x, y, z))
        );
        this.member3.bodyParts.push(hem);
        this.thingsToClear.push(hem);
      };

      const backHem = new cs380.PickableObject(afroMesh, matteShader, pickingShader, 3);
      backHem.uniforms.invertNormal = 1.0;
      backHem.uniforms.lights = this.lights;
      backHem.uniforms.mainColor = vec3.clone(DARK_HAIR);
      vec3.set(backHem.transform.localScale, b.headRx * 1.18, b.headRy * 1.15, b.headRz * 1.12);
      backHem.transform.setParent(this.member3.head.transform);
      vec3.set(backHem.transform.localPosition, 0, 0, 0);
      quat.fromEuler(backHem.transform.localRotation, -90, 0, 0);
      this.member3.bodyParts.push(backHem);
      this.thingsToClear.push(backHem);

      const afroCap = new cs380.PickableObject(afroMesh, matteShader, pickingShader, 3);
      afroCap.uniforms.invertNormal = 1.0;
      afroCap.uniforms.lights = this.lights;
      afroCap.uniforms.mainColor = vec3.clone(DARK_HAIR);
      vec3.set(afroCap.transform.localScale, b.headRx * 1.12, b.headRy * 0.82, b.headRz * 1.10);
      this.member3.attach('headTop', afroCap, [0, -0.18, 0], { render: true });
      this.thingsToClear.push(afroCap);

      const PI = Math.PI;
      addBump(0, 0);                                                  // top
      for (let i = 0; i < 6;  i++) addBump(i * 2*PI/6,  PI/5);      // ring 1
      for (let i = 0; i < 9;  i++) addBump(i * 2*PI/9,  PI*2/5);    // ring 2
      for (let i = 0; i < 10; i++) addBump(i * 2*PI/10, PI*3/5);    // ring 3
    }

    this.thingsToClear.push(this.member3);

    const m3Pivots = this.member3.pivots;
    quat.fromEuler(m3Pivots.leftShoulder.localRotation, 60, 240, -90);
    quat.fromEuler(m3Pivots.leftElbow.localRotation,    50, 0,   0);
    quat.fromEuler(m3Pivots.rightShoulder.localRotation, 0, 0, 30);
    quat.fromEuler(m3Pivots.rightElbow.localRotation, -100, 0, 0);

    // dread
    const DREAD_SKIN = [0.28, 0.20, 0.16];
    const DREAD_SUIT = [0.50, 0.50, 0.48];
    const DREAD_SHOE = [0.10, 0.09, 0.09];

    // dreadA — ponytail style, left of Tina
    this.dreadA = new Character();
    await this.dreadA.initialize(matteShader, pickingShader, this.lights, 4, 2.0, {
      suit: DREAD_SUIT,
      skin: DREAD_SKIN,
      shoe: DREAD_SHOE,
      lleg: DREAD_SKIN,   // shorts: lower leg = skin color
    });
    vec3.set(this.dreadA.root.localPosition, -4, -5, 0);
    this.dreadA.setFace('normal', 'neutral');

    {
      const hemMeshD = cs380.Mesh.fromData(cs380.primitives.generateHemisphere(16, 8));
      const cylMeshD = cs380.Mesh.fromData(cs380.primitives.generateCylinder(10));
      this.thingsToClear.push(hemMeshD, cylMeshD);
      const b = this.dreadA._b;
      const mkD = (mesh) => {
        const obj = new cs380.PickableObject(mesh, matteShader, pickingShader, 4);
        obj.uniforms.invertNormal = 1.0;
        obj.uniforms.lights = this.lights;
        obj.uniforms.mainColor = vec3.fromValues(0.08, 0.06, 0.05);
        this.thingsToClear.push(obj);
        return obj;
      };

      // Hair
      const capA = mkD(hemMeshD);
      vec3.set(capA.transform.localScale, b.headRx * 1.12, b.headRy * 0.82, b.headRz * 1.10);
      this.dreadA.attach('headTop', capA, [0, -0.18, 0], { render: true });

      // Ponytail
      const ponyW = 0.055, ponyH = 0.45;
      const addPony = (x, rz) => {
        const p = mkD(cylMeshD);
        vec3.set(p.transform.localScale, ponyW, ponyH, ponyW);
        p.transform.setParent(this.dreadA.head.transform);
        vec3.set(p.transform.localPosition, x, b.headRy * 0.30, -b.headRz * 0.70);
        quat.fromEuler(p.transform.localRotation, -145, 0, rz);
        this.dreadA.bodyParts.push(p);
      };
      addPony(-0.04,  5);
      addPony( 0.00,  0);
      addPony( 0.04, -5);
    }
    this.thingsToClear.push(this.dreadA);

    // dreadB
    this.dreadB = new Character();
    await this.dreadB.initialize(matteShader, pickingShader, this.lights, 5, 2.0, {
      suit: DREAD_SUIT,
      skin: DREAD_SKIN,
      shoe: DREAD_SHOE,
      lleg: DREAD_SKIN,
    });
    vec3.set(this.dreadB.root.localPosition, -7, -5, 0);
    this.dreadB.setFace('arch', 'smile');

    {
      const hemMeshE = cs380.Mesh.fromData(cs380.primitives.generateHemisphere(16, 8));
      this.thingsToClear.push(hemMeshE);
      const b = this.dreadB._b;
      const DARK_HAIR_COLOR = vec3.fromValues(0.08, 0.06, 0.05);

      const mkE = (mesh) => {
        const obj = new cs380.PickableObject(mesh, matteShader, pickingShader, 5);
        obj.uniforms.invertNormal = 1.0;
        obj.uniforms.lights = this.lights;
        obj.uniforms.mainColor = vec3.clone(DARK_HAIR_COLOR);
        this.thingsToClear.push(obj);
        return obj;
      };
      const mkStrandE = () => mkE(cs380.Mesh.fromData(cs380.primitives.generateCube()));

      const capB = mkE(hemMeshE);
      vec3.set(capB.transform.localScale, b.headRx * 1.12, b.headRy * 0.82, b.headRz * 1.10);
      this.dreadB.attach('headTop', capB, [0, -0.18, 0], { render: true });

      const addStrand = (x, y, z, w, h, d, rx, rz) => {
        const s = mkStrandE();
        vec3.set(s.transform.localScale, w, h, d);
        s.transform.setParent(capB.transform);
        vec3.set(s.transform.localPosition, x, y, z);
        quat.fromEuler(s.transform.localRotation, rx, 0, rz);
        this.dreadB.bodyParts.push(s);
      };

      const sw = 0.055, sh = 0.40, sd = 0.055;
      const sy = -(sh / 2 + 0.01);
      addStrand(-b.headRx * 0.82, sy,  b.headRz * 0.22, sw, sh, sd,  6,  8);
      addStrand(-b.headRx * 0.92, sy,  0,               sw, sh, sd,  2, 12);
      addStrand(-b.headRx * 0.88, sy, -b.headRz * 0.28, sw, sh, sd, -4, 10);
      addStrand(-b.headRx * 0.66, sy, -b.headRz * 0.52, sw*0.9, sh*0.85, sd, -8, 5);
      addStrand( b.headRx * 0.82, sy,  b.headRz * 0.22, sw, sh, sd,  6, -8);
      addStrand( b.headRx * 0.92, sy,  0,               sw, sh, sd,  2,-12);
      addStrand( b.headRx * 0.88, sy, -b.headRz * 0.28, sw, sh, sd, -4,-10);
      addStrand( b.headRx * 0.66, sy, -b.headRz * 0.52, sw*0.9, sh*0.85, sd, -8, -5);
    }
    this.thingsToClear.push(this.dreadB);

    // guitar
    this.guitarParts = [];

    const gCube = cs380.Mesh.fromData(cs380.primitives.generateCube());
    const gCyl  = cs380.Mesh.fromData(cs380.primitives.generateCylinder(8));
    const gBody = cs380.Mesh.fromData(cs380.primitives.generateGuitarBody(1.0, 6));
    this.thingsToClear.push(gCube, gCyl, gBody);

    const mkG = (mesh, r, g, b) => {
      const obj = new cs380.PickableObject(mesh, matteShader, pickingShader, 2);
      obj.uniforms.invertNormal = 1.0;
      obj.uniforms.lights = this.lights;
      obj.uniforms.mainColor = vec3.fromValues(r, g, b);
      this.guitarParts.push(obj);
      this.thingsToClear.push(obj);
      return obj;
    };

    this.guitarRoot = new cs380.Transform();
    vec3.set(this.guitarRoot.localPosition, 4, -3.0, 0.4);
    quat.fromEuler(this.guitarRoot.localRotation, 10, 0, -55);

    const bsX = 0.88, bsY = 1.15;
    const neckH = 0.78;
    const hsH   = 0.17;

    // body
    const body = mkG(gBody, 0.52, 0.13, 0.07);
    vec3.set(body.transform.localScale, bsX, bsY, 0.07);
    body.transform.setParent(this.guitarRoot);
    vec3.set(body.transform.localPosition, 0, 0, 0);

    // Pickups
    const pu1 = mkG(gCube, 0.12, 0.12, 0.12);
    vec3.set(pu1.transform.localScale, 0.26, 0.075, 0.04);
    pu1.transform.setParent(body.transform);
    vec3.set(pu1.transform.localPosition, 0,  0.08, 0.052);

    const pu2 = mkG(gCube, 0.12, 0.12, 0.12);
    vec3.set(pu2.transform.localScale, 0.26, 0.075, 0.04);
    pu2.transform.setParent(body.transform);
    vec3.set(pu2.transform.localPosition, 0, -0.16, 0.052);

    // neck
    const neckPivot = new cs380.Transform();
    neckPivot.setParent(this.guitarRoot);
    vec3.set(neckPivot.localPosition, 0, bsY * 0.43 + neckH / 2, 0);

    const neck = mkG(gCube, 0.42, 0.24, 0.12);
    vec3.set(neck.transform.localScale, 0.095, neckH, 0.052);
    neck.transform.setParent(neckPivot);
    vec3.set(neck.transform.localPosition, 0, 0, 0);

    // Headstock
    const hs = mkG(gCube, 0.52, 0.13, 0.07);
    vec3.set(hs.transform.localScale, 0.20, hsH, 0.045);
    hs.transform.setParent(neckPivot);
    vec3.set(hs.transform.localPosition, 0, neckH / 2 + hsH / 2 + 0.005, 0);

    // member3 guitar (ivory/cream)
    this.guitar3Parts = [];
    const mkG3 = (mesh, r, g, b) => {
      const obj = new cs380.PickableObject(mesh, matteShader, pickingShader, 3);
      obj.uniforms.invertNormal = 1.0;
      obj.uniforms.lights = this.lights;
      obj.uniforms.mainColor = vec3.fromValues(r, g, b);
      this.guitar3Parts.push(obj);
      this.thingsToClear.push(obj);
      return obj;
    };

    this.guitar3Root = new cs380.Transform();
    vec3.set(this.guitar3Root.localPosition, 7, -3.0, 0.4);
    quat.fromEuler(this.guitar3Root.localRotation, 10, 0, -55);

    const ivBody = mkG3(gBody, 0.92, 0.88, 0.78);
    vec3.set(ivBody.transform.localScale, bsX, bsY, 0.07);
    ivBody.transform.setParent(this.guitar3Root);
    vec3.set(ivBody.transform.localPosition, 0, 0, 0);

    const ivPu1 = mkG3(gCube, 0.12, 0.12, 0.12);
    vec3.set(ivPu1.transform.localScale, 0.26, 0.075, 0.04);
    ivPu1.transform.setParent(ivBody.transform);
    vec3.set(ivPu1.transform.localPosition, 0,  0.08, 0.052);

    const ivPu2 = mkG3(gCube, 0.12, 0.12, 0.12);
    vec3.set(ivPu2.transform.localScale, 0.26, 0.075, 0.04);
    ivPu2.transform.setParent(ivBody.transform);
    vec3.set(ivPu2.transform.localPosition, 0, -0.16, 0.052);

    const ivNeckPivot = new cs380.Transform();
    ivNeckPivot.setParent(this.guitar3Root);
    vec3.set(ivNeckPivot.localPosition, 0, bsY * 0.43 + neckH / 2, 0);

    const ivNeck = mkG3(gCube, 0.72, 0.65, 0.50);
    vec3.set(ivNeck.transform.localScale, 0.095, neckH, 0.052);
    ivNeck.transform.setParent(ivNeckPivot);
    vec3.set(ivNeck.transform.localPosition, 0, 0, 0);

    const ivHs = mkG3(gCube, 0.92, 0.88, 0.78);
    vec3.set(ivHs.transform.localScale, 0.20, hsH, 0.045);
    ivHs.transform.setParent(ivNeckPivot);
    vec3.set(ivHs.transform.localPosition, 0, neckH / 2 + hsH / 2 + 0.005, 0);



    // For volumetric pass
    const quadMesh = cs380.Mesh.fromData(cs380.primitives.generatePlane(2, 2));
    this.thingsToClear.push(quadMesh);
    this.quadMesh = quadMesh;

    this._invProjMat  = mat4.create();
    this._identityMat = mat4.create();

    // music: spacebar to play
    this.audio = new Audio('resources/Talking Heads - Life During Wartime (live) (cut).mp3');
    this.audio.volume = 0.3;

    this.handleKeyDown = (e) => {
      if (e.repeat) return;
      this.onKeyDown(e.key);
    };
    this.handleMouseDown = (e) => {
      if (e.button !== 0) return;
      this.onMouseDown(e);
    };
    document.addEventListener('keydown', this.handleKeyDown);
    gl.canvas.addEventListener('mousedown', this.handleMouseDown);


    // animation data
    this.DATA_DB_A = DATA_DB_A;
    this.DATA_DB_B = DATA_DB_B;

    // cached last rotation per joint for slerp transitions
    this.lastPoseA = {};
    for (const joint of Object.keys(DATA_DB_A)) {
      this.lastPoseA[joint] = quat.create();
    }

    this.lastPoseB = {};
    for (const joint of Object.keys(DATA_DB_B)) {
      this.lastPoseB[joint] = quat.create();
    }
  }

  finalize() {
    this.thingsToClear.forEach((it) => it.finalize());
    document.removeEventListener('keydown', this.handleKeyDown);
    gl.canvas.removeEventListener('mousedown', this.handleMouseDown);
    gl.disable(gl.CULL_FACE);
  }

  onKeyDown(key) {
    if (key === ' ') this.audio.play();
    if (key === 'c' || key === 'C') {
      this.activeCamera = (this.activeCamera === this.camera) ? this.camera2 : this.camera;
    }
  }

  onMouseDown(e) {
    const { left, bottom } = gl.canvas.getBoundingClientRect();
    const x = e.clientX - left;
    const y = bottom - e.clientY;

    const id = this.pickingBuffer.pick(x, y);

    const pose = this._closeupPoses[id];
    if (pose) {
      vec3.set(this.camera3.transform.localPosition, ...pose.pos);
      quat.copy(this.camera3.transform.localRotation, pose.rot);
      this.screenCamera = this.camera3;
    } else if (id === 0) {
      this.screenCamera = this.camera2;
    }
  }

  update(elapsed, dt) {
    this.simpleOrbitControl.update(dt);

    const t = this.audio.currentTime;

    // camera2 animation
    {
      const r = this.camera2Anim.sample(Math.min(t, 46.5));
      if (r) {
        vec3.set(this.camera2.transform.localPosition, ...r.position);
        quat.copy(this.camera2.transform.localRotation, r.rotation);
      }
    }

    // David Byrne dance timeline
    {
      const T0 = 3.35;                     // dance start
      const TR1 = 0.2;                     // transition identity → A
      const T1 = T0 + TR1;                 // pose A loop start
      const T2 = T1 + 6.5;                 // pose A end
      const TR2 = 0.3;                     // transition A → B
      const T3 = T2 + TR2;                 // pose B loop start
      const T4 = T3 + 6.5;                 // pose B end
      const TR3 = 0.3;                     // transition B → C
      const T5 = T4 + TR3;                 // pose C loop start
      const T6 = T5 + 6.72;               // pose E arm start
      const T7 = T6 + 0.21 + 3.36;        // pose E phase 2 start
      const T8 = T7 + 3.36;               // pose E end → farm transition
      const T9      = T8 + 0.3;           // farm loop start
      const T_FARM2 = T9 + 1.72 * 2;      // slow farm loop start
      const T_FARM3 = T_FARM2 + 2.60;     // farm end → ADADA
      const T_FARM4 = T_FARM3 + 1.00;     // ADADA end → pattern 2
      const T_FARM5 = T_FARM4 + 1.72 * 2; // pattern 2 slow loop
      const T_FARM6 = T_FARM5 + 2.60;     // pattern 2 ADADA

      if (t < T0) {
        // idle

      } else if (t < T1) {
        // transition 1: identity → pose A
        const yBlend = (t - T0) / TR1;
        this.davidByrne.root.localPosition[1] = -5.0 - 0.2 * yBlend;
        const blend = yBlend;
        const identity = quat.create();
        for (const [joint, angles] of Object.entries(POSE_DB_A_A)) {
          if (!this.davidByrne.pivots[joint]) continue;
          const target = quat.create();
          quat.fromEuler(target, angles[0], angles[1], angles[2]);
          const result = quat.create();
          quat.slerp(result, identity, target, blend);
          quat.copy(this.davidByrne.pivots[joint].localRotation, result);
        }

      } else if (t < T2) {
        // pose A loop
        this.davidByrne.root.localPosition[1] = -5.2;
        const loopT = (t - T1) % (0.42 * 2);
        for (const [joint, anim] of Object.entries(this.DATA_DB_A)) {
          const r = anim.sample(loopT);
          if (r) {
            quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            quat.copy(this.lastPoseA[joint], r.rotation);
          }
        }

      } else if (t < T3) {
        // transition 2: pose A → pose B
        const blend = (t - T2) / TR2;
        for (const [joint, angles] of Object.entries(POSE_DB_B_A)) {
          if (!this.davidByrne.pivots[joint]) continue;
          const fromQ = this.lastPoseA[joint] ?? quat.create();
          const toQ = quat.create();
          quat.fromEuler(toQ, angles[0], angles[1], angles[2]);
          const result = quat.create();
          quat.slerp(result, fromQ, toQ, blend);
          quat.copy(this.davidByrne.pivots[joint].localRotation, result);
        }

      } else if (t < T4) {
        // pose B loop
        const loopT = (t - T3) % 0.84;
        for (const [joint, anim] of Object.entries(this.DATA_DB_B)) {
          const r = anim.sample(loopT);
          if (r) {
            quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            quat.copy(this.lastPoseB[joint], r.rotation);
          }
        }

      } else if (t < T5) {
        // transition 3: pose B → pose C
        const blend = (t - T4) / TR3;
        // legs: lastPoseB → C_A
        for (const joint of Object.keys(DATA_DB_C_LEGS)) {
          if (!this.davidByrne.pivots[joint]) continue;
          const fromQ = this.lastPoseB[joint] ?? quat.create();
          const toQ = quat.create();
          quat.fromEuler(toQ, ...POSE_DB_C_A[joint]);
          const result = quat.create();
          quat.slerp(result, fromQ, toQ, blend);
          quat.copy(this.davidByrne.pivots[joint].localRotation, result);
        }
        // arms: lastPoseB → D_A
        for (const [joint, angles] of Object.entries(POSE_DB_D_A)) {
          if (!this.davidByrne.pivots[joint]) continue;
          const fromQ = this.lastPoseB[joint] ?? quat.create();
          const toQ = quat.create();
          quat.fromEuler(toQ, ...angles);
          const result = quat.create();
          quat.slerp(result, fromQ, toQ, blend);
          quat.copy(this.davidByrne.pivots[joint].localRotation, result);
        }

      } else {
        // pose C loop
        const loopT = (t - T5) % 0.42;
        const T5_ARM = T5 + 6.5 / 4;   // D_A → D_B transition start
        const TR_ARM = 0.3;

        // legs: C_A ↔ C_B (stopped during FARM)
        if (t < T8) {
          for (const [joint, anim] of Object.entries(DATA_DB_C_LEGS)) {
            const r = anim.sample(loopT);
            if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
          }
        }

        if (t >= T8) {
          // FARM section handled below
        } else if (t < T5_ARM) {
          // D_A fixed
          for (const [joint, angles] of Object.entries(POSE_DB_D_A)) {
            if (!this.davidByrne.pivots[joint]) continue;
            quat.fromEuler(this.davidByrne.pivots[joint].localRotation, ...angles);
          }
        } else if (t < T5_ARM + TR_ARM) {
          // D_A → D_B slerp
          const blend = (t - T5_ARM) / TR_ARM;
          for (const [joint, anglesA] of Object.entries(POSE_DB_D_A)) {
            if (!this.davidByrne.pivots[joint]) continue;
            const fromQ = quat.create();
            quat.fromEuler(fromQ, ...anglesA);
            const toQ = quat.create();
            quat.fromEuler(toQ, ...POSE_DB_D_B[joint]);
            const result = quat.create();
            quat.slerp(result, fromQ, toQ, blend);
            quat.copy(this.davidByrne.pivots[joint].localRotation, result);
          }
        } else if (t < T6) {
          // D_B fixed
          for (const [joint, angles] of Object.entries(POSE_DB_D_B)) {
            if (!this.davidByrne.pivots[joint]) continue;
            quat.fromEuler(this.davidByrne.pivots[joint].localRotation, ...angles);
          }
        } else if (t < T6 + 0.21) {
          // D_B → EL_A/ER_A transition
          const blend = (t - T6) / 0.21;
          const armPoses = { ...POSE_DB_EL_A, ...POSE_DB_ER_A };
          for (const [joint, anglesTo] of Object.entries(armPoses)) {
            if (!this.davidByrne.pivots[joint]) continue;
            const fromAngles = POSE_DB_D_B[joint] ?? [0, 0, 0];
            const fromQ = quat.create();
            quat.fromEuler(fromQ, ...fromAngles);
            const toQ = quat.create();
            quat.fromEuler(toQ, ...anglesTo);
            const result = quat.create();
            quat.slerp(result, fromQ, toQ, blend);
            quat.copy(this.davidByrne.pivots[joint].localRotation, result);
          }
        } else {
          const animT = t - (T6 + 0.21);
          if (t < T7) {
            // pose E phase 1
            for (const [joint, anim] of Object.entries(DATA_DB_EL)) {
              const r = anim.sample(animT);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
            for (const [joint, anim] of Object.entries(DATA_DB_ER)) {
              const r = anim.sample(animT);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
          } else {
            // pose E phase 2
            const animT2 = t - T7;
            for (const [joint, anim] of Object.entries(DATA_DB_EL2)) {
              const r = anim.sample(animT2);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
            for (const [joint, anim] of Object.entries(DATA_DB_ER2)) {
              const r = anim.sample(animT2);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
          }
        }

        if (t < T8) {
          // root Y bob
          const posR = Animator_DB_C_POS.sample(loopT);
          if (posR) this.davidByrne.root.localPosition[1] = posR.position[1];
        } else if (t < T9) {
          // FARM transition 0.3s: legs → F_Init, arms → FARM_A
          const blend = (t - T8) / 0.3;
          const loopTatT8 = (T8 - T5) % 0.42;

          // legs: C_LEGS → F_Initialize
          for (const [joint, anim] of Object.entries(DATA_DB_C_LEGS)) {
            const fromR = anim.sample(loopTatT8);
            if (!fromR) continue;
            const toAngles = POSE_DB_F_Initialize[joint] ?? [0, 0, 0];
            const toQ = quat.create();
            quat.fromEuler(toQ, ...toAngles);
            const result = quat.create();
            quat.slerp(result, fromR.rotation, toQ, blend);
            quat.copy(this.davidByrne.pivots[joint].localRotation, result);
          }

          // arms + waist/neck: current → FARM_A
          const transFrom = { ...POSE_DB_EL_C, ...POSE_DB_ER_C };
          for (const joint of ['waist', 'neck']) {
            if (this.davidByrne.pivots[joint])
              transFrom[joint] = null; // sentinel: use current pivot rotation
          }
          const farmATo = { ...POSE_DB_FARM_A };
          for (const [joint, anglesFrom] of Object.entries(transFrom)) {
            if (!this.davidByrne.pivots[joint]) continue;
            const toAngles = farmATo[joint] ?? [0, 0, 0];
            const fromQ = anglesFrom === null
              ? quat.clone(this.davidByrne.pivots[joint].localRotation)
              : (() => { const q = quat.create(); quat.fromEuler(q, ...anglesFrom); return q; })();
            const toQ = quat.create();
            quat.fromEuler(toQ, ...toAngles);
            const result = quat.create();
            quat.slerp(result, fromQ, toQ, blend);
            quat.copy(this.davidByrne.pivots[joint].localRotation, result);
          }

          // position: current → -5.0
          const posAtT8 = Animator_DB_C_POS.sample(loopTatT8)?.position[1] ?? -5.0;
          this.davidByrne.root.localPosition[1] = posAtT8 + (-5.0 - posAtT8) * blend;

        } else {
          // FLEG: common for all segments after T9
          const flegLoopT = (t - T9) % 0.42;
          for (const [joint, anim] of Object.entries(DATA_DB_FLEG)) {
            const r = anim.sample(flegLoopT);
            if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
          }

          if (t < T_FARM2) {
            // fast loop x2
            const farmLoopT = (t - T9) % 1.72;
            for (const [joint, anim] of Object.entries(DATA_DB_FARM)) {
              const r = anim.sample(farmLoopT);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
          } else if (t < T_FARM3) {
            // slow loop
            const farmSlowT = t - T_FARM2;
            for (const [joint, anim] of Object.entries(DATA_DB_FARM_SLOW)) {
              const r = anim.sample(farmSlowT);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
          } else if (t < T_FARM4) {
            // ADADA (play-once)
            const adadaT = t - T_FARM3;
            for (const [joint, anim] of Object.entries(DATA_DB_FARM_ADADA)) {
              const r = anim.sample(adadaT);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
          } else if (t < T_FARM5) {
            // fast loop x2 (pattern 2)
            const farmLoopT2 = (t - T_FARM4) % 1.72;
            for (const [joint, anim] of Object.entries(DATA_DB_FARM)) {
              const r = anim.sample(farmLoopT2);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
          } else if (t < T_FARM6) {
            // slow loop (pattern 2)
            const farmSlowT2 = t - T_FARM5;
            for (const [joint, anim] of Object.entries(DATA_DB_FARM_SLOW)) {
              const r = anim.sample(farmSlowT2);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
          } else {
            // ADADA play-once (pattern 2)
            const adadaT2 = t - T_FARM6;
            for (const [joint, anim] of Object.entries(DATA_DB_FARM_ADADA)) {
              const r = anim.sample(adadaT2);
              if (r) quat.copy(this.davidByrne.pivots[joint].localRotation, r.rotation);
            }
          }

          this.davidByrne.root.localPosition[1] = -5.0;
        }
      }
    }

    // guitar players: arm/leg ABA loop
    {
      const gLoopT = t % 0.42;

      // leftElbow
      const rElbow = DATA_G.leftElbow.sample(gLoopT);
      if (rElbow) {
        quat.copy(this.tinaWey.pivots.leftElbow.localRotation, rElbow.rotation);
        quat.copy(this.member3.pivots.leftElbow.localRotation, rElbow.rotation);
      }

      // tinaWey legs: 0.84s cycle, left then right
      const legCycleT = t % 0.84;
      if (legCycleT < 0.42) {
        for (const [joint, anim] of Object.entries(DATA_G_LLEG)) {
          const r = anim.sample(legCycleT);
          if (r) quat.copy(this.tinaWey.pivots[joint].localRotation, r.rotation);
        }
      } else {
        for (const [joint, anim] of Object.entries(DATA_G_RLEG)) {
          const r = anim.sample(legCycleT - 0.42);
          if (r) quat.copy(this.tinaWey.pivots[joint].localRotation, r.rotation);
        }
      }

      // member3 Y bob: 0.42s loop
      this.member3.root.localPosition[1] = -5.0 - 0.05 * Math.sin((t % 0.42) / 0.42 * Math.PI);

      // member3 legs: one-shot intro then 1.68s loop
      if (t < 0.42) {
        // intro: left leg A→M3_B
        for (const [joint, anim] of Object.entries(DATA_G_M3_INTRO_L)) {
          const r = anim.sample(t);
          if (r) quat.copy(this.member3.pivots[joint].localRotation, r.rotation);
        }
      } else {
        const m3LegT = (t - 0.42) % 1.68;
        for (const [joint, anim] of Object.entries(DATA_G_M3_LLEG)) {
          const r = anim.sample(m3LegT);
          if (r) quat.copy(this.member3.pivots[joint].localRotation, r.rotation);
        }
        for (const [joint, anim] of Object.entries(DATA_G_M3_RLEG)) {
          const r = anim.sample(m3LegT);
          if (r) quat.copy(this.member3.pivots[joint].localRotation, r.rotation);
        }
      }
    }

    // dreads: LLRR leg loop 1.68s
    {
      const dreadLegT = t % 1.68;
      let dreadLLEG = null;
      let dreadRLEG = null;

      if (dreadLegT < 0.42) {
        dreadLLEG = dreadLegT;           // L1
      } else if (dreadLegT < 0.84) {
        dreadLLEG = dreadLegT - 0.42;   // L2
      } else if (dreadLegT < 1.26) {
        dreadRLEG = dreadLegT - 0.84;   // R1
      } else {
        dreadRLEG = dreadLegT - 1.26;   // R2
      }

      if (dreadLLEG !== null) {
        for (const [joint, anim] of Object.entries(DATA_G_LLEG)) {
          const r = anim.sample(dreadLLEG);
          if (r) {
            quat.copy(this.dreadA.pivots[joint].localRotation, r.rotation);
            quat.copy(this.dreadB.pivots[joint].localRotation, r.rotation);
          }
        }
      }
      if (dreadRLEG !== null) {
        for (const [joint, anim] of Object.entries(DATA_G_RLEG)) {
          const r = anim.sample(dreadRLEG);
          if (r) {
            quat.copy(this.dreadA.pivots[joint].localRotation, r.rotation);
            quat.copy(this.dreadB.pivots[joint].localRotation, r.rotation);
          }
        }
      }

      // body bob: 0.42s loop
      const dreadBob = 0.05 * Math.sin((t % 0.42) / 0.42 * Math.PI);
      this.dreadA.root.localPosition[1] = -5.0 + dreadBob;
      this.dreadB.root.localPosition[1] = -5.0 + dreadBob;

      // head nod: 0.42s loop
      const headNodAngle = 15 * Math.sin((t % 0.42) / 0.42 * Math.PI);
      const nodQ = quat.create();
      quat.fromEuler(nodQ, headNodAngle, 0, 0);
      quat.copy(this.dreadA.pivots.neck.localRotation, nodQ);
      quat.copy(this.dreadB.pivots.neck.localRotation, nodQ);

      // arms: RLRL opposite to legs, 1.68s
      const dreadArmT = t % 1.68;
      let dreadRARM = null;
      let dreadLARM = null;

      if (dreadArmT < 0.84) {
        dreadRARM = dreadArmT;         // R
      } else {
        dreadLARM = dreadArmT - 0.84; // L
      }

      if (dreadRARM !== null) {
        for (const [joint, anim] of Object.entries(DATA_DR_RARM)) {
          const r = anim.sample(dreadRARM);
          if (r) {
            quat.copy(this.dreadA.pivots[joint].localRotation, r.rotation);
            quat.copy(this.dreadB.pivots[joint].localRotation, r.rotation);
          }
        }
      }
      if (dreadLARM !== null) {
        for (const [joint, anim] of Object.entries(DATA_DR_LARM)) {
          const r = anim.sample(dreadLARM);
          if (r) {
            quat.copy(this.dreadA.pivots[joint].localRotation, r.rotation);
            quat.copy(this.dreadB.pivots[joint].localRotation, r.rotation);
          }
        }
      }
    }
    // ─────────────────────────────────────────────────────────────────────

    // RTT pass: render scene from screenCamera into screenTexture
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.screenFBO);
    gl.clearColor(0, 0, 0, 1);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.cullFace(gl.FRONT);
    this.room.render(this.screenCamera);
    gl.cullFace(gl.BACK);
    this.stage.render(this.screenCamera);
    this.davidByrne.render(this.screenCamera);
    this.tinaWey.render(this.screenCamera);
    this.member3.render(this.screenCamera);
    this.dreadA.render(this.screenCamera);
    this.dreadB.render(this.screenCamera);
    for (const p of this.guitarParts)  p.render(this.screenCamera);
    for (const p of this.guitar3Parts) p.render(this.screenCamera);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // Picking pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickingBuffer.fbo);
    gl.clearColor(0, 0, 0, 1);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // room omitted: id=0 and outer walls depth-block characters
    this.davidByrne.renderPicking(this.activeCamera);
    this.tinaWey.renderPicking(this.activeCamera);
    this.member3.renderPicking(this.activeCamera);
    this.dreadA.renderPicking(this.activeCamera);
    this.dreadB.renderPicking(this.activeCamera);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // Pass 1
    gl.clearColor(0, 0, 0, 1);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.cullFace(gl.FRONT);
    this.room.render(this.activeCamera);
    gl.cullFace(gl.BACK);
    this.stage.render(this.activeCamera);
    this.davidByrne.render(this.activeCamera);
    this.tinaWey.render(this.activeCamera);
    this.member3.render(this.activeCamera);
    this.dreadA.render(this.activeCamera);
    this.dreadB.render(this.activeCamera);
    for (const p of this.guitarParts) p.render(this.activeCamera);
    for (const p of this.guitar3Parts) p.render(this.activeCamera);

    // side screens + lightning
    this.leftScreenObj.render(this.activeCamera);
    this.rightScreenObj.render(this.activeCamera);
    for (const e of this.lightningsL) { e.update(dt); e.render(this.activeCamera); }
    for (const e of this.lightningsR) { e.update(dt); e.render(this.activeCamera); }

    // screen quad: rendered before god ray so rays appear on top
    this.screenObject.uniforms.screenTexture = this.screenTexture;
    this.screenObject.render(this.activeCamera);

    // Pass 2
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    mat4.invert(this._invProjMat, this.activeCamera.projectionMatrix);

    const halfScale = vec3.scale(vec3.create(), this.room.transform.localScale, 0.5);
    const roomMin   = vec3.negate(vec3.create(), halfScale);
    const roomMax   = halfScale;

    gl.useProgram(this.godRayShader.program);
    gl.bindVertexArray(this.quadMesh.vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.quadMesh.ibo);

    for (const light of this.spotlights) {
      this.godRayShader.setUniforms({
        inverseProjection: this._invProjMat,
        cameraTransform:   this.activeCamera.transform.worldMatrix,
        modelTransform:    this._identityMat,
        roomMin,
        roomMax,
        lightPosWorld:     vec3.clone(light.pos),
        lightDirWorld:     vec3.clone(light.dir),
        lightAngle:        light.angle,
        lightColor:        vec3.fromValues(1.0, 0.92, 0.75),
      });
      gl.drawElements(gl.TRIANGLES, this.quadMesh.numElements, gl.UNSIGNED_SHORT, 0);
    }

    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
  }
}
