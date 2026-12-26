// Pixel data is a flat array in row order. null means fully transparent.
const PixelCore = (() => {
  const sizes = [16, 32, 48, 64];
  const isColor = value => typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
  const blank = size => Array(size * size).fill(null);

  function validDocument(doc) {
    return !!doc && sizes.includes(doc.size) && typeof doc.name === "string" &&
      doc.name.trim().length > 0 && doc.name.length <= 50 &&
      Array.isArray(doc.pixels) && doc.pixels.length === doc.size ** 2 &&
      doc.pixels.every(pixel => pixel === null || isColor(pixel));
  }

  // Bresenham's algorithm visits each pixel even when pointer events skip cells.
  function line(from, to, visit) {
    let { x, y } = from;
    const dx = Math.abs(to.x - x), dy = -Math.abs(to.y - y);
    const sx = x < to.x ? 1 : -1, sy = y < to.y ? 1 : -1;
    let error = dx + dy;
    while (true) {
      visit(x, y);
      if (x === to.x && y === to.y) break;
      const twice = 2 * error;
      if (twice >= dy) { error += dy; x += sx; }
      if (twice <= dx) { error += dx; y += sy; }
    }
  }

  function paint(doc, from, to, color, width, rectangle = false) {
    const { size, pixels } = doc;
    const offset = Math.floor((width - 1) / 2);
    function stamp(cx, cy) {
      for (let y = cy - offset; y < cy - offset + width; y++) {
        for (let x = cx - offset; x < cx - offset + width; x++) {
          if (x >= 0 && y >= 0 && x < size && y < size) pixels[y * size + x] = color;
        }
      }
    }
    if (!rectangle) return line(from, to, stamp);
    const b = { x: to.x, y: from.y }, d = { x: from.x, y: to.y };
    line(from, b, stamp);
    line(b, to, stamp);
    line(to, d, stamp);
    line(d, from, stamp);
  }

  // Four-way fill. Recoloring before enqueuing keeps each index on the stack once.
  function fill({ pixels, size }, { x, y }, color) {
    const start = y * size + x, previous = pixels[start];
    if (previous === color) return;
    const stack = [];
    function queue(index) {
      if (pixels[index] === previous) {
        pixels[index] = color;
        stack.push(index);
      }
    }
    queue(start);
    while (stack.length) {
      const i = stack.pop();
      if (i % size) queue(i - 1);
      if (i % size < size - 1) queue(i + 1);
      if (i >= size) queue(i - size);
      if (i < pixels.length - size) queue(i + size);
    }
  }

  function transform({ pixels, size }, operation) {
    return pixels.map((_, i) => {
      const x = i % size, y = Math.floor(i / size);
      if (operation === "flipX") return pixels[y * size + size - 1 - x];
      if (operation === "flipY") return pixels[(size - 1 - y) * size + x];
      if (operation === "rotate") return pixels[(size - 1 - x) * size + y];
      throw new Error("Unknown transform");
    });
  }

  function resize({ size, pixels }, nextSize) {
    const nearest = n => Math.floor((n + 0.5) * size / nextSize);
    return blank(nextSize).map((_, i) =>
      pixels[nearest(Math.floor(i / nextSize)) * size + nearest(i % nextSize)]);
  }

  function history(limit = 60) {
    const past = [], future = [];
    return {
      get canUndo() { return past.length > 0; },
      get canRedo() { return future.length > 0; },
      commit(before, after) {
        if (before.size === after.size && before.name === after.name &&
            before.pixels.every((p, i) => p === after.pixels[i])) return false;
        past.push(before);
        if (past.length > limit) past.shift();
        future.length = 0;
        return true;
      },
      undo(current) {
        if (!past.length) return current;
        future.push(current);
        return past.pop();
      },
      redo(current) {
        if (!future.length) return current;
        past.push(current);
        return future.pop();
      }
    };
  }

  return { sizes, isColor, blank, validDocument, paint, fill, transform, resize, history };
})();

if (typeof module !== "undefined") module.exports = PixelCore;
