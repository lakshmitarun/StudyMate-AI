import { test } from "node:test";
import assert from "node:assert/strict";
import { plan, validate, priority } from "../lib/planner.ts";
const subjects = [
  {
    id: "math",
    name: "Math",
    topics: ["Algebra"],
    completed_topics: [],
    difficulty: "Medium",
    exam_date: "2026-12-10",
  },
  {
    id: "python",
    name: "Python",
    topics: ["Functions"],
    completed_topics: [],
    difficulty: "Medium",
    exam_date: "2026-12-10",
  },
];
const start = "2026-12-01";
test("daily budgets include breaks and remain within capacity", () => {
  const tasks = plan(subjects, 2, [], {}, start);
  assert.equal(validate(tasks, subjects, 2), true);
  assert.equal(new Set(tasks.map((t) => t.date)).size, 7);
  assert.ok(tasks.some((t) => t.title === "Take a break"));
});
test("completed task is retained and reduces remaining daily capacity", () => {
  const done = {
    id: "done",
    subject_id: "math",
    title: "Done",
    date: start,
    minutes: 90,
    completed: true,
  };
  const tasks = plan(subjects, 2, [done], {}, start);
  assert.equal(
    tasks.find((t) => t.id === "done"),
    done,
  );
  assert.ok(
    tasks.filter((t) => t.date === start).reduce((s, t) => s + t.minutes, 0) <=
      120,
  );
});
test("weak subject receives more study time at equal exam proximity", () => {
  const tasks = plan(subjects, 4, [], { math: 40, python: 85 }, start);
  const total = (id) =>
    tasks
      .filter((t) => t.subject_id === id && t.title !== "Take a break")
      .reduce((s, t) => s + t.minutes, 0);
  assert.ok(total("math") > total("python"));
});
test("expired exams and completed topics are excluded", () => {
  assert.deepEqual(
    plan([{ ...subjects[0], exam_date: "2026-11-30" }], 2, [], {}, start),
    [],
  );
  assert.deepEqual(
    plan([{ ...subjects[0], completed_topics: ["Algebra"] }], 2, [], {}, start),
    [],
  );
});
test("validation rejects overbooking, foreign subjects, and post-exam tasks", () => {
  const task = {
    id: "x",
    subject_id: "math",
    title: "Revision",
    date: start,
    minutes: 121,
    completed: false,
  };
  assert.equal(validate([task], subjects, 2), false);
  assert.equal(
    validate([{ ...task, subject_id: "foreign" }], subjects, 3),
    false,
  );
  assert.equal(validate([{ ...task, date: "2026-12-11" }], subjects, 3), false);
});
test("revision thresholds preserve exact boundaries", () => {
  assert.equal(priority(49), 4);
  assert.equal(priority(50), 2);
  assert.equal(priority(74), 2);
  assert.equal(priority(75), 1);
  assert.equal(priority(undefined), 1);
});
