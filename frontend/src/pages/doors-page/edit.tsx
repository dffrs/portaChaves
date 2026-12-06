import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import { db } from "../../../wailsjs/go/models";
import {
  GetFloors,
  EditDoor,
  GetZonesByFloor,
} from "../../../wailsjs/go/main/App.js";
import { Button, Error, Select } from "../../components";
import { invalidateKey, useQuery, useValidateForm } from "../../hooks";
import { Save } from "lucide-react";
import { translateError } from "../../util";

const EDIT_PAYLOAD = {
  DOOR_DESCRIPTION: "doorDescription",
  FLOOR: "floorID",
  ZONE: "zoneID",
} as const;

type Props = {
  doorToEdit: db.ResultForDoorsPage;
  onClose: () => void;
};

export const Edit: FunctionComponent<Props> = ({ doorToEdit, onClose }) => {
  const { formRef, isDirty, isValid } = useValidateForm();

  const [error, setError] = useState<string | null>(() => null);
  const [floorID, setFloorID] = useState(String(doorToEdit.floorID));

  const floors = useQuery({ fn: GetFloors, key: "getFloors" });
  const zonesByFloor = useQuery({
    fn: GetZonesByFloor,
    key: "getZonesByFloor",
  });

  const zonesForFloor = zonesByFloor[Number(floorID)] ?? [];

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const doorID = doorToEdit.doorID;
      const doorDescription = String(values[EDIT_PAYLOAD.DOOR_DESCRIPTION]);
      const floorID = Number(values[EDIT_PAYLOAD.FLOOR]);
      const zoneID = Number(values[EDIT_PAYLOAD.ZONE]);

      EditDoor(doorID, doorDescription, floorID, zoneID)
        .then(() => {
          setError(null);

          invalidateKey("getDoors");
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [onClose, doorToEdit],
  );

  return (
    <form
      ref={formRef}
      id="edit-door-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="doorDescription">Descrição</label>
        <textarea
          id="doorDescription"
          name={EDIT_PAYLOAD.DOOR_DESCRIPTION}
          form="edit-door-form"
          placeholder="Ex.: Porta principal..."
          className="w-full"
          defaultValue={doorToEdit.doorDescription}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="floorID">Piso</label>
        <Select
          required
          id="floorID"
          name={EDIT_PAYLOAD.FLOOR}
          className="w-full"
          defaultValue={floorID}
          onChange={setFloorID}
          items={floors.map(({ floorID, floorName }) => ({
            value: String(floorID),
            label: floorName,
          }))}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="zoneID">Zona</label>
        <Select
          required
          id="zoneID"
          name={EDIT_PAYLOAD.ZONE}
          className="w-full"
          defaultValue={String(doorToEdit.zoneID)}
          disabled={zonesForFloor.length === 0}
          items={zonesForFloor.map(({ zoneID, zoneName }) => ({
            value: String(zoneID),
            label: zoneName,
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
