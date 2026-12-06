import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import { db } from "../../../wailsjs/go/models";
import { Button, Error, Select, Status } from "../../components";
import { invalidateKey, useQuery, useValidateForm } from "../../hooks";
import {
  GetArchivesWithKeys,
  GetDoors,
  EditKey,
} from "../../../wailsjs/go/main/App";
import { Save } from "lucide-react";
import { translateError } from "../../util";

const EDIT_PAYLOAD = {
  DOOR_ID: "doorID",
  LOCKER_ID: "lockerID",
  STATUS_NAME: "statusName",
  STATUS_NOTE: "statusNote",
} as const;

type Props = {
  keyToEdit: db.ResultForKeysPage;
  onClose: () => void;
};

export const Edit: FunctionComponent<Props> = ({ keyToEdit, onClose }) => {
  const { formRef, isDirty } = useValidateForm();
  const [error, setError] = useState<string | null>(() => null);

  const archives = useQuery({
    fn: GetArchivesWithKeys,
    key: "getArchivesWithKeys",
  });

  const doors = useQuery({
    fn: GetDoors,
    key: "getDoors",
  });

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const keyID = keyToEdit.keyID;
      const doorID = Number(values[EDIT_PAYLOAD.DOOR_ID]);
      const lockerID = Number(values[EDIT_PAYLOAD.LOCKER_ID]);
      const statusName = String(values[EDIT_PAYLOAD.STATUS_NAME]);
      const statusNote = String(values[EDIT_PAYLOAD.STATUS_NOTE]);

      EditKey(keyID, doorID, lockerID, statusName, statusNote)
        .then(() => {
          setError(null);

          invalidateKey(
            "getKeys",
            "getDoors",
            "getArchivesWithKeys",
            "getKeysSummary",
          );
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [onClose, keyToEdit],
  );

  return (
    <form
      ref={formRef}
      id="edit-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Estado</p>
        <span className="d-flex w-full y-center x-space-between g-sm">
          {Object.values(db.Status).map((st) => (
            <label key={st} htmlFor={st} className="radio-label">
              <input
                type="radio"
                name={EDIT_PAYLOAD.STATUS_NAME}
                id={st}
                value={st}
                defaultChecked={keyToEdit.status === st}
              />
              <Status value={st} />
            </label>
          ))}
        </span>
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Mais info.</p>
        <textarea
          id="statusNote"
          name={EDIT_PAYLOAD.STATUS_NOTE}
          form="edit-form"
          placeholder="Ex.: Chave no arranjo..."
          className="w-full"
          defaultValue={keyToEdit.keyStatusNote}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Armário</p>
        <Select
          name={EDIT_PAYLOAD.LOCKER_ID}
          defaultValue={String(keyToEdit.lockerID)}
          items={archives.map(({ id, name, description }) => ({
            value: String(id),
            label: description ? `${name}: ${description}` : name,
          }))}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Porta que Abre</p>
        <Select
          name={EDIT_PAYLOAD.DOOR_ID}
          defaultValue={String(keyToEdit.doorID)}
          items={doors.map(({ doorID, doorName, doorDescription }) => ({
            value: String(doorID),
            label: doorDescription
              ? `${doorName}: ${doorDescription}`
              : doorName,
          }))}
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
