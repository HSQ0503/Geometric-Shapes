export type ShapeId = "mobius" | "klein" | "gabriel" | "reuleaux" | "koch";

type ShapeParameter = {
  symbol: string;
  meaning: string;
  range: string;
};

export type ShapeInfo = {
  id: ShapeId;
  index: string;
  name: string;
  shortName: string;
  classification: string;
  thesis: string;
  description: string;
  formula: string;
  accent: string;
  measures: readonly [
    { label: string; value: string },
    { label: string; value: string },
  ];
  math: {
    idea: string;
    parameters: readonly ShapeParameter[];
    steps: readonly string[];
  };
  facts: readonly string[];
};

export const shapes = [
  {
    id: "mobius",
    index: "01",
    name: "Möbius strip",
    shortName: "Möbius",
    classification: "Non-orientable surface",
    thesis: "A surface with one side and one boundary.",
    description:
      "Twist a band by 180° and join the ends. Follow its centerline for one lap and the direction across the band returns reversed. The two apparent faces belong to one continuous surface.",
    formula: "ρ = R + v cos(u⁄2)\nF(u,v) = (ρ cos u, v sin(u⁄2), ρ sin u)",
    accent: "#D6A84F",
    measures: [
      { label: "Continuous faces", value: "1" },
      { label: "Boundary loops", value: "1" },
    ],
    math: {
      idea:
        "u marks position around the ring, while v marks position across the ribbon. The u/2 term rotates the cross-section by 180° over one lap.",
      parameters: [
        { symbol: "u", meaning: "position around the loop", range: "0 → 2π" },
        { symbol: "v", meaning: "position across the ribbon", range: "−w → w" },
        { symbol: "R", meaning: "radius of the center circle", range: "1.22" },
      ],
      steps: [
        "Use a circle of radius R as the centerline.",
        "At each value of u, use v to place points along a cross-section line.",
        "Rotate the line by u/2 as it travels, creating one half-twist.",
        "Join u = 2π back to u = 0 with the v direction reversed.",
      ],
    },
    facts: [
      "One trip reverses orientation. A second trip restores it.",
      "A cut along the center makes one longer loop with two sides.",
      "August Möbius and Johann Listing described the surface independently in 1858.",
    ],
  },
  {
    id: "klein",
    index: "02",
    name: "Klein bottle",
    shortName: "Klein",
    classification: "Closed non-orientable surface",
    thesis: "A closed surface with no consistent inside or outside.",
    description:
      "A Klein bottle joins a tube to itself with reversed orientation. The 3D model passes through its own wall because a Klein bottle can be embedded without self-intersection only in four or more dimensions.",
    formula: "r(u) = 2 − cos u\nseam: (2π,v) ∼ (0,π−v)\nno embedding exists in R³",
    accent: "#66AAA3",
    measures: [
      { label: "Continuous faces", value: "1" },
      { label: "Boundary loops", value: "0" },
    ],
    math: {
      idea:
        "u marks position along the centerline, while v sets the angle around the tube. At u = π, the formula changes so the neck passes through the body before the seam closes with reversed orientation.",
      parameters: [
        { symbol: "u", meaning: "position along the bottle", range: "0 → 2π" },
        { symbol: "v", meaning: "position around the tube", range: "0 → 2π" },
        { symbol: "r(u)", meaning: "tube radius", range: "2 − cos u" },
      ],
      steps: [
        "Trace the looping centerline with u.",
        "Sweep a circular cross-section around it using v.",
        "For u ≥ π, place each cross-section in a plane parallel to the xz plane so the neck passes through the body.",
        "Close the last seam with v mapped to π − v, reversing orientation.",
      ],
    },
    facts: [
      "A Klein bottle embeds without self-intersection in four dimensions.",
      "Its Euler characteristic is 0, the same as a torus.",
      "Two Möbius strips joined along their boundary make a Klein bottle.",
    ],
  },
  {
    id: "gabriel",
    index: "03",
    name: "Gabriel’s horn",
    shortName: "Gabriel",
    classification: "Improper surface of revolution",
    thesis: "Its volume is finite, but its surface area diverges.",
    description:
      "Rotate y = 1/x around the x-axis from x = 1 to infinity. Its circular cross-sections shrink as x grows. The volume integral converges to π, while the surface area integral diverges.",
    formula: "y = 1⁄x, x ≥ 1\nV = π∫₁∞ x⁻² dx = π\nA = ∞",
    accent: "#C96F50",
    measures: [
      { label: "Ideal solid volume", value: "π" },
      { label: "Ideal lateral area", value: "∞" },
    ],
    math: {
      idea:
        "θ rotates the curve y = 1/x around the x-axis. At position x, the circular cross-section has radius 1/x.",
      parameters: [
        { symbol: "x", meaning: "distance along the horn", range: "1 → ∞" },
        { symbol: "θ", meaning: "angle around each circular slice", range: "0 → 2π" },
        { symbol: "r", meaning: "radius of a slice", range: "1/x" },
      ],
      steps: [
        "Sample x from 1 to 10 on a logarithmic scale for this model.",
        "At every x, calculate the shrinking radius r = 1/x.",
        "Plot the ring (x, r cos θ, r sin θ).",
        "Join neighboring rings into triangles. The rendered mesh stops at x = 10, while the ideal surface continues toward x = ∞.",
      ],
    },
    facts: [
      "The interval 1 ≤ x ≤ 10 contributes 0.9π, or 90%, of the ideal volume integral.",
      "No physical horn can extend infinitely, and atomic matter cannot become arbitrarily thin.",
      "Evangelista Torricelli investigated the shape in the seventeenth century.",
    ],
  },
  {
    id: "reuleaux",
    index: "04",
    name: "Reuleaux triangle",
    shortName: "Reuleaux",
    classification: "Curve of constant width",
    thesis: "Its width stays constant as it turns.",
    description:
      "Each side is a circular arc centered at the opposite vertex. At any angle, two parallel support lines touch the curve exactly w units apart.",
    formula: "width(θ) = w for every θ\nboundary = 3 circular arcs of radius w",
    accent: "#C7B35B",
    measures: [
      { label: "Ideal outline width", value: "constant" },
      { label: "Circular arcs", value: "3" },
    ],
    math: {
      idea:
        "An equilateral triangle has side length w. Replace each side with a 60° arc centered at the opposite vertex, also with radius w. The mesh approximates each arc with 32 line segments.",
      parameters: [
        { symbol: "w", meaning: "triangle side and arc radius", range: "2" },
        { symbol: "α", meaning: "angle covered by each arc", range: "60°" },
        { symbol: "d", meaning: "display extrusion depth", range: "0.24" },
      ],
      steps: [
        "Place three points at the corners of an equilateral triangle.",
        "From each corner, draw an arc connecting the other two corners.",
        "Sample each arc at 32 intervals to form a polygonal outline.",
        "Extrude the outline slightly along z without beveling the edge.",
      ],
    },
    facts: [
      "It rolls between parallel lines without changing their separation.",
      "Its center of mass rises and falls as it rolls.",
      "A Reuleaux triangle drill can cut a nearly square profile with slightly rounded corners.",
    ],
  },
  {
    id: "koch",
    index: "05",
    name: "Koch snowflake",
    shortName: "Koch",
    classification: "Self-similar fractal curve",
    thesis: "Its perimeter grows without bound while its area stays finite.",
    description:
      "Divide each edge into thirds and replace the middle third with two sides of an outward equilateral triangle. Repeating this rule indefinitely makes the perimeter diverge while the area approaches a finite limit.",
    formula: "Pₙ = 3s(4⁄3)ⁿ → ∞\nA∞ = 2√3s²⁄5\nD = log 4⁄log 3",
    accent: "#B96D83",
    measures: [
      { label: "Fractal dimension", value: "1.2619" },
      { label: "Stage 4 edges", value: "768" },
    ],
    math: {
      idea:
        "At each iteration, one segment becomes four segments that are each one third as long. After four iterations, the boundary contains 768 segments.",
      parameters: [
        { symbol: "n", meaning: "number of refinements shown", range: "4" },
        { symbol: "s", meaning: "starting triangle side", range: "√3R" },
        { symbol: "D", meaning: "fractal dimension", range: "log 4 / log 3" },
      ],
      steps: [
        "Start with an equilateral triangle.",
        "Split every edge into three equal parts.",
        "Replace the middle part with two sides of a new equilateral bump.",
        "After four iterations, 3 × 4⁴ gives 768 boundary edges.",
      ],
    },
    facts: [
      "Every iteration multiplies the perimeter by 4/3.",
      "The enclosed area approaches exactly 8/5 of the starting triangle’s area.",
      "This model stops after the fourth iteration, so its smallest edges do not refine further.",
    ],
  },
] as const satisfies readonly ShapeInfo[];
