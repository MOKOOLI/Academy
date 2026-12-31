import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
export type Locale="fa"|"en";
const messages={fa:{
brand:"دانشگاه دیجیتال علوم زیستی",workspace:"فضای یادگیری",academy:"آکادمی من",personal:"مسیر یادگیری شخصی",space:"فضای آکادمی",
nav0:"میز کار",nav1:"دانشکده‌ها",nav2:"مسیرهای یادگیری",nav3:"کتابخانه علمی",nav4:"رصد پژوهش",nav5:"آزمون و تسلط",nav6:"مربی سقراطی",nav7:"حریم خصوصی و داده‌ها",nav8:"ویدئو و زیرنویس",nav9:"بازبینی علمی",
search:"جست‌وجوی درس، مفهوم یا مسیر...",notifications:"اعلان‌ها",version:"نسخه آزمایشی · ۰.۱.۰",
welcome:"مسیر یادگیری علمی تو",welcomeTitle:"دانش را عمیق یاد بگیر.",welcomeBody:"از فهم سازوکارهای مولکولی تا تحلیل شواهد پژوهشی؛ هر مفهوم را به دانش قابل استفاده تبدیل کن.",
hero:"مسیر پیشنهادی امروز",heroButton:"ورود به مسیر یادگیری ←",domains:"دانشکده‌های آکادمی",topics:"مباحث بیوشیمی",viewAll:"مشاهده همه ←",
language:"English",lessonDraft:"پیش‌نویس علمی",objectives:"در پایان این درس باید بتوانی:",mechanism:"بازسازی چرخهٔ کاتالیتیکی",equations:"روابطی که باید معنا کنی",
interactive:"آزمایشگاه تعاملی",labPrompt:"پارامترها را تغییر بده و اثر غلظت سوبسترا بر سرعت اولیه را پیش‌بینی کن.",rate:"سرعت پیش‌بینی‌شده",
inhibition:"تشخیص الگوی مهار از داده‌ها",worked:"مثال حل‌شده",case:"پروندهٔ آزمایشگاه",misconceptions:"دام‌های مفهومی رایج",
retrieval:"آزمون بازیابی و بازخورد اصلاحی",retrievalHint:"پاسخ‌ها را بدون مراجعه به متن انتخاب کن؛ برای قبولی حداقل ۸۰٪ لازم است.",
evaluate:"ارزیابی پاسخ‌ها",restart:"شروع دوباره",correct:"درست است.",repair:"نیاز به بازنگری.",passed:"آزمون بازیابی قبول شد",retry:"یک دور بازآموزی و تلاش مجدد لازم است",
references:"منابع برای مطالعه و بازبینی:",expert:"این درس محتوای اصیل آموزشی است و پیش از انتشار نهایی به بازبینی متخصص نیاز دارد.",
vmax:"سرعت بیشینه",km:"ثابت مایکلـیس",apparentKm:"Km ظاهری",apparentVmax:"Vmax ظاهری",increase:"افزایش",same:"بدون تغییر",decrease:"کاهش",
competitive:"مهار رقابتی",pure:"مهار نارقابتی خالص",uncompetitive:"مهار uncompetitive",mixed:"مهار مختلط",unclassified:"الگوی مشخصی از این چهار حالت نیست",
caveat:"طبقه‌بندی بر اساس مدل‌های کلاسیک و تغییر پارامترهای ظاهری است؛ برای نتیجه‌گیری زیستی، داده و مدل مناسب لازم است.",
intro:"محتوای آموزشی تألیفی؛ مستقل از متن و شکل‌های ناشر",takeaway:"نکتهٔ کلیدی:",attempts:"تلاش‌های ذخیره‌شده",best:"بهترین"
},en:{
brand:"Digital Life Sciences University",workspace:"Learning space",academy:"My Academy",personal:"Personal learning path",space:"Academy space",
nav0:"Dashboard",nav1:"Faculties",nav2:"Learning paths",nav3:"Scientific library",nav4:"Research radar",nav5:"Assessment & mastery",nav6:"Socratic tutor",nav7:"Privacy & data",nav8:"Video learning",nav9:"Scientific review",
search:"Search lessons, concepts, or paths...",notifications:"Notifications",version:"Preview · 0.1.0",
welcome:"YOUR SCIENTIFIC LEARNING PATH",welcomeTitle:"Learn deeply. Think scientifically.",welcomeBody:"From molecular mechanisms to research evidence, turn every concept into usable knowledge.",
hero:"TODAY'S SUGGESTED PATH",heroButton:"Enter learning path →",domains:"ACADEMY FACULTIES",topics:"BIOCHEMISTRY TOPICS",viewAll:"View all →",
language:"فارسی",lessonDraft:"Scientific draft",objectives:"By the end of this lesson, you should be able to:",mechanism:"Reconstruct the catalytic cycle",equations:"Equations to interpret",
interactive:"INTERACTIVE MODEL",labPrompt:"Change the parameters and predict how substrate concentration affects the initial rate.",rate:"Predicted rate",
inhibition:"Infer inhibition patterns from data",worked:"Worked example",case:"Laboratory case",misconceptions:"Common conceptual traps",
retrieval:"Retrieval practice & corrective feedback",retrievalHint:"Answer without consulting the lesson. At least 80% is required to pass.",
evaluate:"Check answers",restart:"Start again",correct:"Correct.",repair:"Review this concept.",passed:"Retrieval check passed",retry:"Review the concepts and try again",
references:"References for further study and review:",expert:"This original educational draft requires expert review before final publication.",
vmax:"Maximum rate",km:"Michaelis constant",apparentKm:"Apparent Km",apparentVmax:"Apparent Vmax",increase:"Increase",same:"No change",decrease:"Decrease",
competitive:"Competitive inhibition",pure:"Pure noncompetitive inhibition",uncompetitive:"Uncompetitive inhibition",mixed:"Mixed inhibition",unclassified:"Does not match these four classical patterns",
caveat:"Classification follows classical models and apparent parameter changes. Biological conclusions require suitable data and model assumptions.",
intro:"Original educational content; independent of publisher text and figures",takeaway:"Key takeaway:",attempts:"Saved attempts",best:"Best"
}};
export type MessageKey=keyof typeof messages.fa;
type Value={locale:Locale;setLocale:(v:Locale)=>void;t:(key:MessageKey)=>string};
const Context=createContext<Value|null>(null);
function getInitial():Locale{try{return localStorage.getItem("bioacademy.locale.v1")==="en"?"en":"fa";}catch{return "fa";}}
export function I18nProvider({children}:{children:ReactNode}){const [locale,set]=useState<Locale>(getInitial);const setLocale=(v:Locale)=>{set(v);try{localStorage.setItem("bioacademy.locale.v1",v);}catch{/* Session-only preference. */}};useEffect(()=>{document.documentElement.lang=locale;document.documentElement.dir=locale==="fa"?"rtl":"ltr";},[locale]);const value=useMemo(()=>({locale,setLocale,t:(key:MessageKey)=>messages[locale][key]??messages.fa[key]??key}),[locale]);return <Context.Provider value={value}>{children}</Context.Provider>;}
export function useI18n(){const value=useContext(Context);if(!value)throw new Error("useI18n must be used within I18nProvider");return value;}
