// Position labels and draw connectors for the approved illustrations.
(function () {
  "use strict";
  const icons = {
    tv: "M3 5h18v13H3ZM8 22h8m-4-4v4",
    speaker: "M3 9h18v7H3ZM7 11v3m10-3v3M10 12h4",
    wifi: "M3 8a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 16a5 5 0 0 1 6 0M12 20h.01",
    hob: "M3 3h18v18H3ZM6 6h4v4H6Zm8 0h4v4h-4ZM6 14h4v4H6Zm8 0h4v4h-4Z",
    microwave: "M2 5h20v14H2ZM5 8h10v8H5Zm13 0h1m-1 4h1m-1 4h1M5 19v2m14-2v2",
    fridge: "M5 2h14v20H5ZM5 9h14M8 5v2m0 5v4",
    kettle: "M7 8h9l2 11H5L7 8Zm1-3h7m-4-3v3M16 9h3a3 3 0 0 1 0 6h-2M7 10 3 8l3 7M4 22h15",
    coffee: "M5 3h14v5H5ZM6 8v13h13M15 8v3M9 12h8v5H9Zm8 1h2v3h-2M4 21h16",
    utensils: "M5 3v6m-3-6v6h6V3M5 9v12M17 3c-5 0-5 9 0 9s5-9 0-9Zm0 9v9",
    dining: "M3 8h18v3H3Zm2 3v10m14-10v10M2 16h7m6 0h7",
    size: "M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M4 4l6 6m10-6-6 6M4 20l6-6m10 6-6-6",
    water: "M12 3c-2 4-6 7-6 11a6 6 0 0 0 12 0c0-4-4-7-6-11ZM9 15c0 2 1 3 3 3",
    tub: "M3 12h18l-2 7H5l-2-7ZM6 19v2m12-2v2M5 12V5a2 2 0 0 1 4 0",
    bed: "M3 20V8m18 12V8M3 16h18M3 10h18v6H3ZM6 6h5v4H6Zm7 0h5v4h-5Z",
    chair: "M4 5l6 10h11v3H7L2 7m6 11-2 3m12-3 2 3",
    shower: "M5 21V7a4 4 0 0 1 8 0M9 9h8m-7 4v1m3-1v1m3-1v1m-6 3v1m3-1v1m3-1v1",
    outdoor: "M3 10c3-9 15-9 18 0H3Zm9-6v17M8 21h8M4 14v6m0-3h4m12-3v6m0-3h-4",
  };
  icons.people =
    "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8-1a2.5 2.5 0 1 0 0-5M2 21v-3a6 6 0 0 1 12 0v3m2-8a5 5 0 0 1 6 5v3";
  icons.door = "M4 22V3h15v19M7 22V5l10-2v19M12 13h1";
  icons.window = "M3 3h18v18H3ZM12 3v18M3 12h18";
  icons.toy = "M4 9h16v11H4ZM4 9l8-6 8 6M12 3v17M4 9l8 5 8-5";
  icons.slide = "M4 21V7h6c0 10 5 14 11 14M4 10h6M4 14h6M4 18h7M7 7V3h3v4";
  icons.oven = "M4 3h16v18H4ZM4 8h16M7 11h10v7H7ZM8 5h.01M12 5h.01M16 5h.01";
  function icon(name) {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icons[name] +
      '"/></svg>'
    );
  }
  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  window.FD_TOUR_MARKUP = { icon, esc };
  window.FD_RESORT_TOUR_LAYOUT = function (parts, rows) {
    var top = [];
    rows.forEach(function (ids, index) {
      var row = ids
        .map(function (id) {
          return parts.find(function (p) {
            return p.id === id;
          });
        })
        .filter(Boolean);
      row.forEach(function (p, column) {
        p.slot = {
          column: column + 1,
          row: index + 1,
          edge: row.length === 1 ? "center" : column === 0 ? "right" : "left",
          span: row.length === 1 ? 2 : 1,
        };
        top.push(p.id);
      });
    });
    // Place any remaining indoor facilities below the configured rows.
    parts
      .filter(function (p) {
        return !["pool", "outdoor"].includes(p.id) && !top.includes(p.id);
      })
      .forEach(function (p, index) {
        p.slot = {
          column: (index % 2) + 1,
          row: rows.length + Math.floor(index / 2) + 1,
          edge: index % 2 ? "left" : "right",
        };
        top.push(p.id);
      });
    var bottom = parts
      .filter(function (p) {
        return ["pool", "outdoor"].includes(p.id);
      })
      .sort(function (a, b) {
        return b.x - a.x;
      });
    bottom.forEach(function (p, i) {
      p.slot = { column: i + 1, row: 1, edge: "bottom" };
    });
    return {
      top: top,
      bottom: bottom.map(function (p) {
        return p.id;
      }),
    };
  };
  window.FD_RESORT_DRAW_LINES = function (root, parts) {
    var stage = root.querySelector(".dt-stage"),
      image = root.querySelector(".dt-image");
    var box = stage.getBoundingClientRect(),
      im = image.getBoundingClientRect();
    if (!box.width || !im.height) return true;
    var labels = parts.map(function (p) {
      var b = root.querySelector('.dt-label[data-part="' + p.id + '"]').getBoundingClientRect();
      return { part: p, b: b };
    });
    var topLabels = labels.filter(function (label) {
      return label.part.slot.edge !== "bottom";
    });
    var lowest = Math.max.apply(
      null,
      topLabels.map(function (label) {
        return label.b.bottom;
      }),
    );
    var approach = Math.max(lowest + 5, im.top - 10) - box.top;
    root.querySelector(".dt-lines").setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    labels.forEach(function (label) {
      var p = label.part,
        b = label.b;
      var tx = im.left - box.left + im.width * p.x,
        ty = im.top - box.top + im.height * p.y;
      var sx,
        sy,
        curve,
        edge = p.slot.edge;
      if (innerWidth >= 900) {
        // Wide layouts retain their rails; choose the exit from the actual measured position.
        var middle = b.left + b.width / 2,
          imMiddle = im.left + im.width / 2;
        if (b.bottom <= im.top + 2) {
          sx = middle - box.left;
          sy = b.bottom - box.top;
          curve = "C " + sx + " " + (sy + 24) + " " + tx + " " + Math.max(0, ty - 28) + " " + tx + " " + ty;
        } else if (b.top >= im.bottom - 2) {
          sx = middle - box.left;
          sy = b.top - box.top;
          curve =
            "C " +
            sx +
            " " +
            (sy - 24) +
            " " +
            tx +
            " " +
            Math.min(box.height, ty + 24) +
            " " +
            tx +
            " " +
            ty;
        } else {
          var fromLeft = middle < imMiddle;
          sx = (fromLeft ? b.right : b.left) - box.left;
          sy = b.top + b.height / 2 - box.top;
          var bend = Math.max(2, Math.min(box.width - 2, sx + (fromLeft ? 28 : -28)));
          curve =
            "C " +
            bend +
            " " +
            sy +
            " " +
            Math.max(2, Math.min(box.width - 2, tx + (fromLeft ? -24 : 24))) +
            " " +
            ty +
            " " +
            tx +
            " " +
            ty;
        }
      } else if (edge === "bottom") {
        sx = b.left + b.width / 2 - box.left;
        sy = b.top - box.top;
        curve = "C " + sx + " " + (sy - 22) + " " + tx + " " + (ty + 24) + " " + tx + " " + ty;
      } else {
        var lower = topLabels.filter(function (other) {
          return other !== label && other.b.top > b.top + 2;
        });
        var lastInColumn = !lower.some(function (other) {
          return other.part.slot.column === p.slot.column && other.part.slot.edge !== "center";
        });
        var candidates = [b.left + b.width / 2, b.left + b.width * 0.2, b.right - b.width * 0.2];
        var clear = candidates.find(function (x) {
          return !lower.some(function (other) {
            return x > other.b.left - 3 && x < other.b.right + 3;
          });
        });
        if ((edge === "center" || lastInColumn) && clear !== undefined) {
          // Lower controls leave through their bottom edge, clearing any centered control below.
          sx = clear - box.left;
          sy = b.bottom - box.top;
          curve =
            "L " +
            sx +
            " " +
            approach +
            " C " +
            sx +
            " " +
            (approach + 20) +
            " " +
            tx +
            " " +
            (ty - 24) +
            " " +
            tx +
            " " +
            ty;
          root.querySelector('.dt-label[data-part="' + p.id + '"]').dataset.arrowExit = "bottom";
        } else {
          // Upper controls use the outside rail, never the face of another label.
          var left = edge === "left",
            lane = left ? 2 : box.width - 2;
          sx = (left ? b.left : b.right) - box.left;
          sy = b.top + b.height / 2 - box.top;
          curve =
            "Q " +
            lane +
            " " +
            sy +
            " " +
            lane +
            " " +
            (sy + 8) +
            " L " +
            lane +
            " " +
            approach +
            " C " +
            lane +
            " " +
            (approach + 20) +
            " " +
            tx +
            " " +
            (ty - 24) +
            " " +
            tx +
            " " +
            ty;
          root.querySelector('.dt-label[data-part="' + p.id + '"]').dataset.arrowExit = left
            ? "left"
            : "right";
        }
      }
      root.querySelector('[data-line="' + p.id + '"]').setAttribute("d", "M " + sx + " " + sy + " " + curve);
      var point = root.querySelector('.dt-point[data-part="' + p.id + '"]');
      point.style.left = tx + "px";
      point.style.top = ty + "px";
    });
    return true;
  };
  var animation = null;
  function stopSliding() {
    if (!animation) return;
    var state = animation;
    animation = null;
    cancelAnimationFrame(state.frame);
    state.strip.style.scrollSnapType = state.snap;
    state.strip.style.scrollBehavior = state.behavior;
    ["pointerdown", "touchstart", "wheel"].forEach(function (type) {
      state.strip.removeEventListener(type, stopSliding);
    });
    state.update();
  }
  window.FD_RESORT_SCROLL = function (strip, direction, step, update) {
    var max = Math.max(0, strip.scrollWidth - strip.clientWidth);
    var position = Math.max(0, Math.min(max, Math.abs(strip.scrollLeft)));
    var state = animation && animation.strip === strip ? animation : null;
    var target = Math.max(0, Math.min(max, (state ? state.target : position) + step));
    if (state && Math.abs(target - state.target) < 0.5) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopSliding();
      strip.scrollTo({ left: direction * target, behavior: "instant" });
      update();
      return;
    }
    if (!state) {
      stopSliding();
      state = { strip: strip, snap: strip.style.scrollSnapType, behavior: strip.style.scrollBehavior };
      ["pointerdown", "touchstart", "wheel"].forEach(function (type) {
        strip.addEventListener(type, stopSliding, { passive: true });
      });
    } else cancelAnimationFrame(state.frame);
    state.target = target;
    state.update = update;
    animation = state;
    // Suspend snapping during the slide, then restore native finger scrolling.
    strip.style.scrollSnapType = "none";
    strip.style.scrollBehavior = "auto";
    var started = performance.now(),
      duration = 280;
    function slide(now) {
      if (animation !== state) return;
      if (!strip.isConnected) {
        stopSliding();
        return;
      }
      var progress = Math.min(1, (now - started) / duration);
      var eased = progress * progress * (3 - 2 * progress);
      strip.scrollTo({ left: direction * (position + (target - position) * eased), behavior: "instant" });
      update();
      if (progress < 1) state.frame = requestAnimationFrame(slide);
      else stopSliding();
    }
    state.frame = requestAnimationFrame(slide);
  };
  window.addEventListener("resize", stopSliding, { passive: true });
})();
