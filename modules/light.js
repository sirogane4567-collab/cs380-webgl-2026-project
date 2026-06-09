import { vec3, vec4 } from "./cs380/gl-matrix.js"

import * as cs380 from './cs380/cs380.js'

export const LightType = {
  DIRECTIONAL: 0,
  POINT: 1,
  SPOTLIGHT: 2,
  AMBIENT: 3,
};

export class Light {
  constructor() {
    this.transform = new cs380.Transform();
    this.type = LightType.DIRECTIONAL;
    this.enabled = true;
    this.illuminance = vec3.create();
    this.angle = Math.PI / 6;
    this.angleSmoothness = 0.1;
    this._v3 = vec3.create();
    this._v4 = vec4.create();
  }

  get pos(){
    vec3.set(this._v3, 0, 0, 0);
    vec3.transformMat4(this._v3, this._v3, this.transform.worldMatrix);
    return this._v3;
  }

  get dir() {
    vec4.set(this._v4, 0, 0, -1, 0);
    vec4.transformMat4(this._v4, this._v4, this.transform.worldMatrix);
    vec3.set(this._v3, ...this._v4);
    return this._v3;
  }
}