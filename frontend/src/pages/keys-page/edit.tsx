import { FunctionComponent, SubmitEventHandler, useCallback } from "react";
import { db } from "../../../wailsjs/go/models";
import { Button, Select, Status } from "../../components";
import { invalidateKey, useIsFormDirty, useQuery } from "../../hooks";
import {
  GetArchivesWithKeys,
  GetDoors,
  EditKey,
} from "../../../wailsjs/go/main/App";
import { Save } from "lucide-react";

// TODO: create a const for this
const STATUS = ["success", "warning", "error"] as const;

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
  const [formRef, isDirty] = useIsFormDirty();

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

      EditKey(keyID, doorID, lockerID, statusName, statusNote).then(
        () => (
          invalidateKey(
            "getKeys",
            "getDoors",
            "getArchivesWithKeys",
            "getKeysSummary",
          ),
          onClose()
        ),
      );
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
          {STATUS.map((st) => (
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
          style={{ resize: "none", height: "8ch" }}
          className="w-full borr-md bor-base-dim p-sm base ink-base font-md"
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
