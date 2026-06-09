import gl from './gl.js';
import * as cs380 from './cs380/cs380.js';

export class OrenNayarShader extends cs380.BaseShader {
  static get source() {
    return [
      [gl.VERTEX_SHADER,   "resources/oren_nayar.vert"],
      [gl.FRAGMENT_SHADER, "resources/oren_nayar.frag"],
    ];
  }

  generateUniformLocations() {
    return {
      projectionMatrix: gl.getUniformLocation(this.program, "projectionMatrix"),
      cameraTransform:  gl.getUniformLocation(this.program, "cameraTransform"),
      modelTransform:   gl.getUniformLocation(this.program, "modelTransform"),
      mainColor:        gl.getUniformLocation(this.program, "mainColor"),
      numLights:        gl.getUniformLocation(this.program, "numLights"),
      invertNormal:     gl.getUniformLocation(this.program, "invertNormal"),
      roughness:        gl.getUniformLocation(this.program, "roughness"),
    };
  }

  setUniforms(kv) {
    this.setUniformMat4(kv, "projectionMatrix");
    this.setUniformMat4(kv, "cameraTransform");
    this.setUniformMat4(kv, "modelTransform");

    this.setUniformVec3(kv, "mainColor", 1, 1, 1);

    gl.uniform1f(
      this.uniformLocations.invertNormal,
      'invertNormal' in kv ? kv.invertNormal : 1.0
    );

    gl.uniform1f(
      this.uniformLocations.roughness,
      'roughness' in kv ? kv.roughness : 0.8
    );

    if ('lights' in kv) {
      const lights = kv['lights'];
      const props = ['type', 'enabled', 'pos', 'illuminance', 'dir', 'angle', 'angleSmoothness'];
      const numLights = Math.min(lights.length, 10);
      gl.uniform1i(this.uniformLocations.numLights, numLights);
      for (let i = 0; i < numLights; i++) {
        const light = lights[i];
        const loc = props.reduce((obj, x) => {
          obj[x] = gl.getUniformLocation(this.program, `lights[${i}].${x}`);
          return obj;
        }, {});
        gl.uniform1i(loc.type, light.type);
        gl.uniform1i(loc.enabled, light.enabled);
        gl.uniform3f(loc.pos, ...light.pos);
        gl.uniform3f(loc.dir, ...light.dir);
        gl.uniform3f(loc.illuminance, ...light.illuminance);
        gl.uniform1f(loc.angle, light.angle);
        gl.uniform1f(loc.angleSmoothness, light.angleSmoothness);
      }
    } else {
      gl.uniform1i(this.uniformLocations.numLights, 0);
    }
  }
}
