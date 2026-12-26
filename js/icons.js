// All icons use a 24 x 24 view box.
const icon = (() => {
  const paths = {
    edit: "M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4",
    keyboard: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2zM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8",
    plus: "M5 12h14M12 5v14",
    close: "M6 6l12 12M18 6 6 18",
    download: "M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4",
    saved: "M6 18a5 5 0 0 1-.7-10A7 7 0 0 1 19 9a4.6 4.6 0 0 1-.5 9M9 14l2.5 2.5L16 12",
    pencil: "M3 16 16 3q1-1 2 0l3 3q1 1 0 2L8 21H3zM13 6l5 5M3 16l5 5",
    eraser: "m3 13 10-10q1-1 2 0l6 6q1 1 0 2L11 21H8l-5-5q-1.5-1.5 0-3M7 9l8 8M11 21h10",
    fill: "m3 11 8-8 10 10-8 8q-1 1-2 0l-8-8q-1-1 0-2M5 3l7 7M3 12h17M20 17q-3 4 0 4.5 3-.5 0-4.5",
    dropper: "M14 5l5 5M16 7l3-3q2-2 3 1 .4 1-.6 2L18 10M14 7 4 17l-1 4 4-1L17 10",
    line: "M7 17 17 7M3 17h4v4H3zM17 3h4v4h-4z",
    rectangle: "M3 5h18v14H3z",
    flipX: "M12 2v2m0 4v2m0 4v2m0 4v2M8 5 2 19h6zM16 5v14h6z",
    flipY: "M2 12h2m4 0h2m4 0h2m4 0h2M5 8l14-6v6zM5 16h14v6z",
    rotate: "M21 4v6h-6m6 0a9 9 0 1 0-1 7",
    canvas: "M8 4h8M4 8v8m16-8v8M8 20h8M2 2h5v5H2zM17 2h5v5h-5zM2 17h5v5H2zM17 17h5v5h-5z",
    down: "m6 9 6 6 6-6",
    undo: "m8 5-5 5 5 5M3 10h11q7 0 7 8v1",
    redo: "m16 5 5 5-5 5m5-5H10q-7 0-7 8v1",
    grid: "M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14M10 10v7m4-7v7",
    target: "M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0",
    mouse: "M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM5 10h14m-7-8v8",
    copy: "M8 8h13v13H8zM4 16H3V3h13v1",
    expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
    check: "m5 12 5 5 9-10"
  };
  return key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + paths[key] + '"/></svg>';
})();
