"use client";

import {
  Armchair,
  Car,
  Check,
  ChefHat,
  ChevronLeft,
  Clock3,
  Home,
  Info,
  ShieldCheck,
  Speaker,
  Tv,
  Waves,
  Wifi,
} from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Exploration } from "./guide-exploration";
import reference from "./guide-reference.json";
import { stayTimes } from "../booking/booking-dates";
import { connectingDoorNote, stayNotes } from "./stay-policies";
import { sections, stayKey, type Stay as Cabin } from "./stays";
import { stayFacts, stayHighlights } from "./stay-summary";
import { chaletGroundFloor, chaletUpperFloor, chaletIndependentMajlis } from "./chalet-data";

function StayAmenities({ cabin }: { cabin: Cabin }) {
  const headingId = `cabin-${cabin.id}-amenities-heading`;
  const highlights = stayHighlights[cabin.id];
  return (
    <section className="stay-amenities" aria-labelledby={headingId}>
      <h2 id={headingId}>مميزات الإقامة</h2>
      {highlights.length > 0 && (
        <ul className="stay-highlights">
          {highlights.map(({ icon: Icon, label, detail }) => (
            <li key={label}>
              <Icon size={18} aria-hidden="true" />
              {detail ?? label}
            </li>
          ))}
        </ul>
      )}
      <ul className="stay-equipment">
        {cabin.stayFeatures.map((feature) => {
          if (feature.startsWith("غرفة سائق")) return null;
          const soundbar = feature.includes("ساوند بار");
          const Icon = feature.startsWith("واي فاي")
            ? Wifi
            : feature.startsWith("تلفزيون")
              ? Tv
              : soundbar
                ? Speaker
                : Check;
          return (
            <li key={feature}>
              <Icon size={16} />
              {soundbar ? "ساوند بار" : feature}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function FeatureList({ items, compact }: { items: string[]; compact?: boolean }) {
  return (
    <ul className={compact ? "detail-feature-list detail-feature-list-compact" : "detail-feature-list"}>
      {items.map((item) => (
        <li key={item}>
          <Check size={17} />
          <span>
            {item
              .split(
                /((?:و|ب)?عمق(?:\s+مسبح\s+(?:الكبار|الأطفال))?\s+(?:متدرج من \d+ إلى \d+ م|\d+\s+سم)|\d+\s*×\s*\d+(?:\s*م)?|\d+\s*سم)/,
              )
              .map((part, index) => {
                if (/^(?:و|ب)?عمق\s/.test(part) || /^\d+\s*سم$/.test(part)) {
                  return (
                    <span key={index} dir="rtl" style={{ display: "inline-block", whiteSpace: "nowrap" }}>
                      {part}
                    </span>
                  );
                }
                const dimensions = part.match(/^(\d+\s*×\s*\d+)\s*(م)?$/);
                if (dimensions) {
                  return (
                    <span key={index} dir="rtl" style={{ display: "inline-block", whiteSpace: "nowrap" }}>
                      <bdi dir="ltr">{dimensions[1]}</bdi>
                      {dimensions[2] && " م"}
                    </span>
                  );
                }
                return part;
              })}
          </span>
        </li>
      ))}
    </ul>
  );
}

type Props = {
  cabin: Cabin;
  onPolicy: () => void;
};

export default function CabinDetails({ cabin, onPolicy }: Props) {
  const isResort = cabin.property === "resort";
  const isChalet = cabin.property === "chalet";
  const isStayGroundFloor = cabin.property === "stay" && stayKey(cabin) === sections.first.key;
  const driverRoom = cabin.stayFeatures.find((feature) => feature.startsWith("غرفة سائق"));

  return (
    <div className="detail-body cabin-complete-details">
      <div className="cabin-title">
        <div className="cabin-summary-heading">
          <h1>{cabin.name}</h1>
          <span>{cabin.suitable}</span>
        </div>
      </div>
      <dl className="cabin-summary-facts">
        {stayFacts(cabin).map(({ icon: Icon, title, value }) => (
          <div key={title}>
            <dt>
              <Icon aria-hidden="true" />
              <span className="sr-only">{title}</span>
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {cabin.tourUrl && (
        <div className="stay-tour">
          <Exploration title={isChalet ? "جولة داخل الشاليه" : "جولة داخل الكوخ"} url={cabin.tourUrl} />
        </div>
      )}
      <StayAmenities cabin={cabin} />
      {cabin.connectingDoor && <aside className="cabin-combined-note">{connectingDoorNote}</aside>}
      <Accordion type="multiple" className="detail-accordion">
        {isChalet ? (
          <>
            <AccordionItem value="indoor">
              <AccordionTrigger>
                <span>
                  <Home size={21} />
                  داخل الشاليه
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <h4 className="chalet-floor-heading">الدور الأرضي</h4>
                <FeatureList items={chaletGroundFloor} />
                <h4 className="chalet-floor-heading">الدور العلوي</h4>
                <FeatureList items={chaletUpperFloor} />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="independent-majlis">
              <AccordionTrigger>
                <span>
                  <Armchair size={21} />
                  المجلس المستقل
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <FeatureList items={chaletIndependentMajlis} />
              </AccordionContent>
            </AccordionItem>
          </>
        ) : (
          <AccordionItem value="indoor">
            <AccordionTrigger>
              <span>
                <Home size={21} />
                {isResort ? "داخل الكوخ" : cabin.property === "stay" ? "داخل القسم" : "المنطقة الداخلية"}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <FeatureList items={cabin.indoor} />
            </AccordionContent>
          </AccordionItem>
        )}
        <AccordionItem value="outdoor">
          <AccordionTrigger>
            <span>
              <Armchair size={21} />
              {isStayGroundFloor ? "المنطقة الخارجية والمسابح" : "المنطقة الخارجية والمسبح"}
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <FeatureList items={cabin.outdoor} compact={isStayGroundFloor} />
            {cabin.outdoorNotes?.map((note) => (
              <p className="detail-note" key={note}>
                <ShieldCheck size={17} />
                {note}
              </p>
            ))}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="kitchen">
          <AccordionTrigger>
            <span>
              <ChefHat size={21} />
              تجهيزات المطبخ
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <FeatureList items={cabin.kitchen} />
            {cabin.kitchenNote && (
              <p className="detail-note">
                <Info size={17} />
                {cabin.kitchenNote}
              </p>
            )}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="information">
          <AccordionTrigger>
            <span>
              <Clock3 size={21} />
              معلومات الإقامة
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <div className="stay-times">
              <span>
                الدخول<strong>4 مساء</strong>
              </span>
              <span>
                الخروج<strong>{stayTimes.departureLabel}</strong>
              </span>
            </div>
            {driverRoom && (
              <p className="detail-note">
                <Car size={17} />
                {driverRoom}
              </p>
            )}
            {stayNotes(cabin).map((note) => (
              <p key={note} className="detail-note">
                {note.includes("مسبح") ? <Waves size={17} /> : <Info size={17} />}
                {note}
              </p>
            ))}
            <button className="policy-row" onClick={onPolicy}>
              السياسات ومعلومات الإقامة <ChevronLeft size={18} />
            </button>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      {isResort && (
        <>
          <p className="detail-note">{reference.garden.description}</p>
          <Exploration title="استكشف الحديقة المشتركة" url={reference.garden.tour} />
        </>
      )}
    </div>
  );
}
