export type EnzymeQuestion={id:string;prompt:string;options:string[];correctIndex:number;explanation:string};
export type EnzymeLessonContent={title:string;objectives:string[];sections:{title:string;body:string;takeaway:string}[];equations:{name:string;expression:string;meaning:string}[];mechanism:{step:string;detail:string}[];workedExample:{question:string;calculation:string;answer:string};misconceptions:{claim:string;correction:string}[];caseStudy:{title:string;scenario:string;questions:string[]};questions:EnzymeQuestion[];references:string[]};
export type EnzymeLessonPack=EnzymeLessonContent&{
 id:string;chapterId:string;status:"lesson-draft";en?:EnzymeLessonContent;
 sections:{title:string;body:string;takeaway:string}[];
 equations:{name:string;expression:string;meaning:string}[];
 mechanism:{step:string;detail:string}[];
 workedExample:{question:string;calculation:string;answer:string};
 misconceptions:{claim:string;correction:string}[];
 caseStudy:{title:string;scenario:string;questions:string[]};
 questions:EnzymeQuestion[];
 references:string[];
};
export const enzymeLesson:EnzymeLessonPack={
 id:"lehninger-06-enzyme-kinetics-v1",chapterId:"lehninger-06",title:"آنزیم‌ها: کاتالیز، سینتیک و مهار",
 status:"lesson-draft",
 objectives:[
  "تفاوت انرژی آزاد واکنش و انرژی فعال‌سازی را توضیح بده.",
  "فرض‌های مدل ساده مایکلـیس–منتن و معنای Km و Vmax را بیان کن.",
  "kcat و کارایی کاتالیتیکی kcat/Km را از هم تفکیک کن.",
  "الگوی مهار رقابتی، نارقابتی خالص و uncompetitive را از تغییرات پارامترها تشخیص بده.",
  "دادهٔ سرعت اولیه را برای پیش‌بینی رفتار آنزیم در غلظت‌های مختلف سوبسترا به کار ببر."
 ],
 sections:[
  {title:"۱. آنزیم چه چیزی را تغییر می‌دهد؟",body:"آنزیم با فراهم‌کردن مسیر واکنشی با سد انرژی فعال‌سازی کمتر، سرعت رسیدن به تعادل را افزایش می‌دهد. آنزیم ΔG کلی واکنش، اختلاف انرژی آزاد میان واکنش‌دهنده و محصول، یا جایگاه تعادل را تغییر نمی‌دهد؛ کاتالیزور در پایان چرخه بازتولید می‌شود. یکی از راه‌های اصلی کاتالیز، پایدارکردن حالت گذار از طریق برهم‌کنش‌های مکمل با آن است.",takeaway:"سرعت واکنش تغییر می‌کند؛ ترمودینامیک و تعادل واکنش عوض نمی‌شوند."},
  {title:"۲. مدل ساده مایکلـیس–منتن",body:"در مدل پایه، آنزیم E به سوبسترا S متصل می‌شود و کمپلکس ES می‌سازد؛ ES سپس محصول P را آزاد می‌کند و آنزیم بازتولید می‌شود. برای تفسیر رابطه مایکلـیس–منتن معمولاً سرعت اولیه اندازه‌گیری می‌شود، غلظت سوبسترا نسبت به آنزیم زیاد است و فرض حالت پایای ES به کار می‌رود. در این شرایط، سرعت اولیه با افزایش [S] به Vmax نزدیک می‌شود.",takeaway:"در [S] برابر Km، سرعت اولیه نصف Vmax است؛ این تفسیر به مدل ساده و شرایط آن وابسته است."},
  {title:"۳. Km، Vmax و kcat",body:"Vmax سرعت حدی در اشباع آنزیم از سوبستراست و با مقدار آنزیم فعال متناسب است. Km غلظت سوبسترایی است که در مدل ساده سرعت را به نصف Vmax می‌رساند؛ Km لزوماً معادل ثابت اتصال یا سنجهٔ مستقیم میل اتصال نیست. kcat تعداد مولکول‌های سوبسترا تبدیل‌شده به محصول به‌ازای هر جایگاه فعال در واحد زمان، در شرایط اشباع است. نسبت kcat/Km برای مقایسه کارایی کاتالیتیکی در غلظت‌های پایین سوبسترا مفید است.",takeaway:"Km، Vmax و kcat سه مفهوم متفاوت‌اند؛ آن‌ها را به‌جای یکدیگر به کار نبر."},
  {title:"۴. الگوهای مهار",body:"مهارکنندهٔ رقابتی با سوبسترا برای اتصال به آنزیم آزاد رقابت می‌کند؛ در مدل ساده، Km ظاهری افزایش می‌یابد اما Vmax تغییر نمی‌کند. مهار نارقابتی خالص به E و ES با تمایل برابر متصل می‌شود؛ Vmax کاهش می‌یابد و Km ثابت می‌ماند. مهار uncompetitive فقط به ES متصل می‌شود؛ هر دو Vmax و Km ظاهری کاهش می‌یابند. مهار مختلط می‌تواند هر دو پارامتر را تغییر دهد و نباید با نارقابتی خالص یکی دانسته شود.",takeaway:"نوع مهار را از الگوی تغییر Km و Vmax تشخیص بده؛ به اسم مهارکننده اکتفا نکن."}
 ],
 equations:[
  {name:"مایکلـیس–منتن",expression:"v₀ = Vmax × [S] / (Km + [S])",meaning:"سرعت اولیه در مدل ساده بر حسب غلظت سوبسترا."},
  {name:"سرعت حدی",expression:"Vmax = kcat × [E]total",meaning:"در اشباع، سرعت حدی با مقدار آنزیم فعال متناسب است."},
  {name:"کارایی کاتالیتیکی",expression:"kcat / Km",meaning:"شاخص مفید کارایی در غلظت پایین سوبسترا؛ واحد معمول M⁻¹ s⁻¹."}
 ],
 mechanism:[
  {step:"اتصال",detail:"E + S ⇌ ES؛ سوبسترا در جایگاه فعال قرار می‌گیرد."},
  {step:"کاتالیز",detail:"برهم‌کنش‌های جایگاه فعال مسیر رسیدن به حالت گذار را تسهیل می‌کنند."},
  {step:"آزادسازی",detail:"ES → E + P؛ محصول آزاد می‌شود و آنزیم برای چرخه بعدی در دسترس است."}
 ],
 workedExample:{question:"اگر Vmax برابر 120 µmol·min⁻¹، Km برابر 2 mM و [S] برابر 2 mM باشد، سرعت اولیه چقدر است؟",calculation:"v₀ = 120 × 2 / (2 + 2) = 60 µmol·min⁻¹",answer:"۶۰ µmol·min⁻¹؛ چون [S] = Km، سرعت نصف Vmax است."},
 misconceptions:[
  {claim:"آنزیم ΔG واکنش را منفی‌تر می‌کند.",correction:"آنزیم سد انرژی فعال‌سازی را کاهش می‌دهد؛ ΔG و موقعیت تعادل تغییر نمی‌کنند."},
  {claim:"Km همیشه همان میل اتصال آنزیم به سوبستراست.",correction:"Km فقط در مدل ساده برابر غلظت سوبسترا در نصف Vmax است و لزوماً Kd نیست."},
  {claim:"هر مهارکننده‌ای با افزایش سوبسترا کنار زده می‌شود.",correction:"افزایش سوبسترا در مهار رقابتی می‌تواند اثر را جبران کند؛ برای مهارهای دیگر الگو متفاوت است."},
  {claim:"کاهش Vmax همیشه به معنی کاهش مقدار آنزیم است.",correction:"مهار غیررقابتی خالص و دیگر سازوکارهای مهاری نیز می‌توانند Vmax ظاهری را کاهش دهند."}
 ],
 caseStudy:{title:"پروندهٔ آزمایشگاه: مهار یک آنزیم",scenario:"در یک آزمایش سرعت اولیه، افزودن ترکیب X باعث افزایش Km ظاهری شده، اما Vmax در محدوده خطای آزمایش ثابت مانده است. با افزایش [S]، سرعت به همان حد نهایی کنترل نزدیک می‌شود.",questions:["کدام الگوی مهار با داده‌ها سازگارتر است؟","کدام مشاهدهٔ مستقل می‌تواند فرضیه را تقویت کند؟","چرا از این داده به‌تنهایی نمی‌توان دربارهٔ اتصال مولکولی یا اختصاصیت دارویی نتیجه قطعی گرفت؟"]},
 questions:[
  {id:"q1",prompt:"اثر مستقیم کاتالیز آنزیمی کدام است؟",options:["تغییر ΔG کلی واکنش","کاهش سد انرژی فعال‌سازی","جابجایی تعادل به سمت محصول","مصرف دائمی آنزیم"],correctIndex:1,explanation:"آنزیم مسیر با انرژی فعال‌سازی کمتر فراهم می‌کند؛ ΔG و تعادل را تغییر نمی‌دهد."},
  {id:"q2",prompt:"در مدل ساده مایکلـیس–منتن، وقتی [S] = Km باشد چه رخ می‌دهد؟",options:["v₀ = Vmax","v₀ = 2Vmax","v₀ = Vmax/2","واکنش متوقف می‌شود"],correctIndex:2,explanation:"جای‌گذاری [S]=Km در رابطه، v₀=Vmax/2 می‌دهد."},
  {id:"q3",prompt:"الگوی کلاسیک مهار رقابتی کدام است؟",options:["Km↑ و Vmax ثابت","Km ثابت و Vmax↓","Km↓ و Vmax↓","Km↑ و Vmax↓ در همه موارد"],correctIndex:0,explanation:"مهارکننده با سوبسترا برای آنزیم آزاد رقابت می‌کند؛ Km ظاهری بالا می‌رود ولی Vmax ثابت می‌ماند."},
  {id:"q4",prompt:"مهار uncompetitive در مدل ساده چه اثری دارد؟",options:["فقط Km افزایش می‌یابد","فقط Vmax کاهش می‌یابد","Km و Vmax هر دو کاهش می‌یابند","هیچ‌کدام تغییر نمی‌کنند"],correctIndex:2,explanation:"مهارکننده فقط به ES متصل می‌شود و هر دو پارامتر ظاهری کاهش می‌یابند."},
  {id:"q5",prompt:"kcat/Km بیش از همه برای چه مقایسه‌ای مفید است؟",options:["جرم مولکولی آنزیم‌ها","کارایی کاتالیتیکی در [S] پایین","pH بهینه همه آنزیم‌ها","مقدار ΔG واکنش"],correctIndex:1,explanation:"این نسبت در شرایط سوبسترای کم شاخصی از کارایی کاتالیتیکی است."}
 ],
 references:[
  "Nelson DL, Cox MM, Hoskins AA. Lehninger Principles of Biochemistry. 8th ed. Macmillan Learning; 2021. Chapter 6.",
  "Berg JM, Tymoczko JL, Gatto GJ Jr, Stryer L. Biochemistry. 9th ed. W.H. Freeman; 2019. Enzymes and enzyme kinetics."
 ]
 ,en:{
 title:"Enzymes: Catalysis, Kinetics, and Inhibition",
 objectives:["Explain the difference between reaction free energy and activation energy.","State the assumptions of the simple Michaelis–Menten model and interpret Km and Vmax.","Distinguish kcat from catalytic efficiency (kcat/Km).","Infer competitive, pure noncompetitive, and uncompetitive inhibition from parameter changes.","Use initial-rate data to predict enzyme behavior across substrate concentrations."],
 sections:[
 {title:"1. What do enzymes change?",body:"Enzymes increase the rate at which a reaction approaches equilibrium by providing a pathway with a lower activation-energy barrier. They do not change the overall reaction free-energy change (ΔG), the free-energy difference between reactants and products, or the equilibrium position. The catalyst is regenerated at the end of the catalytic cycle. A central catalytic strategy is preferential stabilization of the transition state through complementary interactions.",takeaway:"Reaction rate changes; reaction thermodynamics and equilibrium do not."},
 {title:"2. The simple Michaelis–Menten model",body:"In the basic model, enzyme E binds substrate S to form ES; ES then releases product P and regenerates the enzyme. Interpretation generally uses initial-rate measurements, substrate in excess over enzyme, and the steady-state assumption for ES. Under these conditions, initial velocity approaches Vmax as substrate concentration increases.",takeaway:"At [S] = Km, initial velocity is half of Vmax under the simple model assumptions."},
 {title:"3. Km, Vmax, and kcat",body:"Vmax is the limiting rate at enzyme saturation and is proportional to active enzyme concentration. Km is the substrate concentration at which the simple model predicts half-maximal velocity; it is not necessarily a binding constant or a direct measure of affinity. At saturation, kcat describes substrate molecules converted to product per active site per unit time. kcat/Km is useful for comparing catalytic efficiency at low substrate concentrations.",takeaway:"Km, Vmax, and kcat describe different properties and should not be used interchangeably."},
 {title:"4. Inhibition patterns",body:"A competitive inhibitor competes with substrate for free enzyme; in the simple model, apparent Km increases while Vmax is unchanged. A pure noncompetitive inhibitor binds E and ES with equal affinity; Vmax decreases while Km remains unchanged. An uncompetitive inhibitor binds only ES, decreasing both apparent Vmax and Km. Mixed inhibition can change both parameters and should not be conflated with pure noncompetitive inhibition.",takeaway:"Infer inhibition from the pattern of Km and Vmax changes, not from an inhibitor label alone."}],
 equations:[{name:"Michaelis–Menten equation",expression:"v₀ = Vmax × [S] / (Km + [S])",meaning:"Initial velocity as a function of substrate concentration in the simple model."},{name:"Limiting velocity",expression:"Vmax = kcat × [E]total",meaning:"At saturation, limiting velocity is proportional to active enzyme concentration."},{name:"Catalytic efficiency",expression:"kcat / Km",meaning:"A useful efficiency measure at low substrate concentration; commonly M⁻¹ s⁻¹."}],
 mechanism:[{step:"Binding",detail:"E + S ⇌ ES; substrate occupies the active site."},{step:"Catalysis",detail:"Active-site interactions facilitate the pathway toward the transition state."},{step:"Product release",detail:"ES → E + P; product is released and enzyme is available for another cycle."}],
 workedExample:{question:"If Vmax is 120 µmol·min⁻¹, Km is 2 mM, and [S] is 2 mM, what is the initial velocity?",calculation:"v₀ = 120 × 2 / (2 + 2) = 60 µmol·min⁻¹",answer:"60 µmol·min⁻¹; because [S] = Km, the velocity is half of Vmax."},
 misconceptions:[{claim:"Enzymes make reaction ΔG more negative.",correction:"Enzymes lower the activation-energy barrier; they do not change ΔG or the equilibrium position."},{claim:"Km is always the enzyme's substrate-binding affinity.",correction:"In the simple model Km is the substrate concentration at half Vmax; it is not necessarily equal to Kd."},{claim:"Every inhibitor can be overcome by adding more substrate.",correction:"More substrate can counter competitive inhibition, but other inhibition patterns behave differently."},{claim:"A lower Vmax always means less enzyme is present.",correction:"Pure noncompetitive and other inhibitory mechanisms can also lower apparent Vmax."}],
 caseStudy:{title:"Laboratory case: enzyme inhibition",scenario:"In an initial-rate experiment, adding compound X increases apparent Km, while Vmax remains unchanged within experimental error. At higher substrate concentration, the rate approaches the same limiting value as the control.",questions:["Which inhibition pattern best fits these data?","What independent observation could strengthen this hypothesis?","Why can these data alone not establish a molecular binding mode or drug specificity?"]},
 questions:[{id:"q1",prompt:"What is the direct effect of enzyme catalysis?",options:["Changing overall ΔG","Lowering the activation-energy barrier","Shifting equilibrium toward product","Permanently consuming the enzyme"],correctIndex:1,explanation:"An enzyme provides a lower-activation-energy pathway; it does not change ΔG or equilibrium."},{id:"q2",prompt:"In the simple Michaelis–Menten model, what happens when [S] = Km?",options:["v₀ = Vmax","v₀ = 2Vmax","v₀ = Vmax/2","The reaction stops"],correctIndex:2,explanation:"Substituting [S] = Km into the equation gives v₀ = Vmax/2."},{id:"q3",prompt:"Which pattern describes classical competitive inhibition?",options:["Km increases; Vmax is unchanged","Km is unchanged; Vmax decreases","Km and Vmax both decrease","Km and Vmax always both increase"],correctIndex:0,explanation:"The inhibitor competes with substrate for free enzyme, increasing apparent Km while Vmax remains unchanged."},{id:"q4",prompt:"What is the effect of uncompetitive inhibition in the simple model?",options:["Only Km increases","Only Vmax decreases","Both Km and Vmax decrease","Neither parameter changes"],correctIndex:2,explanation:"The inhibitor binds only ES, decreasing both apparent parameters."},{id:"q5",prompt:"What is kcat/Km especially useful for comparing?",options:["Enzyme molecular mass","Catalytic efficiency at low [S]","Optimal pH of all enzymes","Reaction ΔG"],correctIndex:1,explanation:"This ratio is a useful measure of catalytic efficiency when substrate concentration is low."}],
 references:["Nelson DL, Cox MM, Hoskins AA. Lehninger Principles of Biochemistry. 8th ed. Macmillan Learning; 2021. Chapter 6.","Berg JM, Tymoczko JL, Gatto GJ Jr, Stryer L. Biochemistry. 9th ed. W.H. Freeman; 2019. Enzymes and enzyme kinetics."]
 }
};