"use client";

import { useState, type ReactNode } from "react";
import { Rows3, X } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { resortCabins as resort, staySections, type Stay as Cabin } from "./stays";
import { capacity, stayHighlights } from "./stay-summary";

function ComparisonDialog({
  title,
  description,
  hideDescription,
  children,
}: {
  title: string;
  description: string;
  hideDescription?: boolean;
  children: ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="text-button" type="button">
          <Rows3 size={17} />
          {title}
        </button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="fd-dialog guide-comparison-dialog" showCloseButton={false}>
        <DialogClose asChild>
          <button className="dialog-close icon-button" aria-label="إغلاق">
            <X size={23} />
          </button>
        </DialogClose>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className={hideDescription ? "sr-only" : undefined}>
          {description}
        </DialogDescription>
        {children}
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
  for (const { label, comparison } of stayHighlights[c.id]) {
    if (comparison) features.push(comparison === true ? label : comparison);
  }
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
    <ComparisonDialog title="مقارنة الأكواخ" description="اختر كوخين للمقارنة.">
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
    </ComparisonDialog>
  );
}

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
    <ComparisonDialog title="مقارنة القسمين" description="قارن بين القسم الأول والثاني" hideDescription>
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
    </ComparisonDialog>
  );
}
