// Keep these codes in sync with db/errors.go.
const ERROR_TRANS: Record<number, string> = {
  // EditZone
  101: "O nome da zona é obrigatório.",
  102: "Selecione pelo menos um piso.",
  103: "Zona não encontrada.",
  104: "Um dos pisos selecionados não foi encontrado.",
  105: "Já existe uma zona com esse nome.",
  106: "Zona em uso.",
  199: "Não foi possível editar a zona. Tente novamente.",
};

const UNKNOWN_ERROR = "Ocorreu um erro inesperado. Tente novamente.";

type DBError = {
  code?: number;
  reason?: string;
};

const parseError = (error: unknown): DBError => {
  const message = error instanceof Error ? error.message : String(error);

  try {
    const parsed: unknown = JSON.parse(message);

    if (parsed !== null && typeof parsed === "object") {
      return parsed as DBError;
    }
  } catch {
    // Not a DBError, fall back to the generic message.
  }

  return {};
};

export const translateError = (error: unknown) => {
  const { code } = parseError(error);

  return ERROR_TRANS[code ?? -1] ?? UNKNOWN_ERROR;
};
