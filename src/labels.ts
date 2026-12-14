import { LabelColor } from "./state/AppStateContext";

export const LABEL_STYLES: Record<LabelColor, { color: string; name: string }> = {
  green: { color: "#4bce97", name: "Green" },
  yellow: { color: "#f5cd47", name: "Yellow" },
  orange: { color: "#fea362", name: "Orange" },
  red: { color: "#f87168", name: "Red" },
  purple: { color: "#9f8fef", name: "Purple" },
  blue: { color: "#579dff", name: "Blue" },
};
