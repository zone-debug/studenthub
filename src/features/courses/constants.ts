export const COURSE_COLORS = [
  {
    value: "indigo",
    label: "Indigo",
    dotClass: "bg-indigo-500",
    badgeClass:
      "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  {
    value: "emerald",
    label: "Emerald",
    dotClass: "bg-emerald-500",
    badgeClass:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    value: "amber",
    label: "Amber",
    dotClass: "bg-amber-500",
    badgeClass:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    value: "rose",
    label: "Rose",
    dotClass: "bg-rose-500",
    badgeClass:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  {
    value: "sky",
    label: "Sky",
    dotClass: "bg-sky-500",
    badgeClass:
      "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  {
    value: "violet",
    label: "Violet",
    dotClass: "bg-violet-500",
    badgeClass:
      "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  {
    value: "slate",
    label: "Slate",
    dotClass: "bg-slate-500",
    badgeClass:
      "border-slate-500/25 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  },
] as const;

export type CourseColorValue = (typeof COURSE_COLORS)[number]["value"];

export function getCourseColor(color: string | null | undefined) {
  return (
    COURSE_COLORS.find((item) => item.value === color) ?? COURSE_COLORS[0]
  );
}
