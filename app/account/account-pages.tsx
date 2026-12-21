"use client";

import { useContext, useState } from "react";
import { storageKeys } from "../storage-keys";
import {
  Bell,
  ArrowUpLeft,
  Smartphone,
  Trees,
  CalendarDays,
  ChevronLeft,
  CircleHelp,
  Gift,
  Heart,
  Info,
  UserRound,
  Phone,
  Star,
  MapPin,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PhoneLinks, SocialLinks } from "../contact-links";
import { LoginMethods, PersonalData } from "./account-access";
import reference from "../stays/guide-reference.json";
import { guestFaq } from "./guest-faq";
import VenueLocations from "../stays/venue-locations";

import { Loyalty } from "./loyalty";
import { MemberContext } from "./member";

export const accountInfoTitles: Record<string, string> = {
  help: "المساعدة والتواصل",
  faq: "الأسئلة الشائعة",
  about: "من نحن",
  privacy: "سياسة الخصوصية",
  terms: "الشروط والأحكام",
  loyalty: "برنامج الولاء",
  loyaltyTerms: "برنامج الولاء",
  feedback: "رأيك يهمنا",
  reviews: "تقييم الوجهات",
  appRating: "تقييم التطبيق",
  profile: "البيانات الشخصية",
  login: "تسجيل الدخول",
  favoriteLogin: "تسجيل الدخول",
  notifications: "إعدادات الإشعارات",
  cookieSettings: "إعدادات الخصوصية",
};

type MenuProps = {
  onInfo: (id: string) => void;
  onBookings: () => void;
  onFavorites: () => void;
  onHelp: () => void;
};
export function AccountMenu({ onInfo, onBookings, onFavorites, onHelp }: MenuProps) {
  const member = useContext(MemberContext);
  const groups = [
    {
      title: "إدارة الحساب",
      entries: [
        { name: "البيانات الشخصية", Icon: UserRound, action: () => onInfo("profile") },
        { name: "إعدادات الإشعارات", Icon: Bell, action: () => onInfo("notifications") },
      ],
    },
    {
      title: "حجوزاتي ومكافآتي",
      entries: [
        { name: "حجوزاتي", Icon: CalendarDays, action: onBookings },
        { name: "المفضلة", Icon: Heart, action: onFavorites },
        { name: "برنامج الولاء", Icon: Gift, action: () => onInfo("loyalty") },
      ],
    },
    {
      title: "المساعدة والمعلومات",
      entries: [
        { name: "الأسئلة الشائعة", Icon: CircleHelp, action: () => onInfo("faq") },
        { name: "المساعدة والتواصل", Icon: Phone, action: onHelp },
      ],
    },
    {
      title: "عن يوم العائلة",
      entries: [
        { name: "من نحن", Icon: Info, action: () => onInfo("about") },
        { name: "رأيك يهمنا", Icon: Star, action: () => onInfo("feedback") },
      ],
    },
  ];
  return (
    <div className="account-page">
      <section className="account-welcome">
        <span className="account-avatar">
          <UserRound size={31} />
        </span>
        <div>
          <h2>مرحبًا {member?.profile?.name ?? "بك في يوم العائلة"}</h2>
        </div>
        {!member && (
          <button className="account-sign-in" onClick={() => onInfo("login")}>
            تسجيل الدخول
          </button>
        )}
      </section>
      {groups.map((group) => (
        <section key={group.title} className="account-group">
          <h2>{group.title}</h2>
          <div className="account-group-card">
            {group.entries.map(({ name, Icon, action }) => (
              <button key={name} onClick={action}>
                <Icon size={22} />
                <span>{name}</span>
                <ChevronLeft size={18} />
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Rows({ items, onInfo }: { items: { id: string; label: string }[]; onInfo: (id: string) => void }) {
  return (
    <div className="account-group-card account-simple-rows">
      {items.map((item) => (
        <button key={item.id} onClick={() => onInfo(item.id)}>
          <span>{item.label}</span>
          <ChevronLeft size={18} />
        </button>
      ))}
    </div>
  );
}
// Preferences are stored on this device. No analytics, marketing or notification services are enabled here.
const privacySettings = [
  { label: "ملفات تعريف الارتباط الضرورية", description: "لتذكر اختياراتك وتشغيل الموقع.", defaultOn: true },
  {
    label: "ملفات تعريف الارتباط التحليلية",
    description: "للمساعدة في تحسين تجربة الاستخدام.",
    defaultOn: false,
  },
  { label: "ملفات تعريف الارتباط التسويقية", description: "لعرض محتوى وعروض أكثر ملاءمة.", defaultOn: false },
];
const notificationSettings = [
  { label: "إشعارات الحجوزات", description: "تحديثات الحجز ومواعيد الإقامة.", defaultOn: true },
  { label: "إشعارات العروض والخصومات", description: "أحدث العروض والخصومات.", defaultOn: false },
];

function Preferences({ privacy = false }: { privacy?: boolean }) {
  const key = privacy ? storageKeys.privacy : storageKeys.notifications;
  const settings = privacy ? privacySettings : notificationSettings;
  const [values, setValues] = useState<boolean[]>(() => {
    const defaults = settings.map((row) => row.defaultOn);
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      if (
        !Array.isArray(saved) ||
        saved.length !== settings.length ||
        !saved.every((value) => typeof value === "boolean")
      )
        return defaults;
      if (privacy) saved[0] = true;
      return saved;
    } catch {
      return defaults;
    }
  });
  const [feedback, setFeedback] = useState<"saved" | "error" | null>(null);
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(values));
      setFeedback("saved");
    } catch {
      setFeedback("error");
    }
  }
  return (
    <div className="account-preferences">
      <div className="account-group-card">
        {settings.map(({ label, description }, i) => (
          <label className="account-toggle-row" key={label}>
            <span>
              <strong>{label}</strong>
              <small>{description}</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={values[i]}
              disabled={privacy && i === 0}
              onChange={(event) => {
                const checked = event.currentTarget.checked;
                setFeedback(null);
                setValues((previous) => previous.map((value, index) => (index === i ? checked : value)));
              }}
            />
          </label>
        ))}
      </div>
      <button className="primary" onClick={save}>
        حفظ التغييرات
      </button>
      {feedback === "saved" && <p role="status">تم حفظ التفضيلات على هذا الجهاز.</p>}
      {feedback === "error" && (
        <p role="alert">تعذّر حفظ التفضيلات على هذا الجهاز. تحقق من إعدادات التخزين في المتصفح.</p>
      )}
    </div>
  );
}

const hasSupportPhone = (id: string): id is keyof typeof reference.phones =>
  Object.hasOwn(reference.phones, id);

export function AccountInfo({
  id,
  onHelp,
  onFaq,
  onInfo,
  onLocations,
  onExplore,
  supportVenue,
}: {
  id?: string;
  onHelp: () => void;
  onFaq: () => void;
  onInfo: (id: string) => void;
  onLocations: () => void;
  supportVenue: string;
  onExplore: () => void;
}) {
  if (!id || !Object.hasOwn(accountInfoTitles, id))
    return (
      <div className="empty-state">
        <h2>الصفحة غير موجودة</h2>
        <button className="secondary" onClick={onHelp}>
          المساعدة والتواصل
        </button>
      </div>
    );
  if (id === "reviews") return <VenueLocations reviewsOnly />;
  if (id === "help")
    return (
      <SupportPage
        phone={reference.phones[hasSupportPhone(supportVenue) ? supportVenue : "resort"]}
        onFaq={onFaq}
        onLocations={onLocations}
      />
    );
  return (
    <div className="account-info-page">
      {id === "faq" && <GuestFaq onHelp={onHelp} onTerms={() => onInfo("loyaltyTerms")} />}
      {id === "cookieSettings" && <Preferences privacy />}
      {id === "about" && (
        <>
          <div className="account-about-brand">
            <img
              className="account-about-logo"
              src={reference.logo}
              width={400}
              height={400}
              alt="يوم العائلة"
            />
          </div>
          <div className="about-intro">
            <h2>خصوصية تليق بكم… وراحة تستحقونها</h2>
            <p>يوم العائلة وجهات إقامة خاصة في جدة، تجمع بين الخصوصية والراحة ومتعة الأوقات العائلية</p>
            <button className="primary" onClick={onExplore}>
              استكشف وجهاتنا
            </button>
          </div>
          <Rows
            items={[
              { id: "terms", label: "الشروط والأحكام" },
              { id: "privacy", label: "سياسة الخصوصية" },
              { id: "cookieSettings", label: "إعدادات الخصوصية" },
            ]}
            onInfo={onInfo}
          />
        </>
      )}
      {id === "feedback" && <Feedback onInfo={onInfo} />}
      {id === "appRating" && <Feedback onInfo={onInfo} app />}
      {id === "profile" && <PersonalData onLogin={() => onInfo("login")} />}
      {(id === "login" || id === "favoriteLogin") && (
        <section className="account-login">
          <h2>
            {id === "favoriteLogin" ? "سجّل دخولك لإضافة هذا المكان إلى المفضلة" : "اختر طريقة تسجيل الدخول"}
          </h2>
          <LoginMethods />
        </section>
      )}
      {id === "notifications" && <Preferences />}
      {(id === "loyalty" || id === "loyaltyTerms") && (
        <Loyalty showTerms={id === "loyaltyTerms"} onLogin={() => onInfo("login")} />
      )}
    </div>
  );
}

function Feedback({ app = false, onInfo }: { app?: boolean; onInfo: (id: string) => void }) {
  return (
    <section className="feedback-panel">
      <div className="feedback-art" aria-hidden="true">
        <svg width="148" height="118" viewBox="0 0 148 118" fill="none">
          <circle cx="74" cy="60" r="55" fill="#edf8f8" />
          <path
            d="M16 32h10m-5-5v10m97 54h10m-5-5v10"
            stroke="#17a4a9"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="31" cy="85" r="3" fill="#e6ad4a" />
          <circle cx="118" cy="22" r="3" fill="#e6ad4a" />
          {app ? (
            <g stroke="currentColor" strokeWidth="5">
              <rect x="47" y="9" width="54" height="100" rx="11" fill="white" />
              <path d="M69 99h10M67 17h14" strokeLinecap="round" />
            </g>
          ) : (
            <path d="M50 46h54a16 16 0 0 1 16 16v13a16 16 0 0 1-16 16h-1v15L82 91H50z" fill="currentColor" />
          )}
          <rect
            x={app ? 24 : 17}
            y={app ? 33 : 21}
            width="100"
            height="49"
            rx="17"
            stroke="white"
            strokeWidth="3"
            fill="#117982"
          />
          {!app && <path d="M36 64v21l24-20" fill="#117982" />}
        </svg>
        <div style={{ top: app ? 47 : 35, left: app ? 38 : 31 }}>
          {[1, 2, 3].map((n) => (
            <Star key={n} size={21} fill="currentColor" />
          ))}
        </div>
      </div>
      <h2>{app ? "ما مدى رضاك عن تطبيقنا؟" : "كيف كانت تجربتك؟"}</h2>
      <p>{app ? "اختر متجر جهازك لمشاركة تقييمك" : "شاركنا رأيك في إقامتك أو في استخدام التطبيق"}</p>
      {app ? (
        <>
          <a
            href="https://apps.apple.com/sa/app/يوم-العائلة/id6475359813?action=write-review"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="store-apple" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor">
                <path d="M17 1c0 3-2 5-5 5 0-3 2-5 5-5M21 17c-1 3-3 6-5 6-1.5 0-2.3-1-4-1s-2.5 1-4 1C5 23 2 16 2 12c0-4 3-6 6-6 1.5 0 3 1 4 1s3-1 5-1q3 0 4 2c-4 2-4 7 0 9" />
              </svg>
            </span>
            <strong>
              <bdi>App Store</bdi>
              <small>تقييم تطبيق الآيفون</small>
            </strong>
            <ArrowUpLeft />
          </a>
          <a
            href="https://play.google.com/store/apps/details?id=com.familydaysa"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="store-play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26">
                <path fill="#4285f4" d="M3 2v20l11-10z" />
                <path fill="#34a853" d="M3 2l11 10 3-3z" />
                <path fill="#ea4335" d="M3 22l11-10 3 3z" />
                <path fill="#fbbc04" d="M14 12l3-3 5 3-5 3z" />
              </svg>
            </span>
            <strong>
              <bdi>Google Play</bdi>
              <small>تقييم تطبيق الأندرويد</small>
            </strong>
            <ArrowUpLeft />
          </a>
        </>
      ) : (
        <>
          <button onClick={() => onInfo("reviews")}>
            <span>
              <Trees />
            </span>
            <strong>
              تقييم تجربتك في وجهاتنا<small>المنتجع والاستراحة والشاليه</small>
            </strong>
            <ChevronLeft />
          </button>
          <button onClick={() => onInfo("appRating")}>
            <span>
              <Smartphone />
            </span>
            <strong>
              تقييم التطبيق<small>شاركنا رأيك في سهولة الحجز</small>
            </strong>
            <ChevronLeft />
          </button>
        </>
      )}
    </section>
  );
}

function GuestFaq({ onHelp, onTerms }: { onHelp: () => void; onTerms: () => void }) {
  return (
    <>
      {Object.entries(guestFaq).map(([title, questions], index) => (
        <section key={title} className="account-faq-section" aria-labelledby={`faq-section-${index}`}>
          <h2 id={`faq-section-${index}`}>{title}</h2>
          <Accordion type="multiple" className="account-faq-list">
            {questions.map(({ question, answer, loyaltyTerms }) => (
              <AccordionItem key={question} value={question}>
                <AccordionTrigger>{question}</AccordionTrigger>
                <AccordionContent>
                  {typeof answer === "string" ? (
                    <p>{answer}</p>
                  ) : (
                    <dl>
                      {Object.entries(answer).map(([venue, description]) => (
                        <div key={venue}>
                          <dt>{venue}</dt>
                          <dd>{description}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {loyaltyTerms && (
                    <button className="text-button" onClick={onTerms}>
                      اطّلع على شروط برنامج الولاء <ChevronLeft size={16} />
                    </button>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
      <button className="secondary account-contact-action" onClick={onHelp}>
        لم تجد إجابتك؟ تواصل معنا
      </button>
    </>
  );
}

function SupportPage({
  phone,
  onFaq,
  onLocations,
}: {
  phone: string;
  onFaq: () => void;
  onLocations: () => void;
}) {
  return (
    <div className="support-page">
      <section className="support-intro">
        <img src={reference.logo} width={400} height={400} alt="شعار يوم العائلة" />
        <svg viewBox="0 0 108 76" aria-hidden="true">
          <circle cx="54" cy="38" r="37" fill="#edf8f9" />
          <path
            d="M53 28h23a15 15 0 0 1 15 15v2a15 15 0 0 1-8 13.3l2.6 8.2a1.4 1.4 0 0 1-2 1.7L70 60H53a16 16 0 0 1 0-32Z"
            fill="var(--primary)"
          />
          <path
            d="M36 11h19a19 19 0 0 1 0 38H43L26 59a1.6 1.6 0 0 1-2.4-1.7L26 46A19 19 0 0 1 36 11Z"
            fill="var(--brand-text)"
            stroke="white"
            strokeWidth="3"
          />
          <g fill="white">
            <circle cx="34" cy="30" r="2.7" />
            <circle cx="45" cy="30" r="2.7" />
            <circle cx="56" cy="30" r="2.7" />
          </g>
          <path
            d="M83 14l2-6m5 11 6-3M11 49l-5 3"
            stroke="var(--brand-light)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <h2>كيف نقدر نساعدك؟</h2>
        <p>تصفّح الأسئلة الشائعة أو تواصل مع فريق يوم العائلة</p>
      </section>
      <section className="support-contacts" aria-label="طرق التواصل">
        <button className="support-faq" onClick={onFaq}>
          <CircleHelp size={26} aria-hidden="true" />
          الأسئلة الشائعة
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <PhoneLinks phone={phone} showDetails />
        <button className="support-locations" onClick={onLocations}>
          <span className="contact-icon">
            <MapPin size={23} aria-hidden="true" />
          </span>
          <span>
            <strong>مواقعنا</strong>
            <small>تعرف على مواقع جميع وجهات يوم العائلة</small>
          </span>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
      </section>
      <section className="support-social">
        <h2>تابعنا</h2>
        <div>
          <SocialLinks />
        </div>
      </section>
    </div>
  );
}
