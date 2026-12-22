import { Phone } from "lucide-react";

export function whatsappLink(phone: string, message?: string) {
  const url = `https://wa.me/${phone.replace(/\D/g, "")}`;
  return message ? url + "?text=" + encodeURIComponent(message) : url;
}

export function PhoneLinks({ phone, showDetails = false }: { phone: string; showDetails?: boolean }) {
  return (
    <>
      <a
        href={whatsappLink(phone)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={showDetails ? undefined : "واتساب"}
      >
        <span className="contact-icon contact-whatsapp">
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M20.8 11.8a8.8 8.8 0 0 1-13 7.8l-4.5 1.2 1.2-4.3a8.8 8.8 0 1 1 16.3-4.7Z" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 7.5c-.9.3-1 1.2-.7 2.2 1 3.1 3.4 5.6 6.5 6.5.9.3 2 .1 2.4-.8l.4-1.1-2.6-1.4-.9 1.1c-1.7-.8-2.6-1.7-3.4-3.4l1-1-1.4-2.5Z"
            />
          </svg>
        </span>
        {showDetails && (
          <>
            <strong>واتساب</strong>
            <small>تواصل معنا عبر واتساب</small>
          </>
        )}
      </a>
      <a href={`tel:${phone}`} aria-label={showDetails ? undefined : "اتصال"}>
        <span className="contact-icon">
          <Phone size={22} aria-hidden="true" />
        </span>
        {showDetails && (
          <>
            <strong>اتصل بنا</strong>
            <small>فريقنا هنا لمساعدتك</small>
          </>
        )}
      </a>
    </>
  );
}

export function SocialLinks() {
  return (
    <>
      <a
        className="contact-icon contact-instagram"
        href="https://instagram.com/FAMILYDAYRESORT"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="إنستغرام"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2.6" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="17.5" cy="6.8" r="1.3" fill="currentColor" />
        </svg>
      </a>
      <a
        className="contact-icon contact-snapchat"
        href="https://www.snapchat.com/add/familyday.ksa"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="سناب شات"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path
            d="M12 2.4c-3 0-5 2.2-5 5.3v2.2c-.5.5-1.5.3-2.1.4-.9.1-.9 1-.1 1.4 1 .6 1.7 1 1.7 1.7-.3 1.5-1.7 2.5-3.3 3.2-.7.4-.6 1.1.2 1.3l2.1.4.6 1.2c1.1-.2 2.1-.1 3 .5.9.6 1.8 1.2 2.9 1.2s2-.6 2.9-1.2c.9-.6 1.9-.7 3-.5l.6-1.2 2.1-.4c.8-.2.9-.9.2-1.3-1.6-.7-3-1.7-3.3-3.2 0-.7.7-1.1 1.7-1.7.8-.4.8-1.3-.1-1.4-.6-.1-1.6.1-2.1-.4V7.7c0-3.1-2-5.3-5-5.3Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    </>
  );
}
