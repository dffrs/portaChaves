import { Key } from "lucide-react";
import { TableColumn, Badge } from "../../components";

export const columns = [
  {
    key: "doorName",
    title: "Porta",
    Renderer: ({ value }) => {
      return <p className="weight-lg">{String(value)}</p>;
    },
  },
  { key: "doorDescription", title: "Descrição" },
  { key: "floor", title: "Piso" },
  { key: "zone", title: "Zona" },
  {
    key: "keyQuantity",
    title: "Chaves",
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
