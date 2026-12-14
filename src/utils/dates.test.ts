import { formatDueDate, getDueStatus, todayIso } from "./dates";

// 14 December 2026, mid-afternoon local time.
const now = new Date(2026, 11, 14, 15, 30);

describe("dates", () => {
  it("formats today in local time", () => {
    expect(todayIso(now)).toBe("2026-12-14");
  });

  it.each([
    ["2026-12-13", "overdue"],
    ["2026-12-14", "due-soon"],
    ["2026-12-15", "due-soon"],
    ["2026-12-16", "upcoming"],
  ])("treats %s as %s", (dueDate, status) => {
    expect(getDueStatus(dueDate, now)).toBe(status);
  });

  it("adds the year only for other years", () => {
    expect(formatDueDate("2026-12-31", now)).not.toMatch(/2026/);
    expect(formatDueDate("2027-01-05", now)).toMatch(/2027/);
  });
});
