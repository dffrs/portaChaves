import { FunctionComponent } from "react";
import { Card, Status, Button, useDialog } from "../../components";
import { db } from "../../../wailsjs/go/models";
import { Pencil, Trash } from "lucide-react";
import { Edit } from "./edit.tsx";
import { Delete } from "./delete.tsx";

type Props = {
  archive: db.LockerKey;
  onPopoverClose: () => void;
};

export const Summary: FunctionComponent<Props> = ({
  archive,
  onPopoverClose,
}) => {
  const { open, close: onDialogClose } = useDialog();

  const onClose = () => {
    onDialogClose();
    onPopoverClose();
  };

  const { description, keys } = archive;

  return (
    <div className="d-flex flex-column x-space-between h-full">
      <div
        className="d-flex y-start flex-column w-full"
        style={{ width: "250px" }}
      >
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Descrição</p>
          <p className="font-sm ink-dim">{description || "Sem info."}</p>
        </span>
        <span className="d-flex flex-column p-sm y-start g-sm">
          <p className="font-md ink-muted">Total de chaves</p>
          <p className="font-lg ink-base">
            {keys.length} <span className="font-sm ink-dim">presentes</span>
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
                  key={key.name}
                  className="d-flex w-full flex-column g-sm y-start"
                >
                  <Card className="base d-flex flex-column y-start g-sm p-sm">
                    <p className="font-sm weight-md ink-base d-flex y-center x-space-between w-full">
                      {key.name}{" "}
                      <Status variant="icon" value={key.statusName} />
                    </p>
                    <p className="font-sm ink-dim text-start">
                      {key.description}
                    </p>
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
              title: "A Editar " + archive.name,
              content: <Edit archiveToEdit={archive} onClose={onClose} />,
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
              title: "Apagar " + archive.name,
              content: <Delete lockerToDelete={archive} onClose={onClose} />,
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
