import { type KeyboardEvent, useState } from "react";
import { NewItemButton, NewItemFormContainer, NewItemInput } from "./styles";
import { useFocus } from "./utils/useFocus";

export interface NewItemFormProps {
  onAdd(text: string): void;
  inputLabel: string;
}

export const NewItemForm = ({ onAdd, inputLabel }: NewItemFormProps) => {
  const [text, setText] = useState("");
  const inputRef = useFocus();

  const handleAddText = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      onAdd(text);
    }
  };

  return (
    <NewItemFormContainer>
      <NewItemInput
        ref={inputRef}
        aria-label={inputLabel}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleAddText}
      />
      <NewItemButton onClick={() => onAdd(text)}>Create</NewItemButton>
    </NewItemFormContainer>
  );
};
