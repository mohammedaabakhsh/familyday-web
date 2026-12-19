"use client";

import { useState } from "react";
import { ChevronLeft, Map, Rows3, X } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import reference from "./guide-reference.json";
import cabins from "./cabins.json";
import { chalet } from "./chalet-data";

export function Exploration({
  title,
  url,
  secondary = false,
}: {
  title: string;
  url: string;
  secondary?: boolean;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={secondary ? "secondary explore-action" : "primary explore-action"}>
          <Map size={21} />
          <span>{title}</span>
          <ChevronLeft size={19} />
        </button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        dir="rtl"
        className="exploration-dialog"
        style={{ maxWidth: "100vw" }}
      >
        <header className="exploration-header">
          <DialogTitle>{title}</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="exploration-close">
              رجوع
            </button>
          </DialogClose>
        </header>
        <DialogDescription className="sr-only">استكشف المرافق ثم ارجع إلى الحجز.</DialogDescription>
        <iframe
          title={title}
          src={url}
          sandbox="allow-scripts allow-same-origin"
          allow="fullscreen; xr-spatial-tracking"
          className="exploration-frame"
        />
      </DialogContent>
    </Dialog>
  );
}

const resort = cabins.filter((c) => c.property === "resort");
type Cabin = (typeof resort)[number];
function poolComparison(c: Cabin) {
  const pool = c.outdoor.find((t) => t.includes("مسبح خاص")) ?? "";
  const dimensions = pool.match(/(\d+\s*×\s*\d+)\s*م/);
  const depth = pool.match(/عمق\s*(\d+)\s*سم/);
  return (
    <>
      <span className="compare-line">
        {dimensions ? (
          <>
            <bdi dir="ltr">{dimensions[1]}</bdi> م
          </>
        ) : (
          "مسبح خاص"
        )}
      </span>
      {depth && <span className="compare-line">عمق {depth[1]} سم</span>}
    </>
  );
}
function compareSpecials(c: Cabin) {
  const pool = c.outdoor.find((t) => t.includes("مسبح خاص")) ?? "";
  const features = [...c.indoor, ...c.outdoor].filter(
    (t) => !t.includes("مسبح خاص") && /بانيو|جاكوزي|سرير تشميس داخل/.test(t),
  );
  if (pool.includes("جاكوزي")) features.push("جاكوزي داخل المسبح");
  if (c.combinedNote)
    features.push(c.id === 3 ? "باب داخلي للربط مع كوخ رويال" : "باب داخلي للربط مع الكوخ الكلاسيكي");
  return features.length
    ? features.map((t) => (
        <span key={t} className="compare-line">
          {t}
        </span>
      ))
    : "—";
}
export function CabinMap({ onSelect }: { onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const unit = resort.find((c) => c.id === selected);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="text-button">
          <Map size={17} />
          خريطة المنتجع
        </button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="fd-dialog guide-map-dialog" showCloseButton={false}>
        <DialogClose asChild>
          <button className="dialog-close icon-button" aria-label="إغلاق">
            <X size={23} />
          </button>
        </DialogClose>
        <DialogTitle>خريطة المنتجع</DialogTitle>
        <DialogDescription>اختر الكوخ من الخريطة لاستعراض تفاصيله.</DialogDescription>
        <div className="guide-map">
          <img src={reference.map.image} alt="خريطة منتجع يوم العائلة من الأعلى" />
          {reference.map.locations
            .filter((p) => p.cabinId !== 11)
            .map((p) => (
              <button
                type="button"
                key={p.cabinId}
                className={selected === p.cabinId ? "selected" : ""}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                onClick={() => setSelected(p.cabinId)}
                aria-label={resort.find((c) => c.id === p.cabinId)?.name}
                aria-pressed={selected === p.cabinId}
              >
                {resort.find((c) => c.id === p.cabinId)?.name.replace(/^(بيت |البيت |الكوخ |كوخ )/, "")}
              </button>
            ))}
        </div>
        {unit && (
          <div className="map-selected">
            <img src={unit.images[0]} alt="" />
            <div>
              <strong>{unit.name}</strong>
              <small>
                {unit.rooms === 1 ? "غرفة واحدة" : "غرفتان"} ·{" "}
                {unit.capacity === 2 ? "ضيفان" : `${unit.capacity} ضيوف`}
              </small>
            </div>
            <button
              className="primary"
              onClick={() => {
                setOpen(false);
                onSelect(String(unit.id));
              }}
            >
              التفاصيل
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function CabinComparison() {
  const [ids, setIds] = useState<number[]>([
    resort[0].id,
    resort.find((c) => c.name.includes("الهرمي"))?.id ?? resort[1].id,
  ]);
  const rows = ids.map((id) => resort.find((c) => c.id === id)!);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="text-button" type="button">
          <Rows3 size={17} />
          مقارنة الأكواخ
        </button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="fd-dialog guide-comparison-dialog" showCloseButton={false}>
        <DialogClose asChild>
          <button className="dialog-close icon-button" aria-label="إغلاق">
            <X size={23} />
          </button>
        </DialogClose>
        <DialogTitle>مقارنة الأكواخ</DialogTitle>
        <DialogDescription>اختر كوخين للمقارنة.</DialogDescription>
        <div className="comparison-selects">
          {ids.map((id, i) => (
            <select
              aria-label={`الكوخ ${i + 1}`}
              key={i}
              value={id}
              onChange={(e) =>
                setIds((old) => old.map((v, index) => (index === i ? Number(e.target.value) : v)))
              }
            >
              {resort.map((c) => (
                <option key={c.id} value={c.id} disabled={ids[1 - i] === c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          ))}
        </div>
        <table className="guide-pricing-table comparison-table">
          <colgroup>
            <col className="comparison-label-col" />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">المواصفات</th>
              {rows.map((c) => (
                <th scope="col" key={c.id}>
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              {
                title: "سعة الضيوف",
                read: (c: Cabin) =>
                  c.capacity === 2 ? "حتى ضيفين" : `حتى ${c.capacity} ${c.capacity <= 10 ? "ضيوف" : "ضيفًا"}`,
              },
              { title: "لمن يناسب", read: (c: Cabin) => c.suitable.replace(/^مناسب\s+/, "") },
              { title: "غرف النوم", read: (c: Cabin) => (c.rooms === 1 ? "غرفة واحدة" : "غرفتان") },
              {
                title: "الأسرّة",
                read: (c: Cabin) => (
                  <>
                    <span className="compare-line">سرير مزدوج</span>
                    {c.indoor.some((t) => t.includes("سريرين مفردين")) && (
                      <span className="compare-line">سريران مفردان</span>
                    )}
                  </>
                ),
              },
              {
                title: "الصالة الداخلية",
                read: (c: Cabin) =>
                  c.indoor.some((t) => t.includes("مدمجة"))
                    ? "مدمجة مع غرفة النوم"
                    : c.indoor.some((t) => t.includes("صالة داخلية"))
                      ? "متوفرة"
                      : "غير متوفرة",
              },
              {
                title: "طاولة الطعام",
                read: (c: Cabin) =>
                  c.indoor.some((t) => t.includes("طاولة طعام")) ? "متوفرة" : "غير متوفرة",
              },
              { title: "الحمامات", read: (c: Cabin) => (c.bathrooms === 1 ? "حمام واحد" : "حمامان") },
              { title: "المسبح", read: poolComparison },
              { title: "مميزات خاصة", read: compareSpecials },
            ].map((row) => (
              <tr key={row.title}>
                <th scope="row">{row.title}</th>
                {rows.map((c) => (
                  <td key={c.id}>{row.read(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </DialogContent>
    </Dialog>
  );
}

const staySections = cabins.filter((c) => c.property === "stay").sort((a, b) => a.id - b.id);
function stayPoolComparison(c: Cabin) {
  return [c.pool, ...(c.poolNotes ?? [])].map(
    (item) =>
      item && (
        <span className="compare-line" key={item}>
          {item.split(/(\d+ × \d+ م|\d+ إلى \d+ م|\d+ سم)/).map((part, index) => {
            if (index % 2 === 0) return part;
            const size = part.match(/^(\d+ × \d+) م$/);
            return (
              <span key={index} style={{ whiteSpace: "nowrap" }}>
                {size ? (
                  <>
                    <bdi dir="ltr">{size[1]}</bdi> م
                  </>
                ) : (
                  part
                )}
              </span>
            );
          })}
        </span>
      ),
  );
}
export function StayComparison() {
  const lines = (items: string[]) =>
    items.length
      ? items.map((item) => (
          <span className="compare-line" key={item}>
            {item}
          </span>
        ))
      : "—";
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="text-button" type="button">
          <Rows3 size={17} />
          مقارنة القسمين
        </button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="fd-dialog guide-comparison-dialog" showCloseButton={false}>
        <DialogClose asChild>
          <button className="dialog-close icon-button" aria-label="إغلاق">
            <X size={23} />
          </button>
        </DialogClose>
        <DialogTitle>مقارنة القسمين للاستراحة</DialogTitle>
        <DialogDescription>قارن بين القسم الأول والثاني</DialogDescription>
        <table className="guide-pricing-table comparison-table">
          <colgroup>
            <col className="comparison-label-col" />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">المواصفات</th>
              {staySections.map((c) => (
                <th scope="col" key={c.id}>
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { title: "السعة", read: (c: Cabin) => `حتى ${c.capacity} ضيفًا` },
              { title: "غرف النوم", read: (c: Cabin) => (c.rooms === 1 ? "غرفة واحدة" : "غرفتان") },
              {
                title: "الأسرّة",
                read: (c: Cabin) => lines(c.indoor.filter((t) => t.includes("سرير") || t.includes("أسرّة"))),
              },
              {
                title: "الحمامات",
                read: (c: Cabin) =>
                  lines([...c.indoor, ...c.outdoor].filter((t) => /حمام|دورة مياه/.test(t))),
              },
              { title: "المسابح", read: stayPoolComparison },
              {
                title: "المنطقة الخارجية",
                read: (c: Cabin) =>
                  lines(c.outdoor.filter((t) => !t.startsWith("مسبح ") && !t.includes("حمام"))),
              },
              {
                title: "الخدمات الخاصة",
                read: (c: Cabin) =>
                  lines(
                    (c.availableServices ?? []).filter((t) => !t.title.includes("الفحم")).map((t) => t.title),
                  ),
              },
            ].map((row) => (
              <tr key={row.title}>
                <th scope="row">{row.title}</th>
                {staySections.map((c) => (
                  <td key={c.id}>{row.read(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </DialogContent>
    </Dialog>
  );
}
export function ChaletMap() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="text-button">
          <Map size={17} />
          خريطة الشاليه
        </button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        dir="rtl"
        className="exploration-dialog"
        style={{ maxWidth: "100vw" }}
      >
        <header className="exploration-header">
          <DialogTitle>خريطة الشاليه</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="exploration-close">
              رجوع
            </button>
          </DialogClose>
        </header>
        <DialogDescription className="sr-only">استكشف توزيع مرافق الشاليه</DialogDescription>
        <iframe
          title="خريطة الشاليه"
          src={chalet.tourUrl}
          sandbox="allow-scripts allow-same-origin"
          allow="fullscreen; xr-spatial-tracking"
          className="exploration-frame"
        />
      </DialogContent>
    </Dialog>
  );
}
