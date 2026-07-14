import { DoorClosed, Key, MapPin } from "lucide-react";
import { Badge, TableColumn } from "../../components";

export const columns = [
  {
    key: "floorName",
    title: "Piso",
    width: "50ch",
    Renderer: ({ value }) => {
      return <p className="weight-lg">{String(value)}</p>;
    },
  },
  {
    key: "numberOfZones",
    title: "# Zonas",
    width: "5ch",
    Renderer: ({ value }) => {
      return (
        <Badge variant="neutral">
          <MapPin size={15} />
          <p>{String(value)}</p>
        </Badge>
      );
    },
  },
  {
    key: "numberOfDoors",
    title: "# Portas",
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
    key: "keysQuantityForFloor",
    title: "Qtd. Chaves",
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
