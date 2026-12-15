"use client";

import { useState } from "react";
import {
  Bell,
  CalendarDays,
  ChevronLeft,
  CircleHelp,
  FileText,
  Gift,
  Heart,
  Info,
  UserRound,
  Phone,
  Search,
  Star,
  MapPin,
  LogOut,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import reference from "./guide-reference.json";
import { faqCategories, guestFaq, type FaqCategory, type FaqVenue } from "./guest-faq";
import { PROPERTIES } from "./property-catalog";
import { REVIEW_LINKS } from "./venue-locations";

export const LOYALTY_CARD_URL = "https://loyapro.com/c/MjUyNg==";

export const accountInfoTitles: Record<string, string> = {
  help: "المساعدة والتواصل",
  faq: "الأسئلة الشائعة",
  policies: "سياسات الحجز والإلغاء",
  about: "من نحن",
  bio: "نبذة عن يوم العائلة",
  privacy: "سياسة الخصوصية",
  terms: "الشروط والأحكام",
  loyalty: "برنامج الولاء",
  feedback: "رأيك يهمنا",
  reviews: "تقييم تجربتك في وجهاتنا",
  appRating: "تقييم التطبيق",
  profile: "البيانات الشخصية",
  login: "تسجيل الدخول",
  notifications: "إعدادات الإشعارات",
  cookieSettings: "إعدادات الخصوصية",
};

export type AccountSession = {
  name: string;
  phone: string;
  email: string;
  gender: "male" | "female" | "";
  signedIn: boolean;
};
type MenuProps = {
  onInfo: (id: string) => void;
  onBookings: () => void;
  onFavorites: () => void;
  onHelp: () => void;
  session: AccountSession;
  onLogout: () => void;
};
export function AccountMenu({ onInfo, onBookings, onFavorites, onHelp, session, onLogout }: MenuProps) {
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
        { name: "سياسات الحجز والإلغاء", Icon: FileText, action: () => onInfo("policies") },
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
          <h2>{session.signedIn && session.name ? "مرحبا " + session.name : "مرحبا بك في يوم العائلة"}</h2>
        </div>
        {!session.signedIn && (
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
      {session.signedIn && (
        <button className="account-logout secondary" onClick={onLogout}>
          <LogOut size={18} /> تسجيل الخروج
        </button>
      )}
    </div>
  );
}

const policySections = [
  {
    question: "الدخول والمغادرة",
    answer:
      "الدخول الساعة 4 عصرًا والخروج الساعة 12 ظهرًا في يوم المغادرة. في عرض 10 ساعات يكون الخروج الساعة 2 فجر اليوم التالي أو في نهاية التمديد المختار.",
  },
  {
    question: "تعديل الحجز",
    answer: "يمكن تعديل الحجز قبل موعد الوصول بثلاثة أيام أو أكثر. بعد ذلك لا يمكن التعديل.",
  },
  {
    question: "إلغاء الحجز",
    answer:
      "يمكن إلغاء الحجز قبل موعد الوصول بثلاثة أيام أو أكثر. بعد ذلك لا يمكن الإلغاء، بما في ذلك بسبب الأحوال الجوية.",
  },
];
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
  const key = privacy ? "fd-privacy-preferences" : "fd-notification-preferences";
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
function PersonalData({
  session,
  onSession,
}: {
  session: AccountSession;
  onSession: (s: AccountSession) => void;
}) {
  const [draft, setDraft] = useState(session);
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="account-fields"
      onSubmit={(e) => {
        e.preventDefault();
        onSession(draft);
        setSaved(true);
      }}
    >
      {(
        [
          { key: "name", label: "الاسم الكامل", type: "text" },
          { key: "phone", label: "رقم الجوال", type: "tel" },
          { key: "email", label: "البريد الإلكتروني (اختياري)", type: "email" },
        ] as const
      ).map((f) => (
        <label key={f.key}>
          {f.label}
          <input
            type={f.type}
            autoComplete={f.key === "phone" ? "tel" : f.key}
            dir={f.key === "name" ? "auto" : "ltr"}
            value={draft[f.key]}
            onChange={(e) => {
              setDraft({ ...draft, [f.key]: e.target.value });
              setSaved(false);
            }}
          />
        </label>
      ))}
      <fieldset className="account-gender">
        <legend>الجنس (اختياري)</legend>
        <div className="filter-row account-gender-options">
          {(
            [
              { value: "male", label: "ذكر" },
              { value: "female", label: "أنثى" },
            ] as const
          ).map((option) => (
            <button
              type="button"
              key={option.value}
              aria-pressed={draft.gender === option.value}
              className={draft.gender === option.value ? "active" : ""}
              onClick={() => {
                setDraft({ ...draft, gender: draft.gender === option.value ? "" : option.value });
                setSaved(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>
      <button className="primary" type="submit">
        حفظ التعديلات
      </button>
      {saved && <p role="status">تم حفظ التعديلات مؤقتًا حتى إعادة تحميل الصفحة.</p>}
    </form>
  );
}
export function LoginMethods({ phone = "" }: { phone?: string }) {
  const [method, setMethod] = useState<"phone" | "apple" | "google">("phone");
  const [number, setNumber] = useState(phone);
  return (
    <div className="shared-login">
      <p className="browse-hint">تسجيل الدخول غير متاح في نسخة العرض.</p>
      <div className="booking-login-methods" role="group" aria-label="طريقة تسجيل الدخول">
        {(
          [
            { id: "phone", label: "رقم الجوال" },
            { id: "apple", label: "Apple" },
            { id: "google", label: "Google" },
          ] as const
        ).map((item) => (
          <button
            type="button"
            key={item.id}
            className="secondary"
            aria-pressed={method === item.id}
            onClick={() => setMethod(item.id)}
          >
            {item.id === "phone" && <Phone size={18} />} {item.label}
          </button>
        ))}
      </div>
      {method === "phone" && (
        <label className="booking-login-phone">
          رقم الجوال
          <input
            type="tel"
            inputMode="tel"
            placeholder="05XXXXXXXX"
            autoComplete="tel"
            dir="ltr"
            value={number}
            onChange={(event) => setNumber(event.currentTarget.value)}
          />
        </label>
      )}
      <button className="primary" disabled>
        {method === "apple"
          ? "المتابعة باستخدام Apple"
          : method === "google"
            ? "المتابعة باستخدام Google"
            : "متابعة"}
      </button>
    </div>
  );
}
export function AccountInfo({
  id,
  onHelp,
  onFaq,
  onInfo,
  onLocations,
  initialVenue,
  session,
  onSession,
}: {
  id?: string;
  onHelp: () => void;
  onFaq: () => void;
  onInfo: (id: string) => void;
  onLocations: () => void;
  initialVenue: string;
  session: AccountSession;
  onSession: (s: AccountSession) => void;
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
  if (id === "help")
    return (
      <SupportPage
        phone={reference.phones[isFaqVenue(initialVenue) ? initialVenue : "resort"]}
        onFaq={onFaq}
        onLocations={onLocations}
      />
    );
  return (
    <div className="account-info-page">
      {id === "faq" && <GuestFaq initialVenue={initialVenue} onHelp={onHelp} />}
      {id === "policies" && (
        <div className="account-info-card">
          {policySections.map((item) => (
            <div key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </div>
          ))}
          <button className="secondary" onClick={onHelp}>
            استفسر عن حجزك
          </button>
        </div>
      )}
      {id === "terms" && (
        <div className="account-info-card">
          <p>ملخص الشروط الرسمية ليوم العائلة. للاطلاع على جميع البنود، اقرأ النص الكامل أدناه.</p>
          <h3>الحجز والدخول</h3>
          <p>
            اعتماد الحجز مرتبط باستكمال الدفع. قبل الدخول يلزم توقيع العقد وإبراز الهوية وتسوية المبالغ
            المستحقة.
          </p>
          <h3>الإلغاء والتأخر</h3>
          <p>
            وفق الشروط الرسمية، لا يرد مبلغ الحجز عند الإلغاء. إذا تأخر الاستلام حتى السابعة مساء مع عدم
            استكمال السداد وتعذر التواصل، قد يعاد تأجير المكان ويؤجل الحجز.
          </p>
          <h3>السلامة والمسؤولية</h3>
          <p>
            على الضيف تفقد المكان والإبلاغ عن الأعطال، والإشراف على الأطفال قرب المسابح، وتحمل تكاليف الضرر
            الناتج عن الإهمال أو سوء الاستخدام. الظروف الجوية والطوارئ والمفقودات تخضع للشروط الرسمية.
          </p>
          <h3>المحافظة على المرافق</h3>
          <p>
            تمنع الزينة المسببة للتلف والأصباغ في المسابح، ودخول المركبات إلى الفناء أو المستودع الخاص
            بالإدارة وإضافة الأجهزة الكهربائية. يمنع نقل الأثاث الداخلي للخارج أو إتلاف أدوات السلامة والمطبخ
            والأسطح. تترتب غرامات وتعويضات حسب المخالفة.
          </p>
          <h3>قواعد الإقامة</h3>
          <p>يلتزم الضيوف بالأنظمة والتعليمات، وقد يؤدي الإخلال بها إلى الإخلاء وفق العقد.</p>
          <a
            className="secondary"
            href="https://familyday-sa.com/ar/terms"
            target="_blank"
            rel="noopener noreferrer"
          >
            قراءة الشروط والأحكام كاملة <ChevronLeft size={17} />
          </a>
        </div>
      )}
      {id === "privacy" && (
        <>
          <div className="account-info-card">
            <h3>سياسة الخصوصية</h3>
            <p>ملخص سياسة التطبيق والموقع الرسمي ليوم العائلة، آخر تحديث 19 أكتوبر 2026.</p>
            <h3>البيانات واستخدامها</h3>
            <p>
              تتناول السياسة بيانات الحساب والتواصل والحجوزات والمعاملات والجهاز، واستخدامها لإدارة الإقامة
              والدفع والدعم والأمان. يعالج مزود الدفع معلومات البطاقة، ولا يحتفظ يوم العائلة برقمها الكامل.
            </p>
            <h3>مشاركة البيانات</h3>
            <p>
              توضح السياسة مشاركة المعلومات اللازمة مع جهات الدفع والاستضافة والحجز والإشعارات وتسجيل الدخول،
              وقد تتم المعالجة خارج المملكة وفق الضمانات المنطبقة.
            </p>
            <h3>التحليلات والتسويق</h3>
            <p>
              في الخدمة الرسمية، تشترط السياسة الموافقة على أدوات التحليل والإعلانات الاختيارية. يمكن إدارة
              هذه التفضيلات من إعدادات الخصوصية.
            </p>
            <h3>الاحتفاظ بالبيانات وحقوقك</h3>
            <p>
              يمكن طلب الاطلاع على البيانات أو تعديلها أو حذفها أو سحب الموافقة، مع مراعاة السجلات اللازمة
              للالتزامات النظامية. يتيح الموقع الرسمي طلب إزالة الحساب.
            </p>
            <h3>الأمان والأطفال</h3>
            <p>
              توضح السياسة تدابير الحماية وحدودها، وتخصص الحجز للبالغين، ولا تستهدف الخدمة الأطفال دون 13
              عاما.
            </p>
            <h3>التواصل بشأن الخصوصية</h3>
            <p>
              <a href="mailto:support@familyday-sa.com" dir="ltr">
                support@familyday-sa.com
              </a>
            </p>
            <a
              className="secondary"
              href="https://familyday-sa.com/ar/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              قراءة سياسة الخصوصية كاملة <ChevronLeft size={17} />
            </a>
            <a
              className="secondary"
              href="https://familyday-sa.com/account-deletion"
              target="_blank"
              rel="noopener noreferrer"
            >
              طلب حذف الحساب والبيانات <ChevronLeft size={17} />
            </a>
          </div>
          <Rows items={[{ id: "cookieSettings", label: "إعدادات الخصوصية" }]} onInfo={onInfo} />
        </>
      )}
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
          <Rows
            items={[
              { id: "bio", label: "نبذة عن يوم العائلة" },
              { id: "terms", label: "الشروط والأحكام" },
              { id: "privacy", label: "سياسة الخصوصية" },
            ]}
            onInfo={onInfo}
          />
        </>
      )}
      {id === "bio" && (
        <div className="account-info-card">
          <h2>خصوصية تليق بكم… وراحة تستحقونها</h2>
          <p>يوم العائلة وجهات إقامة خاصة في جدة، تجمع بين الخصوصية والراحة ومتعة الأوقات العائلية.</p>
          <button className="primary" onClick={onLocations}>
            استكشف وجهاتنا
          </button>
        </div>
      )}
      {id === "feedback" && (
        <Rows
          items={[
            { id: "reviews", label: "تقييم تجربتك في وجهاتنا" },
            { id: "appRating", label: "ما مدى رضاك عن تطبيقنا؟" },
          ]}
          onInfo={onInfo}
        />
      )}
      {id === "reviews" && (
        <div className="account-review-list">
          {PROPERTIES.filter((p) => !p.disabled && REVIEW_LINKS[p.id]).map((p) => (
            <div className="account-info-card" key={p.id}>
              <h3>{p.name}</h3>
              <a className="secondary" href={REVIEW_LINKS[p.id]} target="_blank" rel="noopener noreferrer">
                <Star size={18} /> قيّم تجربتك على Google
              </a>
            </div>
          ))}
        </div>
      )}
      {id === "appRating" && (
        <div className="account-info-card">
          <h2>ما مدى رضاك عن تطبيقنا؟</h2>
          <p>شاركنا تقييمك عبر متجر التطبيقات.</p>
          <a
            className="secondary"
            href="https://apps.apple.com/sa/app/يوم-العائلة/id6475359813?action=write-review"
            target="_blank"
            rel="noopener noreferrer"
          >
            تقييم التطبيق على App Store
          </a>
          <a
            className="secondary"
            href="https://play.google.com/store/apps/details?id=com.familydaysa"
            target="_blank"
            rel="noopener noreferrer"
          >
            تقييم التطبيق على Google Play
          </a>
        </div>
      )}
      {id === "profile" && <PersonalData session={session} onSession={onSession} />}
      {id === "login" && (
        <>
          <p>اختر طريقة تسجيل الدخول</p>
          <LoginMethods phone={session.phone} />
        </>
      )}
      {id === "notifications" && <Preferences />}
      {id === "loyalty" && (
        <div className="account-info-card loyalty-info">
          <Gift size={38} />
          <h2>بطاقة ولاء يوم العائلة</h2>
          <p>اختم 3 حجوزات… والرابع علينا</p>
          <div className="loyalty-stamps">
            {[1, 2, 3, 4].map((n) => (
              <span key={n}>
                {n === 4 ? <Gift size={22} /> : n}
                <small>{n === 4 ? "مجانا" : "حجز"}</small>
              </span>
            ))}
          </div>
          <p>استمتع بالعروض والخصومات الحصرية مع بطاقة الولاء.</p>
          <a className="primary" href={LOYALTY_CARD_URL} target="_blank" rel="noopener noreferrer">
            بطاقة الولاء
          </a>
        </div>
      )}
    </div>
  );
}

const isFaqVenue = (id: string): id is FaqVenue => Object.hasOwn(guestFaq, id);

function normalizeSearch(text: string) {
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/[ً-ْـ]/g, "")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/\s+/g, " ")
    .trim();
}

function GuestFaq({ initialVenue, onHelp }: { initialVenue: string; onHelp: () => void }) {
  const [venue, setVenue] = useState<FaqVenue>(isFaqVenue(initialVenue) ? initialVenue : "resort");
  const [category, setCategory] = useState<FaqCategory>("الحجز والدفع");
  const [query, setQuery] = useState("");
  const search = normalizeSearch(query);
  const facts = guestFaq[venue][category].filter((item) =>
    normalizeSearch(item.question + " " + item.answer).includes(search),
  );

  return (
    <>
      <div className="filter-row account-faq-tabs" role="group" aria-label="الوجهة">
        {PROPERTIES.map(
          ({ id, disabled, shortName }) =>
            !disabled &&
            isFaqVenue(id) && (
              <button
                key={id}
                type="button"
                aria-pressed={venue === id}
                className={venue === id ? "active" : ""}
                onClick={() => {
                  if (id !== venue) {
                    setVenue(id);
                    setCategory("الحجز والدفع");
                    setQuery("");
                  }
                }}
              >
                {shortName}
              </button>
            ),
        )}
      </div>
      <div className="filter-row account-faq-categories" role="group" aria-label="أقسام الأسئلة الشائعة">
        {faqCategories.map((title) => (
          <button
            key={title}
            type="button"
            aria-pressed={category === title}
            className={category === title ? "active" : ""}
            onClick={() => {
              if (title !== category) {
                setCategory(title);
                setQuery("");
              }
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <label className="account-faq-search">
        <Search size={20} />
        <input
          type="search"
          placeholder="ابحث في هذا القسم"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="ابحث في القسم المختار"
        />
      </label>
      {facts.length > 0 ? (
        <Accordion key={venue + category} type="multiple" className="account-faq-list">
          {facts.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>
                <p>{item.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        <p className="account-no-faq" role="status">
          لا توجد نتائج في هذا القسم. جرّب كلمة أخرى أو اختر قسمًا مختلفًا.
        </p>
      )}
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
        <h2>كيف نقدر نساعدك؟</h2>
        <p>تصفّح الأسئلة الشائعة أو تواصل مع فريق يوم العائلة.</p>
        <button className="support-faq" onClick={onFaq}>
          الأسئلة الشائعة
        </button>
      </section>
      <section className="support-contacts" aria-label="طرق التواصل">
        <a href={"https://wa.me/" + phone.replace(/\D/g, "")} target="_blank" rel="noopener noreferrer">
          <svg
            viewBox="0 0 24 24"
            width="25"
            height="25"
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
          <span>
            <strong>واتساب</strong>
            <small>تواصل معنا عبر واتساب</small>
          </span>
          <ChevronLeft size={19} />
        </a>
        <a href={"tel:" + phone}>
          <Phone size={25} />
          <span>
            <strong>اتصل بنا</strong>
            <small>فريقنا هنا لمساعدتك</small>
          </span>
          <ChevronLeft size={19} />
        </a>
        <button onClick={onLocations}>
          <MapPin size={25} />
          <span>
            <strong>مواقعنا</strong>
            <small>تعرف على مواقع جميع وجهات يوم العائلة</small>
          </span>
          <ChevronLeft size={19} />
        </button>
      </section>
      <section className="support-social">
        <h2>تابعنا</h2>
        <div>
          <a
            href="https://instagram.com/FAMILYDAYRESORT"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="إنستغرام"
          >
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" aria-hidden="true">
              <defs>
                <linearGradient
                  id="instagram-gradient"
                  x1="0"
                  y1="24"
                  x2="24"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#f9ce34" />
                  <stop offset=".47" stopColor="#ee2a48" />
                  <stop offset="1" stopColor="#6228d7" />
                </linearGradient>
              </defs>
              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="5"
                stroke="url(#instagram-gradient)"
                strokeWidth="2.6"
              />
              <circle cx="12" cy="12" r="4" stroke="url(#instagram-gradient)" strokeWidth="2.5" />
              <circle cx="17.5" cy="6.8" r="1.3" fill="#b32a9c" />
            </svg>
          </a>
          <a
            href="https://www.snapchat.com/add/familyday.ksa"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="سناب شات"
          >
            <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">
              <path
                d="M12 2.4c-3 0-5 2.2-5 5.3v2.2c-.5.5-1.5.3-2.1.4-.9.1-.9 1-.1 1.4 1 .6 1.7 1 1.7 1.7-.3 1.5-1.7 2.5-3.3 3.2-.7.4-.6 1.1.2 1.3l2.1.4.6 1.2c1.1-.2 2.1-.1 3 .5.9.6 1.8 1.2 2.9 1.2s2-.6 2.9-1.2c.9-.6 1.9-.7 3-.5l.6-1.2 2.1-.4c.8-.2.9-.9.2-1.3-1.6-.7-3-1.7-3.3-3.2 0-.7.7-1.1 1.7-1.7.8-.4.8-1.3-.1-1.4-.6-.1-1.6.1-2.1-.4V7.7c0-3.1-2-5.3-5-5.3Z"
                fill="#FFFC00"
                stroke="#161616"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </section>
    </div>
  );
}
