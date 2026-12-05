// Turn "[9] [*9] [/2] [1->9] [oct] [bksp]" into button objects
const input = `[6] [bksp] [*8] [9] [1->9] [0->4] [/3] [*9] [oct]`;

function parseButtons(line) {
  return [...line.matchAll(/\[([^\]]+)\]/g)].map(([, b]) => {
    if (b === 'oct') return { type: 'oct' };
    if (b === 'bksp') return { type: 'bksp' };
    if (b.startsWith('*')) return { type: 'mul', a: BigInt(b.slice(1)) };
    if (b.startsWith('/')) return { type: 'div', a: BigInt(b.slice(1)) };
    if (b.includes('->')) {
      const [a, c] = b.split('->');
      return { type: 'rep', a, b: c };
    }
    return { type: 'app', a: b };
  });
}

// Apply one button press to a BigInt value
function press(v, btn) {
  const s = v.toString();
  switch (btn.type) {
    case 'app':
      return v === 0n ? BigInt(btn.a) : BigInt(s + btn.a);
    case 'mul':
      return v * btn.a;
    case 'div':
      return v / btn.a; // BigInt division rounds down for v >= 0
    case 'rep':
      return BigInt(s.replaceAll(btn.a, btn.b)); // BigInt("007") === 7n, so leading zeros are removed
    case 'oct':
      return BigInt(v.toString(8));
    case 'bksp':
      return s.length === 1 ? 0n : BigInt(s.slice(0, -1));
  }
}

// Search breadth-first, up to `presses` levels deep
function solve(input, presses = 3) {
  const buttons = parseButtons(input);
  const seen = new Set([0n]);
  let frontier = [0n];

  for (let step = 0; step < presses; step++) {
    const next = [];
    for (const v of frontier) {
      for (const btn of buttons) {
        const r = press(v, btn);
        if (!seen.has(r)) {
          seen.add(r);
          next.push(r);
        }
      }
    }
    frontier = next;
  }

  let sum = 0n;
  for (const v of seen) sum += v;
  return sum;
}

// Part 2: any number of presses, and the screen shows at most 4 digits
function solve2(input, maxValue = 9999n) {
  const buttons = parseButtons(input);
  const seen = new Set([0n]);
  let frontier = [0n];

  while (frontier.length > 0) {
    // keep going until nothing new turns up
    const next = [];
    for (const v of frontier) {
      for (const btn of buttons) {
        const r = press(v, btn);
        if (r > maxValue) continue; // too many digits: the button does nothing
        if (!seen.has(r)) {
          seen.add(r);
          next.push(r);
        }
      }
    }
    frontier = next;
  }

  let sum = 0n;
  for (const v of seen) sum += v;
  return sum;
}

console.log('Part 1:', solve(input).toString());
console.log('Part 2:', solve2(input).toString());
