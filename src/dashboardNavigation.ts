import type {Locale} from "./i18n";

export type DashboardTopic = readonly [fa: string, en: string, categoryFa: string, categoryEn: string];

export function topicCategoryLabel(topic: DashboardTopic, locale: Locale): string {
  return locale === "en" ? topic[3] : topic[2];
}

export function facultyDestination(facultyId: string): "کتابخانه علمی" | "دانشکده‌ها" {
  return facultyId === "bio" ? "کتابخانه علمی" : "دانشکده‌ها";
}

export function formatLocalizedNumber(value: number, locale: Locale, minimumIntegerDigits = 1): string {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "fa-IR", {
    minimumIntegerDigits,
    useGrouping: false,
  }).format(value);
}
