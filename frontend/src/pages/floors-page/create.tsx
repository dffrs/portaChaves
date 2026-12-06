import { Save } from "lucide-react";
import { FunctionComponent, SubmitEventHandler, useCallback } from "react";
import { CreateFloor } from "../../../wailsjs/go/main/App";
import { Button, useToast } from "../../components";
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
  const { show } = useToast();

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const name = String(values[CREATE_PAYLOAD.FLOOR_NAME]);

      CreateFloor(name)
        .then(() => {
          invalidateKey(
            "getFloorsMetadata",
            "getFloors",
            "numberOfFloors",
          );
          onClose();
        })
        .catch((err) => show({ title: translateError(err) }));
    },
    [onClose, show],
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
