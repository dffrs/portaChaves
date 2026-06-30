import { Archive } from "lucide-react";
import { TableColumn, Badge, Status } from "../../components";

export const columns = [
  {
    key: "keyName",
    title: "Chave Nº",
    width: "20ch",
    Renderer: ({ value }) => {
      return (
        <p className="weight-lg">
          <i>#</i> {String(value)}
        </p>
      );
    },
  },
  { key: "doorDescription", title: "Porta", width: "80ch" },
  {
    key: "locker",
    title: "Armário",
    width: "20ch",
    Renderer: ({ value }) => {
      return (
        <Badge variant="neutral">
          <Archive size={15} />
          <p>{String(value)}</p>
        </Badge>
      );
    },
  },
  { key: "quantity", title: "Qtd.", width: "5ch" },
  {
    key: "status",
    title: "Estado",
    width: "20ch",
    Renderer: Status,
  },
] as const satisfies TableColumn[];
