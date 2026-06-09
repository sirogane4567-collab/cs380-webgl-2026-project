import gl from './gl.js';
import * as cs380 from './cs380/cs380.js';

export class ScreenShader extends cs380.BaseShader {
  static get source() {
    return [
      [gl.VERTEX_SHADER,   "resources/screen.vert"],
      [gl.FRAGMENT_SHADER, "resources/screen.frag"],
    ];
  }

  generateUniformLocations() {
    return {
      projectionMatrix: gl.getUniformLocation(this.program, "projectionMatrix"),
      cameraTransform:  gl.getUniformLocation(this.program, "cameraTransform"),
      modelTransform:   gl.getUniformLocation(this.program, "modelTransform"),
      screenTexture:    gl.getUniformLocation(this.program, "screenTexture"),
    };
  }

  setUniforms(kv) {
    this.setUniformMat4(kv, "projectionMatrix");
    this.setUniformMat4(kv, "cameraTransform");
    this.setUniformMat4(kv, "modelTransform");
    this.setUniformTexture(kv, "screenTexture", 0);
  }
}
