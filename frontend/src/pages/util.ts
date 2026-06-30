export const doesRowInclude = (
  filter: string,
  ...columns: (string | number)[]
): boolean => {
  return columns.some((col) =>
    String(col).toLowerCase().includes(filter.toLowerCase()),
  );
};
