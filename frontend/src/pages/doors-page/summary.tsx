import { FunctionComponent } from "react";
import { db } from "../../../wailsjs/go/models.ts";
import { Archive, Building2, Key, MapPin, Pencil, Trash } from "lucide-react";
import { Badge, Button, Card, useDialog } from "../../components";
import { Edit } from "./edit.tsx";
import { Delete } from "./delete.tsx";

export const Summary: FunctionComponent<{
  row: db.ResultForDoorsPage;
  keys: db.ResultForKeysPage[];
  onPopoverClose: () => void;
}> = ({ row, keys, onPopoverClose }) => {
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
        <span className="d-flex flex-column p-sm y-start g-sm w-full">
          <p className="font-md ink-muted">Descrição</p>
          <p className="font-sm ink-dim text-start">
            {String(row.doorDescription) || "Sem info."}
          </p>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Piso</p>
          <span className="d-flex y-center g-sm font-sm ink-dim">
            <Building2 size={15} />
            <p>{String(row.floor)}</p>
          </span>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Zona</p>
          <span className="d-flex y-center g-sm font-sm ink-dim">
            <MapPin size={15} />
            <p>{String(row.zone)}</p>
          </span>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Total de Chaves</p>
          <p className="font-lg ink-base">
            {String(row.keyQuantity)}{" "}
            <span className="font-sm ink-dim">
              {Number(row.keyQuantity) === 1 ? "chave" : "chaves"}
            </span>
          </p>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm w-full">
          <p className="font-md ink-muted">Chaves</p>
          <ul className="d-flex flex-column g-sm w-full">
            {keys.length === 0 ? (
              <li className="font-sm ink-dim text-start">sem chaves</li>
            ) : (
              keys.map((key) => (
                <li
                  key={key.keyName + key.locker}
                  className="d-flex w-full flex-column g-sm y-start"
                >
                  <Card className="base d-flex flex-column y-start g-sm p-sm">
                    <p className="font-sm weight-md ink-base d-flex y-center x-space-between w-full">
                      {key.keyName}
                      <Badge variant="neutral" className="font-sm">
                        <Key size={15} />
                        {key.quantity}
                      </Badge>
                    </p>
                    <p className="font-sm ink-dim text-start">
                      {key.doorDescription}
                    </p>

                    <span
                      className="d-flex y-center g-sm font-sm ink-dim"
                      style={{ paddingTop: "var(--spacing-sm)" }}
                    >
                      <Archive size={15} />
                      <p>{key.locker}</p>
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
              title: "A Editar " + row.doorName,
              content: <Edit doorToEdit={row} onClose={onClose} />,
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
              title: "Apagar " + row.doorName,
              content: <Delete doorToDelete={row} onClose={onClose} />,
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
