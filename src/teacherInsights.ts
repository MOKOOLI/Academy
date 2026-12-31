import {
  isMasteryAttempt,
  masteryDimensions,
  masteryTrend,
  type MasteryAttempt,
  type MasteryDimension,
} from "./chapterMastery";

export type TeacherInsightStore = {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
};

export type ChapterLearningInsight = {
  chapterId: string;
  title: string;
  attempts: number;
  latest: MasteryAttempt;
  trend: ReturnType<typeof masteryTrend>;
  weakestDimension: MasteryDimension | null;
  attentionReasons: string[];
  priority: number;
};

export type TeacherLearningInsights = {
  chapterCount: number;
  attemptCount: number;
  repairCount: number;
  developingCount: number;
  averageLatestScore: number | null;
  priorities: ChapterLearningInsight[];
};

/**
 * Aggregates only validated, chapter-scoped local self-assessments.
 * These are learner reflections, not objective grades or verified mastery.
 */
export function buildTeacherLearningInsights(
  store: TeacherInsightStore,
  titles: Record<string, string> = {},
): TeacherLearningInsights {
  const histories = new Map<string, MasteryAttempt[]>();
  let storageLength: number;
  try {
    storageLength = store.length;
  } catch {
    return { chapterCount: 0, attemptCount: 0, repairCount: 0, developingCount: 0, averageLatestScore: null, priorities: [] };
  }
  for (let index = 0; index < storageLength; index += 1) {
    let key: string | null;
    try {
      key = store.key(index);
    } catch {
      continue;
    }
    if (!key?.startsWith("bioacademy.mastery.v1:")) continue;
    const chapterId = key.slice("bioacademy.mastery.v1:".length);
    if (!chapterId) continue;
    try {
      const parsed: unknown = JSON.parse(store.getItem(key) ?? "null");
      if (!Array.isArray(parsed)) continue;
      const attempts = parsed
        .filter((item): item is MasteryAttempt => isMasteryAttempt(item, chapterId))
        .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
        .slice(-20);
      if (attempts.length) histories.set(chapterId, attempts);
    } catch {
      // Corrupt or inaccessible local records are ignored, never repaired silently.
    }
  }

  const priorities: ChapterLearningInsight[] = [...histories.entries()].map(([chapterId, history]) => {
    const latest = history[history.length - 1];
    const trend: ReturnType<typeof masteryTrend> = masteryTrend(history);
    const weak = masteryDimensions
      .filter((dimension) => latest.scores[dimension.key] <= 2)
      .sort((a, b) => latest.scores[a.key] - latest.scores[b.key])[0];
    const attentionReasons: string[] = [];
    if (latest.status === "repair") attentionReasons.push("repair");
    else if (latest.status === "developing") attentionReasons.push("developing");
    if (latest.misconceptions.includes("confidence-overreach")) attentionReasons.push("confidence-overreach");
    if (weak) attentionReasons.push("weakest-dimension");
    const priority = (latest.status === "repair" ? 300 : latest.status === "developing" ? 200 : 0)
      + (latest.misconceptions.includes("confidence-overreach") ? 50 : 0)
      + (weak ? 20 - latest.scores[weak.key] : 0);
    const trend: ChapterLearningInsight["trend"] = masteryTrend(history);
    return {
      chapterId,
      title: titles[chapterId] || chapterId,
      attempts: history.length,
      latest,
      trend,
      weakestDimension: weak?.key ?? null,
      attentionReasons,
      priority,
    };
  }).sort((a, b) => b.priority - a.priority
    || Date.parse(b.latest.createdAt) - Date.parse(a.latest.createdAt)
    || a.chapterId.localeCompare(b.chapterId));

  const latestScores = priorities.map((item) => item.latest.score);
  return {
    chapterCount: priorities.length,
    attemptCount: priorities.reduce((sum, item) => sum + item.attempts, 0),
    repairCount: priorities.filter((item) => item.latest.status === "repair").length,
    developingCount: priorities.filter((item) => item.latest.status === "developing").length,
    averageLatestScore: latestScores.length
      ? Math.round(latestScores.reduce((sum, score) => sum + score, 0) / latestScores.length)
      : null,
    priorities,
  };
}
