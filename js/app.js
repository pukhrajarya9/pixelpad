"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const core = PixelCore;
  const storageKey = "pixelpad.document.v1";
  const history = core.history();
  const canvas = $("canvas");
  const modal = $("modal");
  const tools = [
    ["pencil", "Pencil", "B"], ["eraser", "Eraser", "E"], ["fill", "Fill", "F"],
    ["dropper", "Eyedropper", "I"], ["line", "Line", "L"], ["rectangle", "Rectangle", "R"]
  ];
  let doc = PixelArt.examples[0];
  let tool = "pencil", width = 1, color = PixelArt.palette[12], showGrid = true;
  let stroke = null, keyStart = null, keyPoint = { x: 0, y: 0 };
  let toastTimer;

  document.querySelectorAll("[data-icon]").forEach(el => {
    el.outerHTML = icon(el.dataset.icon);
  });

  function toast(message) {
    clearTimeout(toastTimer);
    $("toast").textContent = message;
    $("toast").hidden = false;
    toastTimer = setTimeout(() => { $("toast").hidden = true; }, 2200);
  }

  function saved(ok) {
    $("save-state").innerHTML = ok ? icon("saved") + "Saved" : "Unsaved";
    $("save-state").title = ok ? "Saved in this browser" : "Storage unavailable. Export a PNG before leaving.";
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ doc, color, showGrid }));
      saved(true);
    } catch {
      saved(false);
    }
  }

  function restore() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      if (data && core.validDocument(data.doc)) {
        doc = data.doc;
        if (core.isColor(data.color)) color = data.color;
        showGrid = data.showGrid !== false;
      }
    } catch {
      // Drawing and exporting also work in browsers that disable local storage.
    }
  }

  function renderPixels(target, artwork, scale = 1, white = false) {
    const { pixels, size } = artwork;
    target.width = target.height = size * scale;
    const ctx = target.getContext("2d");
    if (white) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, target.width, target.height);
    }
    pixels.forEach((pixel, i) => {
      if (!pixel) return;
      ctx.fillStyle = pixel;
      ctx.fillRect((i % size) * scale, Math.floor(i / size) * scale, scale, scale);
    });
  }

  function draw() {
    renderPixels(canvas, doc);
    renderPixels($("sample"), doc);
  }

  function refresh() {
    keyStart = null;
    keyPoint.x = Math.min(keyPoint.x, doc.size - 1);
    keyPoint.y = Math.min(keyPoint.y, doc.size - 1);
    $("name").textContent = doc.name;
    document.title = doc.name + " · PixelPad";
    $("dimensions").textContent = `${doc.size} × ${doc.size} px`;
    $("undo").disabled = !history.canUndo;
    $("redo").disabled = !history.canRedo;
    $("clear").disabled = !doc.pixels.some(Boolean);
    const board = canvas.parentElement;
    board.style.setProperty("--cell", 100 / doc.size + "%");
    board.style.setProperty("--tile", 200 / doc.size + "%");
    $("grid").setAttribute("aria-pressed", showGrid);
    $("grid-lines").hidden = !showGrid;
    draw();
    save();
  }

  function commit(next) {
    if (history.commit(doc, next)) doc = next;
    refresh();
  }

  function undo(redo = false) {
    if (stroke) return;
    doc = redo ? history.redo(doc) : history.undo(doc);
    refresh();
  }

  function groupButton(parent, label, html, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML = html;
    button.onclick = action;
    parent.append(button);
    return button;
  }

  function select(parent, index) {
    [...parent.children].forEach((btn, i) => btn.setAttribute("aria-pressed", i === index));
  }

  function setTool(next) {
    tool = next;
    keyStart = null;
    select($("tools"), tools.findIndex(t => t[0] === tool));
    canvas.style.cursor = tool === "dropper" ? "copy" : "crosshair";
  }

  function setWidth(value) {
    width = Math.min(4, Math.max(1, value));
    $("brush-size").textContent = width + " px";
    select($("widths"), width - 1);
  }

  function setColor(value) {
    color = value.toUpperCase();
    $("picker").value = color;
    $("hex").value = color;
    select($("palette"), PixelArt.palette.indexOf(color));
  }

  tools.forEach(([id, label, key]) => {
    groupButton($("tools"), `${label} (${key})`,
      icon(id) + `<span class="label">${label}</span><kbd>${key}</kbd>`, () => setTool(id));
  });
  for (const value of [1, 2, 3, 4]) {
    groupButton($("widths"), value + " px", `<b style="--width:${value * 4}px"></b>`, () => setWidth(value));
  }
  PixelArt.palette.forEach(value => {
    const btn = groupButton($("palette"), value, icon("check"), () => { setColor(value); save(); });
    btn.className = "swatch";
    btn.style.setProperty("--swatch", value);
    const [r, g, b] = value.slice(1).match(/../g).map(byte => parseInt(byte, 16));
    btn.style.color = r * 0.299 + g * 0.587 + b * 0.114 < 140 ? "#fff" : "#202124";
  });
  $("custom").onclick = () => $("picker").click();
  $("picker").oninput = e => setColor(e.target.value);
  $("picker").onchange = save;
  $("hex").onchange = e => {
    let value = e.target.value.trim().replace(/^#/, "");
    if (value.length === 3) value = [...value].map(c => c + c).join("");
    if (core.isColor("#" + value)) {
      setColor("#" + value);
      save();
    } else {
      setColor(color);
      toast("Use a hex color like #60CE72");
    }
  };
  $("hex").onkeydown = e => {
    if (e.key === "Escape") setColor(color);
    if (e.key === "Enter" || e.key === "Escape") e.target.blur();
  };
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(color);
      toast("Copied " + color);
    } catch {
      $("hex").select();
      toast("Press Ctrl+C or ⌘C to copy");
    }
  };
  $("grid").onclick = () => {
    showGrid = !showGrid;
    $("grid").setAttribute("aria-pressed", showGrid);
    $("grid-lines").hidden = !showGrid;
    save();
  };
  $("undo").onclick = () => undo();
  $("redo").onclick = () => undo(true);
  document.querySelectorAll("[data-action]").forEach(btn => {
    btn.onclick = () => commit({ ...doc, pixels: core.transform(doc, btn.dataset.action) });
  });

  function pointFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const clamp = n => Math.min(doc.size - 1, Math.max(0, Math.floor(n * doc.size)));
    return { x: clamp((e.clientX - rect.left) / rect.width), y: clamp((e.clientY - rect.top) / rect.height) };
  }

  function cursor(point) {
    const el = $("cursor");
    el.hidden = !point;
    $("coords").textContent = point ? `X ${point.x}  Y ${point.y}` : "X –  Y –";
    if (!point) return;
    const size = ["dropper", "fill"].includes(tool) ? 1 : width;
    const offset = Math.floor((size - 1) / 2);
    const unit = 100 / doc.size;
    el.style.left = (point.x - offset) * unit + "%";
    el.style.top = (point.y - offset) * unit + "%";
    el.style.width = el.style.height = size * unit + "%";
  }

  function begin(point, mode, pointerId) {
    if (mode === "dropper") {
      const pixel = doc.pixels[point.y * doc.size + point.x];
      if (pixel) {
        setColor(pixel);
        if (tool === "dropper") setTool("pencil");
        save();
      } else toast("That pixel is transparent");
      return;
    }
    if (mode === "fill") {
      const next = { ...doc, pixels: doc.pixels.slice() };
      core.fill(next, point, color);
      commit(next);
      return;
    }
    // The snapshot is also the base layer for each shape preview.
    stroke = { mode, start: point, last: point, pointerId, before: doc, color, width };
    doc = { ...doc, pixels: doc.pixels.slice() };
    move(point);
  }

  function move(point) {
    const shape = stroke.mode === "line" || stroke.mode === "rectangle";
    if (shape) doc.pixels = stroke.before.pixels.slice();
    core.paint(doc, shape ? stroke.start : stroke.last, point,
      stroke.mode === "eraser" ? null : stroke.color, stroke.width, stroke.mode === "rectangle");
    stroke.last = point;
    draw();
  }

  function finish(cancel = false) {
    if (!stroke) return;
    if (cancel) doc = stroke.before;
    else history.commit(stroke.before, doc);
    stroke = null;
    refresh();
  }

  canvas.oncontextmenu = e => e.preventDefault();
  canvas.onpointerdown = e => {
    if (stroke || !e.isPrimary || ![0, 2].includes(e.button)) return;
    e.preventDefault();
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    keyStart = null;
    keyPoint = pointFromEvent(e);
    cursor(keyPoint);
    begin(keyPoint, e.button === 2 ? "eraser" : e.altKey ? "dropper" : tool, e.pointerId);
  };
  canvas.onpointermove = e => {
    if (!e.isPrimary || (stroke && e.pointerId !== stroke.pointerId)) return;
    const point = pointFromEvent(e);
    cursor(point);
    if (!stroke || (point.x === stroke.last.x && point.y === stroke.last.y)) return;
    keyPoint = point;
    move(point);
  };
  canvas.onpointerup = e => {
    if (stroke?.pointerId === e.pointerId) {
      move(pointFromEvent(e));
      finish();
    }
    if (e.pointerType === "touch") cursor(null);
  };
  canvas.onlostpointercapture = e => {
    if (stroke?.pointerId === e.pointerId) finish();
  };
  canvas.onpointercancel = e => {
    if (stroke?.pointerId === e.pointerId) finish(true);
    cursor(null);
  };
  canvas.onpointerleave = () => cursor(null);
  canvas.onblur = () => { cursor(null); keyStart = null; };
  canvas.onfocus = () => cursor(keyPoint);

  function keyboardDraw(key) {
    const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[key];
    if (step) {
      const clamp = n => Math.max(0, Math.min(doc.size - 1, n));
      keyPoint = { x: clamp(keyPoint.x + step[0]), y: clamp(keyPoint.y + step[1]) };
    } else if (tool === "line" || tool === "rectangle") {
      if (!keyStart) {
        keyStart = keyPoint;
        toast("Move to the second corner and press Space");
      } else {
        begin(keyStart, tool);
        move(keyPoint);
        finish();
      }
    } else {
      begin(keyPoint, tool);
      finish();
    }
    cursor(keyPoint);
  }

  document.addEventListener("keydown", e => {
    if (modal.open || e.target.matches("input,select,textarea")) return;
    if (e.key === "Escape") { keyStart = null; finish(true); return; }
    if (stroke || e.altKey) return;
    const key = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
      if (key === "z" || key === "y") {
        e.preventDefault();
        undo(key === "y" || e.shiftKey);
      }
      return;
    }
    if (e.target === canvas && (e.key.startsWith("Arrow") || key === " " || key === "enter")) {
      e.preventDefault();
      keyboardDraw(e.key);
      return;
    }
    const match = tools.find(t => t[2].toLowerCase() === key);
    if (match) setTool(match[0]);
    if (key === "g") $("grid").click();
    if (key === "?") $("help").click();
    if (key === "[" || key === "]") setWidth(width + (key === "]" ? 1 : -1));
  });

  // Modal markup is static. User-entered names are assigned through input.value.
  function dialog(title, markup, action, submit) {
    finish();
    $("modal-title").textContent = title;
    $("fields").innerHTML = markup;
    $("cancel").hidden = !submit;
    $("confirm").textContent = action;
    $("form").onsubmit = e => {
      e.preventDefault();
      if (submit && submit() === false) return;
      modal.close();
    };
    modal.showModal();
  }

  $("close").onclick = $("cancel").onclick = () => modal.close();
  const sizeField = `<label for="size">Canvas size</label><select id="size">${
    core.sizes.map(s => `<option value="${s}">${s} × ${s} pixels</option>`).join("")
  }</select>`;
  const nameField = '<label for="title">Artwork name</label><input type="text" required id="title" maxlength="50" autocomplete="off">';

  $("rename").onclick = () => {
    dialog("Rename artwork", nameField, "Save", () => {
      const name = $("title").value.trim();
      if (!name) { $("title").focus(); return false; }
      commit({ ...doc, name });
    });
    $("title").value = doc.name;
    $("title").select();
  };

  $("new").onclick = () => {
    let choice = null;
    dialog("New artwork",
      '<div class="templates" id="templates" role="group" aria-label="Starting artwork"></div>' +
      nameField + sizeField +
      "<p>This replaces the current canvas. Export a PNG first if you’d like to keep a copy.</p>",
      "Create", () => {
        const size = Number($("size").value);
        const pixels = choice ? core.resize(choice, size) : core.blank(size);
        commit({ name: $("title").value.trim() || "Untitled", pixels, size });
        setTool("pencil");
        setWidth(1);
      });
    [null, ...PixelArt.examples].forEach((example, index) => {
      const name = example?.name || "Untitled";
      const btn = groupButton($("templates"), example ? name : "Blank canvas",
        example ? "<canvas></canvas>" : icon("plus"), () => {
          choice = example;
          select($("templates"), index);
          $("title").value = name;
        });
      btn.className = "checker";
      if (example) renderPixels(btn.firstElementChild, example);
    });
    $("size").value = "32";
    $("templates").firstElementChild.click();
  };

  $("resize").onclick = () => {
    dialog("Resize canvas", sizeField +
      "<p>The drawing scales with the canvas. Reducing its size can remove small details.</p>", "Resize", () => {
        const size = Number($("size").value);
        commit({ ...doc, size, pixels: core.resize(doc, size) });
      });
    $("size").value = doc.size;
  };
  $("clear").onclick = () => dialog("Clear canvas?",
    "<p>Remove all pixels from this drawing? You can undo this change.</p>", "Clear canvas", () => {
      commit({ ...doc, pixels: core.blank(doc.size) });
    });
  $("expand").onclick = () => {
    dialog("Preview", '<div class="large-preview checker"><canvas id="large"></canvas></div>', "Done");
    renderPixels($("large"), doc);
  };
  $("help").onclick = () => {
    const list = [...tools.map(t => [t[1], t[2]]), ["Change brush size", "[ / ]"], ["Toggle grid", "G"],
      ["Undo", "Ctrl / ⌘ + Z"], ["Redo", "Ctrl / ⌘ + Shift + Z"], ["Pick color", "Alt + click"],
      ["Erase", "Right-click"], ["Cancel stroke", "Esc"]];
    dialog("Keyboard shortcuts", list.map(([label, key]) =>
      `<div class="shortcut">${label}<kbd>${key}</kbd></div>`).join("") +
      "<p>Focus the canvas with Tab. Move with the arrow keys and draw with Space. For lines and rectangles, press Space at both ends.</p>", "Done");
  };

  function exportPng(scale, white) {
    const target = document.createElement("canvas");
    renderPixels(target, doc, scale, white);
    const filename = doc.name.replace(/[\\/:*?"<>|]/g, "-").trim().replace(/\s+/g, "-");
    target.toBlob(blob => {
      if (!blob) { toast("PNG export failed. Try a smaller size."); return; }
      const link = document.createElement("a");
      link.download = (filename || "pixelpad") + ".png";
      link.href = URL.createObjectURL(blob);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }, "image/png");
  }

  $("export").onclick = () => {
    const choices = [1, 4, 8, 16, 32].map(scale => {
      const px = doc.size * scale;
      return `<option value="${scale}">${px} × ${px} px (${scale}×)</option>`;
    });
    dialog("Export PNG",
      `<label for="scale">Image size</label><select id="scale">${choices.join("")}</select>
       <label><input type="checkbox" id="transparent" checked> Transparent background</label>
       <p>Turn off transparency for a white background. The editor grid stays out of your PNG.</p>`,
      "Download PNG", () => exportPng(Number($("scale").value), !$("transparent").checked));
    $("scale").value = "16";
  };

  restore();
  setColor(color);
  setTool(tool);
  setWidth(width);
  refresh();
})();
