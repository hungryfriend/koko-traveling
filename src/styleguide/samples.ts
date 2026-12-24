import type { Locale } from "../config/site";
import { CATEGORY_KEYS, type CategoryKey } from "../config/categories";

/**
 * Style-guide sample content only. Not real events, venues or prices.
 * Phase 3 replaces this module with published, verified database content.
 */

export type StatusKind =
  "verified" | "scheduled" | "postponed" | "cancelled" | "sold_out" | "completed";

export const STATUS_KINDS: readonly StatusKind[] = [
  "verified",
  "scheduled",
  "postponed",
  "cancelled",
  "sold_out",
  "completed",
];

export { CATEGORY_KEYS };
export type { CategoryKey };

export interface SampleEvent {
  id: string;
  title: string;
  category: CategoryKey;
  dateLine: string;
  timeLine: string;
  timeShort: string;
  venue: string;
  monthLabel: string;
  dayNumber: string;
  weekdayShort: string;
  price: string;
  summary: string;
}

export interface SampleCalendarDay {
  key: string;
  day: number;
  inMonth: boolean;
  count: number;
  isToday: boolean;
  isSelected: boolean;
  ariaLabel: string;
}

export interface SampleDateRailItem {
  key: string;
  day: number;
  weekdayShort: string;
  count: number;
  isToday: boolean;
  isSelected: boolean;
  ariaLabel: string;
}

export interface SampleAgendaGroup {
  key: string;
  heading: string;
  events: SampleEvent[];
}

interface Bilingual {
  readonly en: string;
  readonly zh: string;
}

const pick = (locale: Locale, value: Bilingual): string => value[locale];

const LOCALE_TAG: Record<Locale, string> = { en: "en-GB", zh: "zh-CN" };

const longDate = (locale: Locale, year: number, month: number, day: number): string =>
  new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month, day)));

const countText = (locale: Locale, count: number): string =>
  locale === "en" ? `${count} sample event${count === 1 ? "" : "s"}` : `${count} 个示例活动`;

const TODAY = 24;
const SELECTED = 26;
const EVENT_COUNTS: Record<number, number> = { 24: 1, 25: 1, 26: 2, 31: 1 };
const RAIL_COUNTS: Record<number, number> = { 24: 1, 25: 1, 26: 2 };

const WEEKDAY_SHORT: Record<Locale, readonly string[]> = {
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  zh: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
};

export function getSamples(locale: Locale) {
  const mondayFirst = (day: number) => (new Date(Date.UTC(2026, 11, day)).getUTCDay() + 6) % 7;
  const weekday = (day: number) => WEEKDAY_SHORT[locale][mondayFirst(day)] ?? "";
  const monthLabel = locale === "en" ? "Dec" : "12月";
  const monthTitle = locale === "en" ? "December 2026" : "2026年12月";
  const calendarWeekdays =
    locale === "en"
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : ["一", "二", "三", "四", "五", "六", "日"];

  const events: Record<string, SampleEvent> = {
    culture: {
      id: "sample-ubud-arts",
      category: "culture",
      title: pick(locale, { en: "Sample: Ubud Arts Evening", zh: "示例：乌布艺术之夜" }),
      dateLine: pick(locale, { en: "Thu 24 Dec 2026", zh: "2026年12月24日（周四）" }),
      timeLine: pick(locale, { en: "19:00 – 22:00 WITA", zh: "19:00 – 22:00（WITA）" }),
      timeShort: "19:00",
      venue: pick(locale, { en: "Ubud, Gianyar", zh: "吉安雅县乌布" }),
      monthLabel,
      dayNumber: "24",
      weekdayShort: weekday(24),
      price: pick(locale, { en: "IDR 150K (sample)", zh: "150,000 印尼盾（示例）" }),
      summary: pick(locale, {
        en: "A sample evening of dance, gamelan and craft demonstrations. This is sample content for layout review, not a real event.",
        zh: "示例内容：舞蹈、甘美兰与手工艺展示的夜晚。此处仅用于版式审阅，并非真实活动。",
      }),
    },
    music: {
      id: "sample-sanur-session",
      category: "music",
      title: pick(locale, { en: "Sample: Sanur Beach Session", zh: "示例：萨努尔海滩音乐会" }),
      dateLine: pick(locale, { en: "Fri 25 Dec 2026", zh: "2026年12月25日（周五）" }),
      timeLine: pick(locale, { en: "17:30 – 21:00 WITA", zh: "17:30 – 21:00（WITA）" }),
      timeShort: "17:30",
      venue: pick(locale, { en: "Sanur, Denpasar", zh: "登巴萨萨努尔" }),
      monthLabel,
      dayNumber: "25",
      weekdayShort: weekday(25),
      price: pick(locale, { en: "Free (sample)", zh: "免费（示例）" }),
      summary: pick(locale, {
        en: "Open-air sample music set by the coast. Illustrative listing for the style guide.",
        zh: "海边露天示例音乐演出。仅用于风格指南的示意活动。",
      }),
    },
    food: {
      id: "sample-night-market",
      category: "food",
      title: pick(locale, { en: "Sample: Night Market Tasting", zh: "示例：夜市风味品尝" }),
      dateLine: pick(locale, { en: "Sat 26 Dec 2026", zh: "2026年12月26日（周六）" }),
      timeLine: pick(locale, { en: "18:00 – 22:00 WITA", zh: "18:00 – 22:00（WITA）" }),
      timeShort: "18:00",
      venue: pick(locale, { en: "Gianyar Night Market", zh: "吉安雅夜市" }),
      monthLabel,
      dayNumber: "26",
      weekdayShort: weekday(26),
      price: pick(locale, { en: "IDR 50K (sample)", zh: "50,000 印尼盾（示例）" }),
      summary: pick(locale, {
        en: "Sample street-food stalls and market cooking. Not a real listing.",
        zh: "示例街头小吃摊位与市场料理。并非真实活动信息。",
      }),
    },
    nature: {
      id: "sample-rice-walk",
      category: "nature",
      title: pick(locale, { en: "Sample: Rice Terrace Morning Walk", zh: "示例：梯田晨间漫步" }),
      dateLine: pick(locale, { en: "Sat 26 Dec 2026", zh: "2026年12月26日（周六）" }),
      timeLine: pick(locale, { en: "06:30 – 09:00 WITA", zh: "06:30 – 09:00（WITA）" }),
      timeShort: "06:30",
      venue: pick(locale, { en: "Tegallalang, Gianyar", zh: "吉安雅县德格拉朗" }),
      monthLabel,
      dayNumber: "26",
      weekdayShort: weekday(26),
      price: pick(locale, { en: "Donation (sample)", zh: "自愿捐助（示例）" }),
      summary: pick(locale, {
        en: "A gentle sample walk through rice terraces. Illustrative listing only.",
        zh: "穿行梯田的轻松示例漫步。仅作版式示意。",
      }),
    },
    sports: {
      id: "sample-beach-run",
      category: "sports",
      title: pick(locale, { en: "Sample: Sunrise Beach Run", zh: "示例：日出海滩跑" }),
      dateLine: pick(locale, { en: "Sun 27 Dec 2026", zh: "2026年12月27日（周日）" }),
      timeLine: pick(locale, { en: "06:00 – 07:30 WITA", zh: "06:00 – 07:30（WITA）" }),
      timeShort: "06:00",
      venue: pick(locale, { en: "Sanur Beach Path", zh: "萨努尔海滩步道" }),
      monthLabel,
      dayNumber: "27",
      weekdayShort: weekday(27),
      price: pick(locale, { en: "Free (sample)", zh: "免费（示例）" }),
      summary: pick(locale, {
        en: "A sample community run along the beach path. Not a real event.",
        zh: "沿海滩步道的示例社区跑步活动。并非真实活动。",
      }),
    },
    art: {
      id: "sample-print-workshop",
      category: "art",
      title: pick(locale, { en: "Sample: Gallery Print Workshop", zh: "示例：画廊版画工作坊" }),
      dateLine: pick(locale, { en: "Thu 31 Dec 2026", zh: "2026年12月31日（周四）" }),
      timeLine: pick(locale, { en: "10:00 – 13:00 WITA", zh: "10:00 – 13:00（WITA）" }),
      timeShort: "10:00",
      venue: pick(locale, { en: "Ubud, Gianyar", zh: "吉安雅县乌布" }),
      monthLabel,
      dayNumber: "31",
      weekdayShort: weekday(31),
      price: pick(locale, { en: "IDR 200K (sample)", zh: "200,000 印尼盾（示例）" }),
      summary: pick(locale, {
        en: "Sample printmaking workshop for the style guide. Illustrative only.",
        zh: "用于风格指南的示例版画工作坊。仅作示意。",
      }),
    },
  };

  const calendarDays: SampleCalendarDay[] = [];
  // One leading day (Mon 30 Nov 2026) so the 1st falls on Tuesday.
  const leading = mondayFirst(1);
  for (let offset = leading; offset > 0; offset -= 1) {
    const date = new Date(Date.UTC(2026, 10, 30 - offset + 1));
    const day = date.getUTCDate();
    calendarDays.push({
      key: date.toISOString().slice(0, 10),
      day,
      inMonth: false,
      count: 0,
      isToday: false,
      isSelected: false,
      ariaLabel: `${longDate(locale, 2026, 10, day)}: ${locale === "en" ? "no events" : "无活动"}`,
    });
  }
  for (let day = 1; day <= 31; day += 1) {
    const count = EVENT_COUNTS[day] ?? 0;
    const isToday = day === TODAY;
    const isSelected = day === SELECTED;
    const dateText = longDate(locale, 2026, 11, day);
    const prefix = isToday ? `${locale === "en" ? "Today" : "今天"}, ` : "";
    const suffix = count > 0 ? countText(locale, count) : locale === "en" ? "no events" : "无活动";
    calendarDays.push({
      key: `2026-12-${String(day).padStart(2, "0")}`,
      day,
      inMonth: true,
      count,
      isToday,
      isSelected,
      ariaLabel: `${prefix}${dateText}: ${suffix}`,
    });
  }

  const dateRail: SampleDateRailItem[] = [21, 22, 23, 24, 25, 26, 27].map((day) => {
    const count = RAIL_COUNTS[day] ?? 0;
    const isToday = day === TODAY;
    const isSelected = day === SELECTED;
    const dateText = longDate(locale, 2026, 11, day);
    const prefix = isToday ? `${locale === "en" ? "Today" : "今天"}, ` : "";
    const suffix = count > 0 ? countText(locale, count) : locale === "en" ? "no events" : "无活动";
    return {
      key: `rail-2026-12-${day}`,
      day,
      weekdayShort: weekday(day),
      count,
      isToday,
      isSelected,
      ariaLabel: `${prefix}${dateText}: ${suffix}`,
    };
  });

  const agendaGroups: SampleAgendaGroup[] = [
    {
      key: "group-24",
      heading: `${locale === "en" ? "Today" : "今天"} · ${longDate(locale, 2026, 11, 24)}`,
      events: [events.culture as SampleEvent],
    },
    {
      key: "group-25",
      heading: longDate(locale, 2026, 11, 25),
      events: [events.music as SampleEvent],
    },
    {
      key: "group-26",
      heading: longDate(locale, 2026, 11, 26),
      events: [events.food as SampleEvent, events.nature as SampleEvent],
    },
  ];

  return {
    featured: events.culture as SampleEvent,
    upNext: [events.music as SampleEvent, events.food as SampleEvent, events.nature as SampleEvent],
    related: [events.art as SampleEvent, events.sports as SampleEvent],
    selectedDayEvents: [events.food as SampleEvent, events.nature as SampleEvent],
    selectedDayLabel: longDate(locale, 2026, 11, SELECTED),
    selectedDayCount: countText(locale, 2),
    calendarMonthTitle: monthTitle,
    calendarWeekdays,
    calendarDays,
    dateRail,
    agendaGroups,
  };
}

export type StyleguideSamples = ReturnType<typeof getSamples>;
