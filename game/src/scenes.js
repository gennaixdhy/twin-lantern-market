// scenes.js — the three hunts. Each level names its painter from paint.js
// and lists the eight differences that painter flips for the Twin panel:
// where each one sits (x, y in the 560×420 picture), how generous its
// click ring is (r), and the line the game says when you find it.

import { paintMarket, paintHarbour, paintGarden } from "./paint.js";

export const LEVELS = [
  {
    id: "market",
    name: "Lantern Night Market",
    short: "Night Market",
    paint: paintMarket,
    seconds: 180,
    intro: "The market twins are open for business. Eight details wandered off.",
    differences: [
      { x: 468, y: 64, r: 38, label: "The moon is crescent on one side, full on the other." },
      { x: 148, y: 66, r: 36, label: "One sky flies a kite; the other lost it to the wind." },
      { x: 108, y: 176, r: 36, label: "The big stall lantern changed its colour." },
      { x: 222, y: 212, r: 32, label: "One awning stripe is wearing teal tonight." },
      { x: 428, y: 182, r: 38, label: "The hanging sign sells a different supper." },
      { x: 280, y: 244, r: 30, label: "Someone upstairs turned their light off." },
      { x: 105, y: 307, r: 30, label: "A red apple is hiding among the oranges." },
      { x: 478, y: 312, r: 30, label: "The market cat swapped its bow." },
    ],
  },
  {
    id: "harbour",
    name: "Harbour at Dawn",
    short: "Harbour",
    paint: paintHarbour,
    seconds: 165,
    intro: "First light, fishing boats, and eight details that drifted.",
    differences: [
      { x: 90, y: 217, r: 36, label: "The lighthouse band changed colour overnight." },
      { x: 360, y: 238, r: 34, label: "The sail emblem is a star here, a ring there." },
      { x: 430, y: 78, r: 34, label: "One gull flew off between the two dawns." },
      { x: 424, y: 326, r: 36, label: "The buoy was repainted while you blinked." },
      { x: 351, y: 197, r: 30, label: "The pennant at the masthead changed colour." },
      { x: 196, y: 396, r: 36, label: "A coil of rope vanished from the pier." },
      { x: 90, y: 122, r: 32, label: "The lighthouse lamp is lit on one side only." },
      { x: 210, y: 306, r: 30, label: "The rowing boat's lantern went out." },
    ],
  },
  {
    id: "garden",
    name: "Garden Tea Party",
    short: "Tea Garden",
    paint: paintGarden,
    seconds: 150,
    intro: "Tea is poured, cake is sliced, and eight details are playing hide-and-seek.",
    differences: [
      { x: 128, y: 168, r: 32, label: "The apple tree grew one extra apple." },
      { x: 272, y: 292, r: 38, label: "The teapot changed colour between pours." },
      { x: 336, y: 118, r: 36, label: "A butterfly visits only one garden." },
      { x: 84, y: 392, r: 42, label: "The front flower bed changed its colours." },
      { x: 428, y: 168, r: 34, label: "The birdhouse door is round here, a heart there." },
      { x: 392, y: 290, r: 30, label: "Someone ate the cherry off the cake." },
      { x: 221, y: 238, r: 34, label: "One fence picket got a coat of coral paint." },
      { x: 470, y: 364, r: 38, label: "The sun hat's ribbon changed colour." },
    ],
  },
];
