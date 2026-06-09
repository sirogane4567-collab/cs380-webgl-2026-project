import { vec2, vec3 } from "./gl-matrix.js";
export function generatePlane(xlen = 1, ylen = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  //      ^ y
  // 2---------1
  // |    |    |
  // |----+----|-> x
  // |    |    |
  // 3---------0
  // ( facing -z direction)

  xlen *= 0.5;
  ylen *= 0.5;

  data.vertices.push(
    +xlen,
    -ylen,
    0,
    -xlen,
    -ylen,
    0,
    -xlen,
    +ylen,
    0,
    +xlen,
    +ylen,
    0
  );

  data.textures.push(
    // from bottom-left, CCW
    0,
    0,
    1,
    0,
    1,
    1,
    0,
    1
  );

  data.vertexNormals.push(0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1);

  data.indices.push(0, 1, 2, 0, 2, 3);

  return data;
}

export function generateCube(xlen = 1, ylen = 1, zlen = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  xlen *= 0.5;
  ylen *= 0.5;
  zlen *= 0.5;

  /*
   **      3-----4
   **     /|    /|
   **    2-----5 |
   **    | 0---|-7
   **    |/    |/
   **    1-----6
   **/
  const points = [
    vec3.fromValues(-xlen, -ylen, -zlen),
    vec3.fromValues(-xlen, -ylen, +zlen),
    vec3.fromValues(-xlen, +ylen, +zlen),
    vec3.fromValues(-xlen, +ylen, -zlen),
    vec3.fromValues(+xlen, +ylen, -zlen),
    vec3.fromValues(+xlen, +ylen, +zlen),
    vec3.fromValues(+xlen, -ylen, +zlen),
    vec3.fromValues(+xlen, -ylen, -zlen),
  ];

  const uv = [
    // from bottom-left, CCW
    vec2.fromValues(0, 0),
    vec2.fromValues(1, 0),
    vec2.fromValues(1, 1),
    vec2.fromValues(0, 1),
  ];

  const normals = {
    posX: vec3.fromValues(+1, 0, 0),
    negX: vec3.fromValues(-1, 0, 0),
    posY: vec3.fromValues(0, +1, 0),
    negY: vec3.fromValues(0, -1, 0),
    posZ: vec3.fromValues(0, 0, +1),
    negZ: vec3.fromValues(0, 0, -1),
  };

  let index = 0;
  const addTri = (n, ...idx) => {
    for (const [pi, ui] of idx) {
      data.vertices.push(...points[pi]);
      data.vertexNormals.push(...n);
      data.textures.push(...uv[ui]);
      data.indices.push(index++);
    }
  };

  const addQuad = (f0, f1, f2, f3, n) => {
    addTri(n, [f0, 0], [f1, 1], [f2, 2]);
    addTri(n, [f0, 0], [f2, 2], [f3, 3]);
  };

  addQuad(1, 6, 5, 2, normals.posZ);
  addQuad(3, 2, 5, 4, normals.posY);
  addQuad(5, 6, 7, 4, normals.posX);
  addQuad(3, 4, 7, 0, normals.negZ);
  addQuad(7, 6, 1, 0, normals.negY);
  addQuad(3, 0, 1, 2, normals.negX);

  return data;
}

export function generateSphere(longitudes = 16, latitudes = 8) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  // TODO: Implement sphere generation

   const addTri = (p0, p1, p2) => {
    data.vertices.push(...p0, ...p1, ...p2);
    data.vertexNormals.push(...p0, ...p1, ...p2);
  };

  const addQuad = (p0, p1, p2, p3) => {
    addTri(p0, p1, p2);
    addTri(p0, p2, p3);
  };

  const angle2xyz = (theta, phi) => [
    Math.cos(theta) * Math.sin(phi),
    Math.cos(phi),
    -Math.sin(theta) * Math.sin(phi),
  ];

  // top pole
  for (let i = 0; i < longitudes; ++i) {
    const p0 = [0, 1, 0];
    const p1 = angle2xyz(
      (i / longitudes) * 2 * Math.PI,
      (1 / latitudes) * Math.PI
    );
    const p2 = angle2xyz(
      ((i + 1) / longitudes) * 2 * Math.PI,
      (1 / latitudes) * Math.PI
    );

    addTri(p0, p1, p2);
  }

  // bottom pole
  for (let i = 0; i < longitudes; ++i) {
    const p0 = [0, -1, 0];
    const p1 = angle2xyz(
      ((i + 1) / longitudes) * 2 * Math.PI,
      ((latitudes - 1) / latitudes) * Math.PI
    );
    const p2 = angle2xyz(
      (i / longitudes) * 2 * Math.PI,
      ((latitudes - 1) / latitudes) * Math.PI
    );

    addTri(p0, p1, p2);
  }

  // the other faces
  for (let i = 0; i < longitudes; ++i) {
    for (let j = 1; j < latitudes - 1; ++j) {
      const p0 = angle2xyz(
        (i / longitudes) * 2 * Math.PI,
        (j / latitudes) * Math.PI
      );
      const p1 = angle2xyz(
        (i / longitudes) * 2 * Math.PI,
        ((j + 1) / latitudes) * Math.PI
      );
      const p2 = angle2xyz(
        ((i + 1) / longitudes) * 2 * Math.PI,
        ((j + 1) / latitudes) * Math.PI
      );
      const p3 = angle2xyz(
        ((i + 1) / longitudes) * 2 * Math.PI,
        (j / latitudes) * Math.PI
      );

      addQuad(p0, p1, p2, p3);
    }
  }

  return data;

}

// Hemisphere: upper half of a unit sphere (y >= 0), with a flat disk cap at y=0.
// Center at origin, radius = 1. Use localScale to reshape.
export function generateHemisphere(longitudes = 16, latitudes = 8) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  const addTri = (p0, p1, p2, n0, n1, n2) => {
    data.vertices.push(...p0, ...p1, ...p2);
    data.vertexNormals.push(...n0, ...n1, ...n2);
    data.textures.push(0, 0, 0, 0, 0, 0);
  };

  const addQuad = (p0, p1, p2, p3, n0, n1, n2, n3) => {
    addTri(p0, p1, p2, n0, n1, n2);
    addTri(p0, p2, p3, n0, n2, n3);
  };

  // phi goes 0 (top pole) → PI/2 (equator)
  const angle2xyz = (theta, phi) => [
    Math.cos(theta) * Math.sin(phi),
    Math.cos(phi),
    -Math.sin(theta) * Math.sin(phi),
  ];

  // Top pole fan
  for (let i = 0; i < longitudes; i++) {
    const p0 = [0, 1, 0];
    const p1 = angle2xyz((i / longitudes) * 2 * Math.PI, (1 / latitudes) * Math.PI / 2);
    const p2 = angle2xyz(((i + 1) / longitudes) * 2 * Math.PI, (1 / latitudes) * Math.PI / 2);
    addTri(p0, p1, p2, p0, p1, p2);
  }

  // Side bands
  for (let i = 0; i < longitudes; i++) {
    for (let j = 1; j < latitudes - 1; j++) {
      const p0 = angle2xyz((i / longitudes) * 2 * Math.PI,       (j / latitudes) * Math.PI / 2);
      const p1 = angle2xyz((i / longitudes) * 2 * Math.PI,       ((j + 1) / latitudes) * Math.PI / 2);
      const p2 = angle2xyz(((i + 1) / longitudes) * 2 * Math.PI, ((j + 1) / latitudes) * Math.PI / 2);
      const p3 = angle2xyz(((i + 1) / longitudes) * 2 * Math.PI, (j / latitudes) * Math.PI / 2);
      addQuad(p0, p1, p2, p3, p0, p1, p2, p3);
    }
  }

  // Last band reaching the equator (y=0)
  for (let i = 0; i < longitudes; i++) {
    const p0 = angle2xyz((i / longitudes) * 2 * Math.PI,       ((latitudes - 1) / latitudes) * Math.PI / 2);
    const p1 = angle2xyz((i / longitudes) * 2 * Math.PI,       Math.PI / 2);
    const p2 = angle2xyz(((i + 1) / longitudes) * 2 * Math.PI, Math.PI / 2);
    const p3 = angle2xyz(((i + 1) / longitudes) * 2 * Math.PI, ((latitudes - 1) / latitudes) * Math.PI / 2);
    addQuad(p0, p1, p2, p3, p0, p1, p2, p3);
  }

  // Flat disk cap at y=0 (normal pointing down)
  const down = [0, -1, 0];
  for (let i = 0; i < longitudes; i++) {
    const theta0 = (i / longitudes) * 2 * Math.PI;
    const theta1 = ((i + 1) / longitudes) * 2 * Math.PI;
    const p0 = [0, 0, 0];
    const p1 = [Math.cos(theta1), 0, -Math.sin(theta1)];
    const p2 = [Math.cos(theta0), 0, -Math.sin(theta0)];
    addTri(p0, p1, p2, down, down, down);
  }

  return data;
}

// Electric guitar body — Stratocaster-like double-cutaway, extruded in Z.
// thickness: body depth, resolution: Catmull-Rom samples per control segment.
export function generateGuitarBody(thickness = 0.08, resolution = 6) {
  const data = { vertices: [], vertexNormals: [], textures: [], indices: [] };

  // 2D outline control points (CCW, XY plane, centered at origin, ~height 1.0)
  const ctrl = [
    [ 0.00, -0.50],  // bottom center
    [ 0.30, -0.44],
    [ 0.46, -0.24],
    [ 0.46, -0.04],  // right waist
    [ 0.36,  0.08],
    [ 0.44,  0.26],
    [ 0.38,  0.40],  // upper right bout
    [ 0.18,  0.47],  // right cutaway
    [ 0.07,  0.50],  // right horn tip
    [ 0.00,  0.43],  // neck
    [-0.07,  0.50],  // left horn tip
    [-0.18,  0.47],  // left cutaway
    [-0.38,  0.40],  // upper left bout
    [-0.44,  0.26],
    [-0.36,  0.08],
    [-0.46, -0.04],  // left waist
    [-0.46, -0.24],
    [-0.30, -0.44],
  ];

  // Catmull-Rom interpolation → smooth outline polygon
  const n = ctrl.length;
  const outline = [];
  for (let i = 0; i < n; i++) {
    const p0 = ctrl[(i - 1 + n) % n];
    const p1 = ctrl[i];
    const p2 = ctrl[(i + 1) % n];
    const p3 = ctrl[(i + 2) % n];
    for (let j = 0; j < resolution; j++) {
      const t  = j / resolution;
      const t2 = t * t, t3 = t2 * t;
      const x = 0.5 * (2*p1[0] + (-p0[0]+p2[0])*t + (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2 + (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3);
      const y = 0.5 * (2*p1[1] + (-p0[1]+p2[1])*t + (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2 + (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3);
      outline.push([x, y]);
    }
  }

  const m   = outline.length;
  const hz  = thickness / 2;
  const cx  = outline.reduce((s, p) => s + p[0], 0) / m;
  const cy  = outline.reduce((s, p) => s + p[1], 0) / m;

  const addTri = (p0, p1, p2, nx, ny, nz) => {
    data.vertices.push(...p0, ...p1, ...p2);
    data.vertexNormals.push(nx,ny,nz, nx,ny,nz, nx,ny,nz);
    data.textures.push(0,0, 0,0, 0,0);
  };

  for (let i = 0; i < m; i++) {
    const a = outline[i], b = outline[(i + 1) % m];

    // Front face (+Z), CCW from front
    addTri([cx, cy, hz], [a[0],a[1], hz], [b[0],b[1], hz],  0, 0,  1);
    // Back face  (-Z), CW from front = reversed
    addTri([cx, cy,-hz], [b[0],b[1],-hz], [a[0],a[1],-hz],  0, 0, -1);

    // Side face — outward normal = right-perp of CCW edge
    const ex = b[0]-a[0], ey = b[1]-a[1];
    const len = Math.sqrt(ex*ex + ey*ey) || 1;
    const nx = ey/len, ny = -ex/len;
    addTri([a[0],a[1], hz], [a[0],a[1],-hz], [b[0],b[1], hz],  nx, ny, 0);
    addTri([b[0],b[1], hz], [a[0],a[1],-hz], [b[0],b[1],-hz],  nx, ny, 0);
  }

  return data;
}

export function generateCone(sides = 16, radius = 1, height = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  // TODO: Implement cone generation

  const p = vec3.create();
  const u = vec2.create();

  const addTri = (...idx) => {
    data.indices.push(...idx);
  };

  const addPoly = (...idx) => {
    const [start, ...rest] = idx;
    for (let i = 1; i < rest.length; i++) addTri(start, rest[i - 1], rest[i]);
  };

  // Create bottom
  let idx = 0;
  const bottom = [];
  for (let s = 0; s < sides; s++) {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(p, radius * Math.cos(angle), 0, radius * Math.sin(angle));
    data.vertices.push(...p);

    vec2.set(u, 0.5 + 0.25 * Math.cos(angle), 0.25 + 0.25 * Math.sin(angle));
    data.textures.push(...u);

    vec3.set(p, 0, -1, 0);
    data.vertexNormals.push(...p);

    bottom.push(idx++);
  }
  addPoly(...bottom);

  // Create sides
  const addSidePoint = (s, isTop) => {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(
      p,
      isTop ? 0 : radius * Math.cos(angle),
      isTop ? height : 0,
      isTop ? 0 : radius * Math.sin(angle)
    );
    data.vertices.push(...p);

    vec2.set(u, 1 - s / sides, isTop ? 1 : 0.5);
    data.textures.push(...u);

    vec3.set(p, Math.cos(angle), height / radius, Math.sin(angle));
    vec3.normalize(p, p);
    data.vertexNormals.push(...p);

    return idx++;
  };

  for (let s = 0; s < sides; s++) {
    const i0 = addSidePoint(s, false);
    const i1 = addSidePoint(s + 0.5, true);
    const i2 = addSidePoint(s + 1, false);
    addTri(i0, i1, i2);
  }


  return data;
}

export function generateCylinder(sides = 16, radius = 1, height = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  // TODO: Implement cylinder generation

  const p = vec3.create();
  const u = vec2.create();

  const addTri = (...idx) => {
    data.indices.push(...idx);
  };

  const addPoly = (...idx) => {
    const [start, ...rest] = idx;
    for (let i = 1; i < rest.length; i++) addTri(start, rest[i - 1], rest[i]);
  };

  let idx = 0;

  // Create bottom
  const bottom = [];
  for (let s = 0; s < sides; s++) {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(p, radius * Math.cos(angle), 0, radius * Math.sin(angle));
    data.vertices.push(...p);

    vec2.set(u, 0.25 + 0.25 * Math.cos(angle), 0.25 + 0.25 * Math.sin(angle));
    data.textures.push(...u);

    vec3.set(p, 0, -1, 0);
    data.vertexNormals.push(...p);

    bottom.push(idx++);
  }
  addPoly(...bottom);

  // Create top
  const top = [];
  for (let s = 0; s < sides; s++) {
    const angle = (-2 * Math.PI * s) / sides;
    vec3.set(p, radius * Math.cos(angle), height, radius * Math.sin(angle));
    data.vertices.push(...p);

    vec2.set(u, 0.75 + 0.25 * Math.cos(angle), 0.25 - 0.25 * Math.sin(angle));
    data.textures.push(...u);

    vec3.set(p, 0, 1, 0);
    data.vertexNormals.push(...p);

    top.push(idx++);
  }
  addPoly(...top);

  // Create sides
  const addSidePoint = (s, isTop) => {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(
      p,
      radius * Math.cos(angle),
      isTop ? height : 0,
      radius * Math.sin(angle)
    );
    data.vertices.push(...p);

    vec2.set(u, 1 - s / sides, isTop ? 1 : 0.5);
    data.textures.push(...u);

    vec3.set(p, Math.cos(angle), 0, Math.sin(angle));
    vec3.normalize(p, p);
    data.vertexNormals.push(...p);

    return idx++;
  };

  for (let s = 0; s < sides; s++) {
    const i0 = addSidePoint(s, false);
    const i1 = addSidePoint(s, true);
    const i2 = addSidePoint(s + 1, true);
    const i3 = addSidePoint(s + 1, false);
    addPoly(i0, i1, i2, i3);
  }


  return data;
}
