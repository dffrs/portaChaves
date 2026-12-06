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

  // EditKey
  201: "Estado inválido.",
  202: "Chave não encontrada.",
  203: "Porta não encontrada.",
  204: "Armário não encontrado.",
  205: "Estado não encontrado.",
  299: "Não foi possível editar a chave. Tente novamente.",

  // EditDoor
  301: "Porta não encontrada.",
  302: "Piso não encontrado.",
  303: "Zona não encontrada.",
  399: "Não foi possível editar a porta. Tente novamente.",

  // EditLocker
  401: "O nome do armário é obrigatório.",
  402: "Armário não encontrado.",
  403: "Já existe um armário com esse nome.",
  499: "Não foi possível editar o armário. Tente novamente.",

  // EditFloor
  501: "O nome do piso é obrigatório.",
  502: "Piso não encontrado.",
  503: "Já existe um piso com esse nome.",
  599: "Não foi possível editar o piso. Tente novamente.",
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
