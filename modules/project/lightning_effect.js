import gl from "../gl.js";
import { vec3, quat, glMatrix } from "../cs380/gl-matrix.js";
import * as cs380 from "../cs380/cs380.js";

export class LightningEffect {
  constructor(vertexColorShader) {
    this.shader   = vertexColorShader;
    this.segments = [];
    this._mesh    = null;
    this._obj     = null;

    this.state        = 'cooldown';
    this.progress     = 0;
    this.speed        = 0;
    this.cooldownLeft = Math.random() * 2.0;

    this._pos     = [0, 0, 0];
    this._rotDegY = 0;
    this._xOffset = 0;
  }

  setTransform(x, y, z, rotDegY, xOffset = 0) {
    this._pos     = [x, y, z];
    this._rotDegY = rotDegY;
    this._xOffset = xOffset;
  }

  _subdivide(start, end, depth) {
    if (depth === 0) { this.segments.push({ start, end }); return; }

    const mid = [
      (start[0] + end[0]) * 0.5,
      (start[1] + end[1]) * 0.5,
      0.05,
    ];
    mid[0] += (Math.random() - 0.5) * 0.5 * (depth / 6);
    this._subdivide(start, mid, depth - 1);
    this._subdivide(mid,   end, depth - 1);

    // random branch
    if (depth > 2 && Math.random() < 0.25) {
      const bEnd = [
        mid[0] + (Math.random() - 0.5) * 0.4,
        mid[1] - Math.random() * 0.5,
        0.05,
      ];
      this._subdivide(mid, bEnd, depth - 3);
    }
  }

  _reset() {
    this.segments = [];
    const ox = this._xOffset;
    this._subdivide([ox, 2.8, 0.05], [ox, -2.8, 0.05], 6);
    this.progress = 0;
    this.speed    = 150 + Math.random() * 150;
    this.state    = 'falling';
  }

  update(dt) {
    if (this.state === 'cooldown') {
      this.cooldownLeft -= dt;
      if (this.cooldownLeft <= 0) this._reset();
      return;
    }

    this.progress += this.speed * dt;
    const visible = Math.min(Math.floor(this.progress), this.segments.length);
    if (visible > 0) this._buildMesh(visible);

    if (visible >= this.segments.length) {
      this.state        = 'cooldown';
      this.cooldownLeft = 0.3 + Math.random() * 3.0;
    }
  }

  _buildMesh(count) {
    if (this._mesh) this._mesh.finalize();

    this._mesh = new cs380.Mesh();
    this._mesh.addAttribute(3); // position
    this._mesh.addAttribute(3); // color

    for (let i = 0; i < count; i++) {
      const { start, end } = this.segments[i];
      this._mesh.addVertexData(...start, 0.85, 0.92, 1.0);
      this._mesh.addVertexData(...end,   0.85, 0.92, 1.0);
    }

    this._mesh.drawMode = gl.LINES;
    this._mesh.initialize();

    this._obj = new cs380.RenderObject(this._mesh, this.shader);
    vec3.set(this._obj.transform.localPosition, ...this._pos);
    quat.rotateY(this._obj.transform.localRotation, quat.create(), glMatrix.toRadian(this._rotDegY));
  }

  render(camera) {
    if (this.state === 'falling' && this._obj) {
      this._obj.render(camera);
    }
  }

  finalize() {
    if (this._mesh) this._mesh.finalize();
  }
}
