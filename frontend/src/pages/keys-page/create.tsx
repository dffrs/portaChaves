import { Save } from "lucide-react";
import { FunctionComponent, SubmitEventHandler, useCallback } from "react";
import {
  CreateKey,
  GetArchivesWithKeys,
  GetDoors,
} from "../../../wailsjs/go/main/App";
import { Button, Select, Status } from "../../components";
import { invalidateKey, useQuery, useValidateForm } from "../../hooks";

const STATUS = ["success", "warning", "error"] as const;

const CREATE_PAYLOAD = {
  KEY_NAME: "keyName",
  KEY_DESC: "keyDescription",
  QUANTITY: "quantity",
  DOOR_ID: "doorID",
  LOCKER_ID: "lockerID",
  STATUS_NAME: "statusName",
  STATUS_NOTE: "statusNote",
} as const;

type Props = {
  onClose: () => void;
};

export const Create: FunctionComponent<Props> = ({ onClose }) => {
  const { formRef, isValid } = useValidateForm();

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

      const keyName = String(values[CREATE_PAYLOAD.KEY_NAME]);
      const keyDescription = String(values[CREATE_PAYLOAD.KEY_DESC]);
      const quantity = Number(values[CREATE_PAYLOAD.QUANTITY]);
      const doorID = Number(values[CREATE_PAYLOAD.DOOR_ID]);
      const lockerID = Number(values[CREATE_PAYLOAD.LOCKER_ID]);
      const statusName = String(values[CREATE_PAYLOAD.STATUS_NAME]);
      const statusNote = String(values[CREATE_PAYLOAD.STATUS_NOTE]);

      void CreateKey(
        keyName,
        keyDescription,
        quantity,
        doorID,
        lockerID,
        statusName,
        statusNote,
      );
      invalidateKey(
        "getKeys",
        "getDoors",
        "getArchivesWithKeys",
        "getKeysSummary",
      );
      onClose();
    },
    [onClose],
  );

  return (
    <form
      ref={formRef}
      id="create-key-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="keyName">Nome</label>
        <input
          type="text"
          id="keyName"
          className="w-full"
          name={CREATE_PAYLOAD.KEY_NAME}
          form="create-key-form"
          placeholder="Ex.: 0.01..."
          required
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="keyDescription">Descrição</label>
        <textarea
          id="keyDescription"
          name={CREATE_PAYLOAD.KEY_DESC}
          form="create-key-form"
          placeholder="Ex.: Chave da sala principal..."
          className="w-full"
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="quantity">Quantidade</label>
        <input
          type="number"
          id="quantity"
          className="w-full"
          name={CREATE_PAYLOAD.QUANTITY}
          form="create-key-form"
          placeholder="Ex.: 1..."
          min={1}
          defaultValue={1}
          required
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Estado</p>
        <span className="d-flex w-full y-center x-space-between g-sm">
          {STATUS.map((st) => (
            <label key={st} htmlFor={st} className="radio-label">
              <input
                type="radio"
                name={CREATE_PAYLOAD.STATUS_NAME}
                id={st}
                value={st}
                defaultChecked={st === "success"}
              />
              <Status value={st} />
            </label>
          ))}
        </span>
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="statusNote">Mais info.</label>
        <textarea
          id="statusNote"
          name={CREATE_PAYLOAD.STATUS_NOTE}
          form="create-key-form"
          placeholder="Ex.: Chave no arranjo..."
          className="w-full"
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="lockerID">Armário</label>
        <Select
          required
          id="lockerID"
          className="w-full"
          name={CREATE_PAYLOAD.LOCKER_ID}
          items={archives.map(({ id, name, description }) => ({
            value: String(id),
            label: description ? `${name}: ${description}` : name,
          }))}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="doorID">Porta que Abre</label>
        <Select
          required
          id="doorID"
          className="w-full"
          name={CREATE_PAYLOAD.DOOR_ID}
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
        <Button variant="secondary" disabled={!isValid} className="font-md">
          <Save size={15} />
          <p>Criar</p>
        </Button>
      </div>
    </form>
  );
};
