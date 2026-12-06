import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import { db } from "../../../wailsjs/go/models";
import { EditLocker } from "../../../wailsjs/go/main/App.js";
import { Button, Error } from "../../components";
import { invalidateKey, useValidateForm } from "../../hooks";
import { Save } from "lucide-react";
import { translateError } from "../../util";

const EDIT_PAYLOAD = {
  ARCHIVE_NAME: "name",
  ARCHIVE_DESC: "description",
} as const;

type Props = {
  archiveToEdit: db.LockerKey;
  onClose: () => void;
};

export const Edit: FunctionComponent<Props> = ({ archiveToEdit, onClose }) => {
  const { formRef, isDirty } = useValidateForm();
  const [error, setError] = useState<string | null>(() => null);

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const archiveID = archiveToEdit.id;
      const name = String(values[EDIT_PAYLOAD.ARCHIVE_NAME]);
      const description = String(values[EDIT_PAYLOAD.ARCHIVE_DESC]);

      EditLocker(archiveID, name, description)
        .then(() => {
          setError(null);

          invalidateKey(
            "getArchivesWithKeys",
            "getKeys",
            "getFloorsMetadata",
          );
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [onClose, archiveToEdit],
  );

  return (
    <form
      ref={formRef}
      id="edit-archive-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Nome</p>
        <input
          type="text"
          id="archiveName"
          className="w-full"
          name={EDIT_PAYLOAD.ARCHIVE_NAME}
          form="edit-archive-form"
          placeholder="Ex.: Armário principal..."
          defaultValue={archiveToEdit.name}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Descrição</p>
        <textarea
          id="archiveDescription"
          name={EDIT_PAYLOAD.ARCHIVE_DESC}
          form="edit-archive-form"
          placeholder="Ex.: Localizado junto à receção..."
          className="w-full"
          defaultValue={archiveToEdit.description}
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
        <Button variant="secondary" disabled={!isDirty} className="font-md">
          <Save size={15} />
          <p>Guardar</p>
        </Button>
      </div>
    </form>
  );
};
