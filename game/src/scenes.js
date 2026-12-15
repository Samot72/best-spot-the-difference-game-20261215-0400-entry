// The three hunts. Each difference names the spot (panel-local 560x500 coordinates)
// and what quietly changed in the right-hand picture; paint.js draws both variants.
export const PANEL = { w: 560, h: 500 };

export const LEVELS = [
  {
    id: 'market',
    name: 'Level 1 · Pasar Malam',
    subtitle: 'The night market, twice — almost.',
    seconds: 180,
    hints: 3,
    differences: [
      { id: 'moon', x: 472, y: 66, r: 40, label: 'the moon lost its bite' },
      { id: 'lantern', x: 196, y: 150, r: 34, label: 'one lantern turned teal' },
      { id: 'sign', x: 118, y: 222, r: 42, label: 'the tea sign now sells coffee' },
      { id: 'window', x: 318, y: 176, r: 32, label: 'a lit window went dark' },
      { id: 'awning', x: 402, y: 258, r: 44, label: 'the awning changed its stripes' },
      { id: 'jars', x: 252, y: 372, r: 40, label: 'an extra spice jar appeared' },
      { id: 'cat', x: 448, y: 404, r: 40, label: 'the crate cat wandered off' },
      { id: 'flowers', x: 96, y: 438, r: 38, label: 'the basket flowers changed colour' },
    ],
  },
  {
    id: 'harbor',
    name: 'Level 2 · Harbor Dawn',
    subtitle: 'Fishing boats, first light, small lies.',
    seconds: 200,
    hints: 3,
    differences: [
      { id: 'sun', x: 96, y: 92, r: 42, label: 'the sun climbed higher' },
      { id: 'gulls', x: 330, y: 84, r: 44, label: 'a gull joined the flock' },
      { id: 'lighthouse', x: 486, y: 196, r: 46, label: 'the lighthouse swapped a stripe' },
      { id: 'flag', x: 210, y: 158, r: 34, label: 'the mast flag changed colour' },
      { id: 'sail', x: 226, y: 280, r: 48, label: 'the big sail lost its patch' },
      { id: 'lamp', x: 414, y: 332, r: 34, label: 'the quay lamp went out' },
      { id: 'buoy', x: 300, y: 414, r: 38, label: 'the buoy drifted and turned' },
      { id: 'crates', x: 470, y: 424, r: 40, label: 'one fish crate vanished' },
      { id: 'boatname', x: 118, y: 386, r: 42, label: 'the boat was renamed' },
    ],
  },
  {
    id: 'garden',
    name: 'Level 3 · Garden Tea House',
    subtitle: 'Blossom, koi and ten quiet changes.',
    seconds: 220,
    hints: 2,
    differences: [
      { id: 'blossom', x: 120, y: 110, r: 50, label: 'the blossom tree bloomed white' },
      { id: 'butterfly', x: 330, y: 96, r: 34, label: 'the butterfly changed colour' },
      { id: 'lantern', x: 468, y: 189, r: 36, label: 'the stone lantern lit up' },
      { id: 'umbrella', x: 348, y: 208, r: 48, label: 'the umbrella changed colour' },
      { id: 'teapot', x: 210, y: 338, r: 40, label: 'the teapot turned celadon' },
      { id: 'cups', x: 292, y: 330, r: 38, label: 'a third cup was poured' },
      { id: 'cat', x: 96, y: 360, r: 38, label: 'the cushion cat woke up' },
      { id: 'koi', x: 420, y: 428, r: 44, label: 'the koi changed its spots' },
      { id: 'sign', x: 500, y: 316, r: 34, label: 'the hanging sign flipped' },
      { id: 'flowers', x: 170, y: 448, r: 42, label: 'the iris bed lost its yellow' },
    ],
  },
];
