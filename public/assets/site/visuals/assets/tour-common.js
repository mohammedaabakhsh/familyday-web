// Room cards are shared by the illustrated resort tours.
(function () {
  "use strict";
  const kind = document.body.dataset.tour;
  const tour = resortTours[kind];
  const requested = new URLSearchParams(location.search).get("cabin");
  const image = Object.prototype.hasOwnProperty.call(tour.images, requested)
    ? tour.images[requested]
    : Object.values(tour.images)[0];
  const parts = tour.parts;
  const dome = kind === "dome";
  const cards = {
    bedroom: [{ value: "سرير مزدوج", icon: "bed" }],
    twin: [{ value: "سريران مفردان", icon: "bed" }],
    living: [
      { value: "تلفزيون ذكي", icon: "tv" },
      { value: "سماعات داخلية (ساوند بار)", icon: "speaker" },
      { value: "واي فاي مجاني", icon: "wifi" },
    ],
    bathroom: [{ value: "حمام خاص داخل غرفة النوم الرئيسية", icon: "shower" }],
    kitchen: [
      { value: "موقد كهربائي", icon: "hob" },
      { value: "ميكروويف", icon: "microwave" },
      { value: "ثلاجة", icon: "fridge" },
      { value: "غلاية", icon: "kettle" },
      { value: "ماكينة قهوة", icon: "coffee" },
      { value: "أدوات مطبخ أساسية", icon: "utensils" },
      { value: "ميني بار", icon: "minibar" },
    ],
    outdoor: [
      { value: dome ? "جلسة خارجية" : "جلسات خارجية", icon: "outdoor" },
      { value: "شواية", icon: "outdoor" },
      { value: "دش خارجي", icon: "shower" },
    ],
    pool: [
      { label: "المقاس", value: tour.poolSize ?? "7 × 4 م", icon: "size" },
      { label: "العمق", value: "140 سم", icon: "water" },
    ],
  };
  if (tour.sharedBathroom) cards.bathroom.push({ value: "حمام مشترك", icon: "shower" });
  if (dome) {
    cards.pool.push(
      { value: "جاكوزي داخل المسبح", icon: "tub" },
      { value: "سرير تشميس داخل المسبح", icon: "chair" },
    );
  } else {
    cards.kitchen.unshift({ value: "طاولة الطعام", icon: "dining" });
  }
  cards.pool.push({ value: "كراسي تشميس", icon: "chair" });
  if (tour.tub) cards.tub = [{ value: tour.tub, icon: "tub" }];
  const { icon, esc } = FD_TOUR_MARKUP;
  function cardValue(value) {
    if (value === "سماعات داخلية (ساوند بار)")
      return '<span class="dt-soundbar-line">سماعات داخلية</span><span class="dt-soundbar-line">(ساوند بار)</span>';
    if (value === "حمام خاص داخل غرفة النوم الرئيسية")
      return '<span class="dt-soundbar-line">حمام خاص</span><span class="dt-soundbar-line">داخل غرفة النوم الرئيسية</span>';
    return FD_MEASUREMENTS.formatEscaped(esc(value));
  }

  function markup(parts, topOrder, bottomOrder, image, loading, linkedCabins) {
    var labelButton = function (p) {
      var slot = p.slot;
      return (
        '<button type="button" class="dt-label dt-label--' +
        p.id +
        '" ' +
        (slot
          ? 'style="--tour-column:' +
            slot.column +
            ";--tour-row:" +
            slot.row +
            ";--tour-span:" +
            (slot.span || 1) +
            '" data-layout-edge="' +
            slot.edge +
            '" '
          : "") +
        'data-part="' +
        p.id +
        '" aria-controls="dt-details"></button>'
      );
    };
    var topParts = topOrder.map(function (id) {
      return parts.find(function (p) {
        return p.id === id;
      });
    });
    var bottomParts = bottomOrder.map(function (id) {
      return parts.find(function (p) {
        return p.id === id;
      });
    });
    return (
      '<div class="dt-stage"><div class="dt-labels dt-labels--top">' +
      topParts.map(labelButton).join("") +
      '</div><div class="dt-image-space"><img class="dt-image" src="' +
      esc(image) +
      '" width="1536" height="1024" loading="' +
      loading +
      '" decoding="async" alt=""></div><div class="dt-labels dt-labels--bottom">' +
      bottomParts.map(labelButton).join("") +
      '</div><svg class="dt-lines" aria-hidden="true">' +
      parts
        .map(function (p) {
          return '<path data-line="' + p.id + '"/>';
        })
        .join("") +
      "</svg>" +
      parts
        .map(function (p) {
          return (
            '<button type="button" class="dt-point" data-part="' +
            p.id +
            '" tabindex="-1" aria-controls="dt-details"><span></span></button>'
          );
        })
        .join("") +
      '</div><div id="dt-details" class="dt-details" role="region" aria-live="polite" aria-atomic="true"></div>' +
      (linkedCabins
        ? '<footer class="dt-tour-footer"><p class="dt-connection-note">يمكن ربط الكلاسيكي ورويال عبر باب داخلي بسعة تصل إلى ' +
          (resortTours.classic.guests + resortTours.royal.guests) +
          ' ضيفًا.</p><p class="dt-occupancy"></p></footer>'
        : '<p class="dt-occupancy"></p>')
    );
  }
  function renderDetails(root, cards, title) {
    var details = root.querySelector(".dt-details"),
      scrollable = cards.length > 3;
    var body =
      '<div class="dt-cards' +
      (scrollable ? " is-scrollable" : "") +
      '">' +
      cards
        .map(function (card) {
          return card.icon === "minibar"
            ? '<div class="dt-card dt-card--minibar"><div><strong>' +
                esc(card.value) +
                '</strong><span class="dt-minibar-line">مشروبات وسناكس</span><span class="dt-minibar-line">برسوم إضافية</span></div></div>'
            : '<div class="dt-card">' +
                icon(card.icon) +
                "<div>" +
                (card.label ? "<span>" + esc(card.label) + "</span>" : "") +
                "<strong>" +
                cardValue(card.value) +
                "</strong></div></div>";
        })
        .join("") +
      "</div>";
    details.innerHTML =
      body +
      (scrollable
        ? '<div class="dt-spec-navigation" role="group" aria-label="التنقل بين المواصفات" hidden><button type="button" data-spec-direction="previous" aria-label="المواصفات السابقة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><span class="dt-spec-hint">اسحب لعرض المزيد</span><button type="button" data-spec-direction="next" aria-label="المواصفات التالية"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button></div>'
        : "");
    details.insertAdjacentHTML("afterbegin", '<h2 class="dt-selected-title">' + esc(title) + "</h2>");
    if (scrollable) {
      var strip = details.querySelector(".dt-cards");
      strip.addEventListener(
        "scroll",
        function () {
          updateSpecNavigation(details);
        },
        { passive: true },
      );
      details.querySelectorAll("[data-spec-direction]").forEach(function (button) {
        button.addEventListener("click", function () {
          var direction = getComputedStyle(strip).direction === "rtl" ? -1 : 1;
          var forward = button.dataset.specDirection === "next" ? 1 : -1;
          var card = strip.querySelector(".dt-card");
          var step =
            card.getBoundingClientRect().width + (parseFloat(getComputedStyle(strip).columnGap) || 0);
          FD_RESORT_SCROLL(strip, direction, forward * step, function () {
            updateSpecNavigation(details);
          });
        });
      });
      requestAnimationFrame(function () {
        updateSpecNavigation(details);
      });
    }
  }
  function updateSpecNavigation(details) {
    var navigation = details.querySelector(".dt-spec-navigation");
    if (!navigation) return;
    var strip = details.querySelector(".dt-cards"),
      max = strip.scrollWidth - strip.clientWidth;
    navigation.hidden = max <= 1;
    var position = Math.abs(strip.scrollLeft);
    navigation.querySelector('[data-spec-direction="previous"]').disabled = position <= 1;
    navigation.querySelector('[data-spec-direction="next"]').disabled = position >= max - 1;
  }
  window.addEventListener(
    "resize",
    function () {
      requestAnimationFrame(function () {
        document.querySelectorAll(".dt-details").forEach(updateSpecNavigation);
      });
    },
    { passive: true },
  );

  const root = document.querySelector(".dt-tour");
  const { top, bottom } = FD_RESORT_TOUR_LAYOUT(parts, tour.rows);
  root.innerHTML = markup(parts, top, bottom, image, tour.eager ? "eager" : "lazy", tour.linked);
  const photo = root.querySelector(".dt-image");
  photo.alt = tour.alt;
  const stage = root.querySelector(".dt-stage");
  FD_IMAGE_FEEDBACK.watch(photo, stage);
  const guests =
    tour.guests === 2 ? "حتى ضيفين" : "حتى " + tour.guests + (tour.guests <= 10 ? " ضيوف" : " ضيفًا");
  root.querySelector(".dt-occupancy").textContent = tour.suitable + " · " + guests;
  for (const group of root.querySelectorAll(".dt-labels"))
    group.setAttribute("aria-label", "اختر المرفق لعرض تفاصيله");
  for (const part of parts) {
    root.querySelector('.dt-label[data-part="' + part.id + '"]').textContent = part.ar;
    root.querySelector('.dt-point[data-part="' + part.id + '"]').setAttribute("aria-label", part.ar);
  }

  let frame;
  function draw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => FD_RESORT_DRAW_LINES(root, parts));
  }
  function select(id) {
    const active = parts.find((p) => p.id === id);
    for (const label of root.querySelectorAll(".dt-label"))
      label.setAttribute("aria-pressed", String(label.dataset.part === id));
    for (const point of root.querySelectorAll(".dt-point"))
      point.classList.toggle("is-selected", point.dataset.part === id);
    for (const line of root.querySelectorAll("[data-line]"))
      line.classList.toggle("is-selected", line.dataset.line === id);
    renderDetails(root, cards[id], active.ar);
    draw();
  }
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-part]");
    if (button) select(button.dataset.part);
  });
  photo.addEventListener("load", draw);
  new ResizeObserver(draw).observe(root);
  window.addEventListener("resize", draw, { passive: true });
  document.fonts.ready.then(draw);
  select("bedroom");
})();
