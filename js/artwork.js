// Each character is one editable pixel. A dot leaves the layer below untouched.
const PixelArt = (() => {
  const colors = {
    K: "#242134", V: "#655B80", v: "#ACA2C0", t: "#E1D9EB", W: "#FFFFFF",
    R: "#C73A53", r: "#F95B68", p: "#FF8CA1", P: "#FFBDD4", w: "#FFF2DC",
    b: "#9B433D", o: "#D7623C", O: "#FF9050", a: "#FFBB62", Y: "#FFDA59",
    G: "#186459", g: "#29965F", L: "#60CE72", l: "#AAF073", y: "#E3FFA0",
    D: "#354599", B: "#4776DF", c: "#64C6F2", C: "#85E6DF", M: "#AA74EA"
  };
  const palette = Object.values(colors);

  function sprite(draw) {
    const pixels = Array(32 * 32).fill(null);
    function place(x, y, ...rows) {
      rows.forEach((row, j) => [...row].forEach((key, i) => {
        if (key === ".") return;
        if (!colors[key] || x + i >= 32 || y + j >= 32) throw new Error("Invalid sprite");
        pixels[(j + y) * 32 + x + i] = colors[key];
      }));
    }
    function sparkle(x, y) {
      place(x, y, "..Y..", "..Y..", "YYwYY", "..Y..", "..Y..");
    }
    draw(place, sparkle);
    return pixels;
  }

  const cactus = sprite((place, sparkle) => {
    sparkle(3, 5);
    sparkle(26, 21);
    place(3, 19, "Y");
    place(26, 5, "a");
    place(5, 24, "a");
    place(29, 16, "Y");
    place(4, 5,
      "..........KKKK..........",
      "........KKllllKK........",
      ".......KlyllllLLK.......",
      "......KlyllLLLLLgK......",
      "......KylLLLgLLLgK..KKK.",
      "......KlLLlLLLLLgK.KllgK",
      "..KKK.KlLLLLLLLLgK.KlLgK",
      ".KllgKKlLKKLLKKLgK.KLLgK",
      ".KlLgKKLLKKLLKKLLKKLLggK",
      ".KLLgKKppLKLLKLppLLLggGK",
      ".KlLLgLLLLLKKLLLLgggGGK.",
      ".KgLLLLLgLLLLLLLgGKKKK..",
      "..KgggLlgLLLLLgggK......",
      "...KKKGLgLLgLLggGK......",
      "......KggLLgLLggGK......",
      "......KGGggggggGGK......");
    place(16, 1,
      "..KKK...",
      ".KpPpK..",
      "KKPppKK.",
      "KPpYYprK",
      "KrpYaprK",
      ".KpprKK.",
      ".KrrK...",
      "..KK....");
    place(7, 20,
      ".KKKKKKKKKKKKKKKK.",
      "KaaaaaaaaaaaaaaaOK",
      "KaOwOOOOOOOOOOOooK",
      ".KKKKKKKKKKKKKKKK.",
      "..KooooooooooobK..",
      "..KaOOOOOOOOOooK..",
      "..KaOOOwOOwOOooK..",
      "...KaOOwwwwOooK...",
      "...KOOOOwwOOooK...",
      "....KKKKKKKKKK....");
  });

  const berry = sprite((place, sparkle) => {
    sparkle(2, 4);
    sparkle(24, 22);
    place(26, 7, "Y");
    place(5, 23, "a");
    place(4, 8,
      "......KKKKKKKKKKKK......",
      "....KKpppppppppprrKK....",
      "...KpppprrrrrrrrrrrrK...",
      "..KpPPrrrrrrwrrrrrrrRK..",
      "..KpPrrwrrrrrrrrrwrrRK..",
      ".KpPrrrrrrrrrrrrrrrrRRK.",
      ".KpPrwrrrrrrrrrrrrwrRRK.",
      ".KprrrrrrrrrrrrrrrrrRRK.",
      "..KrrrKKKrrrrrrKKKrrRK..",
      "..KrrrKWKrrrrrrKWKrrRK..",
      "..KrrrKKKrrrrrrKKKrrRK..",
      "...KrppprrrrrrrrpppRK...",
      "...KrrrrrrKrrKrrrrRRK...",
      "....KrrwrrrKKrrrwRRK....",
      ".....KrrrrrrrrrrRRK.....",
      ".....KrrrrrwrrrRRRK.....",
      "......KrwrrrrrwRRK......",
      ".......KrrrrrrRRK.......",
      "........KrrwrRRK........",
      ".........KrRRRK.........",
      "..........KKKK..........");
    place(6, 2,
      "..........KK........",
      ".........KlGK.......",
      ".KKKKK...KlgK..KKKK.",
      ".KllLlKKKLLgKKKlLlK.",
      "..KlLLLLLgLLLLLggK..",
      "...KKgLLgLLggLgKK...",
      "..KKlLLLglllLLggKK..",
      ".KlllgggKllgKggLLgK.",
      ".KggKKKKKllgKKKKggK.",
      "..KK.....KgK....KK..",
      "..........K.........");
  });

  const mushroom = sprite((place, sparkle) => {
    sparkle(1, 19);
    sparkle(24, 3);
    place(5, 7, "Y");
    place(27, 23, "a");
    place(3, 3,
      ".........KKKKKKKK.........",
      ".......KKcccccWWcKK.......",
      "......KcWWWBcWWWWccK......",
      ".....KcWWWWWBWWWWBBBK.....",
      "....KcWWWWWWBBWWBBBBBK....",
      "...KcBWWWWWWBBBBBBWWWBK...",
      "...KcBBWWWWBBBBBBWWWWWK...",
      "..KcBBBBBBBBBBBBBWWWWWBK..",
      "..KcBBBBBBBWWWWBBWWWWWBK..",
      ".KcWWBBBBBWWWWWWBBWWWBBDK.",
      ".KWWWBBBBBWWWWWWBBBBBBDDK.",
      "KcWWWBBBBBWWWWWWBBBBBDDDDK",
      "KcWWBBBBBBBWWWWBBBBBDDDDDK",
      "KBBBBBBBBBBBBBBBBBDDDDDDDK",
      ".KDDDDDDDDDDDDDDDDDDDDDDK.",
      "..KKKKKKKKKKKKKKKKKKKKKK..",
      "......KttttttttttttK......",
      "......KwwwwwwwwwwwtK......",
      ".....KwwwKKwwwwKKwwtK.....",
      ".....KwwwKKwwwwKKwwtK.....",
      ".....KwppwwwwwwwwpptK.....",
      ".....KwwwwwwKKwwwwttK.....",
      "......KwwwwwwwwwwttK......",
      ".......KttttttttttK.......",
      "........KKKKKKKKKK........");
  });

  const examples = [
    { name: "Cactus Club", size: 32, pixels: cactus },
    { name: "Berry Buddy", size: 32, pixels: berry },
    { name: "Blue Cap", size: 32, pixels: mushroom }
  ];
  return { palette, examples };
})();

if (typeof module !== "undefined") module.exports = PixelArt;
