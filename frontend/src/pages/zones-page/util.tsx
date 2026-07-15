import { Building2, DoorClosed, Key } from "lucide-react";
import { Badge, TableColumn } from "../../components";

export const columns = [
  {
    key: "zoneName",
    title: "Zona",
    width: "70ch",
    Renderer: ({ value }) => {
      return <p className="weight-lg">{String(value)}</p>;
    },
  },
  {
    key: "numberOfFloors",
    title: "Floors",
    width: "5ch",
    Renderer: ({ value }) => {
      return (
        <Badge variant="neutral">
          <Building2 size={15} />
          <p>{String(value)}</p>
        </Badge>
      );
    },
  },
  {
    key: "numberOfDoors",
    title: "Portas",
    width: "5ch",
    Renderer: ({ value }) => {
      return (
        <Badge variant="neutral">
          <DoorClosed size={15} />
          <p>{String(value)}</p>
        </Badge>
      );
    },
  },
  {
    key: "keysQuantityForZone",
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
