export const doesRowInclude = (
  filter: string,
  ...columns: (string | number)[]
): boolean => {
  return columns.some((col) =>
    String(col).trim().toLowerCase().includes(filter.trim().toLowerCase()),
  );
};

export const translateKeyStatus = (beStatus: string): string => {
  switch (beStatus.toLowerCase()) {
    case "success":
      return "Disponível";

    case "warning":
      return "Observação";

    case "error":
      return "Ausente";

    default:
      return "Sem Estado";
  }
};
