import { useEffect, useState } from "react";
import { Check, Share2, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import type { ReviewInput } from "./booking/review-model";
import { reviewShareText } from "./booking/review-share";
import { useOfferAvailability } from "./offers/offer-availability";
import { offerShare } from "./offers/offer-share";
import { selectionName } from "./stays/stays";
import { publicLink, shareOrCopy, type ShareData } from "./share";

type ShareTarget =
  | { kind: "cabin"; id: string }
  | { kind: "offer"; id: string }
  | { kind: "review"; input: ReviewInput };

const labels = {
  cabin: { action: "مشاركة الإقامة", copied: "تم نسخ الرابط" },
  offer: { action: "مشاركة العرض", copied: "تم نسخ العرض" },
  review: { action: "مشاركة ملخص الحجز", copied: "تم نسخ ملخص الحجز" },
};

export function PageShare(target: ShareTarget) {
  const availability = useOfferAvailability();
  const offer = target.kind === "offer" ? offerShare(target.id, availability) : null;
  const label = labels[target.kind];
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState<string | null>(null);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (target.kind === "offer" && !offer) return null;

  async function share() {
    const data = pageMessage(target, offer);
    if (!data) return;
    const content = data.text ? data.text + "\n\n" + data.url : data.url;
    const result = await shareOrCopy(data, content);
    if (result === "copied") setCopied(true);
    if (result === "manual") setManual(content);
  }

  return (
    <>
      <button
        type="button"
        className="icon-button"
        aria-label={copied ? label.copied : label.action}
        title={label.action}
        onClick={share}
      >
        {copied ? <Check size={21} /> : <Share2 size={21} />}
      </button>
      <span className="sr-only" role="status">
        {copied && label.copied}
      </span>
      <Dialog
        open={manual !== null}
        onOpenChange={(open) => {
          if (!open) setManual(null);
        }}
      >
        <DialogContent className="fd-dialog" showCloseButton={false} dir="rtl">
          <DialogClose asChild>
            <button className="dialog-close icon-button" aria-label="إغلاق">
              <X size={23} />
            </button>
          </DialogClose>
          <DialogTitle>{label.action}</DialogTitle>
          <DialogDescription>انسخ النص لمشاركته في التطبيق الذي تفضّله.</DialogDescription>
          <textarea
            className="w-full min-w-0 rounded-lg border p-3 text-base"
            dir="auto"
            readOnly
            rows={target.kind === "cabin" ? 3 : 7}
            aria-label="نص المشاركة"
            value={manual ?? ""}
            onFocus={(event) => event.currentTarget.select()}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

// Prepare the message synchronously on tap to preserve iOS user activation.
function pageMessage(target: ShareTarget, offer: ReturnType<typeof offerShare>): ShareData | null {
  switch (target.kind) {
    case "cabin":
      return { title: selectionName(target.id), url: publicLink("cabin", target.id) };
    case "offer":
      return offer && { ...offer, url: publicLink("offers", target.id) };
    case "review": {
      const text = reviewShareText(target.input);
      return text
        ? { title: "ملخص الحجز · يوم العائلة", text, url: publicLink("cabin", target.input.selectedKey) }
        : null;
    }
  }
}
