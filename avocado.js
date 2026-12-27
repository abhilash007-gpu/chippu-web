'use strict';

// 32x38 pixel-art grid rendered at 7x7 px per cell => exact 224x266 px crisp SVG.
// Palette strictly matches the chippu specification:
//   O: #0c123d  (blocky navy outline / eyes / mouth)
//   D: #397d22  (dark green outer skin)
//   G: #72bd27  (mid green skin)
//   L: #a9e23d  (bright lime skin highlight)
//   Y: #fff98a  (pale-yellow flesh)
//   S: #eef36a  (shaded flesh / sparse speckles)
//   W: #ffffff  (eye highlights)
//   P: #ff6996  (bright-pink square cheeks)
//   H: shadow   (#0c123d at 0.20 opacity)
//   .: transparent

(function () {
  const PALETTE = {
    O: '#0c123d',
    D: '#397d22',
    G: '#72bd27',
    L: '#a9e23d',
    Y: '#fff98a',
    S: '#eef36a',
    W: '#ffffff',
    P: '#ff6996',
    H: 'rgba(12, 18, 61, 0.20)',
  };

  // Every row is exactly 32 characters wide; 38 rows total.
  const GRID = [
    '.........OOOO.......OOOO........', // 0
    '........OGLLGO.....OGGLGO.......', // 1  two green leafy sprouts
    '........OGGLGOO...OOGLDGO.......', // 2
    '.........ODDGGGO.OGGGDDO........', // 3
    '..........OOODDGOOGDDOO.........', // 4
    '............OOODGDOO............', // 5
    '............OODGGGDOO...........', // 6  top crown
    '...........ODGGLLGGDDO..........', // 7
    '..........ODGLLYYLLGGDO.........', // 8
    '.........ODGLLYYYYLLGGDO........', // 9
    '........ODGLYYYYYYYYLGGDO.......', // 10
    '........ODGLYYYSYYYYLGGDO.......', // 11 subtle speckle
    '.......ODGLYYYYYYYYYYLGGDO......', // 12
    '......ODGLYWOOYYYYWOOYLGGDO.....', // 13 large square navy eyes + top-left white highlight
    '......ODGLYOOOYYYYOOOYLGGDO.....', // 14
    '.....ODGLYYOOOYYYYOOOYLGGDO.....', // 15
    '.....ODGLYYYYYYOYYYYYYYLGGDO....', // 16 tiny navy mouth
    '.....ODGLYYPPYYYYYYPPYYLGGDO....', // 17 bright-pink square cheeks
    '....ODGLYYYPPYYYYYYPPYYYLGGDO...', // 18
    '....ODGLYYYYYYYYYSYYYYYYLGGDO...', // 19
    '....ODGLYSYYYYYYYYYYYYYYLGGDO...', // 20
    '...ODGLYYYYYYYYYYYYYYYYYYLGGDO..', // 21 pit starts around row 20 (y=136)
    '...ODGLYYYYYYYYYYYYYYYYYYLGGDO..', // 22
    '...ODGLYYYYYYYYYYYYYYYYYYLGGDO..', // 23
    '..ODGLYYYYYYYYYYYYYYYYYYYYLGGDO.', // 24
    '..ODGLYYYYYYYYYYYYYYYYYYYYLGGDO.', // 25
    '..ODGLYYYYYYYYYYYYYYYYYYYYLGGDO.', // 26
    '..ODGLSYYYYYYYYYYYYYYYYYYSLGGDO.', // 27
    '..ODGLSYYYYYYYYYYYYYYYYYYSLGGDO.', // 28
    '...ODGLSYYYYYYYYYYYYYYYYSLGGDO..', // 29
    '...ODGGLLSSYYYYYYYYYYSSLLGGDDO..', // 30
    '....ODGGLLLSSSSSSSSSSLLLGGDDO...', // 31
    '.....ODGGGLLLLLLLLLLLLGGGDDO....', // 32
    '......OODGGGGGGGGGGGGGGDDOO.....', // 33
    '........OODDDDDDDDDDDDDOO.......', // 34
    '..........OOOOOOOOOOOOO.........', // 35 bottom outline
    '.........HHHHHHHHHHHHHHH........', // 36 subtle pixel shadow
    '...........HHHHHHHHHHH..........', // 37
  ];

  const PIXEL = 7;
  const COLS = 32;
  const ROWS = GRID.length;
  const WIDTH = COLS * PIXEL;   // 224
  const HEIGHT = ROWS * PIXEL;  // 266

  function createAvocadoSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', String(WIDTH));
    svg.setAttribute('height', String(HEIGHT));
    svg.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('avocado-svg');

    // Merge contiguous horizontal runs of identical color for ultra-clean crisp SVG
    for (let y = 0; y < ROWS; y++) {
      const row = GRID[y];
      let x = 0;
      while (x < COLS) {
        const ch = row[x];
        const color = PALETTE[ch];
        if (!color) {
          x++;
          continue;
        }
        let end = x + 1;
        while (end < COLS && row[end] === ch) {
          end++;
        }
        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(x * PIXEL));
        rect.setAttribute('y', String(y * PIXEL));
        rect.setAttribute('width', String((end - x) * PIXEL));
        rect.setAttribute('height', String(PIXEL));
        rect.setAttribute('fill', color);
        svg.appendChild(rect);
        x = end;
      }
    }

    return svg;
  }

  window.ChippuAvocado = Object.freeze({
    createAvocadoSvg,
    WIDTH,
    HEIGHT,
  });
})();
