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

  // CreateZone
  601: "O nome da zona é obrigatório.",
  602: "Piso não encontrado.",
  603: "Já existe uma zona com esse nome.",
  699: "Não foi possível criar a zona. Tente novamente.",

  // CreateKey
  701: "O nome da chave é obrigatório.",
  702: "Porta não encontrada.",
  703: "Armário não encontrado.",
  704: "Estado inválido.",
  705: "Estado não encontrado.",
  799: "Não foi possível criar a chave. Tente novamente.",

  // CreateDoor
  801: "O nome da porta é obrigatório.",
  802: "Já existe uma porta com esse nome.",
  803: "Piso não encontrado.",
  804: "Zona não encontrada.",
  899: "Não foi possível criar a porta. Tente novamente.",

  // CreateLocker
  901: "O nome do armário é obrigatório.",
  902: "Já existe um armário com esse nome.",
  999: "Não foi possível criar o armário. Tente novamente.",

  // CreateFloor
  1001: "O nome do piso é obrigatório.",
  1002: "Já existe um piso com esse nome.",
  1099: "Não foi possível criar o piso. Tente novamente.",

  // DeleteFloor
  1101: "Piso não encontrado.",
  1102: "O piso já não existe.",
  1199: "Não foi possível eliminar o piso. Tente novamente.",

  // DeleteDoor
  1201: "Porta não encontrada.",
  1202: "A porta já não existe.",
  1299: "Não foi possível eliminar a porta. Tente novamente.",

  // DeleteKey
  1301: "Chave não encontrada.",
  1302: "A chave já não existe.",
  1399: "Não foi possível eliminar a chave. Tente novamente.",

  // DeleteZone
  1401: "Zona não encontrada.",
  1402: "A zona já não existe.",
  1499: "Não foi possível eliminar a zona. Tente novamente.",

  // DeleteLocker
  1501: "Armário não encontrado.",
  1502: "O armário já não existe.",
  1599: "Não foi possível eliminar o armário. Tente novamente.",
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
