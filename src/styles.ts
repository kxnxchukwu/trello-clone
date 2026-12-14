import styled from "styled-components";

export const AppContainer = styled.div`
  align-items: flex-start;
  background-color: #3179ba;
  display: flex;
  flex: 1;
  flex-direction: row;
  min-height: 100%;
  overflow-x: auto;
  padding: 20px;
  width: 100%;
  /* Lists keep their width and the board scrolls sideways instead. */
  & > * {
    flex-shrink: 0;
  }
`;

export const BoardLayout = styled.div`
  background-color: #3179ba;
  display: flex;
  flex-direction: column;
  height: 100%;
`;

export const BoardHeaderBar = styled.header`
  align-items: center;
  flex-wrap: wrap;
  background-color: #0000003d;
  color: #fff;
  display: flex;
  gap: 16px;
  padding: 8px 20px;
`;

export const HeaderLink = styled.a`
  border-radius: 3px;
  color: #fff;
  padding: 6px 10px;
  text-decoration: none;
  &:hover {
    background-color: #ffffff33;
  }
`;

export const BoardNameButton = styled.button`
  background: none;
  border: none;
  border-radius: 3px;
  color: #fff;
  cursor: pointer;
  padding: 2px 10px;
  & h1 {
    font-size: 1.15rem;
    margin: 0;
  }
  &:hover {
    background-color: #ffffff33;
  }
`;

export const BoardNameInput = styled.input`
  border: 2px solid #388bff;
  border-radius: 3px;
  font: inherit;
  font-size: 1.15rem;
  font-weight: bold;
  padding: 2px 8px;
`;

export const BoardsPageContainer = styled.main`
  background-color: #3179ba;
  color: #fff;
  min-height: 100%;
  padding: 24px 32px;
`;

export const BoardTiles = styled.ul`
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  list-style: none;
  margin: 0 0 24px;
  padding: 0;
  & > li {
    position: relative;
  }
`;

export const BoardTile = styled.a`
  background-color: #ffffff2e;
  border-radius: 6px;
  color: #fff;
  display: block;
  font-weight: bold;
  height: 96px;
  padding: 12px 40px 12px 14px;
  text-decoration: none;
  &:hover {
    background-color: #ffffff47;
  }
`;

export const BoardTileDelete = styled.button`
  background: none;
  border: none;
  border-radius: 3px;
  color: #fff;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
  padding: 4px 8px;
  position: absolute;
  right: 6px;
  top: 6px;
  &:hover {
    background-color: #ffffff33;
  }
`;

export const NewBoardForm = styled.form`
  display: flex;
  gap: 8px;
  max-width: 420px;
  & > input {
    flex: 1;
  }
`;

export interface DragPreviewContainerProps {
  $isHidden?: boolean;
  $isPreview?: boolean;
}

export const DragPreviewContainer = styled.div<DragPreviewContainerProps>`
  opacity: ${(props) => (props.$isHidden ? 0 : 1)};
  transform: ${(props) => (props.$isPreview ? "rotate(5deg)" : undefined)};
`;

export const ColumnContainer = styled(DragPreviewContainer)`
  background-color: #ebecf0;
  width: 300px;
  min-height: 40px;
  margin-right: 20px;
  border-radius: 3px;
  padding: 8px 8px;
  flex-grow: 0;
`;

export const CardContainer = styled(DragPreviewContainer)`
  background-color: #fff;
  cursor: pointer;
  margin-bottom: 0.5rem;
  padding: 0.5rem 1rem;
  max-width: 300px;
  border-radius: 3px;
  box-shadow: #091e4240 0px 1px 0px 0px;
  &:focus-visible {
    outline: 2px solid #388bff;
    outline-offset: 2px;
  }
`;

export interface AddItemButtonProps {
  $dark?: boolean;
}

export const AddItemButton = styled.button<AddItemButtonProps>`
  background-color: #ffffff3d;
  border-radius: 3px;
  border: none;
  color: ${(props) => (props.$dark ? "#000" : "#fff")};
  cursor: pointer;
  max-width: 300px;
  padding: 10px 12px;
  text-align: left;
  transition: background 85ms ease-in;
  width: 100%;
  &:hover {
    background-color: #ffffff52;
  }
`;

export const NewItemFormContainer = styled.div`
  max-width: 300px;
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: flex-start;
`;

export const NewItemButton = styled.button`
  background-color: #5aac44;
  border-radius: 3px;
  border: none;
  box-shadow: none;
  color: #fff;
  padding: 6px 12px;
  text-align: center;
`;

export const NewItemInput = styled.input`
  border-radius: 3px;
  border: none;
  box-shadow: #091e4240 0px 1px 0px 0px;
  margin-bottom: 0.5rem;
  padding: 0.5rem 1rem;
  width: 100%;
`;

export const CustomDragLayerContainer = styled.div`
  height: 100%;
  left: 0;
  pointer-events: none;
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 100;
`;

type DragPreviewWrapperProps = {
  $position: {
    x: number;
    y: number;
  };
};

export const DragPreviewWrapper = styled.div.attrs<DragPreviewWrapperProps>(
  ({ $position: { x, y } }) => ({
    style: {
      transform: `translate(${x}px, ${y}px)`,
    },
  })
)``;

export const BoardMessage = styled.div`
  color: #fff;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const RetryButton = styled.button`
  background-color: #fff;
  border: none;
  border-radius: 3px;
  color: #172b4d;
  cursor: pointer;
  padding: 6px 12px;
`;

interface SaveStatusBadgeProps {
  $isError?: boolean;
}

export const SaveStatusBadge = styled.div<SaveStatusBadgeProps>`
  position: fixed;
  right: 16px;
  bottom: 16px;
  padding: 6px 12px;
  border-radius: 3px;
  font-size: 0.85rem;
  color: #fff;
  background-color: ${(props) => (props.$isError ? "#c9372c" : "#00000040")};
`;

export const ColumnHeaderContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px 8px 8px;
`;

export const ColumnTitleButton = styled.button`
  flex: 1;
  background: none;
  border: none;
  border-radius: 3px;
  color: inherit;
  cursor: pointer;
  font: inherit;
  font-weight: bold;
  padding: 6px 8px;
  text-align: left;
  &:hover {
    background-color: #091e4214;
  }
`;

export const ColumnTitleInput = styled.input`
  flex: 1;
  border: 2px solid #388bff;
  border-radius: 3px;
  font: inherit;
  font-weight: bold;
  padding: 4px 6px;
`;

export const IconButton = styled.button`
  background: none;
  border: none;
  border-radius: 3px;
  color: #44546f;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
  padding: 4px 8px;
  &:hover {
    background-color: #091e4224;
  }
`;

export const CardDialogContainer = styled.dialog`
  border: none;
  border-radius: 8px;
  box-shadow: 0 8px 24px #091e4259;
  color: #172b4d;
  max-width: 95vw;
  padding: 20px 24px;
  width: 640px;
  &::backdrop {
    background-color: #091e427a;
  }
`;

export const DialogHeader = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
`;

export const CardTitleInput = styled.textarea`
  flex: 1;
  border: 2px solid transparent;
  border-radius: 3px;
  font: inherit;
  font-size: 1.25rem;
  font-weight: bold;
  padding: 4px 6px;
  resize: none;
  &:focus {
    border-color: #388bff;
  }
`;

export const DialogFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
`;

export const DangerButton = styled.button`
  background-color: #c9372c;
  border: none;
  border-radius: 3px;
  color: #fff;
  cursor: pointer;
  padding: 6px 12px;
  &:hover {
    background-color: #ae2e24;
  }
`;

export const DialogSection = styled.section`
  margin-top: 16px;
`;

export const SectionTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  margin: 0 0 8px;
  text-transform: uppercase;
  color: #44546f;
`;

export const LabelToggles = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const LabelToggle = styled.button<{ $color: string }>`
  background-color: ${(props) => props.$color};
  border: 2px solid transparent;
  border-radius: 4px;
  color: #172b4d;
  cursor: pointer;
  font-weight: bold;
  height: 32px;
  width: 48px;
  &[aria-pressed="true"] {
    border-color: #172b4d;
  }
`;

export const TextInput = styled.input`
  border: 2px solid #dcdfe4;
  border-radius: 3px;
  font: inherit;
  padding: 4px 8px;
  &:focus {
    border-color: #388bff;
    outline: none;
  }
`;

export const DueDateRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`;

export const DescriptionInput = styled.textarea`
  border: 2px solid #dcdfe4;
  border-radius: 3px;
  font: inherit;
  min-height: 96px;
  padding: 8px;
  resize: vertical;
  width: 100%;
  &:focus {
    border-color: #388bff;
    outline: none;
  }
`;

export const ChecklistProgress = styled.span`
  color: #626f86;
  font-weight: normal;
  text-transform: none;
`;

export const ChecklistItemRow = styled.div<{ $done: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 0;
  & > span {
    flex: 1;
    color: ${(props) => (props.$done ? "#626f86" : "inherit")};
    text-decoration: ${(props) => (props.$done ? "line-through" : "none")};
  }
`;

export const ChecklistAddRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 8px;
  & > input {
    flex: 1;
  }
`;

export const SecondaryButton = styled.button`
  background-color: #091e420f;
  border: none;
  border-radius: 3px;
  color: #172b4d;
  cursor: pointer;
  padding: 6px 12px;
  &:hover {
    background-color: #091e4224;
  }
`;

export const CardLabels = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 4px;
`;

export const CardLabel = styled.span<{ $color: string }>`
  background-color: ${(props) => props.$color};
  border-radius: 4px;
  display: block;
  height: 8px;
  width: 40px;
`;

export const CardBadges = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
  color: #44546f;
  font-size: 0.8rem;
`;

const dueBadgeColors = {
  overdue: { background: "#c9372c", color: "#fff" },
  "due-soon": { background: "#f5cd47", color: "#172b4d" },
  upcoming: { background: "transparent", color: "#44546f" },
  done: { background: "#1f845a", color: "#fff" },
};

export const Badge = styled.span<{ $tone?: keyof typeof dueBadgeColors }>`
  border-radius: 3px;
  padding: 0 4px;
  background-color: ${(props) => dueBadgeColors[props.$tone ?? "upcoming"].background};
  color: ${(props) => dueBadgeColors[props.$tone ?? "upcoming"].color};
`;

export const FilterBarContainer = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-left: auto;
  & > [role="group"] {
    display: flex;
    gap: 4px;
  }
`;

export const SearchInput = styled.input`
  border: none;
  border-radius: 3px;
  font: inherit;
  padding: 5px 10px;
  width: 200px;
`;

export const FilterLabelToggle = styled.button<{ $color: string }>`
  background-color: ${(props) => props.$color};
  border: 2px solid transparent;
  border-radius: 3px;
  cursor: pointer;
  height: 22px;
  opacity: 0.55;
  width: 26px;
  &[aria-pressed="true"] {
    border-color: #fff;
    opacity: 1;
  }
`;

export const FilterSelect = styled.select`
  border: none;
  border-radius: 3px;
  font: inherit;
  padding: 5px 6px;
`;

export const FilterSummary = styled.span`
  font-size: 0.9rem;
`;

export const HeaderButton = styled.button`
  background-color: #ffffff33;
  border: none;
  border-radius: 3px;
  color: #fff;
  cursor: pointer;
  padding: 5px 10px;
  &:hover {
    background-color: #ffffff52;
  }
`;
