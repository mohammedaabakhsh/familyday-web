"use client";

import { useState } from "react";
import { storageKeys } from "../storage-keys";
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
  Star,
  MapPin,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PhoneLinks, SocialLinks } from "../contact-links";
import { LoginMethods, PersonalData } from "./account-access";
import reference from "../stays/guide-reference.json";
import { guestFaq } from "./guest-faq";
import { PROPERTIES } from "../stays/property-catalog";
import { REVIEW_LINKS } from "../stays/venue-locations";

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

type MenuProps = {
  onInfo: (id: string) => void;
  onBookings: () => void;
  onFavorites: () => void;
  onHelp: () => void;
};
export function AccountMenu({ onInfo, onBookings, onFavorites, onHelp }: MenuProps) {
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
          <h2>مرحبا بك في يوم العائلة</h2>
        </div>
        <button className="account-sign-in" onClick={() => onInfo("login")}>
          تسجيل الدخول
        </button>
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
  supportVenue,
}: {
  id?: string;
  onHelp: () => void;
  onFaq: () => void;
  onInfo: (id: string) => void;
  onLocations: () => void;
  supportVenue: string;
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
        phone={reference.phones[hasSupportPhone(supportVenue) ? supportVenue : "resort"]}
        onFaq={onFaq}
        onLocations={onLocations}
      />
    );
  return (
    <div className="account-info-page">
      {id === "faq" && <GuestFaq onHelp={onHelp} />}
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
      {id === "profile" && <PersonalData />}
      {id === "login" && (
        <section className="account-login">
          <h2>اختر طريقة تسجيل الدخول</h2>
          <LoginMethods />
        </section>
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

function GuestFaq({ onHelp }: { onHelp: () => void }) {
  return (
    <>
      {Object.entries(guestFaq).map(([title, questions], index) => (
        <section key={title} className="account-faq-section" aria-labelledby={`faq-section-${index}`}>
          <h2 id={`faq-section-${index}`}>{title}</h2>
          <Accordion type="multiple" className="account-faq-list">
            {questions.map(({ question, answer }) => (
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
        <p>تصفّح الأسئلة الشائعة أو تواصل مع فريق يوم العائلة.</p>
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
