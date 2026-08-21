import * as THREE from "three";

export type ShapeId = "mobius" | "klein" | "gabriel" | "reuleaux" | "koch";

type SurfacePoint = (
  u: number,
  v: number,
  target: THREE.Vector3,
) => void;

type SurfaceOptions = {
  uSegments: number;
  vSegments: number;
  wrapsV?: boolean;
  mapUSeamVIndex?: (vIndex: number, vSegments: number) => number;
};

const TAU = Math.PI * 2;

function createParametricSurface(
  getPoint: SurfacePoint,
  {
    uSegments,
    vSegments,
    wrapsV = false,
    mapUSeamVIndex,
  }: SurfaceOptions,
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const wrapsU = Boolean(mapUSeamVIndex);
  const uVertexCount = wrapsU ? uSegments : uSegments + 1;
  const vVertexCount = wrapsV ? vSegments : vSegments + 1;
  const point = new THREE.Vector3();

  for (let uIndex = 0; uIndex < uVertexCount; uIndex += 1) {
    const u = uIndex / uSegments;

    for (let vIndex = 0; vIndex < vVertexCount; vIndex += 1) {
      const v = vIndex / vSegments;
      getPoint(u, v, point);
      positions.push(point.x, point.y, point.z);
      uvs.push(u, v);
    }
  }

  for (let uIndex = 0; uIndex < uSegments; uIndex += 1) {
    const nextUIndex = (uIndex + 1) % uVertexCount;
    const crossesUSeam = wrapsU && nextUIndex === 0;

    for (let vIndex = 0; vIndex < vSegments; vIndex += 1) {
      const nextVIndex = (vIndex + 1) % vVertexCount;
      const nextRowVIndex = crossesUSeam
        ? mapUSeamVIndex!(vIndex, vSegments)
        : vIndex;
      const nextRowNextVIndex = crossesUSeam
        ? mapUSeamVIndex!(nextVIndex, vSegments)
        : nextVIndex;
      const a = uIndex * vVertexCount + vIndex;
      const b = nextUIndex * vVertexCount + nextRowVIndex;
      const c = nextUIndex * vVertexCount + nextRowNextVIndex;
      const d = uIndex * vVertexCount + nextVIndex;

      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  return geometry;
}

function finishGeometry(
  geometry: THREE.BufferGeometry,
  name: string,
  targetRadius: number,
) {
  geometry.computeBoundingBox();

  if (geometry.boundingBox) {
    const center = geometry.boundingBox.getCenter(new THREE.Vector3());
    geometry.translate(-center.x, -center.y, -center.z);
  }

  geometry.computeBoundingSphere();

  if (geometry.boundingSphere && geometry.boundingSphere.radius > 0) {
    const scale = targetRadius / geometry.boundingSphere.radius;
    geometry.scale(scale, scale, scale);
  }

  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  geometry.name = name;

  return geometry;
}

export function createMobiusGeometry() {
  const radius = 1.22;
  const halfWidth = 0.42;
  const geometry = createParametricSurface(
    (uProgress, vProgress, target) => {
      const u = uProgress * TAU;
      const v = (vProgress * 2 - 1) * halfWidth;
      const halfTwist = u / 2;
      const ringRadius = radius + v * Math.cos(halfTwist);

      target.set(
        ringRadius * Math.cos(u),
        v * Math.sin(halfTwist),
        ringRadius * Math.sin(u),
      );
    },
    {
      uSegments: 192,
      vSegments: 36,
      mapUSeamVIndex: (vIndex, vSegments) => vSegments - vIndex,
    },
  );

  return finishGeometry(geometry, "MobiusStripGeometry", 1.58);
}

export function createKleinGeometry() {
  const geometry = createParametricSurface(
    (uProgress, vProgress, target) => {
      const u = uProgress * TAU;
      const v = vProgress * TAU;
      const sinU = Math.sin(u);
      const cosU = Math.cos(u);
      const tubeRadius = 2 * (1 - cosU / 2);
      const spineX = 3 * cosU * (1 + sinU);

      if (u < Math.PI) {
        target.set(
          spineX + tubeRadius * cosU * Math.cos(v),
          -8 * sinU - tubeRadius * sinU * Math.cos(v),
          -tubeRadius * Math.sin(v),
        );
        return;
      }

      target.set(
        spineX + tubeRadius * Math.cos(v + Math.PI),
        -8 * sinU,
        -tubeRadius * Math.sin(v),
      );
    },
    {
      uSegments: 160,
      vSegments: 64,
      wrapsV: true,
      mapUSeamVIndex: (vIndex, vSegments) =>
        (vSegments / 2 - vIndex + vSegments) % vSegments,
    },
  );

  return finishGeometry(geometry, "KleinBottleGeometry", 1.64);
}

export function createGabrielGeometry() {
  const startX = 1;
  const endX = 10;
  const geometry = createParametricSurface(
    (uProgress, vProgress, target) => {
      const x = Math.exp(
        THREE.MathUtils.lerp(Math.log(startX), Math.log(endX), uProgress),
      );
      const angle = vProgress * TAU;
      const radius = 1 / x;

      target.set(x, radius * Math.cos(angle), radius * Math.sin(angle));
    },
    { uSegments: 144, vSegments: 52, wrapsV: true },
  );

  return finishGeometry(geometry, "GabrielsHornGeometry", 1.68);
}

function appendArc(
  points: THREE.Vector2[],
  center: THREE.Vector2,
  radius: number,
  startAngle: number,
  endAngle: number,
  segments: number,
) {
  for (let index = 0; index <= segments; index += 1) {
    if (points.length > 0 && index === 0) {
      continue;
    }

    const angle = THREE.MathUtils.lerp(
      startAngle,
      endAngle,
      index / segments,
    );
    points.push(
      new THREE.Vector2(
        center.x + radius * Math.cos(angle),
        center.y + radius * Math.sin(angle),
      ),
    );
  }
}

export function createReuleauxGeometry() {
  const width = 2;
  const triangleHeight = (Math.sqrt(3) / 2) * width;
  const top = new THREE.Vector2(0, (triangleHeight * 2) / 3);
  const left = new THREE.Vector2(-width / 2, -triangleHeight / 3);
  const right = new THREE.Vector2(width / 2, -triangleHeight / 3);
  const points: THREE.Vector2[] = [];

  appendArc(points, top, width, (-2 * Math.PI) / 3, -Math.PI / 3, 32);
  appendArc(points, left, width, 0, Math.PI / 3, 32);
  appendArc(points, right, width, (2 * Math.PI) / 3, Math.PI, 32);
  points.pop();

  const shape = new THREE.Shape(points);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    steps: 1,
    bevelEnabled: false,
    curveSegments: 12,
  });

  return finishGeometry(geometry, "ReuleauxTriangleGeometry", 1.5);
}

function refineKochBoundary(points: THREE.Vector2[]) {
  const refined: THREE.Vector2[] = [];
  const cosSixty = 0.5;
  const sinSixty = Math.sqrt(3) / 2;

  for (let index = 0; index < points.length; index += 1) {
    const start = points[index];
    const end = points[(index + 1) % points.length];
    const oneThird = start.clone().lerp(end, 1 / 3);
    const twoThirds = start.clone().lerp(end, 2 / 3);
    const middle = twoThirds.clone().sub(oneThird);
    const outward = new THREE.Vector2(
      middle.x * cosSixty + middle.y * sinSixty,
      -middle.x * sinSixty + middle.y * cosSixty,
    );
    const peak = oneThird.clone().add(outward);

    refined.push(start.clone(), oneThird, peak, twoThirds);
  }

  return refined;
}

export function createKochGeometry() {
  const radius = 1.15;
  let points = [
    new THREE.Vector2(0, radius),
    new THREE.Vector2(
      radius * Math.cos((7 * Math.PI) / 6),
      radius * Math.sin((7 * Math.PI) / 6),
    ),
    new THREE.Vector2(
      radius * Math.cos(-Math.PI / 6),
      radius * Math.sin(-Math.PI / 6),
    ),
  ];

  for (let iteration = 0; iteration < 4; iteration += 1) {
    points = refineKochBoundary(points);
  }

  const shape = new THREE.Shape(points);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.15,
    steps: 1,
    bevelEnabled: false,
    curveSegments: 4,
  });

  return finishGeometry(geometry, "KochSnowflakeGeometry", 1.58);
}

export function createShapeGeometry(shapeId: ShapeId) {
  switch (shapeId) {
    case "mobius":
      return createMobiusGeometry();
    case "klein":
      return createKleinGeometry();
    case "gabriel":
      return createGabrielGeometry();
    case "reuleaux":
      return createReuleauxGeometry();
    case "koch":
      return createKochGeometry();
  }
}

export function shapeNeedsDoubleSide(shapeId: ShapeId) {
  return shapeId === "mobius" || shapeId === "klein" || shapeId === "gabriel";
}
