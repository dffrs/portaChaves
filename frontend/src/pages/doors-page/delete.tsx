import { Trash } from "lucide-react";
import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import { db } from "../../../wailsjs/go/models.ts";
import { DeleteDoor } from "../../../wailsjs/go/main/App";
import { Button, Error } from "../../components";
import { invalidateKey } from "../../hooks";
import { translateError } from "../../util";

type Props = {
  doorToDelete: db.ResultForDoorsPage;
  onClose: () => void;
};

export const Delete: FunctionComponent<Props> = ({ doorToDelete, onClose }) => {
  const [error, setError] = useState<string | null>(() => null);

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      DeleteDoor(doorToDelete.doorID)
        .then(() => {
          setError(null);

          invalidateKey(
            "getDoors",
            "getKeys",
            "getFloorsMetadata",
            "getZonesMetadata",
            "getArchivesWithKeys",
            "getKeysSummary",
            "numberOfDoors",
            "numberOfKeys",
          );
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [doorToDelete.doorID, onClose],
  );

  return (
    <form
      id="delete-door-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start p-sm w-full">
        <p>
          Remover <span className="weight-md">{doorToDelete.doorName}</span> irá{" "}
          <span className="weight-md">apagar todas as chaves</span> pertencentes a
          esta porta.
        </p>
        <p className="weight-md">Tem a certeza de que pretende continuar?</p>
      </div>
      <Error error={error} className="d-flex flex-column g-sm y-start w-full" />
      <div
        className="d-flex y-center x-space-between g-sm w-full"
        style={{
          borderTop: "var(--color-base-dim) 1px solid",
          paddingTop: "var(--spacing-sm)",
        }}
      >
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          className="font-md"
        >
          <p>Cancelar</p>
        </Button>
        <Button variant="secondary" className="font-md ink-error base-error">
          <Trash size={15} />
          <p>Sim</p>
        </Button>
      </div>
    </form>
  );
};
