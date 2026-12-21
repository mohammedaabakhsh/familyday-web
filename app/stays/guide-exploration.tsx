"use client";

import { useState } from "react";
import { ChevronLeft, Map, X } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import reference from "./guide-reference.json";
import { resortCabins as resort } from "./stays";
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
