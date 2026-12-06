import { Save } from "lucide-react";
import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import { db } from "../../../wailsjs/go/models.ts";
import { EditFloor } from "../../../wailsjs/go/main/App";
import { Button, Error } from "../../components";
import { invalidateKey, useValidateForm } from "../../hooks";
import { translateError } from "../../util";

type Props = {
  floorToEdit: db.FloorMetadata;
  onClose: () => void;
};

const EDIT_PAYLOAD = {
  FLOOR_NAME: "name",
} as const;

export const Edit: FunctionComponent<Props> = ({ floorToEdit, onClose }) => {
  const { formRef, isValid, isDirty } = useValidateForm();
  const [error, setError] = useState<string | null>(() => null);

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const name = String(values[EDIT_PAYLOAD.FLOOR_NAME]);

      EditFloor(floorToEdit.floorID, name)
        .then(() => {
          setError(null);

          invalidateKey(
            "getFloorsMetadata",
            "getFloors",
            "getDoors",
            "getKeys",
          );
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [floorToEdit.floorID, onClose],
  );

  return (
    <form
      ref={formRef}
      id="edit-floor-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="floorName">Nome</label>
        <input
          type="text"
          id="floorName"
          className="w-full"
          name={EDIT_PAYLOAD.FLOOR_NAME}
          form="edit-floor-form"
          placeholder="Ex.: Piso 0..."
          defaultValue={floorToEdit.floorName}
          required
        />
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
        <Button
          variant="secondary"
          disabled={!isDirty || !isValid}
          className="font-md"
        >
          <Save size={15} />
          <p>Guardar</p>
        </Button>
      </div>
    </form>
  );
};
