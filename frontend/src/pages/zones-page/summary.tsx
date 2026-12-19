import { FunctionComponent } from "react";
import { db } from "../../../wailsjs/go/models.ts";
import {
  Archive,
  Building2,
  DoorClosed,
  Key,
  Pencil,
  Trash,
} from "lucide-react";
import { Badge, Button, Card, useDialog } from "../../components";
import { Edit } from "./edit.tsx";
import { Delete } from "./delete.tsx";

export const Summary: FunctionComponent<{
  row: db.ZoneMetadata;
  onPopoverClose: () => void;
}> = ({ row, onPopoverClose }) => {
  const { open, close: onDialogClose } = useDialog();

  const onClose = () => {
    onDialogClose();
    onPopoverClose();
  };

  return (
    <div className="d-flex flex-column x-space-between h-full">
      <div
        className="d-flex y-start flex-column w-full"
        style={{ width: "250px" }}
      >
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Total de Pisos</p>
          <p className="font-lg ink-base">
            {String(row.numberOfFloors)}{" "}
            <span className="font-sm ink-dim">
              {Number(row.numberOfFloors) === 1 ? "piso" : "pisos"}
            </span>
          </p>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Total de Portas</p>
          <p className="font-lg ink-base">
            {String(row.numberOfDoors)}{" "}
            <span className="font-sm ink-dim">
              {Number(row.numberOfDoors) === 1 ? "porta" : "portas"}
            </span>
          </p>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Total de Chaves</p>
          <p className="font-lg ink-base">
            {String(row.keysQuantityForZone)}{" "}
            <span className="font-sm ink-dim">
              {Number(row.keysQuantityForZone) === 1 ? "chave" : "chaves"}
            </span>
          </p>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm w-full">
          <p className="font-md ink-muted">Pisos</p>
          <ul className="d-flex flex-column g-sm w-full">
            {row.floors.length === 0 ? (
              <li className="font-sm ink-dim text-start">sem pisos</li>
            ) : (
              row.floors.map((floor) => (
                <li
                  key={floor.floorID}
                  className="d-flex w-full flex-column g-sm y-start"
                >
                  <Card className="base d-flex flex-column y-start g-sm p-sm">
                    <span className="d-flex y-center g-sm font-sm weight-md ink-base">
                      <Building2 size={15} />
                      <p>{floor.floorName}</p>
                    </span>
                  </Card>
                </li>
              ))
            )}
          </ul>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm w-full">
          <p className="font-md ink-muted">Portas</p>
          <ul className="d-flex flex-column g-sm w-full">
            {row.doors.length === 0 ? (
              <li className="font-sm ink-dim text-start">sem portas</li>
            ) : (
              row.doors.map((door) => (
                <li
                  key={door.doorID}
                  className="d-flex w-full flex-column g-sm y-start"
                >
                  <Card className="base d-flex flex-column y-start g-sm p-sm">
                    <p className="font-sm weight-md ink-base d-flex y-center x-space-between w-full">
                      {door.doorName}
                      <DoorClosed size={15} />
                    </p>
                    <p className="font-sm ink-dim text-start">
                      {door.doorDescription || "Sem info."}
                    </p>
                    <span
                      className="d-flex y-center g-sm font-sm ink-dim"
                      style={{ paddingTop: "var(--spacing-sm)" }}
                    >
                      <Building2 size={15} />
                      <p>{door.floorName}</p>
                    </span>
                  </Card>
                </li>
              ))
            )}
          </ul>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm w-full">
          <p className="font-md ink-muted">Chaves</p>
          <ul className="d-flex flex-column g-sm w-full">
            {row.keys.length === 0 ? (
              <li className="font-sm ink-dim text-start">sem chaves</li>
            ) : (
              row.keys.map((key) => (
                <li
                  key={key.keyID}
                  className="d-flex w-full flex-column g-sm y-start"
                >
                  <Card className="base d-flex flex-column y-start g-sm p-sm">
                    <p className="font-sm weight-md ink-base d-flex y-center x-space-between w-full">
                      {key.keyName}
                      <Badge variant="neutral" className="font-sm">
                        <Key size={15} />
                        {key.keyQuantity}
                      </Badge>
                    </p>
                    <p className="font-sm ink-dim text-start">
                      {key.keyDescription || "Sem info."}
                    </p>
                    <span
                      className="d-flex y-center g-sm font-sm ink-dim"
                      style={{ paddingTop: "var(--spacing-sm)" }}
                    >
                      <Archive size={15} />
                      <p>{key.lockerName}</p>
                    </span>
                  </Card>
                </li>
              ))
            )}
          </ul>
        </span>
      </div>
      <div
        className="d-flex y-center x-space-between g-md p-sm w-full"
        style={{
          borderTop: "var(--color-base-dim) 1px solid",
          margin: "0",
        }}
      >
        <Button
          variant="secondary"
          className="font-sm ink-muted"
          onClick={() =>
            open({
              title: "A Editar " + row.zoneName,
              content: <Edit zoneToEdit={row} onClose={onClose} />,
              icon: <Pencil />,
            })
          }
        >
          <Pencil />
          <p>Editar</p>
        </Button>
        <Button
          variant="secondary"
          className="font-sm ink-error base-error"
          onClick={() =>
            open({
              title: "Apagar " + row.zoneName,
              content: <Delete zoneToDelete={row} onClose={onClose} />,
              icon: <Trash />,
            })
          }
        >
          <Trash />
          <p>Apagar</p>
        </Button>
      </div>
    </div>
  );
};
