// Crisp pixel-art sprites rendered via character grids onto an HTML5 Canvas

export function drawSprite(ctx, grid, palette, x, y, scale = 1, flipX = false) {
  const rows = grid.length;
  const cols = grid[0].length;
  const startX = Math.round(x);
  const startY = Math.round(y);

  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === "." || ch === " ") continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawCol = flipX ? cols - 1 - c : c;
      ctx.fillRect(startX + drawCol * scale, startY + r * scale, scale, scale);
    }
  }
}

export const KRAMPUS_PALETTE = {
  H: "#f4d35e", // curved horns
  h: "#c99a2e", // horn shade
  F: "#7b1e26", // fuzzy crimson fur
  f: "#4f1016", // dark fur shade
  R: "#b82936", // bright fur highlight
  E: "#fff7cc", // goofy big eyes
  P: "#1a1423", // pupils & outlines
  T: "#ff6b9d", // silly wagging tongue
  t: "#d94175", // tongue shade
  B: "#a66a38", // woven basket light
  b: "#6e421f", // woven basket dark
  C: "#d8dee9", // jingle chain / belt buckle
  K: "#2b2129", // hooves
};

// 18x22 chunky goofy Krampus (facing right) with back-basket on left side
export const KRAMPUS_WALK_1 = [
  "......HH....HH....",
  ".....Hhh....Hhh...",
  "......hFFFFFFh....",
  ".....FFRRRRRRFF...",
  ".....FREPRREPRF...",
  "....FFRRRRRRRRFF..",
  "..BBBFFRRPPRRFF...",
  ".BbBbBFFRTTTFF....",
  ".BBbBBfFFtTFF.....",
  ".BbBbBffFFFFfR....",
  ".BBbBBfFFCCFFRR...",
  ".BbBbBfFFFFFFfR...",
  "..BBBffFFFFFFf....",
  ".....fFFfFFfFF....",
  ".....fFF.ff.FF....",
  ".....fFf....fF....",
  ".....KKK....KKK...",
];

export const KRAMPUS_WALK_2 = [
  "......HH....HH....",
  ".....Hhh....Hhh...",
  "......hFFFFFFh....",
  ".....FFRRRRRRFF...",
  ".....FREPRREPRF...",
  "....FFRRRRRRRRFF..",
  "..BBBFFRRPPRRFF...",
  ".BbBbBFFRTTTFF....",
  ".BBbBBfFFtTFF.....",
  ".BbBbBffFFFFf.....",
  ".BBbBBfFFCCFFR....",
  ".BbBbBfFFFFFFRR...",
  "..BBBffFFFFFFf....",
  "......fFFfFFf.....",
  "......FFf..fFF....",
  ".....fFf....fFf...",
  "....KKK......KKK..",
];

export const KRAMPUS_GRAB = [
  "......HH....HH....",
  ".....Hhh....Hhh...",
  "......hFFFFFFh....",
  ".....FFRRRRRRFF...",
  ".....FREPRREPRF...",
  "....FFRRRRRRRRFF..",
  "..BBBFFRRPPRRFF...",
  ".BbBbBFFRTTTFFRRR.",
  ".BBbBBfFFtTFFRRRR.",
  ".BbBbBffFFFFFFFFR.",
  ".BBbBBfFFCCFFFF...",
  ".BbBbBfFFFFFFf....",
  "..BBBffFFFFFFf....",
  ".....fFFfFFfFF....",
  ".....fFF.ff.FF....",
  ".....KKK....KKK...",
  "..................",
];

// Tiny peeking kid head inside Krampus's basket (8x7)
export const BASKET_KID_HEAD = [
  "..HHHH..",
  ".HHHHHH.",
  ".SSSSSS.",
  ".SPssPS.",
  ".SSPPSS.",
  "..CCCC..",
  ".CCCCCC.",
];

// 10x14 Naughty Kid walk frames
export const KID_WALK_1 = [
  "...HHHH...",
  "..HHHHHH..",
  "..SSSSSS..",
  "..SPssPS..",
  "..SSmmSS..",
  "...CCCC...",
  "..CCCCCC..",
  ".SCCCCCCs.",
  "..CCCCCC..",
  "..PP..PP..",
  "..PP..PP..",
  ".KK....KK.",
];

export const KID_WALK_2 = [
  "...HHHH...",
  "..HHHHHH..",
  "..SSSSSS..",
  "..SPssPS..",
  "..SSmmSS..",
  "...CCCC...",
  ".SCCCCCCs.",
  "..CCCCCC..",
  "..CCCCCC..",
  "...PPPP...",
  "..PP..PP..",
  "..KK..KK..",
];

// Golden halo for Nice Kids (8x3)
export const HALO_SPRITE = [
  "..YYYY..",
  ".Y....Y.",
  "..YYYY..",
];

export const HALO_PALETTE = {
  Y: "#ffe066",
};

export const KID_OUTFITS = [
  { H: "#ff595e", C: "#1982c4", P: "#2b2d42", S: "#ffcdb2", s: "#e5989b", m: "#1a1423", K: "#4a3228" },
  { H: "#8ac926", C: "#ffca3a", P: "#3a506b", S: "#f1c27d", s: "#d4a373", m: "#1a1423", K: "#3d2c2e" },
  { H: "#6a4c93", C: "#ff924c", P: "#22223b", S: "#c68642", s: "#8d5524", m: "#1a1423", K: "#2b2129" },
  { H: "#ff70a6", C: "#56cfe1", P: "#2b2d42", S: "#ffd6ba", s: "#e29578", m: "#1a1423", K: "#4a3228" },
];

export const NICE_KID_OUTFIT = {
  H: "#fff3b0",
  C: "#4cc9f0",
  P: "#3f37c9",
  S: "#ffcdb2",
  s: "#e5989b",
  m: "#e63946",
  K: "#4a3228",
};

// Snowy Pine Tree (14x18)
export const PINE_TREE = [
  "......WW......",
  ".....WWWW.....",
  "....GGWWGG....",
  "....GGGGGG....",
  "...WWGGGGWW...",
  "..GGGGGGGGGG..",
  "..GGWWGGWWGG..",
  ".GGGGGGGGGGGG.",
  ".WWGGGGGGGGWW.",
  "GGGGGGGGGGGGGG",
  "GGWWGGGGGGWWGG",
  "GGGGGGGGGGGGGG",
  ".....BBBB.....",
  ".....BBBB.....",
  ".....BBBB.....",
];

export const PINE_PALETTE = {
  W: "#edf6ff",
  G: "#2d6a4f",
  B: "#6f4518",
};

// Cozy Village Cottage (20x16)
export const COTTAGE = [
  ".........RR.........",
  ".......WWWWWW.......",
  ".....WWWRRRRWWW.....",
  "...WWWRRRRRRRRWWW...",
  "..WWWRRRRRRRRRRWWW..",
  ".RRRRRRRRRRRRRRRRRR.",
  "..UUUUUUUUUUUUUUUU..",
  "..UUYYYYUUUUYYYYUU..",
  "..UUYYYYUUUUYYYYUU..",
  "..UUUUUUUDDUUUUUUU..",
  "..UUUUUUUDDUUUUUUU..",
  "..UUUUUUUDDUUUUUUU..",
  "..UUUUUUUDDUUUUUUU..",
];

export const COTTAGE_PALETTE = {
  W: "#edf6ff",
  R: "#c1121f",
  U: "#7f5539",
  Y: "#ffd166",
  D: "#4a2c16",
};

// Krampus Naughty Sleigh (22x14) for dropping off full baskets!
export const SLEIGH = [
  "....RR................",
  "...RRRR............RR.",
  "...RRRR...........RRR.",
  "...RRRRRRRRRRRRRRRRRR.",
  "...RGGGGGGGGGGGGGGGGR.",
  "...RRRRRRRRRRRRRRRRRR.",
  "....RRRRRRRRRRRRRRRR..",
  ".....YYYY......YYYY...",
  "..YYYYYYYYYYYYYYYYYY..",
  ".YY................YY.",
];

export const SLEIGH_PALETTE = {
  R: "#9d0208",
  G: "#370617",
  Y: "#f4d35e",
};
