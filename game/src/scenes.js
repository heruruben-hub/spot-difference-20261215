// scenes.js — the four Twin Tales scenes and where their twins disagree.
// Each difference is a point in the 560x420 panel space with a fair click
// radius; paint.js reads the same ids to draw the changed twin.
export const PANEL_W = 560;
export const PANEL_H = 420;

export const LEVELS = [
  {
    id: "harbour",
    name: "Harbour Morning",
    tagline: "Level 1 · Gentle",
    seconds: 120,
    hints: 3,
    intro: "Gulls, sails and one very smug cat. Find all 7 differences!",
    differences: [
      { id: "lighthouse-band", x: 72, y: 138, r: 32, label: "The lighthouse changed its stripe" },
      { id: "sail-stripe", x: 322, y: 250, r: 38, label: "The big sail lost its stripe" },
      { id: "gull-missing", x: 438, y: 70, r: 28, label: "One gull flew away" },
      { id: "pier-flag", x: 502, y: 194, r: 30, label: "The pier flag changed colour" },
      { id: "cat-colour", x: 148, y: 348, r: 32, label: "The harbour cat changed colour" },
      { id: "house-window", x: 468, y: 156, r: 26, label: "A cottage window went dark" },
      { id: "buoy-missing", x: 428, y: 360, r: 26, label: "The buoy sank without a trace" },
    ],
  },
  {
    id: "cafe",
    name: "Garden Café",
    tagline: "Level 2 · Cosy",
    seconds: 110,
    hints: 3,
    intro: "Tea, bunting and bicycle baskets. 8 differences hide in the garden.",
    differences: [
      { id: "awning-stripe", x: 286, y: 104, r: 40, label: "One awning stripe changed colour" },
      { id: "menu-icon", x: 88, y: 236, r: 32, label: "The menu board swapped its drawing" },
      { id: "planter-flowers", x: 452, y: 328, r: 36, label: "The planter flowers changed colour" },
      { id: "umbrella-dots", x: 150, y: 202, r: 40, label: "The umbrella lost its spots" },
      { id: "basket-flowers", x: 470, y: 258, r: 30, label: "The bicycle basket lost its flowers" },
      { id: "cafe-curtain", x: 392, y: 158, r: 30, label: "A café curtain was drawn" },
      { id: "string-bulb", x: 225, y: 66, r: 26, label: "One festoon bulb went out" },
      { id: "teapot-colour", x: 300, y: 316, r: 28, label: "The teapot changed colour" },
    ],
  },
  {
    id: "market",
    name: "Night Market",
    tagline: "Level 3 · Bustling",
    seconds: 100,
    hints: 3,
    intro: "Lanterns, oranges and a cat in a scarf. 9 differences after dark.",
    differences: [
      { id: "moon-shape", x: 492, y: 56, r: 32, label: "The moon turned around" },
      { id: "lantern-colour", x: 116, y: 106, r: 30, label: "A lantern changed colour" },
      { id: "stall-sign", x: 110, y: 202, r: 32, label: "The stall sign changed its picture" },
      { id: "star-cluster", x: 70, y: 50, r: 32, label: "A little cluster of stars vanished" },
      { id: "market-awning", x: 402, y: 188, r: 40, label: "A stall awning changed its stripes" },
      { id: "fruit-crate", x: 268, y: 346, r: 34, label: "The oranges became green apples" },
      { id: "banner-flag", x: 300, y: 152, r: 32, label: "The middle pennant changed shape" },
      { id: "cat-scarf", x: 492, y: 338, r: 30, label: "The market cat lost its scarf" },
      { id: "market-window", x: 330, y: 148, r: 26, label: "An upstairs window went dark" },
    ],
  },
  {
    id: "cabin",
    name: "Mountain Cabin",
    tagline: "Level 4 · Expert",
    seconds: 95,
    hints: 3,
    intro: "Snow, smoke and a shy deer. All 10 differences, if you can.",
    differences: [
      { id: "snowman-scarf", x: 150, y: 298, r: 32, label: "The snowman's scarf changed colour" },
      { id: "chimney-smoke", x: 394, y: 104, r: 32, label: "The chimney smoke lost a ring" },
      { id: "pine-star", x: 86, y: 164, r: 28, label: "The pine tree lost its star" },
      { id: "cabin-curtain", x: 330, y: 254, r: 28, label: "The cabin curtain was drawn" },
      { id: "deer-missing", x: 472, y: 292, r: 36, label: "The deer slipped into the trees" },
      { id: "sled-colour", x: 238, y: 360, r: 34, label: "The sled changed colour" },
      { id: "ice-crack", x: 362, y: 380, r: 36, label: "The ice grew a new crack" },
      { id: "branch-bird", x: 212, y: 68, r: 26, label: "The robin left its branch" },
      { id: "woodpile-log", x: 452, y: 328, r: 30, label: "A log vanished from the woodpile" },
      { id: "roof-icicles", x: 300, y: 230, r: 34, label: "Some icicles melted away" },
    ],
  },
];

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}
