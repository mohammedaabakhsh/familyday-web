"use client";

import { useContext } from "react";
import {
  Bell,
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
import { accountInfoTitles } from "./account-navigation";
import { Feedback } from "./feedback";
import { Preferences } from "./preferences";
import { Loyalty } from "./loyalty";
import { MemberContext } from "./member";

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
