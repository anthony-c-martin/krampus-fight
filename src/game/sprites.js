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

export const RAINBOW_COLORS = [
  "#ff3b5c", // red-pink
  "#ff8800", // orange
  "#ffe600", // yellow
  "#38e54d", // green
  "#00d4ff", // cyan
  "#5e60ce", // indigo
  "#c77dff", // violet
  "#ff66c4", // magenta
];

const RAINBOW_DARK = [
  "#c9184a",
  "#d95d00",
  "#d4b200",
  "#1b9e3e",
  "#0096c7",
  "#3f37c9",
  "#9d4edd",
  "#d63384",
];

// Draws Krampus with animated horizontal rainbow stripes on his fur and rainbow ribbons on his basket!
export function drawRainbowKrampus(ctx, grid, x, y, scale = 2, flipX = false, clock = 0) {
  const rows = grid.length;
  const cols = grid[0].length;
  const startX = Math.round(x);
  const startY = Math.round(y);
  const shift = Math.floor(clock * 6);

  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    const bandIdx = (Math.floor(r / 2) + shift) % RAINBOW_COLORS.length;
    const altBandIdx = (bandIdx + 2) % RAINBOW_COLORS.length;

    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === "." || ch === " ") continue;

      let color;
      if (ch === "R" || ch === "F") {
        color = RAINBOW_COLORS[bandIdx];
      } else if (ch === "f") {
        color = RAINBOW_DARK[bandIdx];
      } else if (ch === "B") {
        color = RAINBOW_COLORS[altBandIdx];
      } else if (ch === "b") {
        color = "#6e421f";
      } else if (ch === "H") {
        color = "#fff3b0";
      } else if (ch === "h") {
        color = RAINBOW_COLORS[(bandIdx + 4) % RAINBOW_COLORS.length];
      } else {
        color = KRAMPUS_PALETTE[ch];
      }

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

// Four-legged Wolf Krampus loping through the Forest Chase! (22x14, facing right, dark spooky colors — NO rainbow!)
export const WOLF_KRAMPUS_PALETTE = {
  H: "#d9c589", // bone-pale curved horns
  h: "#8a795d", // horn shade
  F: "#2b2430", // dark charcoal-slate wolf fur
  f: "#18131d", // shadow fur
  R: "#5e1722", // dark crimson ruff
  E: "#ffea00", // glowing amber wolf eyes
  P: "#ff1e42", // fiery pupil
  T: "#d94175", // snarling tongue
  W: "#f8f9fa", // sharp fangs
  B: "#7f4f24", // dark woven basket
  b: "#4a2c16", // basket shade
  K: "#110d14", // claws/paws
};

// Stretched-out wolf bounding stride
export const KRAMPUS_WOLF_1 = [
  "..............HH..HH..",
  ".............Hhh.Hhh..",
  "......BBBB...fFFFFFh..",
  ".....BbBbB..FFRRRRFF..",
  "....BBbBBBfFFRREPRFF..",
  "..fFFfFFFFFFFFFFFWFF..",
  ".fFF.fFFFFFFFFFFTTFF..",
  "fF...fFFFFFFFFFFfFF...",
  ".....fFFf......fFF....",
  "....fFF.........fFF...",
  "...fFF...........fFF..",
  "..KKK.............KKK.",
];

// Tucked-in wolf lope
export const KRAMPUS_WOLF_2 = [
  "..............HH..HH..",
  ".............Hhh.Hhh..",
  "......BBBB...fFFFFFh..",
  ".....BbBbB..FFRRRRFF..",
  "....BBbBBBfFFRREPRFF..",
  "...fFFFFFFFFFFFFFWFF..",
  "..fF.fFFFFFFFFFFTTFF..",
  "......fFFFFFFFFFfFF...",
  ".......fFFf...fFF.....",
  "........fFF..fFF......",
  ".........fF..fF.......",
  "........KKK..KKK......",
];

// Wolf Krampus lunging pounce!
export const KRAMPUS_WOLF_GRAB = [
  "..............HH..HH..",
  ".............Hhh.Hhh..",
  "......BBBB...fFFFFFh..",
  ".....BbBbB..FFRRRRFF..",
  "....BBbBBBfFFRREPRFF..",
  "..fFFfFFFFFFFFFFFWFF..",
  ".fFF.fFFFFFFFFFFTTFF..",
  ".....fFFFFFFFFFFfFFF..",
  ".....fFFf.......fFFFF.",
  "....fFF...........KKK.",
  "...KKK................",
  "......................",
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

// Big Towering Moody Forest Pine (14x24) — dark evergreen canopy, minimal snow, thick trunk!
export const TALL_FOREST_TREE = [
  "......gg......",
  ".....gGGg.....",
  "....gGGGGg....",
  ".....GGGG.....",
  "....gGGGGg....",
  "...gGGGGGGg...",
  "..gGGgGGgGGg..",
  "....gGGGGg....",
  "...gGGGGGGg...",
  "..gGGGGGGGGg..",
  ".gGGgGGGGgGGg.",
  "...gGGGGGGg...",
  "..gGGGGGGGGg..",
  ".gGGGGGGGGGGg.",
  "gGGgGGGGGGgGGg",
  ".gGGGGGGGGGGg.",
  "gGGGGGGGGGGGGg",
  "ggGGgGGGGgGGgg",
  ".....BBBB.....",
  ".....BbbB.....",
  ".....BbbB.....",
  ".....BbbB.....",
  "....BBbbBB....",
];

export const TALL_FOREST_PALETTE = {
  g: "#0b241d", // deep shadow pine
  G: "#1b4332", // dark moody evergreen
  B: "#3b2316", // dark bark
  b: "#26150c", // bark shadow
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

// Crackling Pixel Fireplace for Krampus's Home (20x18)
export const FIREPLACE_1 = [
  ".BBBBBBBBBBBBBBBBBB.",
  "BBBBBBBBBBBBBBBBBBBB",
  ".SSsSSsSSsSSsSSsSSs.",
  ".SsSSsSSsSSsSSsSSsS.",
  ".SSsSS........sSSsS.",
  ".SsSS...OYYO...SsSS.",
  ".SSsS..OYYYYO..SSsS.",
  ".SsSS..ORRRRO..SsSS.",
  ".SSsS.ORROORRO.SSsS.",
  ".SsSS.OORRRROO.SsSS.",
  ".SSsS..WWWWWW..SSsS.",
  ".SsSS..WWWWWW..SsSS.",
  "SSSSSSSSSSSSSSSSSSSS",
];

export const FIREPLACE_2 = [
  ".BBBBBBBBBBBBBBBBBB.",
  "BBBBBBBBBBBBBBBBBBBB",
  ".SSsSSsSSsSSsSSsSSs.",
  ".SsSSsSSsSSsSSsSSsS.",
  ".SSsSS...YY...sSSsS.",
  ".SsSS..OYYYYO..SsSS.",
  ".SSsS..ORRRRO..SSsS.",
  ".SsSS.OYYOOYYO.SsSS.",
  ".SSsS.ORROORRO.SSsS.",
  ".SsSS..ORRRRO..SsSS.",
  ".SSsS..WWWWWW..SSsS.",
  ".SsSS..WWWWWW..SSsSS",
  "SSSSSSSSSSSSSSSSSSSS",
];

export const FIREPLACE_PALETTE = {
  B: "#6f4518",
  S: "#6c757d",
  s: "#495057",
  O: "#ff7b00",
  Y: "#ffea00",
  R: "#d00000",
  W: "#4a2c16",
};

// Chunky Pixel Broccoli (8x8)
export const BROCCOLI_SPRITE = [
  "..GGGG..",
  ".GggGGG.",
  "GGgGGgGG",
  ".GGGGGG.",
  "...ll...",
  "...ll...",
  "...ll...",
];

export const BROCCOLI_PALETTE = {
  G: "#2d6a4f",
  g: "#52b788",
  l: "#95d5b2",
};

// Stocking with a lump of coal peeking out (6x9)
export const STOCKING_SPRITE = [
  "..CC..",
  ".WWWW.",
  ".RRRR.",
  ".RRRR.",
  ".RRRR.",
  "RRRRR.",
  "RRRR..",
];

export const STOCKING_PALETTE = {
  C: "#212529",
  W: "#f8f9fa",
  R: "#d90429",
};

// Krampus's Comfy Armchair (14x14)
export const CHAIR_SPRITE = [
  ".HH........HH.",
  "..RRRRRRRRRR..",
  "..RrrrrrrrrR..",
  "..RrrrrrrrrR..",
  ".RRRRRRRRRRRR.",
  ".RrrrrrrrrrrR.",
  ".RRRRRRRRRRRR.",
  ".RrrrrrrrrrrR.",
  "..BBBBBBBBBB..",
  "..BB......BB..",
];

export const CHAIR_PALETTE = {
  H: "#f4d35e",
  R: "#9d0208",
  r: "#6a040f",
  B: "#4a2c16",
};

// Feisty Guard Reindeer (18x16, facing right) with antlers, festive scarf, and glowing red nose!
export const REINDEER_WALK_1 = [
  ".........A..A..A..",
  "..........AA..A...",
  "...........AAAA...",
  "..........BBBBB...",
  ".........BBEPBBB..",
  ".........BBBBBBBR.",
  "..BB....BBGGGGGB..",
  ".BBBBBBBBBBGGGG...",
  ".BBBBBBBBBBBBB....",
  "..BBBBBBBBBBBB....",
  "..BBbb....BBbb....",
  "..BB......BB......",
  "..BB.......BB.....",
  "..KK.......KK.....",
];

export const REINDEER_WALK_2 = [
  ".........A..A..A..",
  "..........AA..A...",
  "...........AAAA...",
  "..........BBBBB...",
  ".........BBEPBBB..",
  ".........BBBBBBBR.",
  "..BB....BBGGGGGB..",
  ".BBBBBBBBBBGGGG...",
  ".BBBBBBBBBBBBB....",
  "..BBBBBBBBBBBB....",
  "...BBbb..BBbb.....",
  "...BB....BB.......",
  "..BB......BB......",
  ".KK........KK.....",
];

export const REINDEER_PALETTE = {
  A: "#e9c46a", // antlers
  B: "#9c6644", // warm brown coat
  b: "#7f5539", // coat shade
  E: "#ffffff", // eye white
  P: "#121629", // pupil
  R: "#ff1e42", // glowing red nose!
  G: "#2a9d8f", // festive green scarf
  K: "#2b2129", // hooves
};

export const REINDEER_HIT_PALETTE = {
  A: "#ffffff",
  B: "#ffccd5",
  b: "#ff8fa3",
  E: "#ffffff",
  P: "#121629",
  R: "#ffe600",
  G: "#ffffff",
  K: "#ffffff",
};

// Pixel Chore Props for Krampus's Home!
// Broom (7x12)
export const BROOM_SPRITE = [
  "...H...",
  "...H...",
  "...H...",
  "...H...",
  "...H...",
  "..HHH..",
  ".YYYYY.",
  "YYyYYyY",
  "YYYYYYY",
  "Y.Y.Y.Y",
];

export const BROOM_PALETTE = {
  H: "#8d5524",
  Y: "#f4d35e",
  y: "#d4a373",
};

// Giant Toothbrush with minty toothpaste (9x4)
export const TOOTHBRUSH_SPRITE = [
  "BBBBBBBWW",
  "BBBBBBBMM",
  ".......WW",
];

export const TOOTHBRUSH_PALETTE = {
  B: "#4cc9f0",
  W: "#ffffff",
  M: "#80ffdb",
};

// Soapy Mop (7x11)
export const MOP_SPRITE = [
  "...H...",
  "...H...",
  "...H...",
  "...H...",
  "...H...",
  "..BBB..",
  ".CCCCC.",
  "CCwCCwC",
  "CCCCCCC",
];

export const MOP_PALETTE = {
  H: "#b08968",
  B: "#3a86ff",
  C: "#caf0f8",
  w: "#ffffff",
};

// Cozy Pixel Bed (14x12) with wooden headboard, fluffy pillow, and colorful blanket
export const BED_SPRITE = [
  "WWWWWWWWWWWWWW",
  "WwwwwwwwwwwwwW",
  "W..PPPPPPPP..W",
  "W..pppppppp..W",
  "WBBBBBBBBBBBBW",
  "WBbbBBbbBBbbBW",
  "WBBBBBBBBBBBBW",
  "WBBBBBBBBBBBBW",
  "WBbbBBbbBBbbBW",
  "WBBBBBBBBBBBBW",
  "WWWWWWWWWWWWWW",
  "WW..........WW",
];

export const BED_PALETTES = [
  { W: "#6f4518", w: "#8d5524", P: "#ffffff", p: "#e2e8f0", B: "#4cc9f0", b: "#4361ee" },
  { W: "#6f4518", w: "#8d5524", P: "#ffffff", p: "#e2e8f0", B: "#ff70a6", b: "#d90429" },
  { W: "#6f4518", w: "#8d5524", P: "#ffffff", p: "#e2e8f0", B: "#8ac926", b: "#2d6a4f" },
  { W: "#6f4518", w: "#8d5524", P: "#ffffff", p: "#e2e8f0", B: "#c77dff", b: "#7b2cbf" },
];

// Sleepy tucked-in kid head with closed eyes (8x6)
export const SLEEPING_KID_HEAD = [
  "..HHHH..",
  ".HHHHHH.",
  ".SSSSSS.",
  ".S-ss-S.",
  ".SSooSS.",
  "..SSSS..",
];

// Creepy Lair Sprites!
// Dangling Pixel Spider (7x5)
export const SPIDER_SPRITE = [
  "P..P..P",
  ".PPRPP.",
  "..PPP..",
  ".PP.PP.",
  "P.....P",
];

export const SPIDER_PALETTE = {
  P: "#11111b",
  R: "#ff1e42",
};

// Fluttering Pixel Bat (9x5)
export const BAT_1 = [
  "P.......P",
  "PP.PPP.PP",
  "PPPPRPPPP",
  ".PP.P.PP.",
];

export const BAT_2 = [
  "...PPP...",
  ".PPPRPPP.",
  "PP..P..PP",
  "P.......P",
];

export const BAT_PALETTE = {
  P: "#241b35",
  R: "#ff3b5c",
};

// Bubbling Witch/Krampus Cauldron (12x10)
export const CAULDRON_SPRITE = [
  "..g..gg..g..",
  ".GGGGGGGGGG.",
  "CCCCCCCCCCCC",
  ".CCCCCCCCCC.",
  ".CCcCCCCcCC.",
  ".CCCCCCCCCC.",
  "..CCCCCCCC..",
  "...CC..CC...",
];

export const CAULDRON_PALETTE = {
  G: "#38e54d",
  g: "#9ef01a",
  C: "#2b2d42",
  c: "#4a4e69",
};

// Flickering Wall Torch (5x9)
export const TORCH_1 = [
  "..Y..",
  ".OYO.",
  ".ORO.",
  "..B..",
  "..B..",
  "..B..",
  "..B..",
];

export const TORCH_2 = [
  ".Y...",
  ".OYO.",
  "..RO.",
  "..B..",
  "..B..",
  "..B..",
  "..B..",
];

export const TORCH_PALETTE = {
  Y: "#ccff33",
  O: "#38e54d",
  R: "#00b4d8",
  B: "#5c371e",
};

// Tiny Decorative Pixel Skull (7x7)
export const SKULL_SPRITE = [
  ".WWWWW.",
  "WWWWWWW",
  "WPWWWPW",
  "WWWWWWW",
  ".WWPWW.",
  ".W.W.W.",
];

export const SKULL_PALETTE = {
  W: "#e2e8f0",
  P: "#121629",
};

// Giant Striped Candy Cane (8x14) for Level 3: Candy Cane Peak
export const CANDY_CANE = [
  "..RRRR..",
  ".RWWWW..",
  "RR...WW.",
  "WW...RR.",
  ".....WW.",
  ".....RR.",
  ".....WW.",
  ".....RR.",
  ".....WW.",
  ".....RR.",
  ".....WW.",
  ".....RR.",
];

export const CANDY_CANE_PALETTE = {
  R: "#ff1e42",
  W: "#ffffff",
};

// ============================================================
// LEVEL 4: 1-ON-1 ZOOMED-IN BOXING MATCH WITH SANTA!
// ============================================================

// Boxer Krampus (22x20, facing right) with chunky red boxing gloves!
export const BOXER_KRAMPUS_IDLE = [
  ".....HH....HH.........",
  "....Hhh....Hhh........",
  ".....hFFFFFFh.........",
  "....FFRRRRRRFF........",
  "....FREPRREPRF........",
  "...FFRRRRRRRRFF.......",
  "....FFRRPPRRFF........",
  ".....FFRTTTFF...GGG...",
  "....fFFfFFfFF..GGgGG..",
  "...fFFFFFFFFF..GGGGG..",
  "...fFF.fFFCCFF..GGG...",
  "...GGG.FFFFFFf........",
  "..GGgGGFFFFFFf........",
  "...GGG.fFFfFF.........",
  ".......fFF.FF.........",
  "......fFF..fFF........",
  "......KKK..KKK........",
];

export const BOXER_KRAMPUS_PUNCH = [
  ".....HH....HH.........",
  "....Hhh....Hhh........",
  ".....hFFFFFFh.........",
  "....FFRRRRRRFF........",
  "....FREPRREPRF........",
  "...FFRRRRRRRRFF.......",
  "....FFRRPPRRFF........",
  ".....FFRTTTFF.....GGG.",
  "....fFFfFFFFFFFRRGGgGG",
  "...fFFFFFFFFFFFFFGGGGG",
  "...fFF.fFFCCFF....GGG.",
  ".......FFFFFFf........",
  ".......FFFFFFf........",
  "......fFFfFFf.........",
  ".....fFF..fFF.........",
  "....fFF....fFF........",
  "....KKK....KKK........",
];

export const BOXER_KRAMPUS_BLOCK = [
  ".....HH....HH.........",
  "....Hhh....Hhh........",
  ".....hFFFFFFh.........",
  "....FFRRRRRRFF........",
  "....FREPRREPRF.GGG....",
  "...FFRRRRRRRR.GGgGG...",
  "....FFRRPPRR..GGGGG...",
  ".....FFRTTT...GGgGG...",
  "....fFFfFFfFF..GGG....",
  "...fFFFFFFFFF.........",
  "...fFFfFFCCFF.........",
  "......FFFFFFf.........",
  "......FFFFFFf.........",
  "......fFFfFF..........",
  "......fFF.FF..........",
  ".....fFF..fFF.........",
  ".....KKK..KKK.........",
];

export function drawRainbowBoxerKrampus(ctx, grid, x, y, scale = 4, clock = 0, hitFlash = false) {
  const rows = grid.length;
  const cols = grid[0].length;
  const startX = Math.round(x);
  const startY = Math.round(y);
  const shift = Math.floor(clock * 6);

  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    const bandIdx = (Math.floor(r / 2) + shift) % RAINBOW_COLORS.length;
    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === "." || ch === " ") continue;
      let color;
      if (hitFlash) {
        color = ch === "P" ? "#121629" : "#ffffff";
      } else if (ch === "R" || ch === "F") {
        color = RAINBOW_COLORS[bandIdx];
      } else if (ch === "f") {
        color = RAINBOW_DARK[bandIdx];
      } else if (ch === "G") {
        color = "#ff1e42"; // bright boxing gloves
      } else if (ch === "g") {
        color = "#ffccd5"; // glove shine
      } else if (ch === "H") {
        color = "#fff3b0";
      } else if (ch === "h") {
        color = RAINBOW_COLORS[(bandIdx + 4) % RAINBOW_COLORS.length];
      } else {
        color = KRAMPUS_PALETTE[ch];
      }
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(startX + c * scale, startY + r * scale, scale, scale);
    }
  }
}

// Jolly Boxer Santa Claus (22x20, facing left!) with festive green boxing gloves & big white beard
export const SANTA_BOXER_IDLE = [
  "..........RRRRR.......",
  "........RRRRRRRRW.....",
  ".......RRRRRRRRRWW....",
  ".......WWWWWWWWWW.....",
  ".......WSSSSSSSSW.....",
  ".......WSPssPSsSW.....",
  ".......WSSnSSsSSW.....",
  "...GGG.WWWWWWWWWW.....",
  "..GGgGGWWWWWWWWWW.....",
  "..GGGGGRRRRRRRRRR.....",
  "...GGG.RRRRRRRRRR.GGG.",
  ".......RRRRRRRRRRGGgGG",
  ".......BBBBYYBBBB.GGG.",
  ".......RRRRRRRRRR.....",
  ".......WWWWWWWWWW.....",
  ".......RRR....RRR.....",
  "......KKKK....KKKK....",
];

// Santa winding up a big HO-HO-HAYMAKER!
export const SANTA_BOXER_WINDUP = [
  "..........RRRRR.......",
  "........RRRRRRRRW.....",
  ".......RRRRRRRRRWW....",
  ".......WWWWWWWWWW.....",
  ".......WSSSSSSSSW.....",
  ".......WSPssPSsSW.....",
  ".......WSSnSSsSSW.....",
  ".......WWWWWWWWWW.GGG.",
  ".......WWWWWWWWW.GGgGG",
  "......RRRRRRRRRRRGGGGG",
  "......RRRRRRRRRRRRGGG.",
  "......RRRRRRRRRRR.....",
  ".......BBBBYYBBBB.....",
  ".......RRRRRRRRRR.....",
  ".......WWWWWWWWWW.....",
  "......RRR.....RRR.....",
  ".....KKKK.....KKKK....",
];

// Santa throwing his big green-gloved punch to the left!
export const SANTA_BOXER_PUNCH = [
  "..........RRRRR.......",
  "........RRRRRRRRW.....",
  ".......RRRRRRRRRWW....",
  ".......WWWWWWWWWW.....",
  ".......WSSSSSSSSW.....",
  ".......WSPssPSsSW.....",
  ".......WSSnSSsSSW.....",
  ".GGG...WWWWWWWWWW.....",
  "GGgGGRRWWWWWWWWWW.....",
  "GGGGGRRRRRRRRRRRR.....",
  ".GGG...RRRRRRRRRR.....",
  ".......RRRRRRRRRR.....",
  ".......BBBBYYBBBB.....",
  ".......RRRRRRRRRR.....",
  ".......WWWWWWWWWW.....",
  "......RRR.....RRR.....",
  ".....KKKK.....KKKK....",
];

// Dizzy knocked-out Santa with X eyes!
export const SANTA_BOXER_KO = [
  "..........RRRRR.......",
  "........RRRRRRRRW.....",
  ".......RRRRRRRRRWW....",
  ".......WWWWWWWWWW.....",
  ".......WSSSSSSSSW.....",
  ".......WSXssXSsSW.....",
  ".......WSSoSSsSSW.....",
  ".......WWWWWWWWWW.....",
  ".......WWWWWWWWWW.....",
  "......RRRRRRRRRRR.....",
  ".....GRRRRRRRRRRRG....",
  "....GGGRRRRRRRRRGGG...",
  ".......BBBBYYBBBB.....",
  ".......RRRRRRRRRR.....",
  ".......WWWWWWWWWW.....",
  ".......RRR....RRR.....",
  "......KKKK....KKKK....",
];

export const SANTA_PALETTE = {
  R: "#d90429", // Santa suit red
  W: "#ffffff", // fluffy trim & beard
  S: "#ffcdb2", // rosy face
  s: "#f4a261", // face shade
  n: "#ff595e", // cherry nose
  P: "#121629", // eyes
  X: "#121629", // dizzy eyes
  o: "#9d0208", // surprised mouth
  G: "#2a9d8f", // festive green boxing gloves
  g: "#95d5b2", // glove shine
  B: "#1a1423", // black belt
  Y: "#ffd166", // gold buckle
  K: "#1a1423", // boots
};

export const SANTA_HIT_PALETTE = {
  R: "#ffffff",
  W: "#ffffff",
  S: "#ffccd5",
  s: "#ff8fa3",
  n: "#ffe600",
  P: "#121629",
  X: "#121629",
  o: "#121629",
  G: "#ffffff",
  g: "#ffffff",
  B: "#ffccd5",
  Y: "#ffe600",
  K: "#ffffff",
};
