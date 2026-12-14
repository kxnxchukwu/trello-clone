import { Task } from "../state/AppStateContext";
import {
  NO_FILTERS,
  filtersFromParams,
  filtersToParams,
  isFiltering,
  matchesFilters,
} from "./filters";

const now = new Date(2026, 11, 14, 12);

const task: Task = {
  id: "t",
  text: "Book flights",
  description: "Compare prices on Friday",
  dueDate: "2026-12-10",
  labels: ["red", "blue"],
  checklist: [{ id: "c", text: "Check passport", done: false }],
};
const plain: Task = { id: "p", text: "Pack" };

const matches = (filters: Partial<typeof NO_FILTERS>, item = task) =>
  matchesFilters(item, { ...NO_FILTERS, ...filters }, now);

describe("matchesFilters", () => {
  it("matches everything with no filters", () => {
    expect(matches({})).toBe(true);
    expect(matches({}, plain)).toBe(true);
  });

  it.each(["flights", "FLIGHTS", "friday", "passport", "  book  "])(
    "finds %s in the title, description or checklist",
    (query) => expect(matches({ query })).toBe(true)
  );

  it("hides cards that don't contain the search", () => {
    expect(matches({ query: "hotel" })).toBe(false);
  });

  it("matches cards with any selected label", () => {
    expect(matches({ labels: ["green", "blue"] })).toBe(true);
    expect(matches({ labels: ["green"] })).toBe(false);
    expect(matches({ labels: ["red"] }, plain)).toBe(false);
  });

  it("filters by due date", () => {
    expect(matches({ due: "overdue" })).toBe(true);
    expect(matches({ due: "due-soon" })).toBe(false);
    expect(matches({ due: "has-date" })).toBe(true);
    expect(matches({ due: "no-date" })).toBe(false);
    expect(matches({ due: "no-date" }, plain)).toBe(true);
    expect(matches({ due: "overdue" }, plain)).toBe(false);
  });

  it("requires every active filter to match", () => {
    expect(matches({ query: "book", labels: ["red"], due: "overdue" })).toBe(true);
    expect(matches({ query: "book", labels: ["green"] })).toBe(false);
  });
});

describe("filters in the URL", () => {
  it("round-trips filters through search params", () => {
    const filters = { query: "a b", labels: ["red" as const], due: "overdue" as const };
    expect(filtersFromParams(filtersToParams(filters))).toEqual(filters);
  });

  it("leaves defaults out of the URL", () => {
    expect(filtersToParams(NO_FILTERS).toString()).toBe("");
    expect(isFiltering(NO_FILTERS)).toBe(false);
  });

  it("ignores unknown labels and due values", () => {
    expect(
      filtersFromParams(new URLSearchParams("labels=red,pink&due=someday"))
    ).toEqual({ query: "", labels: ["red"], due: "any" });
  });
});
