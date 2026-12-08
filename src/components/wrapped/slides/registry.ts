import { valueOf } from "@/lib/wrapped/metric";
import type { WrappedData } from "@/lib/wrapped/types";
import { AchievementsSlide } from "./achievements-slide";
import { AnthemSlide } from "./anthem-slide";
import { CollaborationSlide } from "./collaboration-slide";
import { ContributionsSlide } from "./contributions-slide";
import { FirstsSlide } from "./firsts-slide";
import { HeatmapSlide } from "./heatmap-slide";
import { HoursSlide } from "./hours-slide";
import { IntroSlide } from "./intro-slide";
import { LanguagesSlide } from "./languages-slide";
import { MonthsSlide } from "./months-slide";
import { PersonalitySlide } from "./personality-slide";
import { ReposSlide } from "./repos-slide";
import { StreakSlide } from "./streak-slide";
import { SummarySlide } from "./summary-slide";
import { TwinSlide } from "./twin-slide";
import { VersusLastYearSlide } from "./versus-last-year-slide";
import { WeekdaysSlide } from "./weekdays-slide";
import type { SlideDefinition } from "./types";

const hasActivity = (d: WrappedData) => d.contributions.calendar.some((day) => day.count > 0);

/**
 * The running order. To add a slide: build a component that takes
 * `SlideProps`, give it a surface, and insert it here. Slides whose
 * `isAvailable` returns false are skipped for that user, so a quiet year
 * gets a shorter story rather than empty or invented slides.
 *
 * Keep neighbouring surfaces different so every cut reads as a new scene.
 */
export const SLIDES: SlideDefinition[] = [
  { id: "intro", surface: "cobalt", durationMs: 4500, Component: IntroSlide },
  {
    id: "contributions",
    surface: "sun",
    durationMs: 6500,
    Component: ContributionsSlide,
    isAvailable: (d) => (valueOf(d.contributions.total) ?? 0) > 0,
  },
  {
    id: "versus-last-year",
    surface: "lilac",
    durationMs: 7500,
    Component: VersusLastYearSlide,
    isAvailable: (d) =>
      (valueOf(d.contributions.total) ?? 0) > 0 &&
      (d.contributions.previousYear.status !== "unavailable" ||
        d.contributions.projectedTotal.status !== "unavailable"),
  },
  { id: "heatmap", surface: "ink", durationMs: 7000, Component: HeatmapSlide, isAvailable: hasActivity },
  {
    id: "streak",
    surface: "tangerine",
    durationMs: 6500,
    Component: StreakSlide,
    isAvailable: (d) => (valueOf(d.streaks.longest)?.days ?? 0) >= 2,
  },
  {
    id: "firsts",
    surface: "mint",
    durationMs: 6500,
    Component: FirstsSlide,
    isAvailable: (d) =>
      d.rhythm.firstContribution.status !== "unavailable" && d.rhythm.lastContribution.status !== "unavailable",
  },
  {
    id: "months",
    surface: "cobalt",
    durationMs: 6500,
    Component: MonthsSlide,
    isAvailable: (d) => d.rhythm.busiestMonth.status !== "unavailable",
  },
  {
    id: "weekdays",
    surface: "mint",
    durationMs: 6000,
    Component: WeekdaysSlide,
    isAvailable: (d) => d.rhythm.weekdayTotals.status !== "unavailable",
  },
  {
    id: "hours",
    surface: "lilac",
    durationMs: 6500,
    Component: HoursSlide,
    isAvailable: (d) => d.rhythm.commitHours.status === "sample" && d.rhythm.commitHours.sampleSize >= 10,
  },
  {
    id: "languages",
    surface: "sun",
    durationMs: 6500,
    Component: LanguagesSlide,
    isAvailable: (d) => d.languages.status !== "unavailable",
  },
  {
    id: "repos",
    surface: "ink",
    durationMs: 7000,
    Component: ReposSlide,
    isAvailable: (d) =>
      (valueOf(d.repositories.topContributed)?.length ?? 0) > 0 ||
      (valueOf(d.repositories.createdThisYear)?.length ?? 0) > 0,
  },
  {
    id: "collaboration",
    surface: "tangerine",
    durationMs: 6500,
    Component: CollaborationSlide,
    isAvailable: (d) =>
      (valueOf(d.contributions.pullRequests) ?? 0) +
        (valueOf(d.contributions.issues) ?? 0) +
        (valueOf(d.contributions.reviews) ?? 0) >
      0,
  },
  {
    id: "achievements",
    surface: "cobalt",
    durationMs: 7000,
    Component: AchievementsSlide,
    isAvailable: (d) => d.achievements.length > 0,
  },
  { id: "personality", surface: "ink", durationMs: 8000, Component: PersonalitySlide },
  // Holds for the whole clip once it plays; 12 s gives time to press play otherwise.
  { id: "anthem", surface: "tangerine", durationMs: 12000, Component: AnthemSlide },
  { id: "twin", surface: "sun", durationMs: 6000, Component: TwinSlide },
  { id: "summary", surface: "gum", durationMs: null, Component: SummarySlide },
];

export function slidesFor(data: WrappedData): SlideDefinition[] {
  return SLIDES.filter((slide) => slide.isAvailable?.(data) ?? true);
}
