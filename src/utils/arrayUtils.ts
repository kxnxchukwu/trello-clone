export const findItemIndexById = <T extends { id: string }>(
  items: T[],
  id: string
) => items.findIndex((item) => item.id === id);
