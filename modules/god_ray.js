import gl from './gl.js'

import * as cs380 from './cs380/cs380.js'

export class GodRayShader extends cs380.BaseShader {
  static get source() {
    return [
      [gl.VERTEX_SHADER, "resources/god_ray.vert"],
      [gl.FRAGMENT_SHADER, "resources/god_ray.frag"],
    ];
  }

  generateUniformLocations() {
    return {
      inverseProjection: gl.getUniformLocation(this.program, "inverseProjection"),
      projectionMatrix:  gl.getUniformLocation(this.program, "projectionMatrix"),
      cameraTransform:   gl.getUniformLocation(this.program, "cameraTransform"),
      modelTransform:    gl.getUniformLocation(this.program, "modelTransform"),

      roomMin: gl.getUniformLocation(this.program, "roomMin"),
      roomMax: gl.getUniformLocation(this.program, "roomMax"),
      lightPosWorld: gl.getUniformLocation(this.program, "lightPosWorld"),
      lightDirWorld: gl.getUniformLocation(this.program, "lightDirWorld"),
      lightAngle:    gl.getUniformLocation(this.program, "lightAngle"),
      lightColor:    gl.getUniformLocation(this.program, "lightColor"),
    };
  }

  setUniforms(kv) {
    this.setUniformMat4(kv, "inverseProjection");
    this.setUniformMat4(kv, "projectionMatrix");
    this.setUniformMat4(kv, "cameraTransform");
    this.setUniformMat4(kv, "modelTransform");

    if ('roomMin' in kv)
      gl.uniform3f(this.uniformLocations.roomMin, kv.roomMin[0], kv.roomMin[1], kv.roomMin[2]);
    if ('roomMax' in kv)
      gl.uniform3f(this.uniformLocations.roomMax, kv.roomMax[0], kv.roomMax[1], kv.roomMax[2]);
    if ('lightPosWorld' in kv)
      gl.uniform3f(this.uniformLocations.lightPosWorld,
        kv.lightPosWorld[0], kv.lightPosWorld[1], kv.lightPosWorld[2]);
    if ('lightDirWorld' in kv)
      gl.uniform3f(this.uniformLocations.lightDirWorld,
        kv.lightDirWorld[0], kv.lightDirWorld[1], kv.lightDirWorld[2]);
    if ('lightAngle' in kv)
      gl.uniform1f(this.uniformLocations.lightAngle, kv.lightAngle);
    if ('lightColor' in kv)
      gl.uniform3f(this.uniformLocations.lightColor,
        kv.lightColor[0], kv.lightColor[1], kv.lightColor[2]);
  }
}
