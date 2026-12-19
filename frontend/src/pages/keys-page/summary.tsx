import { FunctionComponent } from "react";
import { Button, Card, Status, useDialog } from "../../components";
import { db } from "../../../wailsjs/go/models.ts";
import { Archive, Building2, MapPin, Pencil, Trash } from "lucide-react";
import { Edit } from "./edit.tsx";
import { Delete } from "./delete.tsx";

export const Summary: FunctionComponent<{
  row: db.ResultForKeysPage;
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
          <p className="font-md ink-muted">Estado</p>
          <span className="font-sm ink-dim">
            <Status value={row.status} />
          </span>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm w-full">
          <p className="font-md ink-muted">Porta que Abre</p>
          <Card className="base d-flex flex-column y-start g-sm p-sm">
            <p className="font-sm weight-md ink-base">{String(row.doorName)}</p>
            <p className="font-sm ink-dim text-start">
              {String(row.doorDescription)}
            </p>
            <span
              className="d-flex y-center g-sm font-sm ink-dim"
              style={{ paddingTop: "var(--spacing-sm)" }}
            >
              <Building2 size={15} />
              <p>{String(row.floorName)}</p>
              <MapPin size={15} />
              <p>{String(row.zoneName)}</p>
            </span>
          </Card>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm w-full">
          <p className="font-md ink-muted">Localização</p>
          <Card className="base d-flex flex-column y-start g-sm p-sm">
            <span className="d-flex y-center g-sm font-sm weight-md ink-base">
              <Archive size={15} />
              <p>{row.locker}</p>
            </span>
          </Card>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Quantidade</p>
          <p className="font-lg ink-base">
            {String(row.quantity)}{" "}
            <span className="font-sm ink-dim">
              {Number(row.quantity) === 1 ? "chave" : "chaves"}
            </span>
          </p>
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
              title: "A Editar " + row.keyName,
              content: <Edit keyToEdit={row} onClose={onClose} />,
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
              title: "Apagar " + row.keyName,
              content: <Delete keyToDelete={row} onClose={onClose} />,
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
