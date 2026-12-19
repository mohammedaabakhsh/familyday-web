/* Owner-approved chalet illustration. Room details open in place, in one selection. */
(function () {
  "use strict";
  var specifications = PRIVATE_CHALET.specifications;
  const { icon, esc } = FD_TOUR_MARKUP;
  const television = { value: specifications.television, icon: "tv" };
  const rooms = [
    {
      key: "upper",
      name: "غرفة النوم الرئيسية",
      floor: "الدور العلوي",
      x: 36.364,
      y: 12.041,
      shape: "30.383,6.061 43.541,6.061 43.541,16.746 30.383,16.746",
      side: "top",
      cards: [
        { value: specifications.bedrooms.main.bed, icon: "bed" },
        { value: specifications.bedroomBathroom, icon: "shower" },
        television,
      ],
    },
    {
      key: "ground",
      name: "غرفة النوم الثانية",
      floor: "الدور الأرضي",
      x: 29.107,
      y: 24.641,
      shape: "24.003,19.936 34.211,19.936 34.211,29.665 22.887,29.665",
      side: "left",
      cards: [{ value: specifications.bedrooms.second.bed, icon: "bed" }],
    },
    {
      key: "living",
      name: "الصالة الداخلية",
      floor: "الدور الأرضي",
      x: 73.445,
      y: 50.478,
      shape: "61.962,38.437 80.702,38.437 86.204,61.882 63.955,61.882",
      side: "right",
      cards: [
        { value: specifications.seating.living, icon: "people" },
        { value: "إطلالة على المسبح", icon: "window" },
        { value: "باب مباشر لساحة المسبح", icon: "door" },
        television,
      ],
    },
    {
      key: "kitchen",
      name: "المطبخ",
      floor: "الدور الأرضي",
      x: 69.617,
      y: 22.568,
      shape: "59.490,14.753 76.316,14.753 79.426,26.954 59.490,26.954",
      side: "right",
      cards: specifications.kitchen.map(({ label, icon }) => ({ value: label, icon })),
    },
    {
      key: "dining",
      name: "طاولة الطعام",
      floor: "الدور الأرضي",
      x: 69.378,
      y: 33.174,
      shape: "60.447,28.469 79.904,28.469 80.622,37.959 60.447,37.959",
      side: "right",
      cards: [{ value: "تتّسع لـ" + specifications.diningCapacity + " أشخاص", icon: "dining" }],
    },
    {
      key: "play",
      name: "غرفة ألعاب الأطفال",
      floor: "الدور الأرضي",
      x: 38.836,
      y: 24.88,
      shape: "34.689,19.936 42.982,19.936 42.982,29.745 34.689,29.745",
      side: "left",
      cards: [
        { value: "ألعاب للأطفال", icon: "toy" },
        { value: "إطلالة على المسبح", icon: "window" },
      ],
    },
    {
      key: "pool",
      name: "مسبح الأطفال",
      floor: "المنطقة الخارجية",
      x: 36.603,
      y: 57.496,
      shape:
        "26.236,31.419 35.327,31.419 35.327,34.131 48.166,34.131 52.233,39.314 52.552,72.887 22.329,72.887",
      side: "left",
      cards: [
        { label: "العمق", value: specifications.pool.depthCm + " سم", icon: "water" },
        { value: specifications.pool.slide, icon: "slide" },
      ],
    },
    {
      key: "shower",
      name: "المنطقة الخارجية",
      floor: "",
      x: 19.059,
      y: 74.322,
      shape: "16.029,69.697 21.930,69.697 21.930,79.426 15.789,79.426",
      extraShapes: ["22.488,73.445 40.191,73.445 40.191,79.506 22.488,79.506"],
      side: "bottom",
      cards: [
        { value: "كرسي تشميس", icon: "chair" },
        { value: "دش خارجي", icon: "shower" },
      ],
    },
    {
      key: "majlis",
      name: "المجلس المستقل",
      floor: "المنطقة الخارجية",
      x: 78.309,
      y: 71.451,
      shape: "65.789,63.078 86.523,63.078 90.112,79.266 65.789,79.266",
      side: "bottom",
      cards: [
        { value: specifications.seating.majlis, icon: "people" },
        { value: "مدخل خاص", icon: "door" },
        { value: specifications.majlisBathroom, icon: "shower" },
        television,
      ],
    },
    {
      key: "groundBath",
      name: "الحمام",
      floor: "الدور الأرضي",
      x: 57.257,
      y: 23.046,
      shape: "53.907,16.906 58.852,16.906 58.852,28.469 53.907,28.469",
      side: "right",
      cards: [{ value: "حمام", icon: "shower" }],
    },
  ];

  var tourCopy = {
    title: "استكشف الشاليه",
    subtitle: "اختر المرفق لعرض تفاصيله",
    empty: "اختر اسم الغرفة أو المرفق من الخريطة",
    details: "مواصفات المكان المختار",
    selected: "تم عرض مواصفات ",
    image: "توزيع غرف الشاليه ومرافقه",
    error: "تعذّر تحميل الرسم. الأسماء تظل متاحة للاختيار.",
    retry: "إعادة المحاولة",
  };

  var dialog, viewport, plane, panel, lineFrame;
  var markers = [],
    polygons = [],
    leaders = [];
  var imagePath = "imgs/chalet-tour-clarity-v1.lossless.webp";
  var view = { w: 0, h: 0, imageSize: 0, imageX: 0, imageY: 0 };
  var ns = "http://www.w3.org/2000/svg";
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }
  function isMobile() {
    return window.matchMedia("(max-width:899px)").matches;
  }
  function queueLines() {
    cancelAnimationFrame(lineFrame);
    lineFrame = requestAnimationFrame(drawLeaders);
  }
  function updateText() {
    var copy = tourCopy,
      direction = "rtl";
    dialog.lang = "ar";
    dialog.querySelector("#cm-title").textContent = copy.title;
    dialog.querySelector(".cm-heading").dir = direction;
    dialog.querySelector(".cm-header").dir = direction;
    dialog.querySelector(".cm-subtitle").textContent = copy.subtitle;
    dialog.querySelector(".cm-labels").dir = direction;
    dialog.querySelector(".cm-labels").setAttribute("aria-label", copy.empty);
    viewport.setAttribute("aria-label", "توزيع الشاليه، اختر الغرفة أو المرفق لعرض تفاصيله");
    dialog.querySelector(".cm-image").alt = copy.image;
    dialog.querySelector(".cm-occupancy").textContent =
      "مناسب للعائلات · حتى " + PRIVATE_CHALET.guests + " ضيفًا";
    panel.lang = "ar";
    panel.dir = direction;
    panel.setAttribute("aria-label", copy.details);
    dialog.querySelector(".cm-error p").textContent = copy.error;
    dialog.querySelector(".cm-retry").textContent = copy.retry;
    markers.forEach(function (b, i) {
      b.textContent = rooms[i].name;
      b.setAttribute("aria-label", rooms[i].name);
      b.dir = direction;
    });
  }
  function renderDetails(room) {
    const { name, floor, cards } = room;
    panel.innerHTML =
      '<div class="cm-detail-heading' +
      (["upper", "ground"].includes(room.key) ? " cm-detail-heading--bedroom" : "") +
      '"><h3>' +
      esc(name) +
      "</h3>" +
      (floor ? "<p>" + esc(floor) + "</p>" : "") +
      "</div>" +
      '<div class="cm-cards' +
      (cards.length > 3 ? " is-scrollable" : "") +
      '">' +
      cards
        .map(function (card) {
          return (
            '<div class="cm-card">' +
            icon(card.icon) +
            "<div>" +
            (card.label ? "<span>" + esc(card.label) + "</span>" : "") +
            "<strong>" +
            (card.value === "حمام خاص داخل غرفة النوم الرئيسية"
              ? "حمام خاص<br>داخل غرفة النوم الرئيسية"
              : FD_MEASUREMENTS.formatEscaped(esc(card.value))) +
            "</strong></div></div>"
          );
        })
        .join("") +
      "</div>" +
      (cards.length > 3
        ? '<div class="cm-spec-navigation" role="group" aria-label="التنقل بين المواصفات" hidden><button type="button" data-spec-direction="previous" aria-label="المواصفات السابقة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><span>اسحب لعرض المزيد</span><button type="button" data-spec-direction="next" aria-label="المواصفات التالية"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button></div>'
        : "");
    var strip = panel.querySelector(".cm-cards");
    strip.addEventListener("scroll", updateDetailsOverflow, { passive: true });
    panel.querySelectorAll("[data-spec-direction]").forEach(function (button) {
      button.addEventListener("click", function () {
        var direction = getComputedStyle(strip).direction === "rtl" ? -1 : 1;
        var forward = button.dataset.specDirection === "next" ? 1 : -1;
        var step =
          strip.querySelector(".cm-card").getBoundingClientRect().width +
          (parseFloat(getComputedStyle(strip).columnGap) || 0);
        FD_RESORT_SCROLL(strip, direction, forward * step, updateDetailsOverflow);
      });
    });
    requestAnimationFrame(updateDetailsOverflow);
  }
  function updateDetailsOverflow() {
    if (!dialog || !dialog.open) return;
    var cards = panel.querySelector(".cm-cards"),
      navigation = panel.querySelector(".cm-spec-navigation");
    if (!cards) return;
    var max = cards.scrollWidth - cards.clientWidth;
    var overflowing = isMobile() && max > 1;
    if (navigation) {
      navigation.hidden = !overflowing;
      var position = Math.abs(cards.scrollLeft);
      navigation.querySelector('[data-spec-direction="previous"]').disabled = position <= 1;
      navigation.querySelector('[data-spec-direction="next"]').disabled = position >= max - 1;
    }
    if (overflowing) {
      cards.tabIndex = 0;
      cards.setAttribute("role", "region");
      cards.setAttribute("aria-label", "تفاصيل المرفق، اسحب لعرض المزيد");
    } else {
      cards.removeAttribute("tabindex");
      cards.removeAttribute("role");
      cards.removeAttribute("aria-label");
    }
  }

  function select(room) {
    markers.forEach(function (b, i) {
      b.setAttribute("aria-pressed", String(rooms[i] === room));
    });
    polygons.forEach(function (p) {
      p.classList.toggle("is-selected", p.dataset.room === room.key);
    });
    leaders.forEach(function (g, i) {
      g.classList.toggle("is-selected", rooms[i] === room);
    });
    renderDetails(room);
    panel.scrollTop = 0;
    updateDetailsOverflow();
    queueLines();
    dialog.querySelector(".cm-announcement").textContent = tourCopy.selected + room.name;
  }
  // Match the resort map: compact labels on four sides and persistent connectors.
  function labelRail() {
    return isMobile() ? clamp(view.w * 0.17, 54, 68) : clamp(view.w * 0.14, 94, 118);
  }
  function layoutLabels() {
    var mobile = isMobile(),
      rail = labelRail(),
      gap = mobile ? 6 : 12;
    var visibleTop = view.imageY + view.imageSize * 0.045;
    var visibleBottom = view.imageY + view.imageSize * 0.91;
    function place(key, x, y, width) {
      var button =
        markers[
          rooms.findIndex(function (room) {
            return room.key === key;
          })
        ];
      button.style.width = width + "px";
      button.style.left = x + "px";
      button.style.top = y + "px";
    }
    if (mobile) {
      // Keep labels close to the silhouette instead of the viewport edges.
      var rowWidth = Math.min(144, view.w * 0.46 - 10);
      var top = Math.max(22, visibleTop - 24),
        bottom = Math.min(view.h - 22, visibleBottom + 24);
      place("ground", view.w * 0.27, top, rowWidth);
      place("upper", view.w * 0.73, top, rowWidth);
      place("shower", view.w * 0.27, bottom, rowWidth);
      place("majlis", view.w * 0.73, bottom, rowWidth);
      ["play", "pool"].forEach(function (key, i) {
        place(key, rail / 2 + 2, view.imageY + view.imageSize * (i ? 0.57 : 0.3), rail);
      });
      ["groundBath", "kitchen", "dining", "living"].forEach(function (key, i) {
        place(
          key,
          view.w - rail / 2 - 2,
          view.imageY + view.imageSize * 0.17 + i * Math.max(42, view.imageSize * 0.13),
          rail,
        );
      });
      return;
    }
    var left = Math.max(rail / 2 + 4, view.w / 2 - view.imageSize * 0.46 - gap - rail / 2);
    var right = view.w - left,
      columnOffset = view.imageSize * 0.25;
    place("upper", view.w / 2, Math.max(24, visibleTop - 28), rail);
    ["shower", "majlis"].forEach(function (key, i) {
      place(key, view.w / 2 + (i ? 1 : -1) * columnOffset, Math.min(view.h - 24, visibleBottom + 28), rail);
    });
    [
      { keys: ["ground", "play", "pool"], x: left, start: 0.24 },
      { keys: ["groundBath", "kitchen", "dining", "living"], x: right, start: 0.12 },
    ].forEach(function (side) {
      var first = Math.max(64, view.imageY + view.imageSize * side.start);
      var step = Math.max(44, view.imageSize * 0.16);
      var last = Math.min(view.h - 66, first + step * (side.keys.length - 1));
      step = (last - first) / (side.keys.length - 1);
      side.keys.forEach(function (key, i) {
        place(key, side.x, first + i * step, rail);
      });
    });
  }
  function drawLeaders() {
    if (!dialog.open) return;
    var stage = dialog.querySelector(".cm-map-side").getBoundingClientRect(),
      vp = viewport.getBoundingClientRect();
    var svg = dialog.querySelector(".cm-leaders");
    svg.setAttribute("viewBox", "0 0 " + stage.width + " " + stage.height);
    rooms.forEach(function (room, i) {
      var g = leaders[i],
        line = g.querySelector("path"),
        dot = g.querySelector("circle");
      var x = vp.left - stage.left + view.imageX + (view.imageSize * room.x) / 100;
      var y = vp.top - stage.top + view.imageY + (view.imageSize * room.y) / 100;
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
      var rect = markers[i].getBoundingClientRect(),
        side = isMobile() && room.key === "ground" ? "top" : room.side,
        top = side === "top",
        bottom = side === "bottom",
        vertical = top || bottom;
      var sx = vertical
        ? rect.left + rect.width / 2 - stage.left
        : (side === "left" ? rect.right : rect.left) - stage.left;
      var sy = (top ? rect.bottom : bottom ? rect.top : rect.top + rect.height / 2) - stage.top;
      var bend = vertical ? Math.min(18, Math.abs(y - sy) / 3) : Math.min(24, Math.abs(x - sx) / 3);
      var direction = bottom ? -1 : 1;
      var curve = vertical
        ? "C " +
          sx +
          " " +
          (sy + direction * bend) +
          " " +
          x +
          " " +
          (y - direction * bend) +
          " " +
          x +
          " " +
          y
        : "C " +
          (sx + (side === "left" ? bend : -bend)) +
          " " +
          sy +
          " " +
          (x + (side === "left" ? -bend : bend)) +
          " " +
          y +
          " " +
          x +
          " " +
          y;
      line.setAttribute("d", "M " + sx + " " + sy + " " + curve);
    });
  }
  function measure() {
    if (!dialog.open) return;
    view.w = viewport.clientWidth;
    view.h = viewport.clientHeight;
    var mobile = isMobile(),
      rail = labelRail(),
      top = mobile ? 50 : 60,
      bottom = mobile ? 50 : 54;
    var available = Math.min((view.w - 2 * rail - 24) / 0.94, (view.h - top - bottom) / 0.865);
    view.imageSize = Math.max(
      1,
      mobile ? Math.min(view.w * 1.03, (view.h - top - bottom) / 0.865) : Math.min(740, available * 0.86),
    );
    view.imageX = view.w / 2 - view.imageSize * 0.52;
    view.imageY =
      top + Math.max(0, (view.h - top - bottom - view.imageSize * 0.865) / 2) - view.imageSize * 0.045;
    plane.style.width = view.w + "px";
    plane.style.height = view.h + "px";
    plane.querySelector(".cm-illustration").style.cssText =
      "left:" +
      view.imageX +
      "px;top:" +
      view.imageY +
      "px;width:" +
      view.imageSize +
      "px;height:" +
      view.imageSize +
      "px";
    layoutLabels();
    updateDetailsOverflow();
    queueLines();
  }
  function create() {
    dialog = document.createElement("dialog");
    dialog.id = "fd-chalet-map";
    dialog.className = "cm-dialog";
    dialog.setAttribute("aria-labelledby", "cm-title");
    dialog.innerHTML =
      '<header class="cm-header"><div class="cm-heading"><div class="cm-heading-copy"><h2 id="cm-title">استكشف الشاليه</h2><p class="cm-subtitle"></p></div></div></header>' +
      '<div class="cm-workspace"><div class="cm-map-side"><div class="cm-labels" role="group"></div><div class="cm-viewport"><span class="fd-map-loading" role="status">جارٍ تحميل الصورة</span><div class="cm-plane"><div class="cm-illustration"><img class="cm-image" width="1254" height="1254" alt="" draggable="false"><svg class="cm-regions" viewBox="0 0 100 100" aria-hidden="true"></svg></div></div><div class="cm-error" hidden><p></p><button type="button" class="cm-retry"></button></div></div><svg class="cm-leaders" aria-hidden="true"></svg></div><aside class="cm-panel"><section id="cm-details" class="cm-details" aria-live="polite" aria-atomic="true"></section><p class="cm-occupancy"></p></aside></div><p class="cm-announcement" role="status" aria-live="polite"></p>';
    document.body.appendChild(dialog);
    viewport = dialog.querySelector(".cm-viewport");
    plane = dialog.querySelector(".cm-plane");
    panel = dialog.querySelector(".cm-details");
    rooms.forEach(function (room) {
      [room.shape].concat(room.extraShapes || []).forEach(function (shape) {
        var polygon = document.createElementNS(ns, "polygon");
        polygon.setAttribute("points", shape);
        polygon.dataset.room = room.key;
        polygon.setAttribute("vector-effect", "non-scaling-stroke");
        dialog.querySelector(".cm-regions").appendChild(polygon);
        polygons.push(polygon);
      });
      var g = document.createElementNS(ns, "g"),
        path = document.createElementNS(ns, "path"),
        dot = document.createElementNS(ns, "circle");
      dot.setAttribute("r", "3.5");
      g.append(path, dot);
      dialog.querySelector(".cm-leaders").appendChild(g);
      leaders.push(g);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "cm-marker";
      b.dataset.room = room.key;
      b.setAttribute("aria-controls", "cm-details");
      b.onclick = function () {
        select(room);
      };
      dialog.querySelector(".cm-labels").appendChild(b);
      markers.push(b);
    });
    viewport.addEventListener("click", function (e) {
      var key = e.target.closest("[data-room]")?.dataset.room;
      if (key)
        select(
          rooms.find(function (r) {
            return r.key === key;
          }),
        );
    });
    dialog.addEventListener("cancel", function (e) {
      e.preventDefault();
    });
    var img = dialog.querySelector(".cm-image"),
      error = dialog.querySelector(".cm-error");
    img.onload = function () {
      error.hidden = true;
      img.hidden = false;
      viewport.setAttribute("aria-busy", "false");
      measure();
    };
    img.onerror = function () {
      error.hidden = false;
      img.hidden = true;
      viewport.setAttribute("aria-busy", "false");
    };
    function load() {
      error.hidden = true;
      viewport.setAttribute("aria-busy", "true");
      img.src = imagePath;
    }
    dialog.querySelector(".cm-retry").onclick = load;
    new ResizeObserver(measure).observe(viewport);
    updateText();
    load();
    if (document.fonts) document.fonts.ready.then(measure);
  }
  create();
  dialog.showModal();
  document.body.style.overflow = "hidden";
  select(rooms.find((room) => room.key === "pool"));
  measure();
})();
