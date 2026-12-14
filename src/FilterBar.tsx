import { LABEL_STYLES } from "./labels";
import { LABEL_COLORS, LabelColor, useAppState } from "./state/AppStateContext";
import {
  FilterBarContainer,
  FilterLabelToggle,
  FilterSelect,
  FilterSummary,
  HeaderButton,
  SearchInput,
} from "./styles";
import { DueFilter } from "./utils/filters";
import { useBoardFilters } from "./utils/useBoardFilters";

const dueOptions: { value: DueFilter; label: string }[] = [
  { value: "any", label: "Any due date" },
  { value: "overdue", label: "Overdue" },
  { value: "due-soon", label: "Due today or tomorrow" },
  { value: "has-date", label: "Has a due date" },
  { value: "no-date", label: "No due date" },
];

export const FilterBar = () => {
  const { lists } = useAppState();
  const { filters, setFilters, clearFilters, isActive, isVisible } =
    useBoardFilters();

  const allTasks = lists.flatMap((list) => list.tasks);
  const visibleCount = allTasks.filter(isVisible).length;

  const toggleLabel = (color: LabelColor) =>
    setFilters({
      labels: filters.labels.includes(color)
        ? filters.labels.filter((label) => label !== color)
        : // Keep labels in palette order however they were picked.
          LABEL_COLORS.filter(
            (label) => label === color || filters.labels.includes(label)
          ),
    });

  return (
    <FilterBarContainer role="search">
      <SearchInput
        type="search"
        aria-label="Search cards"
        placeholder="Search cards"
        value={filters.query}
        onChange={(event) => setFilters({ query: event.target.value })}
      />
      <div role="group" aria-label="Filter by label">
        {LABEL_COLORS.map((color) => (
          <FilterLabelToggle
            key={color}
            $color={LABEL_STYLES[color].color}
            aria-pressed={filters.labels.includes(color)}
            aria-label={`${LABEL_STYLES[color].name} label`}
            onClick={() => toggleLabel(color)}
          />
        ))}
      </div>
      <FilterSelect
        aria-label="Filter by due date"
        value={filters.due}
        onChange={(event) => setFilters({ due: event.target.value as DueFilter })}
      >
        {dueOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </FilterSelect>
      {isActive && (
        <>
          <FilterSummary role="status">
            Showing {visibleCount} of {allTasks.length} cards
          </FilterSummary>
          <HeaderButton onClick={clearFilters}>Clear</HeaderButton>
        </>
      )}
    </FilterBarContainer>
  );
};
