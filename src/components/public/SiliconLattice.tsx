/**
 * Unexplained silicon crystal lattice, drawn as a star constellation.
 * Used once, on About. No label.
 */
export function SiliconLattice() {
  const nodes = [
    [40, 70],
    [78, 42],
    [118, 58],
    [156, 36],
    [92, 96],
    [138, 108],
    [62, 128],
    [108, 148],
    [168, 132],
    [48, 168],
    [150, 176],
  ] as const;
  const edges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [1, 4],
    [2, 4],
    [4, 5],
    [4, 6],
    [5, 7],
    [6, 7],
    [5, 8],
    [6, 9],
    [7, 10],
    [8, 10],
    [2, 5],
  ];

  return (
    <svg className="public-lattice" viewBox="0 0 210 210" aria-hidden="true">
      {edges.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke="currentColor"
          strokeWidth="0.6"
          opacity="0.28"
        />
      ))}
      {nodes.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i % 3 === 0 ? 1.8 : 1.2}
          fill="currentColor"
          opacity="0.4"
        />
      ))}
    </svg>
  );
}
