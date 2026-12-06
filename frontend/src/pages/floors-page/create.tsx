import { Save } from "lucide-react";
import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import { CreateFloor } from "../../../wailsjs/go/main/App";
import { Button, Error } from "../../components";
import { invalidateKey, useValidateForm } from "../../hooks";
import { translateError } from "../../util";

type Props = {
  onClose: () => void;
};

const CREATE_PAYLOAD = {
  FLOOR_NAME: "name",
} as const;

export const Create: FunctionComponent<Props> = ({ onClose }) => {
  const { formRef, isValid } = useValidateForm();
  const [error, setError] = useState<string | null>(() => null);

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const name = String(values[CREATE_PAYLOAD.FLOOR_NAME]);

      CreateFloor(name)
        .then(() => {
          setError(null);

          invalidateKey(
            "getFloorsMetadata",
            "getFloors",
            "numberOfFloors",
          );
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [onClose],
  );

  return (
    <form
      ref={formRef}
      id="create-floor-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="floorName">Nome</label>
        <input
          type="text"
          id="floorName"
          className="w-full"
          name={CREATE_PAYLOAD.FLOOR_NAME}
          form="create-floor-form"
          placeholder="Ex.: Piso 0..."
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
        <Button variant="secondary" disabled={!isValid} className="font-md">
          <Save size={15} />
          <p>Criar</p>
        </Button>
      </div>
    </form>
  );
};
