// Find the light in the exact middle of a square grid, given its wiring list.
// Usage: node center.js input.txt
const fs = require('fs');

// 1. Parse into an undirected adjacency map: id -> Set of neighbour ids.
function parse(text) {
  const graph = new Map();
  const link = (a, b) => {
    if (!graph.has(a)) graph.set(a, new Set());
    graph.get(a).add(b);
  };

  for (const raw of text.split('\n')) {
    const line = raw.trim(); // removes the Windows "\r" too
    if (!line) continue;
    const [id, rest] = line.split('-');
    if (!rest) continue;
    for (const other of rest.split(',')) {
      const a = Number(id),
        b = Number(other);
      link(a, b); // store both directions, because
      link(b, a); // connections aren't directional
    }
  }
  return graph;
}

// 2. Peel the grid like an onion. The outer ring is every light that has
//    fewer than 4 live neighbours. Remove that ring and repeat until one is left.
function findCenter(graph) {
  let alive = new Set(graph.keys());
  let rounds = 0;

  while (alive.size > 1) {
    const ring = [...alive].filter(id => {
      let live = 0;
      for (const n of graph.get(id)) if (alive.has(n)) live++;
      return live < 4;
    });
    if (ring.length === 0)
      throw new Error('Not a square grid: nothing to peel');
    for (const id of ring) alive.delete(id);
    rounds++;
  }

  if (alive.size !== 1)
    throw new Error('Even-sized grid: no single middle light');
  return { center: [...alive][0], rounds };
}

// ---------- Part 2 ----------

// Breadth-first search: number of wires from `start` to every light.
function bfs(graph, start) {
  const dist = new Map([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const cur = queue[i];
    for (const n of graph.get(cur)) {
      if (!dist.has(n)) {
        dist.set(n, dist.get(cur) + 1);
        queue.push(n);
      }
    }
  }
  return dist;
}

// 3. Give every light grid coordinates (x, y) in 0..side-1, in an arbitrary orientation.
//    Corner C is (0,0) and corner A is (side-1, 0). For any light:
//      dC = x + y   and   dA = (side-1 - x) + y
//    =>  x = (dC - dA + side-1) / 2,   y = (dC + dA - (side-1)) / 2
function layout(graph) {
  const side = Math.sqrt(graph.size);
  if (!Number.isInteger(side)) throw new Error('Not a square number of lights');
  const last = side - 1;

  const corners = [...graph.keys()].filter(id => graph.get(id).size === 2);
  const C = corners[0];
  const dC = bfs(graph, C);
  const A = corners.find(id => dC.get(id) === last); // a corner on the same edge as C
  const dA = bfs(graph, A);

  const pos = new Map();
  const seen = new Set();
  for (const id of graph.keys()) {
    const x = (dC.get(id) - dA.get(id) + last) / 2;
    const y = (dC.get(id) + dA.get(id) - last) / 2;
    pos.set(id, [x, y]);
    seen.add(`${x},${y}`);
  }
  if (seen.size !== graph.size)
    throw new Error('Layout collision: two lights share a spot');
  return pos;
}

// The 8 symmetries of a square (4 rotations, each with or without a flip).
const ORIENTATIONS = [
  ([x, y]) => [x, y],
  ([x, y]) => [-y, x],
  ([x, y]) => [-x, -y],
  ([x, y]) => [y, -x],
  ([x, y]) => [-x, y],
  ([x, y]) => [y, x],
  ([x, y]) => [x, -y],
  ([x, y]) => [-y, -x]
];

// 4. Find the orientation, scale and shift that put every anchor light on its target.
//    Scale = real distance between neighbouring lights (1 in the example).
function orient(pos, anchors) {
  const ids = Object.keys(anchors).map(Number);
  const [first, second] = ids;
  const manhattan = ([ax, ay], [bx, by]) =>
    Math.abs(ax - bx) + Math.abs(ay - by);
  const scale =
    manhattan(anchors[first], anchors[second]) /
    manhattan(pos.get(first), pos.get(second));

  const matches = [];
  for (const rot of ORIENTATIONS) {
    const [rx, ry] = rot(pos.get(first));
    const shift = [
      anchors[first][0] - rx * scale,
      anchors[first][1] - ry * scale
    ];
    const place = id => {
      const [x, y] = rot(pos.get(id));
      return [shift[0] + x * scale, shift[1] + y * scale];
    };
    const ok = ids.every(id => {
      const [x, y] = place(id);
      return x === anchors[id][0] && y === anchors[id][1];
    });
    if (ok) matches.push(place);
  }
  if (matches.length !== 1)
    throw new Error(`Expected 1 orientation, found ${matches.length}`);
  return matches[0];
}

// Self-checks against the examples from the puzzle.
const example = '7-8\n6-9,8\n1-4,6\n5-7,6,2\n9-2,4\n3-1\n8-3\n';
const exGraph = parse(example);
console.assert(findCenter(exGraph).center === 6, 'part 1 example failed');
const exPlace = orient(layout(exGraph), {
  1: [11, 20],
  2: [10, 22],
  3: [12, 20]
});
console.assert(exPlace(7).join() === '12,22', 'part 2 example failed');

const file = process.argv[2];
if (file) {
  const graph = parse(fs.readFileSync(file, 'utf8'));
  const side = Math.sqrt(graph.size);
  const { center, rounds } = findCenter(graph);
  console.log(
    `lights: ${graph.size} (${side} x ${side}), peel rounds: ${rounds}`
  );
  console.log(`part 1 center: ${center}`);

  const place = orient(layout(graph), {
    1: [47, 30],
    2: [29, 59],
    3: [56, 35]
  });
  console.log(`part 2 light 2026: ${place(2026).join(',')}`);
}
