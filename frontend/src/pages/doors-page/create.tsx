import { Save } from "lucide-react";
import { FunctionComponent, SubmitEventHandler, useCallback } from "react";
import { Button } from "../../components";
import { useIsFormValid } from "../../hooks";

type Props = {
  onClose: () => void;
};

const CREATE_PAYLOAD = {
  DOOR_NAME: "name",
  DOOR_DESC: "description",
} as const;

export const Create: FunctionComponent<Props> = ({ onClose }) => {
  const [formRef, isValid] = useIsFormValid();

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const name = String(values[CREATE_PAYLOAD.DOOR_NAME]);
      const description = String(values[CREATE_PAYLOAD.DOOR_DESC]);

      // TODO: wire CreateDoor(name, description, floorID) once floor selector is added
      void name;
      void description;

      onClose();
    },
    [onClose],
  );

  return (
    <form
      ref={formRef}
      id="create-door-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="doorName">Nome</label>
        <input
          type="text"
          id="doorName"
          className="w-full"
          name={CREATE_PAYLOAD.DOOR_NAME}
          form="create-door-form"
          placeholder="Ex.: ZA 0.01..."
          required
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="doorDescription">Descrição</label>
        <textarea
          id="doorDescription"
          name={CREATE_PAYLOAD.DOOR_DESC}
          form="create-door-form"
          placeholder="Ex.: Porta principal..."
          className="w-full"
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
