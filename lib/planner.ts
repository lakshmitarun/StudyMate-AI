import type { Subject, Task } from "./types";
export function priority(score: number | undefined) {
  return score === undefined ? 1 : score < 50 ? 4 : score < 75 ? 2 : 1;
}
export function plan(
  subjects: Subject[],
  hours: number,
  existing: Task[],
  scores: Record<string, number> = {},
  today = new Date().toISOString().slice(0, 10),
): Task[] {
  const result = existing.filter((t) => t.completed);
  for (let day = 0; day < 7; day++) {
    const date = new Date(today + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + day);
    const key = date.toISOString().slice(0, 10);
    let budget =
      Math.floor(hours * 60) -
      result.filter((t) => t.date === key).reduce((s, t) => s + t.minutes, 0);
    const eligible = subjects.filter(
      (s) =>
        s.exam_date >= key &&
        s.topics.some((t) => !s.completed_topics.includes(t)),
    );
    const weight = (s: Subject) =>
      (priority(scores[s.id]) *
        (s.difficulty === "Hard" ? 2 : s.difficulty === "Medium" ? 1.5 : 1)) /
      Math.max(1, (Date.parse(s.exam_date) - Date.parse(today)) / 86400000);
    const allocated: Record<string, number> = {};
    let index = 0;
    while (budget >= 15 && eligible.length) {
      eligible.sort(
        (a, b) =>
          (allocated[a.id] || 0) / weight(a) -
            (allocated[b.id] || 0) / weight(b) || weight(b) - weight(a),
      );
      const s = eligible[0];
      const topics = s.topics.filter((t) => !s.completed_topics.includes(t));
      const minutes = Math.min(30, budget);
      result.push({
        id: crypto.randomUUID(),
        subject_id: s.id,
        title: `${allocated[s.id] ? "Revision: " : ""}${topics[(day + index) % topics.length]}`,
        date: key,
        minutes,
        completed: false,
      });
      allocated[s.id] = (allocated[s.id] || 0) + minutes;
      budget -= minutes;
      index++;
      if (budget >= 20) {
        result.push({
          id: crypto.randomUUID(),
          subject_id: s.id,
          title: "Take a break",
          date: key,
          minutes: 5,
          completed: false,
        });
        budget -= 5;
      }
    }
  }
  return result;
}
export function validate(tasks: Task[], subjects: Subject[], hours: number) {
  const totals: Record<string, number> = {};
  for (const t of tasks) {
    const s = subjects.find((s) => s.id === t.subject_id);
    if (
      !s ||
      !Number.isInteger(t.minutes) ||
      t.minutes <= 0 ||
      t.date > s.exam_date
    )
      return false;
    totals[t.date] = (totals[t.date] || 0) + t.minutes;
  }
  return Object.values(totals).every((n) => n <= hours * 60);
}
