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
    thesis: "One side. One edge. No contradiction.",
    description:
      "Give a band one half-twist and join its ends. A path along the surface returns to its starting point flipped, proving the two apparent sides are really one continuous face.",
    formula: "ρ = R + v cos(u⁄2)   ·   F(u,v) = (ρ cos u, v sin(u⁄2), ρ sin u)",
    accent: "#D6A84F",
    measures: [
      { label: "Continuous faces", value: "1" },
      { label: "Boundary loops", value: "1" },
    ],
    math: {
      idea:
        "u walks around the ring while v moves across the ribbon. The u/2 term turns that cross-section by only half a rotation during one full lap.",
      parameters: [
        { symbol: "u", meaning: "position around the loop", range: "0 → 2π" },
        { symbol: "v", meaning: "position across the ribbon", range: "−w → w" },
        { symbol: "R", meaning: "radius of the center circle", range: "1.22" },
      ],
      steps: [
        "Start with a circle of radius R.",
        "Move v across a short line at each point on that circle.",
        "Rotate the line by u/2 as it travels, creating one half-twist.",
        "Join u = 2π back to u = 0 with the v direction reversed.",
      ],
    },
    facts: [
      "Two full trips restore your original orientation; one trip reverses it.",
      "Cutting down the center makes one longer, two-sided loop—not two separate bands.",
      "Möbius and Johann Listing described the surface independently in 1858.",
    ],
  },
  {
    id: "klein",
    index: "02",
    name: "Klein bottle",
    shortName: "Klein",
    classification: "Closed non-orientable surface",
    thesis: "No edge. No inside. No outside.",
    description:
      "A Klein bottle closes a tube through itself so its apparent inner and outer surfaces become one. It is a two-dimensional surface; the crossing is the price of immersing it in 3D instead of embedding it cleanly in 4D.",
    formula: "r(u) = 2 − cos u   ·   seam: (2π,v) ∼ (0,π−v)   ·   no embedding exists in R³",
    accent: "#66AAA3",
    measures: [
      { label: "Continuous faces", value: "1" },
      { label: "Boundary loops", value: "0" },
    ],
    math: {
      idea:
        "u traces a bent centerline and v draws a circular tube around it. Halfway through, the tube is redirected through itself before the final seam is attached backwards.",
      parameters: [
        { symbol: "u", meaning: "position along the bottle", range: "0 → 2π" },
        { symbol: "v", meaning: "position around the tube", range: "0 → 2π" },
        { symbol: "r(u)", meaning: "tube radius", range: "2 − cos u" },
      ],
      steps: [
        "Trace the looping centerline with u.",
        "Sweep a circular cross-section around it using v.",
        "For u ≥ π, turn the neck inward so the surface passes through itself.",
        "Close the last seam with v mapped to π − v, reversing orientation.",
      ],
    },
    facts: [
      "A true Klein bottle embeds without self-intersection in four dimensions.",
      "Slice it along the right curve and it separates into two Möbius strips.",
      "It is closed like a sphere, but it has no consistent notion of clockwise.",
    ],
  },
  {
    id: "gabriel",
    index: "03",
    name: "Gabriel’s horn",
    shortName: "Gabriel",
    classification: "Improper surface of revolution",
    thesis: "Enough room to fill. Too much surface to paint.",
    description:
      "Rotate y = 1/x around the x-axis from x = 1 to infinity. The narrowing tail adds less and less volume, yet it keeps contributing enough surface area for the total to diverge.",
    formula: "y = 1⁄x, x ≥ 1   ·   V = π∫₁∞ x⁻² dx = π   ·   A = ∞",
    accent: "#C96F50",
    measures: [
      { label: "Ideal solid volume", value: "π" },
      { label: "Ideal lateral area", value: "∞" },
    ],
    math: {
      idea:
        "The curve y = 1/x becomes a surface when it is spun around the x-axis. As x grows, each circular slice has radius 1/x and becomes rapidly smaller.",
      parameters: [
        { symbol: "x", meaning: "distance along the horn", range: "1 → ∞" },
        { symbol: "θ", meaning: "angle around each circular slice", range: "0 → 2π" },
        { symbol: "r", meaning: "radius of a slice", range: "1/x" },
      ],
      steps: [
        "Sample x from 1 to 10 on a logarithmic scale for this model.",
        "At every x, calculate the shrinking radius r = 1/x.",
        "Plot the ring (x, r cos θ, r sin θ).",
        "Join neighboring rings into triangles; the mathematical tail continues forever.",
      ],
    },
    facts: [
      "The interval 1 ≤ x ≤ 10 contributes 0.9π, or 90%, of the ideal volume integral.",
      "The paradox disappears physically: matter is atomic and no real horn is infinitely thin.",
      "Evangelista Torricelli investigated the shape in the seventeenth century.",
    ],
  },
  {
    id: "reuleaux",
    index: "04",
    name: "Reuleaux triangle",
    shortName: "Reuleaux",
    classification: "Curve of constant width",
    thesis: "Not a circle. Still the same width everywhere.",
    description:
      "Three circular arcs, each centered on the opposite corner, create a curve whose supporting parallel lines are always the same distance apart—at every rotation angle.",
    formula: "width(θ) = w for every θ   ·   boundary = 3 circular arcs of radius w",
    accent: "#C7B35B",
    measures: [
      { label: "Ideal outline width", value: "constant" },
      { label: "Circular arcs", value: "3" },
    ],
    math: {
      idea:
        "Begin with an equilateral triangle of side w. Each straight side is replaced by a 60° arc whose center is the opposite corner and whose radius is also w; the mesh samples each arc with 32 chords.",
      parameters: [
        { symbol: "w", meaning: "triangle side and arc radius", range: "2" },
        { symbol: "α", meaning: "angle covered by each arc", range: "60°" },
        { symbol: "d", meaning: "display extrusion depth", range: "0.24" },
      ],
      steps: [
        "Place three points at the corners of an equilateral triangle.",
        "From each corner, draw an arc connecting the other two corners.",
        "Sample the three arcs into a close polygonal approximation of the constant-width outline.",
        "Extrude that outline slightly in z; no bevel is added to the edge.",
      ],
    },
    facts: [
      "It rolls between parallel lines without changing their separation.",
      "Its center of mass bobs as it rolls, so it is not a perfect replacement for a wheel.",
      "Related mechanisms can sweep shapes surprisingly close to a square.",
    ],
  },
  {
    id: "koch",
    index: "05",
    name: "Koch snowflake",
    shortName: "Koch",
    classification: "Self-similar fractal curve",
    thesis: "Infinite perimeter. Finite enclosure.",
    description:
      "Replace the middle third of every edge with two sides of a tiny equilateral triangle, then repeat forever. The boundary grows without limit while the added area forms a convergent series.",
    formula: "Pₙ = 3s(4⁄3)ⁿ → ∞   ·   A∞ = 2√3s²⁄5   ·   D = log 4⁄log 3",
    accent: "#B96D83",
    measures: [
      { label: "Fractal dimension", value: "1.2619" },
      { label: "Stage 4 edges", value: "768" },
    ],
    math: {
      idea:
        "Every line segment is split into thirds. The middle third is replaced by two equal segments that form a 60° outward peak, turning one edge into four.",
      parameters: [
        { symbol: "n", meaning: "number of refinements shown", range: "4" },
        { symbol: "s", meaning: "starting triangle side", range: "√3R" },
        { symbol: "D", meaning: "fractal dimension", range: "log 4 / log 3" },
      ],
      steps: [
        "Start with an equilateral triangle.",
        "Split every edge into three equal parts.",
        "Replace the middle part with two sides of a new equilateral bump.",
        "Repeat four times here: 3 × 4⁴ produces 768 boundary edges.",
      ],
    },
    facts: [
      "Every iteration multiplies the perimeter by 4/3.",
      "The enclosed area approaches exactly 8/5 of the starting triangle’s area.",
      "The same replacement rule reappears at each level; this displayed mesh stops after level four.",
    ],
  },
] as const satisfies readonly ShapeInfo[];
