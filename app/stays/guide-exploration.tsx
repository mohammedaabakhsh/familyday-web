"use client";

import { useState, type ReactNode } from "react";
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
import { resortCabins as resort, stays, type Stay as Cabin } from "./stays";
import { capacity } from "./stay-summary";
import { chalet } from "./chalet-data";

export function Exploration({
  title,
  url,
  compact = false,
  description = "استكشف المرافق ثم ارجع إلى الحجز.",
}: {
  title: string;
  url: string;
  compact?: boolean;
  description?: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={compact ? "text-button" : "secondary explore-action"}>
          <Map size={compact ? 17 : 21} />
          {compact ? (
            title
          ) : (
            <>
              <span>{title}</span>
              <ChevronLeft size={19} />
            </>
          )}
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
        <DialogDescription className="sr-only">{description}</DialogDescription>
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
  if (c.id === 3) features.push("صالة واسعة");
  if (c.id === 9) features.push("أكبر أكواخ المنتجع");
  if (c.combinedNote)
    features.push(c.id === 3 ? "باب داخلي للربط مع كوخ رويال" : "باب داخلي للربط مع الكوخ الكلاسيكي");
  return lines(features);
}

const lines = (items: string[]) =>
  items.length
    ? items.map((item) => (
        <span className="compare-line" key={item}>
          {item}
        </span>
      ))
    : "—";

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
          {reference.map.locations.map((p) => {
            const cabin = resort.find((c) => c.id === p.cabinId);
            if (!cabin) return null;
            return (
              <button
                type="button"
                key={p.cabinId}
                className={selected === p.cabinId ? "selected" : ""}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                onClick={() => setSelected(p.cabinId)}
                aria-label={cabin.name}
                aria-pressed={selected === p.cabinId}
              >
                {cabin.name.replace(/^(بيت |البيت |الكوخ |كوخ )/, "")}
              </button>
            );
          })}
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

function ComparisonTable({
  units,
  rows,
}: {
  units: Cabin[];
  rows: { title: string; read: (c: Cabin) => ReactNode }[];
}) {
  return (
    <table className="guide-pricing-table comparison-table">
      <colgroup>
        <col className="comparison-label-col" />
        <col />
        <col />
      </colgroup>
      <thead>
        <tr>
          <th scope="col">المواصفات</th>
          {units.map((c) => (
            <th scope="col" key={c.id}>
              {c.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.title}>
            <th scope="row">{row.title}</th>
            {units.map((c) => (
              <td key={c.id}>{row.read(c)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function CabinComparison() {
  const [ids, setIds] = useState<number[]>([
    resort[0].id,
    resort.find((c) => c.name.includes("الهرمي"))?.id ?? resort[1].id,
  ]);
  const selectedCabins = ids.map((id) => resort.find((c) => c.id === id)!);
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
        <ComparisonTable
          units={selectedCabins}
          rows={[
            {
              title: "سعة الضيوف",
              read: (c) => capacity(c.capacity),
            },
            { title: "لمن يناسب", read: (c) => c.suitable.replace(/^مناسب\s+/, "") },
            { title: "غرف النوم", read: (c) => (c.rooms === 1 ? "غرفة واحدة" : "غرفتان") },
            {
              title: "الأسرّة",
              read: (c) => (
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
              read: (c) =>
                c.indoor.some((t) => t.includes("مدمجة"))
                  ? "مدمجة مع غرفة النوم"
                  : c.indoor.some((t) => t.includes("صالة داخلية"))
                    ? "متوفرة"
                    : "غير متوفرة",
            },
            {
              title: "طاولة الطعام",
              read: (c) => (c.indoor.some((t) => t.includes("طاولة طعام")) ? "متوفرة" : "غير متوفرة"),
            },
            { title: "الحمامات", read: (c) => (c.bathrooms === 1 ? "حمام واحد" : "حمامان") },
            { title: "المسبح", read: poolComparison },
            { title: "مميزات خاصة", read: compareSpecials },
          ]}
        />
      </DialogContent>
    </Dialog>
  );
}

const staySections = stays.filter((c) => c.property === "stay").sort((a, b) => a.id - b.id);
function stayPoolComparison(c: Cabin, group: "للكبار" | "للأطفال") {
  const pool = c.outdoor.find((item) => item.startsWith(`مسبح خاص ${group}`));
  if (!pool) return "غير متوفر";

  const [, size, depth] = pool.match(/بمقاس (.+?) م وعمق (.+?)[.]?$/) ?? [];
  if (!size || !depth) return pool;
  return (
    <>
      <span className="compare-line">
        <bdi dir="ltr">{size}</bdi> م
      </span>
      <span className="compare-line">
        العمق {depth.replace(/(من .*|\d+ سم)$/, (value) => value.replaceAll(" ", "\u00a0"))}
      </span>
    </>
  );
}
export function StayComparison() {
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
        <DialogTitle>مقارنة القسمين</DialogTitle>
        <DialogDescription className="sr-only">قارن بين القسم الأول والثاني</DialogDescription>
        <ComparisonTable
          units={staySections}
          rows={[
            { title: "السعة", read: (c) => `حتى ${c.capacity} ضيفًا` },
            { title: "غرف النوم", read: (c) => (c.rooms === 1 ? "غرفة واحدة" : "غرفتان") },
            {
              title: "الأسرّة",
              read: (c) => lines(c.indoor.filter((t) => t.includes("سرير") || t.includes("أسرّة"))),
            },
            {
              title: "الحمامات",
              read: (c) => lines([...c.indoor, ...c.outdoor].filter((t) => /حمام|دورة مياه/.test(t))),
            },
            { title: "مسبح الكبار", read: (c) => stayPoolComparison(c, "للكبار") },
            { title: "مسبح الأطفال", read: (c) => stayPoolComparison(c, "للأطفال") },
            {
              title: "المنطقة الخارجية",
              read: (c) => lines(c.outdoor.filter((t) => !t.startsWith("مسبح ") && !t.includes("حمام"))),
            },
            {
              title: "الخدمات الخاصة",
              read: (c) => lines(c.availableServices ?? []),
            },
          ]}
        />
      </DialogContent>
    </Dialog>
  );
}
export function ChaletMap() {
  if (!chalet.tourUrl) return null;
  return (
    <Exploration
      compact
      title="خريطة الشاليه"
      url={chalet.tourUrl}
      description="استكشف توزيع مرافق الشاليه"
    />
  );
}
