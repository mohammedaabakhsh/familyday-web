import { ArrowUpRight } from "lucide-react";

export function GuestServicesLink({ className }: { className: string }) {
  return (
    <a
      className={className}
      href="https://familydaystay.com/guest-services/"
      target="_blank"
      rel="noopener noreferrer"
      title="يفتح في تبويب جديد"
    >
      استعرض خدمات الإقامة
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}
