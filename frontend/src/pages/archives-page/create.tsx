import { Save } from "lucide-react";
import { FunctionComponent, SubmitEventHandler, useCallback } from "react";
import { CreateLocker } from "../../../wailsjs/go/main/App";
import { Button, useToast } from "../../components";
import { invalidateKey, useValidateForm } from "../../hooks";
import { translateError } from "../../util";

type Props = {
  onClose: () => void;
};

const CREATE_PAYLOAD = {
  ARCHIVE_NAME: "name",
  ARCHIVE_DESC: "description",
} as const;

export const Create: FunctionComponent<Props> = ({ onClose }) => {
  const { formRef, isValid } = useValidateForm();
  const { show } = useToast();

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const name = String(values[CREATE_PAYLOAD.ARCHIVE_NAME]);
      const description = String(values[CREATE_PAYLOAD.ARCHIVE_DESC]);

      CreateLocker(name, description)
        .then(() => {
          invalidateKey("getArchivesWithKeys", "numberOfLockers");
          onClose();
        })
        .catch((err) => show({ title: translateError(err) }));
    },
    [onClose, show],
  );

  return (
    <form
      ref={formRef}
      id="create-archive-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="archiveName">Nome</label>
        <input
          type="text"
          id="archiveName"
          className="w-full"
          name={CREATE_PAYLOAD.ARCHIVE_NAME}
          form="create-archive-form"
          placeholder="Ex.: Armário principal..."
          required
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="archiveDescription">Descrição</label>
        <textarea
          id="archiveDescription"
          name={CREATE_PAYLOAD.ARCHIVE_DESC}
          form="create-archive-form"
          placeholder="Ex.: Localizado junto à receção..."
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
