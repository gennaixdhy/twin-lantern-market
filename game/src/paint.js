// paint.js — every picture in Twin Lantern Market is drawn here, in code.
// Each scene painter takes (ctx, variant, t): variant=false paints the
// Original panel, variant=true paints the Twin, flipping exactly the eight
// details listed for that level in scenes.js. t is seconds, for gentle
// motion (swaying lanterns, shimmering water, a butterfly's wings).

export const W = 560;
export const H = 420;

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function box(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function star(ctx, x, y, r, fill, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function sky(ctx, stops, horizon = H) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  stops.forEach(([at, colour]) => g.addColorStop(at, colour));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizon);
}
function sparkleField(ctx, count, top, bottom, colour, t) {
  for (let i = 0; i < count; i++) {
    const hash = Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    const hash2 = Math.abs(Math.sin(i * 269.5 + 183.3) * 28001.8384) % 1;
    const x = 12 + hash * (W - 24);
    const y = top + hash2 * (bottom - top);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.7 + i * 2.3));
    ctx.globalAlpha = tw;
    star(ctx, x, y, 2.6, colour, 4);
  }
  ctx.globalAlpha = 1;
}
function lantern(ctx, x, y, r, body, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, "rgba(255,205,110,.55)");
    g.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = g; ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  }
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = "rgba(90,30,0,.4)"; ctx.lineWidth = 1.6;
  for (const f of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * 0.82 * (1 - Math.abs(f))), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, 2, "#7a3b12");
  box(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, 2, "#7a3b12");
  line(ctx, x, y + r + 4, x, y + r + 13, "#e8b34b", 2.5);
}
function cat(ctx, x, y, s, bowColour) {
  ellipse(ctx, x, y, 26 * s, 17 * s, "#3a3350");            // body
  circle(ctx, x - 22 * s, y - 16 * s, 15 * s, "#3a3350");   // head
  poly(ctx, [[x - 34 * s, y - 24 * s], [x - 30 * s, y - 40 * s], [x - 20 * s, y - 28 * s]], "#3a3350");
  poly(ctx, [[x - 16 * s, y - 29 * s], [x - 10 * s, y - 42 * s], [x - 4 * s, y - 26 * s]], "#3a3350");
  ctx.beginPath();                                          // tail curl
  ctx.arc(x + 30 * s, y - 8 * s, 15 * s, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = "#3a3350"; ctx.lineWidth = 7 * s; ctx.lineCap = "round"; ctx.stroke();
  circle(ctx, x - 27 * s, y - 18 * s, 2.4 * s, "#ffd76e");  // eyes
  circle(ctx, x - 16 * s, y - 18 * s, 2.4 * s, "#ffd76e");
  // the bow: two triangles and a knot, its colour is a difference
  poly(ctx, [[x - 8 * s, y - 30 * s], [x + 4 * s, y - 38 * s], [x + 4 * s, y - 22 * s]], bowColour);
  poly(ctx, [[x - 8 * s, y - 30 * s], [x - 20 * s, y - 38 * s], [x - 20 * s, y - 22 * s]], bowColour);
  circle(ctx, x - 8 * s, y - 30 * s, 3.4 * s, bowColour);
}
function awning(ctx, x, y, w, stripeA, stripeB, flipStripeAt = -1, flipColour = "#19b8a6") {
  const stripes = 8, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i === flipStripeAt ? flipColour : (i % 2 ? stripeB : stripeA);
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y + 26);
    ctx.lineTo(x + i * sw + 14, y);
    ctx.lineTo(x + (i + 1) * sw + 14, y);
    ctx.lineTo(x + (i + 1) * sw, y + 26);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); // scalloped hem
    ctx.arc(x + i * sw + sw / 2, y + 26, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  line(ctx, x + 12, y - 2, x + w + 16, y - 2, "#5a3418", 5);
}
function crate(ctx, x, y, w, h, fill = "#9a6535") {
  box(ctx, x, y, w, h, 3, fill);
  ctx.strokeStyle = "rgba(70,40,10,.55)"; ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  line(ctx, x + 3, y + h / 2, x + w - 3, y + h / 2, "rgba(70,40,10,.45)", 2.5);
}
function fruitPile(ctx, x, y, colours) {
  const spots = [[-34, 0], [-12, 2], [12, 1], [34, 0], [-23, -15], [0, -17], [23, -15], [0, -32]];
  spots.forEach(([dx, dy], i) => {
    circle(ctx, x + dx, y + dy, 13, colours[i % colours.length]);
    circle(ctx, x + dx - 4, y + dy - 5, 3.5, "rgba(255,255,255,.5)");
  });
}

// ---------------------------------------------------------------- market
export function paintMarket(ctx, v, t) {
  sky(ctx, [[0, "#1b2456"], [0.45, "#5b2a63"], [0.78, "#c7504e"], [1, "#e88a4a"]], 330);
  sparkleField(ctx, 46, 8, 190, "#ffeec2", t);
  // moon — difference 1: crescent in the Original, full in the Twin
  circle(ctx, 468, 64, 30, "#ffedb8");
  circle(ctx, 468, 64, 34, "rgba(255,237,184,.16)");
  if (!v) circle(ctx, 452, 54, 26, "#33305e");
  else { circle(ctx, 456, 56, 5, "#e8d49a"); circle(ctx, 480, 76, 4, "#e8d49a"); }
  // kite — difference 2: only the Original flies one
  if (!v) {
    const kx = 148 + Math.sin(t * 0.9) * 5, ky = 66 + Math.cos(t * 1.3) * 4;
    poly(ctx, [[kx, ky - 24], [kx + 19, ky], [kx, ky + 30], [kx - 19, ky]], "#ff5d73");
    poly(ctx, [[kx, ky - 24], [kx + 19, ky], [kx, ky]], "#ffb340");
    line(ctx, kx, ky + 30, kx - 26, ky + 92, "rgba(255,240,210,.75)", 1.8);
    star(ctx, kx - 8, ky + 52, 5, "#19b8a6", 4);
    star(ctx, kx - 18, ky + 74, 5, "#ffd76e", 4);
  }
  // rooftops
  poly(ctx, [[0, 300], [0, 210], [70, 176], [150, 210], [150, 300]], "#2c2148");
  poly(ctx, [[150, 300], [150, 196], [235, 164], [320, 196], [320, 300]], "#35265a");
  poly(ctx, [[320, 300], [320, 206], [420, 168], [520, 206], [560, 188], [560, 300]], "#2c2148");
  // lit windows; one of them is difference 6
  const windows = [[52, 238], [104, 252], [196, 222], [382, 240], [492, 246], [528, 222]];
  windows.forEach(([x, y]) => box(ctx, x, y, 20, 26, 3, "#ffd76e"));
  box(ctx, 268, 228, 24, 32, 3, v ? "#241a3e" : "#ffe9a8");
  line(ctx, 280, 228, 280, 260, "#5a3418", 3);
  line(ctx, 268, 244, 292, 244, "#5a3418", 3);
  // string lanterns across the lane
  ctx.beginPath(); ctx.moveTo(-6, 96); ctx.quadraticCurveTo(280, 168, 566, 84);
  ctx.strokeStyle = "rgba(30,18,50,.8)"; ctx.lineWidth = 2.5; ctx.stroke();
  const stringColours = ["#ffb340", "#ff5d73", "#19b8a6", "#ffd76e", "#ff8a5c", "#7fe8c9", "#ffb340"];
  stringColours.forEach((colour, i) => {
    const x = 52 + i * 76;
    const y = 112 + Math.sin((i / 6) * Math.PI) * 34 - i * 2 + Math.sin(t * 1.4 + i) * 2;
    line(ctx, x, y - 22, x, y - 12, "rgba(30,18,50,.8)", 2);
    lantern(ctx, x, y, 13, colour);
  });
  // the big lantern by the left stall — difference 3: red, or teal
  line(ctx, 108, 128, 108, 148, "#3a2410", 3);
  lantern(ctx, 108, 176, 27, v ? "#12a594" : "#e63b4e");
  star(ctx, 108, 176, 9, "#ffe9a8", 4);
  // ground
  ctx.fillStyle = "#4a2c50"; ctx.fillRect(0, 330, W, 90);
  ctx.fillStyle = "#5d3860"; ctx.fillRect(0, 330, W, 8);
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, (i * 83 + 24) % W, 352 + ((i * 37) % 56), 22, 6, "rgba(255,220,190,.10)");
  }
  // left stall
  box(ctx, 34, 252, 218, 92, 6, "#6e3f22");
  box(ctx, 26, 240, 234, 18, 6, "#8a5527");
  // awning — difference 4: one stripe changes colour in the Twin
  awning(ctx, 22, 196, 238, "#ff5d73", "#fff1d6", v ? 6 : -1);
  line(ctx, 40, 222, 40, 344, "#5a3418", 7);
  line(ctx, 244, 222, 244, 344, "#5a3418", 7);
  // vendor with a headscarf
  circle(ctx, 88, 232, 15, "#e8a87c");
  ctx.beginPath(); ctx.arc(88, 228, 16, Math.PI, 0); ctx.fillStyle = "#19b8a6"; ctx.fill();
  circle(ctx, 83, 233, 2, "#33241a"); circle(ctx, 93, 233, 2, "#33241a");
  ctx.beginPath(); ctx.arc(88, 238, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = "#33241a"; ctx.lineWidth = 2; ctx.stroke();
  // fruit — difference 7: one red apple hides among the oranges
  fruitPile(ctx, 128, 322, v
    ? ["#ff9a2e", "#ffb340", "#ff9a2e", "#ffb340", "#ff9a2e", "#ffb340", "#ff9a2e", "#ffb340"]
    : ["#ff9a2e", "#ffb340", "#ff9a2e", "#ffb340", "#e63b4e", "#ffb340", "#ff9a2e", "#ffb340"]);
  fruitPile(ctx, 206, 326, ["#a8d94e", "#7fc24a", "#c4e86a"]);
  crate(ctx, 52, 330, 56, 34);
  crate(ctx, 196, 336, 62, 30);
  // hanging sign — difference 5: the word changes
  line(ctx, 404, 146, 404, 162, "#3a2410", 3);
  line(ctx, 452, 146, 452, 162, "#3a2410", 3);
  box(ctx, 392, 162, 72, 40, 7, "#fff1d6");
  ctx.strokeStyle = "#b3541e"; ctx.lineWidth = 3; ctx.strokeRect(396, 166, 64, 32);
  ctx.fillStyle = "#b3541e"; ctx.font = "900 24px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(v ? "TEH" : "MIE", 428, 183);
  // right stall
  box(ctx, 322, 258, 208, 86, 6, "#5d3a5e");
  box(ctx, 314, 246, 224, 18, 6, "#7a4a3a");
  awning(ctx, 310, 202, 228, "#12a594", "#fff1d6");
  line(ctx, 328, 228, 328, 344, "#5a3418", 7);
  line(ctx, 522, 228, 522, 344, "#5a3418", 7);
  // jars and bowls on the right counter
  [[352, "#ffb340"], [392, "#ff5d73"], [432, "#19b8a6"]].forEach(([x, colour]) => {
    box(ctx, x - 15, 282, 30, 40, 8, colour);
    ellipse(ctx, x, 282, 15, 6, "#fff1d6");
    circle(ctx, x - 5, 296, 4, "rgba(255,255,255,.55)");
  });
  ellipse(ctx, 486, 316, 30, 11, "#fff1d6");
  ellipse(ctx, 486, 312, 24, 8, "#e88a4a");
  // steam curls over the bowl
  ctx.strokeStyle = "rgba(255,246,230,.85)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const dx of [-12, 2, 15]) {
    ctx.beginPath();
    ctx.moveTo(486 + dx, 300);
    ctx.bezierCurveTo(478 + dx, 286, 494 + dx, 278, 486 + dx, 264 + Math.sin(t * 2 + dx) * 3);
    ctx.stroke();
  }
  crate(ctx, 330, 336, 58, 30);
  // the market cat on its crate — difference 8: bow colour
  crate(ctx, 436, 356, 92, 40, "#8a5527");
  cat(ctx, 486, 344, 1.05, v ? "#3e7bfa" : "#ff5d9e");
  // rug and scattered petals in the lane
  poly(ctx, [[238, 398], [322, 398], [340, 420], [220, 420]], "#b3541e");
  poly(ctx, [[252, 404], [308, 404], [318, 420], [242, 420]], "#e8b34b");
  for (let i = 0; i < 14; i++) {
    ellipse(ctx, (i * 97 + 40) % W, 366 + ((i * 29) % 44), 5, 2.6, i % 2 ? "#ff9eb5" : "#ffd76e", i);
  }
}

// ---------------------------------------------------------------- harbour
function gull(ctx, x, y, s, flap) {
  ctx.beginPath();
  ctx.moveTo(x - 16 * s, y + flap * s);
  ctx.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 16 * s, y + flap * s);
  ctx.strokeStyle = "#3d4a63"; ctx.lineWidth = 3 * s; ctx.lineCap = "round"; ctx.stroke();
}
function cloud(ctx, x, y, s, fill) {
  ellipse(ctx, x, y, 44 * s, 17 * s, fill);
  ellipse(ctx, x - 26 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ellipse(ctx, x + 28 * s, y + 5 * s, 32 * s, 14 * s, fill);
  ellipse(ctx, x + 2 * s, y - 11 * s, 30 * s, 16 * s, fill);
}
function boat(ctx, x, y, s, hull, sailColour) {
  poly(ctx, [[x - 52 * s, y], [x + 52 * s, y], [x + 36 * s, y + 24 * s], [x - 36 * s, y + 24 * s]], hull);
  box(ctx, x - 54 * s, y - 7 * s, 108 * s, 9 * s, 4 * s, "#7a4a2a");
  line(ctx, x, y - 4 * s, x, y - 104 * s, "#5a3418", 5 * s);
  poly(ctx, [[x + 5 * s, y - 100 * s], [x + 5 * s, y - 14 * s], [x + 48 * s, y - 14 * s]], sailColour);
  poly(ctx, [[x - 5 * s, y - 92 * s], [x - 5 * s, y - 14 * s], [x - 40 * s, y - 14 * s]], "#fff6e3");
}
export function paintHarbour(ctx, v, t) {
  sky(ctx, [[0, "#8fd0e8"], [0.5, "#cdeef2"], [0.8, "#ffe3b3"], [1, "#ffc98a"]], 262);
  // rising sun with a soft halo
  circle(ctx, 452, 196, 62, "rgba(255,190,90,.28)");
  circle(ctx, 452, 196, 40, "#ffb340");
  circle(ctx, 452, 196, 33, "#ffc65c");
  cloud(ctx, 150, 62, 1, "rgba(255,255,255,.92)");
  cloud(ctx, 352, 44, 0.8, "rgba(255,255,255,.85)");
  cloud(ctx, 500, 96, 0.7, "rgba(255,244,224,.9)");
  gull(ctx, 238, 92, 1, Math.sin(t * 3) * 3);
  gull(ctx, 292, 122, 0.8, Math.cos(t * 3.4) * 3);
  // difference 3: a third gull only in the Original
  if (!v) gull(ctx, 430, 78, 1.1, Math.sin(t * 2.6 + 2) * 3);
  // distant headland
  poly(ctx, [[330, 262], [430, 214], [560, 238], [560, 262]], "#7fa8a0");
  poly(ctx, [[0, 262], [0, 232], [120, 246], [210, 262]], "#8fb8ac");
  // sea
  const sea = ctx.createLinearGradient(0, 262, 0, H);
  sea.addColorStop(0, "#3e9db8"); sea.addColorStop(1, "#166b8a");
  ctx.fillStyle = sea; ctx.fillRect(0, 262, W, H - 262);
  for (let i = 0; i < 34; i++) {
    const x = (i * 71 + 18 + Math.sin(t * 1.6 + i) * 6) % W;
    const y = 276 + ((i * 43) % 128);
    line(ctx, x, y, x + 22 + (i % 3) * 8, y, "rgba(255,255,255,.35)", 2.5);
  }
  // sun glitter path
  for (let i = 0; i < 12; i++) {
    const y = 272 + i * 12;
    line(ctx, 428 + Math.sin(t * 2 + i * 1.7) * 10, y, 478 + Math.cos(t * 2 + i) * 10, y,
      "rgba(255,205,110,.65)", 3.5);
  }
  // lighthouse on its rocks
  poly(ctx, [[18, 330], [52, 282], [128, 282], [158, 330], [150, 356], [30, 356]], "#5d6b7a");
  poly(ctx, [[40, 330], [78, 296], [118, 330]], "#48566a");
  poly(ctx, [[66, 288], [76, 148], [104, 148], [114, 288]], "#fff6e3");
  // difference 1: the middle band is coral, or teal
  poly(ctx, [[71, 238], [74, 196], [106, 196], [109, 238]], v ? "#12a594" : "#e63b4e");
  poly(ctx, [[68, 288], [70, 262], [110, 262], [112, 288]], "#e63b4e");
  box(ctx, 70, 132, 40, 18, 3, "#3d4a63");
  // difference 7: the lamp is lit, or dark
  circle(ctx, 90, 122, 15, v ? "#5d6b7a" : "#ffe9a8");
  if (!v) circle(ctx, 90, 122, 26, "rgba(255,233,168,.35)");
  poly(ctx, [[70, 112], [90, 88], [110, 112]], "#e63b4e");
  box(ctx, 82, 244, 16, 26, 7, "#5a3418");
  // big fishing boat; difference 2: star on the sail, or a ring
  boat(ctx, 336, 300, 1.06, "#b3541e", "#fff1d6");
  if (v) {
    ctx.beginPath(); ctx.arc(360, 238, 13, 0, Math.PI * 2);
    ctx.strokeStyle = "#12a594"; ctx.lineWidth = 6; ctx.stroke();
  } else star(ctx, 360, 238, 16, "#e63b4e");
  // difference 5: the pennant colour
  poly(ctx, [[336, 190], [336, 204], [366, 197]], v ? "#3e7bfa" : "#ffb340");
  ellipse(ctx, 336, 340, 62, 7, "rgba(255,255,255,.35)");
  // little rowing boat with a lantern — difference 8: lit, or dark
  poly(ctx, [[168, 330], [252, 330], [234, 352], [186, 352]], "#7a4a2a");
  box(ctx, 164, 322, 92, 10, 4, "#9a6535");
  line(ctx, 210, 322, 210, 292, "#5a3418", 4);
  lantern(ctx, 210, 306, 11, v ? "#8a93a5" : "#ffb340", !v);
  circle(ctx, 196, 314, 9, "#e8a87c");
  ctx.beginPath(); ctx.arc(196, 310, 10, Math.PI, 0); ctx.fillStyle = "#e63b4e"; ctx.fill();
  // buoy — difference 4: red, or green
  poly(ctx, [[408, 344], [424, 306], [440, 344]], v ? "#12a594" : "#e63b4e");
  box(ctx, 412, 324, 24, 9, 3, "#fff6e3");
  circle(ctx, 424, 302, 6, "#ffd76e");
  ellipse(ctx, 424, 350, 30, 6, "rgba(255,255,255,.4)");
  // pier in the foreground
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(0, 376, W, 44);
  for (let x = 8; x < W; x += 46) line(ctx, x, 376, x, 420, "rgba(70,40,10,.5)", 3);
  line(ctx, 0, 388, W, 388, "rgba(70,40,10,.45)", 3);
  [70, 250, 430].forEach((x) => box(ctx, x, 356, 14, 30, 3, "#6e4525"));
  crate(ctx, 96, 338, 58, 40);
  crate(ctx, 108, 306, 44, 34, "#b07a42");
  // difference 6: a coil of rope on the pier, only in the Original
  if (!v) {
    ctx.strokeStyle = "#d9b878"; ctx.lineWidth = 6;
    [20, 13, 6].forEach((r) => {
      ctx.beginPath(); ctx.ellipse(196, 396, r + 8, r * 0.62 + 4, 0, 0, Math.PI * 2); ctx.stroke();
    });
  }
  // fish crates and a barrel on the right
  crate(ctx, 452, 336, 62, 42, "#7a8a99");
  [[468, 332], [492, 330]].forEach(([x, y]) => {
    ellipse(ctx, x, y, 13, 6, "#cfe8f2");
    poly(ctx, [[x + 12, y], [x + 22, y - 6], [x + 22, y + 6]], "#9fc9dd");
    circle(ctx, x - 7, y - 1, 2, "#24344a");
  });
  box(ctx, 524, 330, 30, 48, 9, "#9a6535");
  line(ctx, 524, 344, 554, 344, "#5d6b7a", 4);
  line(ctx, 524, 364, 554, 364, "#5d6b7a", 4);
}

// ---------------------------------------------------------------- garden
function flower(ctx, x, y, petal, s = 1) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5 * s, petal);
  }
  circle(ctx, x, y, 4 * s, "#ffd76e");
}
function butterfly(ctx, x, y, t) {
  const flap = 0.55 + Math.abs(Math.sin(t * 7)) * 0.45;
  ellipse(ctx, x - 13 * flap, y - 6, 14 * flap, 9, "#ff8ac2", -0.5);
  ellipse(ctx, x + 13 * flap, y - 6, 14 * flap, 9, "#ff8ac2", 0.5);
  ellipse(ctx, x - 10 * flap, y + 7, 10 * flap, 7, "#b388ff", 0.5);
  ellipse(ctx, x + 10 * flap, y + 7, 10 * flap, 7, "#b388ff", -0.5);
  ellipse(ctx, x, y, 3.4, 11, "#4a2c50");
  line(ctx, x, y - 10, x - 8, y - 20, "#4a2c50", 2);
  line(ctx, x, y - 10, x + 8, y - 20, "#4a2c50", 2);
}
export function paintGarden(ctx, v, t) {
  sky(ctx, [[0, "#aee3f5"], [0.6, "#dff6e8"], [1, "#fff3cf"]], 300);
  circle(ctx, 84, 66, 34, "#ffd76e");
  circle(ctx, 84, 66, 46, "rgba(255,215,110,.3)");
  cloud(ctx, 300, 58, 0.9, "rgba(255,255,255,.95)");
  cloud(ctx, 486, 44, 0.7, "rgba(255,255,255,.9)");
  gull(ctx, 392, 104, 0.8, Math.sin(t * 3) * 3);
  // rolling hills and lawn
  ellipse(ctx, 90, 330, 260, 90, "#8fd07a");
  ellipse(ctx, 480, 336, 280, 96, "#7cc46a");
  ctx.fillStyle = "#69b558"; ctx.fillRect(0, 336, W, 84);
  for (let i = 0; i < 40; i++) {
    const x = (i * 61 + 14) % W, y = 348 + ((i * 41) % 62);
    line(ctx, x, y, x - 3, y - 9, "#4e9440", 2.4);
    line(ctx, x + 5, y, x + 8, y - 8, "#57a347", 2.4);
  }
  // picket fence; difference 7: one picket is painted coral in the Twin
  for (let i = 0; i < 13; i++) {
    const x = 150 + i * 32;
    const painted = v && i === 2;
    box(ctx, x, 216, 15, 62, 3, painted ? "#ff5d73" : "#fff6e3");
    poly(ctx, [[x, 216], [x + 7.5, 202], [x + 15, 216]], painted ? "#ff5d73" : "#fff6e3");
  }
  line(ctx, 146, 234, 560, 234, "#e8dcc0", 6);
  line(ctx, 146, 258, 560, 258, "#e8dcc0", 6);
  // cottage corner on the right
  box(ctx, 452, 150, 108, 128, 6, "#fff1d6");
  poly(ctx, [[442, 152], [506, 104], [570, 152]], "#e63b4e");
  box(ctx, 476, 196, 38, 82, 8, "#12a594");
  circle(ctx, 506, 238, 4, "#ffd76e");
  box(ctx, 462, 164, 26, 26, 4, "#bfe8f5");
  line(ctx, 475, 164, 475, 190, "#fff6e3", 3);
  // birdhouse on a post — difference 5: round door, or a heart
  line(ctx, 428, 196, 428, 282, "#8a5a33", 7);
  box(ctx, 404, 146, 48, 52, 6, "#ffb340");
  poly(ctx, [[398, 148], [428, 122], [458, 148]], "#b3541e");
  if (v) {
    ctx.fillStyle = "#e63b4e";
    ctx.beginPath();
    ctx.moveTo(428, 182);
    ctx.bezierCurveTo(408, 164, 416, 148, 428, 158);
    ctx.bezierCurveTo(440, 148, 448, 164, 428, 182);
    ctx.fill();
  } else circle(ctx, 428, 168, 11, "#5d3a1a");
  line(ctx, 416, 190, 440, 190, "#8a5a33", 5);
  circle(ctx, 428, 140, 7, "#3e9db8");
  circle(ctx, 430, 138, 2, "#fff");
  // apple tree; difference 1: one extra apple in the Original
  poly(ctx, [[104, 330], [116, 232], [132, 232], [146, 330]], "#7a4a2a");
  line(ctx, 122, 252, 84, 208, "#7a4a2a", 10);
  line(ctx, 126, 244, 172, 204, "#7a4a2a", 9);
  [[70, 168, 52], [128, 132, 62], [188, 172, 50], [104, 198, 48], [164, 210, 42]].forEach(([x, y, r]) =>
    circle(ctx, x, y, r, "#4e9440"));
  [[70, 168, 44], [128, 132, 52], [188, 172, 42]].forEach(([x, y, r]) =>
    circle(ctx, x - 8, y - 10, r, "#5da84e"));
  const apples = [[84, 150], [150, 116], [196, 186], [112, 206], [58, 196], [172, 146]];
  apples.forEach(([x, y]) => {
    circle(ctx, x, y, 9, "#e63b4e");
    circle(ctx, x - 3, y - 3, 2.6, "rgba(255,255,255,.6)");
    ellipse(ctx, x + 6, y - 9, 6, 3, "#7cc46a", -0.6);
  });
  if (!v) {
    circle(ctx, 128, 168, 10, "#e63b4e");
    circle(ctx, 124, 164, 3, "rgba(255,255,255,.6)");
    ellipse(ctx, 135, 158, 6, 3, "#7cc46a", -0.6);
  }
  // swing hanging from the branch
  line(ctx, 188, 196, 188, 262, "#8a5a33", 3);
  line(ctx, 224, 190, 224, 262, "#8a5a33", 3);
  box(ctx, 180, 262, 52, 9, 4, "#b3541e");
  // difference 3: a butterfly only in the Original
  if (!v) butterfly(ctx, 336, 118 + Math.sin(t * 2.2) * 7, t);
  // picnic blanket
  poly(ctx, [[196, 356], [404, 356], [436, 412], [168, 412]], "#fff6e3");
  for (let i = 0; i < 5; i++) {
    poly(ctx, [[196 + i * 42, 356], [217 + i * 42, 356], [228 + i * 44, 412], [204 + i * 44, 412]],
      "rgba(230,59,78,.55)");
  }
  line(ctx, 182, 384, 420, 384, "rgba(230,59,78,.55)", 12);
  // tea table
  ellipse(ctx, 300, 318, 86, 17, "#fff6e3");
  ellipse(ctx, 300, 313, 86, 17, "#ffffff");
  line(ctx, 262, 326, 252, 366, "#8a5a33", 7);
  line(ctx, 338, 326, 348, 366, "#8a5a33", 7);
  // teapot — difference 2: coral, or teal
  const pot = v ? "#12a594" : "#ff5d73";
  ellipse(ctx, 272, 292, 27, 21, pot);
  poly(ctx, [[248, 288], [228, 274], [246, 300]], pot);
  ctx.beginPath(); ctx.arc(302, 292, 13, -1.1, 1.1);
  ctx.strokeStyle = pot; ctx.lineWidth = 7; ctx.stroke();
  circle(ctx, 272, 272, 6, "#ffd76e");
  ellipse(ctx, 272, 276, 15, 5, "rgba(255,255,255,.45)");
  // cups with steam
  [[322, 300], [352, 306]].forEach(([x, y]) => {
    box(ctx, x - 13, y - 8, 26, 16, 5, "#ffffff");
    ellipse(ctx, x, y - 8, 13, 4, "#c98a4b");
    ctx.beginPath(); ctx.arc(x + 16, y, 7, -1.2, 1.2);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = "rgba(120,160,180,.75)"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y - 16);
    ctx.bezierCurveTo(x - 6, y - 26, x + 6, y - 30, x, y - 40 + Math.sin(t * 2.4 + x) * 2);
    ctx.stroke();
  });
  // cake stand — difference 6: the cherry on top, only in the Original
  line(ctx, 392, 322, 392, 338, "#c9b8a8", 6);
  ellipse(ctx, 392, 322, 34, 8, "#ffffff");
  box(ctx, 366, 296, 52, 24, 6, "#fff1d6");
  box(ctx, 366, 296, 52, 10, 5, "#ff9eb5");
  if (!v) {
    circle(ctx, 392, 290, 8, "#c2183f");
    circle(ctx, 389, 287, 2.4, "rgba(255,255,255,.7)");
    line(ctx, 392, 283, 398, 274, "#4e7a3a", 2.4);
  }
  // sun hat left on the grass — difference 8: ribbon colour
  ellipse(ctx, 470, 372, 44, 13, "#f2d492");
  ctx.beginPath(); ctx.arc(470, 370, 24, Math.PI, 0); ctx.fillStyle = "#f7e0a8"; ctx.fill();
  ctx.beginPath(); ctx.arc(470, 370, 24, Math.PI, 0);
  ctx.strokeStyle = v ? "#3e7bfa" : "#ff5d73"; ctx.lineWidth = 8; ctx.stroke();
  // watering can
  box(ctx, 96, 356, 42, 34, 8, "#12a594");
  poly(ctx, [[96, 366], [66, 348], [72, 340], [98, 356]], "#0e9484");
  circle(ctx, 68, 342, 8, "#0e9484");
  ctx.beginPath(); ctx.arc(140, 372, 13, -1.2, 1.2);
  ctx.strokeStyle = "#0e9484"; ctx.lineWidth = 6; ctx.stroke();
  // flower beds — difference 4: the front-left patch changes colour
  const bed = v ? "#b388ff" : "#ff8ac2";
  [[52, 392], [84, 402], [116, 394], [68, 378], [102, 380]].forEach(([x, y], i) =>
    flower(ctx, x, y, bed, 1.15));
  [[452, 404], [492, 396], [528, 406], [512, 382]].forEach(([x, y]) =>
    flower(ctx, x, y, "#ffb340", 1.1));
  [[210, 338], [420, 344], [160, 352]].forEach(([x, y]) => flower(ctx, x, y, "#ffffff", 0.95));
  // bushes by the fence
  [[176, 292, 34], [470, 296, 38], [540, 288, 34]].forEach(([x, y, r]) => {
    circle(ctx, x, y, r, "#57a347");
    circle(ctx, x - r * 0.4, y - r * 0.35, r * 0.62, "#69b558");
  });
  flower(ctx, 462, 282, "#ff8ac2", 0.9);
  flower(ctx, 186, 278, "#ffb340", 0.9);
}
