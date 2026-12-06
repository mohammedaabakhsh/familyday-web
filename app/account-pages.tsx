"use client";

import { useState } from "react";
import { Bell, CalendarDays, ChevronLeft, CircleHelp, FileText, Gift, Heart, Info, Ghost, ShieldCheck, UserRound, Phone, Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import reference from "./guide-reference.json";
import { PROPERTIES } from "./property-catalog";

type Destination = "resort" | "stay" | "chalet";
type Fact = { question: string; answer: string };
const fact = (question:string,answer:string):Fact => ({question,answer});
const common = [
 fact("كيف أحجز وأعرف السعر؟", "اختر الوجهة وتاريخ الوصول والمغادرة، ثم استعرض أماكن الإقامة وأسعارها واختر المناسب لك. تختلف الأسعار حسب الموعد والمكان."),
 fact("ما أوقات الدخول والخروج؟", "الدخول الساعة 4 مساء، والخروج الساعة 12 ظهرا في اليوم التالي. قد تختلف الأوقات عند اختيار عرض خاص."),
 reference.policy[1],
 reference.policy[2],
 reference.policy[3],
 fact("ما تعليمات استخدام المسبح؟", "يرجى إشراف الأهل على الأطفال في المسبح طوال الوقت."),
 fact("كيف أتواصل مع يوم العائلة؟", "يمكنك الاتصال أو التواصل عبر واتساب على الرقم 0556156693 من قسم المساعدة والتواصل."),
];
const venueFacts: Record<Destination, Fact[]> = {
 resort: [
  fact("أين يقع المنتجع؟", "في جدة، خليج سلمان."),
  fact("كيف أختار الكوخ المناسب؟", "تتوفر أكواخ بغرفة نوم واحدة أو غرفتين، وتختلف في السعة والتصميم والمميزات. يمكنك استخدام خريطة الأكواخ وجدول المقارنة."),
  fact("هل توجد حديقة مشتركة؟", "نعم، حديقة مشتركة وسط الأكواخ تضم ألعاب الأطفال وشاشة عرض مشتركة."),
  fact("هل يمكن تجهيز الكوخ لمناسبة خاصة؟", "نعم، تتوفر باقات تنسيق المناسبات والجلسات والضيافة. يمكن اختيارها ضمن إضافات الحجز."),
  fact("هل يوجد مطعم؟", "نعم، يقدم مطعم المنتجع وجبات ومشروبات، من 9 صباحا إلى 1 بعد منتصف الليل."),
  fact("هل يسمح بإحضار سماعات خارجية؟", "لا يسمح بإحضار سماعات خارجية، وتتوفر سماعات داخلية في الأكواخ."),
  fact("هل يسمح بإحضار الحيوانات الأليفة؟", "لا يسمح بإحضار الحيوانات الأليفة إلى المنتجع."),
 ],
 stay: [
  fact("أين تقع الاستراحة؟", "في جدة، خليج سلمان."),
  fact("هل يمكن حجز القسمين معا؟", "نعم، تضم الاستراحة قسمين مستقلين ويمكن حجز أحدهما أو حجز القسمين معا."),
  fact("ما الفرق بين القسمين؟", "القسم الأول يضم مسبحا للكبار وآخر للأطفال، والقسم الثاني يضم مسبحا للكبار وملعب كرة طائرة. استعرض تفاصيل كل قسم للمزيد."),
  fact("هل توجد ألعاب للأطفال؟", "يوجد مسبح للأطفال في القسم الأول، وتتوفر الزحليقة الهوائية الكبيرة في القسم الثاني برسوم إضافية."),
  fact("هل لكل قسم مدخل مستقل؟", "نعم، لكل قسم مدخل مستقل ومرافق خاصة به."),
 ],
 chalet: [
  fact("أين يقع الشاليه؟", "في جدة، حي المروج."),
  fact("كم عدد الضيوف؟", "يتسع الشاليه لـ15 ضيفا، ويمكن استقبال حتى 25 ضيفا برسوم إضافية."),
  fact("كم عدد غرف النوم والحمامات؟", "غرفتان للنوم وثلاثة حمامات، منها حمام خاص بغرفة النوم الرئيسية وحمام بالمجلس المستقل."),
  fact("هل يوجد مسبح للأطفال؟", "نعم، بعمق 60 سم مع زحليقة مزدوجة، بالإضافة إلى غرفة ألعاب للأطفال."),
  fact("هل يوجد مجلس مستقل؟", "نعم، مجلس يتسع لـ10 أشخاص، بمدخل خاص وحمام خاص."),
 ],
};

export const accountInfoTitles: Record<string,string> = {
 faq:"الأسئلة الشائعة", policies:"سياسات الحجز والإلغاء", about:"عن يوم العائلة", privacy:"الخصوصية", terms:"الشروط والأحكام", loyalty:"برنامج الولاء",
};

type MenuProps = { onInfo:(id:string)=>void; onBookings:()=>void; onFavorites:()=>void; onLogin:()=>void; onProfile:()=>void; onNotifications:()=>void; onHelp:()=>void };
export function AccountMenu({onInfo,onBookings,onFavorites,onLogin,onProfile,onNotifications,onHelp}:MenuProps) {
 const groups = [
  {title:"إدارة الحساب", entries:[{name:"بياناتي الشخصية",Icon:UserRound,action:onProfile},{name:"الإشعارات",Icon:Bell,action:onNotifications}]},
  {title:"حجوزاتي وتجربتي", entries:[{name:"حجوزاتي",Icon:CalendarDays,action:onBookings},{name:"المفضلة",Icon:Heart,action:onFavorites},{name:"برنامج الولاء",Icon:Gift,action:()=>onInfo("loyalty")}]},
  {title:"المساعدة والمعلومات", entries:[{name:"الأسئلة الشائعة",Icon:CircleHelp,action:()=>onInfo("faq")},{name:"سياسات الحجز والإلغاء",Icon:FileText,action:()=>onInfo("policies")},{name:"المساعدة والتواصل",Icon:Phone,action:onHelp}]},
  {title:"عن يوم العائلة", entries:[{name:"من نحن",Icon:Info,action:()=>onInfo("about")},{name:"الخصوصية",Icon:ShieldCheck,action:()=>onInfo("privacy")},{name:"الشروط والأحكام",Icon:FileText,action:()=>onInfo("terms")}]},
 ];
 return <div className="account-page">
  <section className="account-welcome"><span className="account-avatar"><UserRound size={31}/></span><div><h2>مرحبا بك في يوم العائلة</h2><p>حجوزاتك ومفضلاتك في مكان واحد</p></div><button className="account-sign-in" onClick={onLogin}>تسجيل الدخول</button></section>
  {groups.map(group=><section key={group.title} className="account-group"><h2>{group.title}</h2><div className="account-group-card">{group.entries.map(({name,Icon,action})=><button key={name} onClick={action}><Icon size={22}/><span>{name}</span><ChevronLeft size={18}/></button>)}</div></section>)}
  <section className="account-social"><h2>تابعونا</h2><div><a href="https://instagram.com/FAMILYDAYRESORT" target="_blank" rel="noopener noreferrer"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.8" r=".8" fill="currentColor" stroke="none"/></svg>إنستغرام</a><a href="https://www.snapchat.com/add/familyday.ksa" target="_blank" rel="noopener noreferrer"><Ghost size={22}/>سناب شات</a></div></section>
 </div>;
}

export function AccountInfo({id,onHelp,onBrowse,initialVenue}: {id?:string;onHelp:()=>void;onBrowse:()=>void;initialVenue:string}) {
 const [venue,setVenue]=useState<Destination>(initialVenue==="stay"||initialVenue==="chalet"?initialVenue:"resort");
 const [query,setQuery]=useState("");
 const facts=[...common,...venueFacts[venue]].filter(item=>`${item.question} ${item.answer}`.includes(query.trim()));
 return <div className="account-info-page">
  {id==="faq"&&<><div className="filter-row account-faq-tabs" aria-label="الوجهة">{PROPERTIES.filter(p=>!p.disabled).map(p=><button key={p.id} aria-pressed={venue===p.id} className={venue===p.id?"active":""} onClick={()=>setVenue(p.id as Destination)}>{p.shortName}</button>)}</div><label className="account-faq-search"><Search size={20}/><input type="search" placeholder="ابحث عن سؤال" value={query} onChange={e=>setQuery(e.target.value)} aria-label="ابحث في الأسئلة الشائعة"/></label><Accordion type="multiple" className="account-faq-list">{facts.map((item,i)=><AccordionItem key={item.question} value={String(i)}><AccordionTrigger>{item.question}</AccordionTrigger><AccordionContent><p>{item.answer}</p></AccordionContent></AccordionItem>)}</Accordion>{facts.length===0&&<p className="account-no-faq">لا توجد نتائج لهذا البحث.</p>}<button className="secondary account-contact-action" onClick={onHelp}>لم تجد إجابتك؟ تواصل معنا</button></>}
  {id==="policies"&&<div className="account-info-card"><h2>الحجز والإقامة</h2>{[common[1],common[2]].map(item=><div key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></div>)}<button className="secondary" onClick={onHelp}>استفسر عن حجزك</button></div>}
  {id==="terms"&&<div className="account-info-card"><h2>تعليمات الإقامة</h2>{[common[1],common[2],common[3],common[5]].map(item=><div key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></div>)}<p>يمكنك الاطلاع على معلومات الإقامة الخاصة بكل وجهة قبل إتمام الحجز.</p><button className="secondary" onClick={onBrowse}>استعرض الوجهات</button></div>}
  {id==="privacy"&&<div className="account-info-card"><h2>خصوصية حسابك</h2><p>يحتفظ هذا الموقع باختياراتك غير المكتملة ومفضلاتك على جهازك لتسهيل العودة إليها. يمكنك مسح اختيارات الحجز بالضغط على «إلغاء الاختيار» وإزالة الأماكن من المفضلة متى أردت.</p><p>للاستفسار عن خصوصية بياناتك أو طلب المساعدة، تواصل معنا.</p><button className="secondary" onClick={onHelp}>تواصل معنا</button></div>}
  {id==="about"&&<div className="account-info-card"><img className="account-about-logo" src={reference.logo} alt="يوم العائلة"/><h2>خصوصية تليق بكم… وراحة تستحقونها</h2><p>يوم العائلة يجمع وجهات إقامة خاصة في جدة للأزواج والعائلات والتجمعات. اختر بين أكواخ المنتجع، وأقسام الاستراحة، وشاليه حي المروج.</p><button className="primary" onClick={onBrowse}>استكشف وجهاتنا</button></div>}
  {id==="loyalty"&&<div className="account-info-card loyalty-info"><Gift size={38}/><h2>بطاقة ولاء يوم العائلة</h2><p>اختم 3 حجوزات… والرابع علينا</p><div className="loyalty-stamps">{[1,2,3,4].map(n=><span key={n}>{n===4?<Gift size={22}/>:n}<small>{n===4?"مجانا":"حجز"}</small></span>)}</div><p>استمتع بالعروض والخصومات الحصرية مع بطاقة الولاء.</p><a className="primary" href="https://loyapro.com/c/MjUyNg==" target="_blank" rel="noopener noreferrer">احصل على بطاقة الولاء</a></div>}
  {!id || !accountInfoTitles[id] ? <button className="secondary" onClick={onHelp}>المساعدة والتواصل</button>:null}
 </div>;
}
