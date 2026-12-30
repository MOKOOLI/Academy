export interface DeepGlossaryTerm {
  termFa: string;
  termEn: string;
  definitionFa: string;
  definitionEn: string;
}
export interface DeepEquation {
  labelFa: string;
  labelEn: string;
  formula: string;
  interpretationFa: string;
  interpretationEn: string;
  assumptionsFa: string;
  assumptionsEn: string;
}
export interface DeepMechanism {
  titleFa: string;
  titleEn: string;
  stepsFa: string[];
  stepsEn: string[];
}
export interface DeepWorkedExample {
  titleFa: string;
  titleEn: string;
  promptFa: string;
  promptEn: string;
  solutionFa: string[];
  solutionEn: string[];
  answerFa: string;
  answerEn: string;
}
export interface DeepMisconception {
  claimFa: string;
  claimEn: string;
  correctionFa: string;
  correctionEn: string;
}
export interface DeepConceptMap {
  summaryFa: string;
  summaryEn: string;
  nodesFa: string[];
  nodesEn: string[];
  linksFa: string[];
  linksEn: string[];
}
export interface DeepLessonExtension {
  chapterId: string;
  glossary: DeepGlossaryTerm[];
  equations: DeepEquation[];
  mechanisms: DeepMechanism[];
  workedExamples: DeepWorkedExample[];
  misconceptions: DeepMisconception[];
  conceptMap: DeepConceptMap;
}

export const deepLessonExtensions: Record<string, DeepLessonExtension> = {
  "lehninger-01": {
    chapterId: "lehninger-01",
    glossary: [
      { termFa: "سامانه باز", termEn: "Open system", definitionFa: "سامانه‌ای که با محیط ماده و انرژی مبادله می‌کند؛ سلول برای حفظ سازمان درونی به چنین تبادلی نیاز دارد.", definitionEn: "A system that exchanges matter and energy with its surroundings; cells require these exchanges to maintain internal organization." },
      { termFa: "انرژی آزاد گیبس", termEn: "Gibbs free energy", definitionFa: "کمیتی که در دما و فشار ثابت، جهت مطلوب ترمودینامیکی یک تغییر را توصیف می‌کند؛ مقدار آن به شرایط واقعی واکنش وابسته است.", definitionEn: "A thermodynamic quantity that describes the favorability of a change at constant temperature and pressure; its value depends on the actual reaction conditions." },
      { termFa: "تعادل شیمیایی", termEn: "Chemical equilibrium", definitionFa: "حالتی که سرعت رفت و برگشت برابر است و غلظت‌ها در مقیاس ماکروسکوپی ثابت می‌مانند؛ واکنش‌های مولکولی متوقف نمی‌شوند.", definitionEn: "A state in which forward and reverse rates are equal and macroscopic concentrations remain constant; molecular reactions do not stop." },
      { termFa: "کوپل‌شدن واکنش", termEn: "Reaction coupling", definitionFa: "اتصال ترمودینامیکی یک فرایند نامطلوب به فرایندی مطلوب از طریق واسطه مشترک یا سازوکار آنزیمی سازگار، به‌گونه‌ای که ΔG کل منفی شود.", definitionEn: "Thermodynamic linkage of an unfavorable process to a favorable one through a shared intermediate or compatible enzyme mechanism so that the combined ΔG is negative." },
      { termFa: "برهم‌کنش غیرکووالانسی", termEn: "Noncovalent interaction", definitionFa: "برهم‌کنشی مانند پیوند هیدروژنی، جاذبه الکترواستاتیک یا واندروالس که معمولاً از پیوند کووالانسی ضعیف‌تر و برگشت‌پذیرتر است.", definitionEn: "An interaction such as hydrogen bonding, electrostatic attraction, or van der Waals forces that is generally weaker and more reversible than a covalent bond." },
      { termFa: "حالت استاندارد زیست‌شیمیایی", termEn: "Biochemical standard state", definitionFa: "قرارداد مرجع برای بیان کمیت‌هایی مانند ΔG°′ که شرایط یون هیدروژن را در pH مرجع زیست‌شیمیایی در نظر می‌گیرد؛ با شرایط واقعی سلول یکسان نیست.", definitionEn: "A reference convention for quantities such as ΔG°′ that treats hydrogen-ion activity at the biochemical reference pH; it is not the same as actual intracellular conditions." }
    ],
    equations: [
      { labelFa: "رابطه آنتالپی، آنتروپی و انرژی آزاد", labelEn: "Enthalpy, entropy, and free energy", formula: "ΔG = ΔH − TΔS", interpretationFa: "تغییر انرژی آزاد از سهم آنتالپی و سهم آنتروپی در دمای مطلق T حاصل می‌شود. واحدهای ΔH و TΔS باید یکسان باشند.", interpretationEn: "The free-energy change combines enthalpic and entropic contributions at absolute temperature T. ΔH and TΔS must use consistent units.", assumptionsFa: "برای تغییر در دما و فشار ثابت؛ قرارداد علامت و واحدها باید مشخص باشد.", assumptionsEn: "Applies to a change at constant temperature and pressure; sign convention and units must be consistent." },
      { labelFa: "وابستگی ΔG به نسبت واکنش", labelEn: "Dependence of ΔG on the reaction quotient", formula: "ΔG = ΔG°′ + RT ln Q", interpretationFa: "ΔG°′ مرجع استاندارد زیست‌شیمیایی است؛ Q نسبت فعالیت محصولات به واکنش‌دهنده‌ها با توان ضرایب استوکیومتری است. بنابراین ΔG با غلظت‌های واقعی تغییر می‌کند.", interpretationEn: "ΔG°′ is the biochemical standard reference; Q is the product-to-reactant activity ratio raised to stoichiometric powers. Actual concentrations therefore change ΔG.", assumptionsFa: "از R و T با واحد سازگار استفاده کن و فعالیت‌ها را در صورت نیاز به‌جای غلظت خام در نظر بگیر.", assumptionsEn: "Use compatible units for R and T, and use activities rather than raw concentrations when required." },
      { labelFa: "رابطه انرژی استاندارد و ثابت تعادل", labelEn: "Standard free energy and equilibrium constant", formula: "ΔG°′ = −RT ln K′eq", interpretationFa: "ثابت تعادل، نسبت محصولات به واکنش‌دهنده‌ها در تعادل را بیان می‌کند. K′eq بزرگ‌تر از یک با ΔG°′ منفی سازگار است.", interpretationEn: "The equilibrium constant expresses the product-to-reactant ratio at equilibrium. K′eq greater than one corresponds to negative ΔG°′.", assumptionsFa: "K′eq بی‌بُعد و بر پایه حالت استاندارد زیست‌شیمیایی تعریف می‌شود.", assumptionsEn: "K′eq is dimensionless and defined using the biochemical standard-state convention." }
    ],
    mechanisms: [
      { titleFa: "کوپل‌شدن هیدرولیز ATP به یک واکنش ساخت", titleEn: "Coupling ATP hydrolysis to a biosynthetic reaction", stepsFa: ["واکنش ساخت به‌تنهایی ΔG مثبت دارد و در شرایط موردنظر پیش نمی‌رود.", "آنزیم، یک واسطه مشترک یا حدواسط فسفریله ایجاد می‌کند؛ ATP صرفاً در کنار واکنش قرار نمی‌گیرد.", "هیدرولیز ATP و تبدیل سوبسترا در یک چرخه سازگار به هم متصل می‌شوند.", "ΔG مجموع دو فرایند محاسبه می‌شود؛ اگر منفی باشد، جهت کلی از نظر ترمودینامیکی مطلوب است."], stepsEn: ["The biosynthetic reaction alone has positive ΔG and is not favorable under the stated conditions.", "An enzyme creates a shared intermediate or phosphorylated intermediate; ATP is not merely placed beside the reaction.", "ATP hydrolysis and substrate conversion are linked within a compatible catalytic cycle.", "The ΔG values are summed; if the total is negative, the overall process is thermodynamically favorable."] },
      { titleFa: "رسیدن به تعادل پویا", titleEn: "Approach to dynamic equilibrium", stepsFa: ["غلظت اولیه واکنش‌دهنده و محصول، Q را تعیین می‌کند.", "اگر Q کمتر از K′eq باشد، ΔG منفی و شار خالص رو به محصول است.", "با افزایش Q، سهم RT ln Q افزایش می‌یابد و ΔG به صفر نزدیک می‌شود.", "در تعادل، Q برابر K′eq و ΔG برابر صفر است؛ تبادل مولکولی ادامه دارد."], stepsEn: ["Initial reactant and product levels determine Q.", "If Q is below K′eq, ΔG is negative and net flux is toward products.", "As Q rises, the RT ln Q term increases and ΔG approaches zero.", "At equilibrium, Q equals K′eq and ΔG is zero; molecular exchange continues."] },
      { titleFa: "ساخت اختصاصیت با برهم‌کنش‌های ضعیف", titleEn: "Building specificity from weak interactions", stepsFa: ["سطح مولکولی مکمل، چند جایگاه تماس را در فاصله و جهت مناسب قرار می‌دهد.", "پیوندهای هیدروژنی، جاذبه‌های الکترواستاتیک و واندروالس به‌صورت جمعی مشارکت می‌کنند.", "آب و محیط یونی بر قدرت و پایداری تماس‌ها اثر می‌گذارند.", "برگشت‌پذیری مجموعه تماس‌ها اجازه اتصال، جدایش و تنظیم را می‌دهد."], stepsEn: ["A complementary molecular surface positions several contact sites at suitable distances and orientations.", "Hydrogen bonds, electrostatic attractions, and van der Waals contacts contribute collectively.", "Water and the ionic environment influence interaction strength and stability.", "The reversibility of these contacts permits binding, dissociation, and regulation."] }
    ],
    workedExamples: [
      { titleFa: "محاسبه ΔG در شرایط واقعی", titleEn: "Calculate ΔG under actual conditions", promptFa: "در ۲۹۸ کلوین، ΔG°′ یک واکنش برابر ۱۰− کیلوژول بر مول و Q برابر ۱۰۰ است. با R = 0.008314 kJ·mol⁻¹·K⁻¹، ΔG را برآورد کن.", promptEn: "At 298 K, a reaction has ΔG°′ = −10 kJ·mol⁻¹ and Q = 100. Estimate ΔG using R = 0.008314 kJ·mol⁻¹·K⁻¹.", solutionFa: ["RT = 0.008314 × 298 ≈ 2.48 kJ·mol⁻¹.", "ln(100) ≈ 4.605؛ پس RT ln Q ≈ 2.48 × 4.605 ≈ 11.42 kJ·mol⁻¹.", "ΔG ≈ −10 + 11.42 = +1.42 kJ·mol⁻¹."], solutionEn: ["RT = 0.008314 × 298 ≈ 2.48 kJ·mol⁻¹.", "ln(100) ≈ 4.605; therefore RT ln Q ≈ 2.48 × 4.605 ≈ 11.42 kJ·mol⁻¹.", "ΔG ≈ −10 + 11.42 = +1.42 kJ·mol⁻¹."], answerFa: "در این ترکیب غلظتی، ΔG مثبت است؛ منفی‌بودن ΔG°′ به‌تنهایی جهت واقعی را تعیین نمی‌کند.", answerEn: "At this composition, ΔG is positive; a negative ΔG°′ alone does not determine the actual direction." },
      { titleFa: "تفسیر ثابت تعادل", titleEn: "Interpret an equilibrium constant", promptFa: "اگر ΔG°′ برابر ۵.۷ کیلوژول بر مول منفی باشد و RT حدود ۲.۴۸ کیلوژول بر مول باشد، K′eq تقریباً چقدر است؟", promptEn: "If ΔG°′ is −5.7 kJ·mol⁻¹ and RT is approximately 2.48 kJ·mol⁻¹, estimate K′eq.", solutionFa: ["از رابطه ln K′eq = −ΔG°′/RT استفاده کن.", "ln K′eq ≈ 5.7/2.48 ≈ 2.30.", "با گرفتن نمایی، K′eq ≈ e²·³⁰ ≈ 10."], solutionEn: ["Use ln K′eq = −ΔG°′/RT.", "ln K′eq ≈ 5.7/2.48 ≈ 2.30.", "Exponentiating gives K′eq ≈ e²·³⁰ ≈ 10."], answerFa: "K′eq تقریباً ۱۰ است؛ در تعادل، نسبت فعالیت محصول به واکنش‌دهنده با ضرایب استوکیومتری تقریباً ده است.", answerEn: "K′eq is approximately 10; at equilibrium, the stoichiometrically weighted product-to-reactant activity ratio is about ten." }
    ],
    misconceptions: [
      { claimFa: "اگر ΔG°′ منفی باشد، واکنش در هر شرایطی رو به محصول می‌رود.", claimEn: "If ΔG°′ is negative, the reaction proceeds toward products under every condition.", correctionFa: "جهت واقعی را ΔG تعیین می‌کند و ΔG به Q وابسته است؛ انباشت محصول می‌تواند ΔG را مثبت کند.", correctionEn: "Actual direction is determined by ΔG, which depends on Q; product accumulation can make ΔG positive." },
      { claimFa: "واکنش با ΔG منفی الزاماً سریع است.", claimEn: "A reaction with negative ΔG must be fast.", correctionFa: "ΔG مطلوبیت ترمودینامیکی را توصیف می‌کند، نه سرعت. سرعت به سد انرژی فعال‌سازی و سازوکار وابسته است.", correctionEn: "ΔG describes thermodynamic favorability, not rate. Rate depends on the activation barrier and mechanism." },
      { claimFa: "در تعادل، واکنش متوقف می‌شود.", claimEn: "At equilibrium, the reaction stops.", correctionFa: "تعادل پویاست؛ سرعت رفت و برگشت برابر است و تغییر خالص قابل مشاهده صفر می‌شود.", correctionEn: "Equilibrium is dynamic: forward and reverse rates are equal, so the net observable change is zero." },
      { claimFa: "ATP می‌تواند هر واکنش نامطلوبی را فقط با حضور فیزیکی خود پیش ببرد.", claimEn: "ATP can drive any unfavorable reaction simply by being present.", correctionFa: "کوپل‌شدن باید از نظر سازوکار آنزیمی و واسطه مشترک واقعی باشد؛ جمع ΔG فرایندهای مستقل، کوپل‌شدن را تضمین نمی‌کند.", correctionEn: "Coupling requires a real shared intermediate or compatible enzyme mechanism; merely adding independent ΔG values does not create coupling." }
    ],
    conceptMap: {
      summaryFa: "ساختار و برهم‌کنش مولکولی، رفتار شیمیایی را شکل می‌دهد؛ ΔG جهت مطلوب را در شرایط واقعی نشان می‌دهد و آنزیم‌ها مسیر رسیدن به تعادل را از نظر سرعت تنظیم می‌کنند.",
      summaryEn: "Molecular structure and interactions shape chemical behavior; ΔG indicates favorability under actual conditions, while enzymes regulate the rate of approach to equilibrium.",
      nodesFa: ["ساختار مولکولی", "برهم‌کنش‌ها", "ΔG و Q", "تعادل", "کوپل‌شدن ATP", "عملکرد زیستی"],
      nodesEn: ["Molecular structure", "Interactions", "ΔG and Q", "Equilibrium", "ATP coupling", "Biological function"],
      linksFa: ["ساختار، نوع و آرایش برهم‌کنش‌ها را تعیین می‌کند.", "Q همراه ΔG°′، ΔG واقعی را تعیین می‌کند.", "ΔG منفی جهت خالص مطلوب را مشخص می‌کند؛ نه سرعت را.", "کوپل‌شدن سازگار می‌تواند ΔG کل را منفی کند.", "برهم‌کنش‌های برگشت‌پذیر، اختصاصیت و تنظیم را ممکن می‌کنند."],
      linksEn: ["Structure determines the type and arrangement of interactions.", "Q together with ΔG°′ determines actual ΔG.", "Negative ΔG indicates a favorable net direction, not reaction speed.", "Compatible coupling can make the total ΔG negative.", "Reversible interactions enable specificity and regulation."]
    }
  },
  "lehninger-02": {
    chapterId: "lehninger-02",
    glossary: [
      { termFa: "پیوند هیدروژنی", termEn: "Hydrogen bond", definitionFa: "برهم‌کنشی جهت‌دار میان دهنده پیوند هیدروژنی و پذیرنده دارای جفت‌الکترون؛ در آب و ساختار زیست‌مولکول‌ها اهمیت دارد.", definitionEn: "A directional interaction between a hydrogen-bond donor and an electron-pair acceptor; important in water and biomolecular structure." },
      { termFa: "اثر آب‌گریزی", termEn: "Hydrophobic effect", definitionFa: "تمایل سطوح غیرقطبی به تجمع در آب که عمدتاً از پیامدهای ترمودینامیکی سازمان‌یافتگی آب پیرامون آن‌ها ناشی می‌شود؛ یک پیوند مستقل نیست.", definitionEn: "The tendency of nonpolar surfaces to associate in water, arising largely from thermodynamic consequences of water organization around them; it is not a separate bond." },
      { termFa: "pH", termEn: "pH", definitionFa: "معیاری لگاریتمی از فعالیت یون هیدروژن؛ در محلول‌های رقیق می‌توان آن را تقریباً با غلظت H⁺ برآورد کرد.", definitionEn: "A logarithmic measure of hydrogen-ion activity; in dilute solutions it can be approximated using H⁺ concentration." },
      { termFa: "pKa", termEn: "pKa", definitionFa: "منفی لگاریتم ثابت تفکیک اسید؛ در مدل ساده، در pH برابر pKa دو شکل پروتونه و دپروتونه تقریباً برابرند.", definitionEn: "The negative logarithm of an acid dissociation constant; in a simple model, protonated and deprotonated forms are approximately equal at pH = pKa." },
      { termFa: "بافر", termEn: "Buffer", definitionFa: "سامانه‌ای از اسید ضعیف و باز مزدوج آن که در محدوده مناسب، تغییر pH در برابر افزودن مقدار محدود اسید یا باز را کاهش می‌دهد.", definitionEn: "A weak-acid/conjugate-base system that resists pH change over an appropriate range when limited acid or base is added." },
      { termFa: "فشار اسمزی", termEn: "Osmotic pressure", definitionFa: "فشاری که برای متوقف‌کردن جریان خالص حلال از غشای نیمه‌تراوا لازم است؛ در محلول رقیق به غلظت ذرات حل‌شونده وابسته است.", definitionEn: "The pressure required to stop net solvent flow across a semipermeable membrane; in dilute solutions it depends on solute-particle concentration." }
    ],
    equations: [
      { labelFa: "تعریف pH", labelEn: "Definition of pH", formula: "pH = −log₁₀ a(H⁺) ≈ −log₁₀[H⁺]", interpretationFa: "pH با افزایش ده‌برابری فعالیت H⁺ یک واحد کاهش می‌یابد. تقریب غلظتی برای محلول‌های رقیق مناسب‌تر است.", interpretationEn: "A tenfold increase in hydrogen-ion activity lowers pH by one unit. The concentration approximation is most suitable for dilute solutions.", assumptionsFa: "در محلول‌های غلیظ، فعالیت و ضریب فعالیت را از غلظت جدا کن.", assumptionsEn: "In concentrated solutions, distinguish activity and activity coefficients from concentration." },
      { labelFa: "هندرسون–هاسلبالخ", labelEn: "Henderson–Hasselbalch equation", formula: "pH = pKa + log₁₀([A⁻]/[HA])", interpretationFa: "نسبت باز مزدوج به اسید ضعیف، pH را نسبت به pKa جابه‌جا می‌کند. وقتی دو غلظت برابرند، pH تقریباً برابر pKa است.", interpretationEn: "The conjugate-base to weak-acid ratio shifts pH relative to pKa. When the two concentrations are equal, pH is approximately pKa.", assumptionsFa: "برای بافر مناسب و با فرض رفتار نزدیک به ایده‌آل؛ نزدیک ظرفیت حدی بافر، تقریب ضعیف می‌شود.", assumptionsEn: "For a suitable buffer behaving approximately ideally; the approximation weakens near the buffer's capacity limits." },
      { labelFa: "فشار اسمزی محلول رقیق", labelEn: "Osmotic pressure of a dilute solution", formula: "Π = iCRT", interpretationFa: "فشار اسمزی با ضریب وان‌ت‌هوف i، غلظت مولار ذرات C، ثابت گازها R و دمای مطلق T متناسب است.", interpretationEn: "Osmotic pressure is proportional to van't Hoff factor i, particle molarity C, gas constant R, and absolute temperature T.", assumptionsFa: "برای محلول رقیق؛ i به تفکیک ذرات و رفتار حل‌شونده بستگی دارد.", assumptionsEn: "For dilute solutions; i depends on particle dissociation and solute behavior." },
      { labelFa: "خودیونش آب", labelEn: "Water ionization product", formula: "Kᵥ = a(H⁺) × a(OH⁻)", interpretationFa: "در دمای ثابت، حاصل‌ضرب فعالیت H⁺ و OH⁻ در آب مقدار مشخصی دارد؛ مقدار آن با دما تغییر می‌کند.", interpretationEn: "At fixed temperature, the product of H⁺ and OH⁻ activities in water has a characteristic value; it changes with temperature.", assumptionsFa: "Kw را برای دمای موردنظر به‌کار ببر؛ خنثی‌بودن آب الزاماً به معنی pH=7 در هر دما نیست.", assumptionsEn: "Use Kw for the stated temperature; neutrality does not necessarily mean pH = 7 at every temperature." }
    ],
    mechanisms: [
      { titleFa: "شبکه پیوند هیدروژنی آب", titleEn: "The hydrogen-bond network of water", stepsFa: ["اکسیژن آب قطبی است و بار جزئی منفی دارد؛ هیدروژن‌ها بار جزئی مثبت دارند.", "هر مولکول می‌تواند در آرایش مناسب تا چهار پیوند هیدروژنی با همسایه‌ها برقرار کند.", "پیوندها پیوسته شکسته و دوباره تشکیل می‌شوند؛ شبکه آب پویا است.", "این شبکه به گرمای ویژه، گرمای تبخیر و حلال‌پوشی یون‌ها و گروه‌های قطبی کمک می‌کند."], stepsEn: ["Water oxygen is polar and partially negative; its hydrogens are partially positive.", "In suitable geometry, each molecule can form up to four hydrogen bonds with neighbors.", "Bonds continually break and reform, making the water network dynamic.", "This network contributes to heat capacity, heat of vaporization, and hydration of ions and polar groups."] },
      { titleFa: "اثر آب‌گریزی و تجمع سطوح غیرقطبی", titleEn: "The hydrophobic effect and nonpolar association", stepsFa: ["سطح غیرقطبی نمی‌تواند با آب پیوند هیدروژنی مطلوب برقرار کند.", "آرایش آب پیرامون سطح غیرقطبی محدودتر می‌شود؛ هزینه آنتروپی و انرژی آزاد به اندازه و هندسه سطح وابسته است.", "تجمع سطوح غیرقطبی می‌تواند سطح تماس آب با آن‌ها را کاهش دهد.", "این اثر به تاخوردگی پروتئین، تشکیل غشا و شناسایی مولکولی کمک می‌کند؛ نیروی مستقل و ساده‌ای به نام «پیوند آب‌گریز» وجود ندارد."], stepsEn: ["A nonpolar surface cannot form favorable hydrogen bonds with water.", "Water organization around the nonpolar surface becomes more constrained; entropic and free-energy costs depend on surface size and geometry.", "Association of nonpolar surfaces can reduce their total exposure to water.", "This effect contributes to protein folding, membrane formation, and molecular recognition; there is no simple independent 'hydrophobic bond'." ] },
      { titleFa: "پاسخ بافر به افزودن اسید", titleEn: "How a buffer responds to added acid", stepsFa: ["در بافر HA/A⁻، جزء A⁻ باز مزدوج است.", "افزودن مقدار محدود H⁺، بخشی از A⁻ را به HA تبدیل می‌کند.", "نسبت [A⁻]/[HA] کاهش می‌یابد و pH طبق رابطه هندرسون–هاسلبالخ پایین می‌آید.", "تا زمانی که هر دو جزء در مقدار مناسب حضور داشته باشند، تغییر pH از محلول بدون بافر کمتر است."], stepsEn: ["In an HA/A⁻ buffer, A⁻ is the conjugate base.", "Adding a limited amount of H⁺ converts some A⁻ into HA.", "The [A⁻]/[HA] ratio falls and pH decreases according to Henderson–Hasselbalch.", "As long as both components remain in suitable amounts, the pH change is smaller than in an unbuffered solution."] }
    ],
    workedExamples: [
      { titleFa: "محاسبه pH بافر", titleEn: "Calculate a buffer pH", promptFa: "بافری با pKa برابر ۶.۱ و نسبت [A⁻]/[HA] برابر ۱۰ داریم. pH تقریبی را محاسبه کن.", promptEn: "A buffer has pKa = 6.1 and [A⁻]/[HA] = 10. Estimate its pH.", solutionFa: ["از رابطه pH = pKa + log₁₀([A⁻]/[HA]) استفاده کن.", "log₁₀(10)=1.", "pH = 6.1 + 1 = 7.1."], solutionEn: ["Use pH = pKa + log₁₀([A⁻]/[HA]).", "log₁₀(10) = 1.", "pH = 6.1 + 1 = 7.1."], answerFa: "pH تقریبی ۷.۱ است. این محاسبه برای بافر مناسب و رفتار نزدیک به ایده‌آل است.", answerEn: "The estimated pH is 7.1. This calculation assumes a suitable buffer behaving approximately ideally." },
      { titleFa: "برآورد فشار اسمزی", titleEn: "Estimate osmotic pressure", promptFa: "فشار اسمزی محلول رقیق یک ماده غیرالکترولیت با C=0.10 mol·L⁻¹ در ۲۹۸ K را با R=0.08206 L·atm·mol⁻¹·K⁻¹ برآورد کن.", promptEn: "Estimate the osmotic pressure of a dilute 0.10 mol·L⁻¹ non-electrolyte solution at 298 K using R = 0.08206 L·atm·mol⁻¹·K⁻¹.", solutionFa: ["برای غیرالکترولیت، i تقریباً ۱ است.", "Π = iCRT = 1 × 0.10 × 0.08206 × 298.", "Π ≈ 2.45 atm."], solutionEn: ["For a non-electrolyte, i is approximately 1.", "Π = iCRT = 1 × 0.10 × 0.08206 × 298.", "Π ≈ 2.45 atm."], answerFa: "فشار اسمزی حدود ۲.۴۵ اتمسفر است؛ این برآورد از مدل محلول رقیق استفاده می‌کند.", answerEn: "The osmotic pressure is about 2.45 atm; this estimate uses the dilute-solution model." }
    ],
    misconceptions: [
      { claimFa: "اثر آب‌گریزی یک پیوند شیمیایی مستقل میان دو مولکول غیرقطبی است.", claimEn: "The hydrophobic effect is an independent chemical bond between two nonpolar molecules.", correctionFa: "این اثر از پیامدهای ترمودینامیکی سازمان آب پیرامون سطوح غیرقطبی ناشی می‌شود و با پیوند کووالانسی یا هیدروژنی یکسان نیست.", correctionEn: "It arises from thermodynamic consequences of water organization around nonpolar surfaces and is not a covalent or hydrogen bond." },
      { claimFa: "پیوندهای هیدروژنی آب ثابت و دائمی‌اند.", claimEn: "Hydrogen bonds in water are fixed and permanent.", correctionFa: "شبکه پیوند هیدروژنی پویا است؛ پیوندها در مقیاس زمانی کوتاه شکسته و دوباره تشکیل می‌شوند.", correctionEn: "The hydrogen-bond network is dynamic; bonds break and reform on short timescales." },
      { claimFa: "تغییر یک واحد pH یعنی تغییر خطی و کوچک در [H⁺].", claimEn: "A one-unit pH change is a small linear change in [H⁺].", correctionFa: "مقیاس pH لگاریتمی است؛ یک واحد تغییر، تقریباً معادل تغییر ده‌برابری فعالیت H⁺ است.", correctionEn: "The pH scale is logarithmic; a one-unit change corresponds to about a tenfold change in H⁺ activity." },
      { claimFa: "هر محلول خنثی الزاماً pH برابر ۷ دارد.", claimEn: "Every neutral solution must have pH 7.", correctionFa: "خنثی‌بودن یعنی فعالیت H⁺ و OH⁻ برابر است؛ مقدار pH خنثی با دما تغییر می‌کند.", correctionEn: "Neutrality means equal H⁺ and OH⁻ activities; the pH of neutrality changes with temperature." }
    ],
    conceptMap: {
      summaryFa: "قطبیت آب و شبکه پیوند هیدروژنی، حلال‌پوشی و رفتار زیست‌مولکول‌ها را شکل می‌دهد؛ pH و بافرها یونش را کنترل می‌کنند و فشار اسمزی به تعداد ذرات حل‌شونده وابسته است.",
      summaryEn: "Water polarity and its hydrogen-bond network shape hydration and biomolecular behavior; pH and buffers control ionization, while osmotic pressure depends on the number of dissolved particles.",
      nodesFa: ["قطبیت آب", "پیوند هیدروژنی", "حلال‌پوشی", "اثر آب‌گریزی", "pH و pKa", "بافر", "فشار اسمزی"],
      nodesEn: ["Water polarity", "Hydrogen bonding", "Hydration", "Hydrophobic effect", "pH and pKa", "Buffer", "Osmotic pressure"],
      linksFa: ["قطبیت آب امکان پیوند هیدروژنی و حلال‌پوشی یون‌ها را فراهم می‌کند.", "اثر آب‌گریزی از رفتار آب پیرامون سطوح غیرقطبی ناشی می‌شود.", "pH نسبت شکل‌های یونیده و غیریونیده را تغییر می‌دهد.", "بافر با تبدیل A⁻ به HA یا برعکس، تغییر pH را محدود می‌کند.", "تعداد ذرات حل‌شونده در فشار اسمزی نقش دارد."],
      linksEn: ["Water polarity enables hydrogen bonding and ion hydration.", "The hydrophobic effect emerges from water behavior around nonpolar surfaces.", "pH changes the ratio of ionized and unionized forms.", "A buffer limits pH change by converting A⁻ to HA or vice versa.", "The number of dissolved particles contributes to osmotic pressure."]
    }
  }
};
