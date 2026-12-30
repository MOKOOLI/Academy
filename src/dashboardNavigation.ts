import type {Locale} from "./i18n";

export type DashboardTopic = readonly [fa: string, en: string, categoryFa: string, categoryEn: string];

export function topicCategoryLabel(topic: DashboardTopic, locale: Locale): string {
  return locale === "en" ? topic[3] : topic[2];
}

export function facultyDestination(facultyId: string): "کتابخانه علمی" | "دانشکده‌ها" {
  return facultyId === "bio" ? "کتابخانه علمی" : "دانشکده‌ها";
}
