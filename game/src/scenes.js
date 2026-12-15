// The three painted places of Twin Lanterns and the differences hidden in each.
// A difference is a named mutation of the scene: render.js draws the left panel
// plain and the right panel with every mutation of the scene applied. Coordinates
// are in the 600x500 panel space; r is the click radius that counts as a find.

export const PANEL = { width: 600, height: 500 };

const DIFF = {
  moon:     { x: 522, y: 64,  r: 34, label: 'the moon changed its face' },
  stars:    { x: 66,  y: 58,  r: 32, label: 'a new constellation appeared' },
  birds:    { x: 402, y: 84,  r: 34, label: 'one more bird joined the flock' },
  smoke:    { x: 118, y: 92,  r: 34, label: 'the chimney smoke thinned out' },
  clock:    { x: 300, y: 128, r: 36, label: 'the tower clock tells another time' },
  lantern:  { x: 238, y: 152, r: 30, label: 'a lantern changed colour' },
  banner:   { x: 356, y: 172, r: 30, label: 'one pennant swapped its colour' },
  windowA:  { x: 88,  y: 228, r: 30, label: 'a window went dark' },
  windowB:  { x: 516, y: 236, r: 30, label: 'a cat appeared in the window' },
  balloon:  { x: 482, y: 236, r: 32, label: 'a balloon slipped away' },
  sign:     { x: 168, y: 244, r: 34, label: 'the tea sign now sells pie' },
  arrow:    { x: 434, y: 258, r: 30, label: 'the signpost points the other way' },
  awning:   { x: 96,  y: 306, r: 36, label: 'the awning stripes changed' },
  door:     { x: 262, y: 336, r: 32, label: 'the door wreath vanished' },
  hat:      { x: 186, y: 356, r: 30, label: 'her hat turned a new colour' },
  umbrella: { x: 352, y: 366, r: 36, label: 'the umbrella changed colour' },
  fruit:    { x: 146, y: 398, r: 36, label: 'the fruit pile ripened' },
  crate:    { x: 466, y: 388, r: 34, label: 'apples went missing from the crate' },
  plant:    { x: 42,  y: 432, r: 32, label: 'the pot flowers bloomed differently' },
  cat:      { x: 428, y: 444, r: 32, label: 'the cat raised its tail' },
  bicycle:  { x: 526, y: 436, r: 38, label: 'the bicycle basket lost its flowers' },
  puddle:   { x: 214, y: 466, r: 36, label: 'the puddle lost the moon' },
  lamp:     { x: 574, y: 338, r: 30, label: 'the street lamp went out' },
  sail:     { x: 556, y: 148, r: 34, label: 'the little sail changed colour' },
};

function scene(id, title, subtitle, seconds, palette, diffIds, signs) {
  return {
    id, title, subtitle, seconds, palette, signs,
    diffs: diffIds.map((key) => ({ id: key, ...DIFF[key] })),
  };
}

export const SCENES = [
  scene(
    'market', 'Paper Moon Night Market', 'Scene 1 · a gentle warm-up among the stalls', 180,
    {
      skyTop: '#2b1b4e', skyMid: '#6b2d5c', skyLow: '#e2703a', hill: '#3a2358',
      roofs: ['#7a2e4d', '#5c2a63', '#8a3b3b', '#4a2a6b', '#74304e'],
      walls: ['#e8b07d', '#d98e6a', '#e5c39a', '#c97e63', '#dfa878'],
      street: '#4a2c50', streetLine: '#6b4468', accent: '#ffd166', lantern: '#ff5964',
      stall: '#8a4b2f', cloth: '#2a9d8f', sea: '#3a2358', snow: false, dawn: false,
    },
    ['moon', 'clock', 'lantern', 'windowA', 'sign', 'awning', 'fruit', 'umbrella', 'cat', 'puddle'],
    ['TEA', 'PIE', 'NOODLES', 'SILK', 'LAMPS'],
  ),
  scene(
    'harbor', 'Harbour at First Light', 'Scene 2 · gulls, sails and salt in the air', 150,
    {
      skyTop: '#274b73', skyMid: '#4a90a4', skyLow: '#f4c95d', hill: '#2e5e6b',
      roofs: ['#37505e', '#7a3b2e', '#2e5e6b', '#8a5a2e', '#40355e'],
      walls: ['#e8dcc3', '#dfc9a8', '#cfe0dd', '#e5c39a', '#d9b48f'],
      street: '#54626b', streetLine: '#76868f', accent: '#ffe29a', lantern: '#ffb703',
      stall: '#6b4a2f', cloth: '#c1443c', sea: '#2a7f9e', snow: false, dawn: true,
    },
    ['stars', 'birds', 'windowB', 'balloon', 'arrow', 'door', 'hat', 'crate', 'sail', 'bicycle'],
    ['FISH', 'ROPE', 'SAILS', 'TIDE', 'INN'],
  ),
  scene(
    'winter', 'Snowbell Winter Fair', 'Scene 3 · the last, trickiest hunt of the night', 120,
    {
      skyTop: '#1d2b53', skyMid: '#35507e', skyLow: '#a8c6e8', hill: '#dfeaf5',
      roofs: ['#5e2a3a', '#2e4a6b', '#6b3a2e', '#3a5e50', '#54355e'],
      walls: ['#e9e2d5', '#dcc7b0', '#e5d5c0', '#cfd8dc', '#e0cbb2'],
      street: '#b9cbdd', streetLine: '#e8f1f8', accent: '#ffd166', lantern: '#ff8fa3',
      stall: '#5e4030', cloth: '#b03050', sea: '#8fb6d9', snow: true, dawn: false,
    },
    ['smoke', 'banner', 'windowA', 'sign', 'lamp', 'awning', 'plant', 'fruit', 'cat', 'moon'],
    ['COCOA', 'CAKE', 'WOOL', 'BELLS', 'PINES'],
  ),
];
