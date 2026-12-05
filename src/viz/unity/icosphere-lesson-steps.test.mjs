import { test } from 'node:test';
import assert from 'node:assert/strict';
import { icosphereSubdivisionSteps, geodesicIcosphereSteps } from './geodesic-lesson-steps.ts';

const add = (a, b) => a.map((value, i) => value + b[i]);
const subtract = (a, b) => a.map((value, i) => value - b[i]);
const scale = (a, t) => a.map((value) => value * t);
const lerp = (a, b, t) => add(a, scale(subtract(b, a), t));
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = (a) => scale(a, 1 / Math.hypot(...a));
const south = [0, -1, 0];
const north = [0, 1, 0];
const corner = (id, sign) => [
  0.4 * Math.sqrt(5) * Math.sin(0.2 * Math.PI * id),
  sign * 0.2 * Math.sqrt(5),
  -0.4 * Math.sqrt(5) * Math.cos(0.2 * Math.PI * id),
];
const lowLeft = corner(0, -1);
const lowRight = corner(2, -1);
const highLeft = corner(9, 1);
const highRight = corner(1, 1);

// Translate Icosphere.Execute's four column intervals independently of the diagram.
function referenceLinear(u, v, r) {
  const bottomDir = subtract(lowRight, south);
  const middleDir = subtract(highRight, lowLeft);
  const topDir = subtract(north, highLeft);
  if (v <= r - u) {
    return lerp(add(south, scale(bottomDir, u / r)), add(lowLeft, scale(bottomDir, u / r)), v / r);
  }
  if (v < r) {
    return lerp(add(lowRight, scale(middleDir, u / r - 1)), add(lowLeft, scale(middleDir, u / r)), v / r);
  }
  if (v <= 2 * r - u) {
    return lerp(add(lowLeft, scale(middleDir, u / r)), add(highLeft, scale(middleDir, u / r)), v / r - 1);
  }
  return lerp(add(highRight, scale(topDir, u / r - 1)), add(highLeft, scale(topDir, u / r)), v / r - 1);
}

// Rodrigues rotation is equivalent to C#'s mul(quaternion.AxisAngle(axis, angle), point).
function rotate(point, axis, angle) {
  return add(add(scale(point, Math.cos(angle)), scale(cross(axis, point), Math.sin(angle))),
    scale(axis, dot(axis, point) * (1 - Math.cos(angle))));
}

function referenceGeodesic(u, v, r) {
  // These shared corners are emitted separately in C#, avoiding zero-length rows.
  if (u === 0 && v === 0) return south;
  if (u === 0 && v === r) return lowLeft;
  if (u === r && v === 2 * r) return north;
  const h = u + v;
  let leftStart, leftEnd, rightStart, rightEnd, edgeScale, faceScale;
  if (v <= r - u) {
    leftStart = rightStart = south;
    leftEnd = lowLeft;
    rightEnd = lowRight;
    edgeScale = h / r;
    faceScale = v / h;
  } else if (v < r) {
    leftStart = lowLeft;
    rightStart = lowRight;
    leftEnd = rightEnd = highRight;
    edgeScale = h / r - 1;
    faceScale = (r - u) / (2 * r - h);
  } else if (v <= 2 * r - u) {
    leftStart = rightStart = lowLeft;
    leftEnd = highLeft;
    rightEnd = highRight;
    edgeScale = h / r - 1;
    faceScale = (v - r) / (h - r);
  } else {
    leftStart = highLeft;
    rightStart = highRight;
    leftEnd = rightEnd = north;
    edgeScale = h / r - 2;
    faceScale = (r - u) / (3 * r - h);
  }
  const angle = Math.acos(dot(north, corner(0, 1))) * edgeScale;
  const left = rotate(leftStart, normalize(cross(leftStart, leftEnd)), angle);
  const right = rotate(rightStart, normalize(cross(rightStart, rightEnd)), angle);
  const acrossAngle = Math.acos(Math.max(-1, Math.min(1, dot(right, left)))) * faceScale;
  if (Math.hypot(...cross(right, left)) < 1e-12) return right;
  return rotate(right, normalize(cross(right, left)), acrossAngle);
}

function project([x, y, z]) {
  return [0.50 + 0.50 * (Math.sin(2 * Math.PI / 5) * x + Math.cos(2 * Math.PI / 5) * z),
    0.55 - 0.33 * y];
}

function assertPositions(step, r, position) {
  assert.equal(step.vertices.length, (r + 1) * (2 * r + 1), 'includes the four faces and shared boundaries');
  for (let u = 0; u <= r; u++) {
    for (let v = 0; v <= 2 * r; v++) {
      const expected = project(position(u, v, r));
      const actual = step.vertices[u * (2 * r + 1) + v];
      for (let coordinate = 0; coordinate < 2; coordinate++) {
        assert.ok(Math.abs(actual[coordinate] - expected[coordinate]) < 1e-7,
          `r=${r}, u=${u}, v=${v}, coordinate=${coordinate}: ${actual[coordinate]} vs ${expected[coordinate]}`);
      }
    }
  }
}

test('the initial one-face stage uses the three completed Icosphere corners', () => {
  const coordinates = [[0, 0], [0, 1], [1, 0]];
  const vertices = icosphereSubdivisionSteps.steps[0].vertices;
  assert.equal(vertices.length, 3);
  coordinates.forEach(([u, v], i) => {
    const expected = project(referenceLinear(u, v, 1));
    assert.ok(Math.hypot(vertices[i][0] - expected[0], vertices[i][1] - expected[1]) < 1e-7);
  });
});

test('the flat subdivision stage follows all four Icosphere column intervals', () => {
  assertPositions(icosphereSubdivisionSteps.steps[1], 4, referenceLinear);
});

test('the normalized subdivision stages match Icosphere vertices across face boundaries', () => {
  for (const step of icosphereSubdivisionSteps.steps.slice(2)) {
    assertPositions(step, 4, (u, v, r) => normalize(referenceLinear(u, v, r)));
  }
});

test('the edge-only stage samples the seven completed GeoIcosphere edges', () => {
  const r = 4;
  const edgeCoordinates = new Map();
  for (let t = 0; t <= r; t++) {
    for (const [u, v] of [[0, t], [t, 0], [0, r + t], [t, r], [r, t], [t, 2 * r], [r, r + t]]) {
      edgeCoordinates.set(u * (2 * r + 1) + v, [u, v]);
    }
  }
  const coordinates = [...edgeCoordinates].sort(([a], [b]) => a - b).map(([, coordinate]) => coordinate);
  const vertices = geodesicIcosphereSteps.steps[1].vertices;
  assert.equal(vertices.length, 7 * (r - 1) + 6, 'seven edge interiors and six distinct corners');
  coordinates.forEach(([u, v], i) => {
    const expected = project(referenceGeodesic(u, v, r));
    assert.ok(Math.hypot(vertices[i][0] - expected[0], vertices[i][1] - expected[1]) < 1e-7,
      `edge point u=${u}, v=${v}`);
  });
});

test('the geodesic r=4 stage matches GeoIcosphere rotations across all four faces', () => {
  assertPositions(geodesicIcosphereSteps.steps[2], 4, referenceGeodesic);
});

test('the r=6 comparison starts at the completed Icosphere vertex positions', () => {
  assertPositions(geodesicIcosphereSteps.steps[3], 6, (u, v, r) => normalize(referenceLinear(u, v, r)));
});

test('the r=6 comparison ends at the completed GeoIcosphere vertex positions', () => {
  assertPositions(geodesicIcosphereSteps.steps[4], 6, referenceGeodesic);
});
