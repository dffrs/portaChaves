import { Key } from "lucide-react";
import { TableColumn, Badge } from "../../components";

export const columns = [
  {
    key: "doorName",
    title: "Porta",
    width: "20ch",
    Renderer: ({ value }) => {
      return <p className="weight-lg">{String(value)}</p>;
    },
  },
  { key: "doorDescription", title: "Descrição", width: "100ch" },
  {
    key: "floor",
    title: "Piso",

    width: "20ch",
  },
  { key: "zone", title: "Zona", width: "20ch" },
  {
    key: "keyQuantity",
    title: "Chaves",

    width: "5ch",
    Renderer: ({ value }) => {
      return (
        <Badge variant="neutral">
          <Key size={15} />
          <p>{String(value)}</p>
        </Badge>
      );
    },
  },
] as const satisfies TableColumn[];
