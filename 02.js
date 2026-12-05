const program =
  'ggrrogvobgovroggbvrbgvogbbbgrbrbrbrbgoorggborbvbgggvrrbvovgboggbbororgrbovgbrrorrobrrobvrvrrgrbbbbrggorbrrggggrgobrvrgrggrorggrrgrrggrrrogorrrrrbobrrobrorvrovggvgobbrgrbogbrvrgobbbbrrgovrrbgrvvgvbggrrrrgbvggogorbrvrrobbrrrgvggogrogbboorrbbrbbbrgrrbrgorborrbvrrbrvbrrborbbrrvrrbbobrvbbgbrovrggogrrgbgvoobrbbrgborbgrvvgrrogrvgbobvvbvbgrgrggrobororooorrogrbgbobrvorgbroobbovrrrrbvrbbbbgrbrrrrogrgboobbbrrborgbboobgroorgorbrggogorvbbrgggvbrbvvbrbvrbbggbggrrrgorrgrooggbobbbovrgborgrbrobrogbbbbrrovggvbrbrovbbrggvrvbvrbbgrovrgggbbvoooggggggbobboorobrbvgrgroovoobrvgrrorgboorovbobbvobrgrobrrrrbgrgrbrbobbbrrovrvoogbvgrorvggogbrgrgvbvgobggrbgrbogrbobobgrggrrrgborggoobbovrgbobbvororbgggrbgbbbbobobborovbrbbbvgrrgobrorbbrboggvbbgbrbogvogorvrvrgovgrggrrvvgrggbgbborbrborbrbggogrbrgbgbvbbgorrrbovbbgogrgrroborborvgbrrgvggbrbgrgbbrrrroggbvobrbrgobgrrgvggrborrrvrgobrrgobvggvbobgbrrbgoogobgvobbrbovobgorrgbbgbbgrrrvbvbgrovgrrbovovgrrgogrvboroorvrbrbrorbgrrbrrobbovgvrrborrgvbbroorggvoggrgbrbggrgbbvggrgrgrbvoogrgrbrvgbvbovbgborrr';

function dialSteps(text) {
  const order = 'roygbv';
  const n = order.length;
  let pos = 0; // pointer starts on 'r'
  let total = 0;

  for (const ch of text) {
    const target = order.indexOf(ch);
    if (target === -1) throw new Error(`Invalid letter: ${ch}`);

    // Forward distance, but never 0: same letter = full lap (n)
    const steps = ((target - pos - 1 + n) % n) + 1;

    total += steps;
    pos = target;
  }
  return total;
}

console.log(dialSteps('roygbv')); // 11
console.log(dialSteps('vbgyor')); // 30
console.log(dialSteps('vvvvvv')); // 35
console.log(dialSteps(program)); // 3714

function maximizeDial(text) {
  const order = 'roygbv';
  // r goes first, then v, b, g, y, o (descending around the dial)
  const rank = ch => (ch === 'r' ? order.length : order.indexOf(ch));
  return [...text].sort((a, b) => rank(b) - rank(a)).join('');
}

const t = maximizeDial(program);
console.log(t, dialSteps(t)); //6097
