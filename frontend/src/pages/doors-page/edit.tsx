import { FunctionComponent, SubmitEventHandler, useCallback } from "react";
import { db } from "../../../wailsjs/go/models";
import { GetFloors, GetZones } from "../../../wailsjs/go/main/App.js";
import { Button, Select } from "../../components";
import { useIsFormDirty, useQuery } from "../../hooks";
import { Save } from "lucide-react";

const EDIT_PAYLOAD = {
  DOOR_DESCRIPTION: "doorDescription",
  FLOOR: "floorName",
  ZONE: "zoneName",
} as const;

type Props = {
  doorToEdit: db.ResultForDoorsPage;
  onClose: () => void;
};

export const Edit: FunctionComponent<Props> = ({ doorToEdit, onClose }) => {
  const [formRef, isDirty] = useIsFormDirty();

  const floors = useQuery({ fn: GetFloors, key: "getFloors" });
  const zones = useQuery({ fn: GetZones, key: "getZones" });

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      // const form = ev.currentTarget;
      // const values = Object.fromEntries(new FormData(form));
      //
      // const doorID = doorToEdit.doorID;
      // const doorDescription = String(values[EDIT_PAYLOAD.DOOR_DESCRIPTION]);
      // const floor = String(values[EDIT_PAYLOAD.FLOOR]);
      // const zone = String(values[EDIT_PAYLOAD.ZONE]);
      //
      // EditDoor(doorID, doorDescription, floor, zone).then(
      //   () => (
      //     invalidateKey("getDoors"),
      //     onClose()
      //   ),
      // );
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
        <p>Descrição</p>
        <textarea
          id="doorDescription"
          name={EDIT_PAYLOAD.DOOR_DESCRIPTION}
          form="edit-door-form"
          placeholder="Ex.: Porta principal..."
          style={{ resize: "none", height: "8ch" }}
          className="w-full borr-md bor-base-dim p-sm base ink-base font-md"
          defaultValue={doorToEdit.doorDescription}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Piso</p>
        <Select
          name={EDIT_PAYLOAD.FLOOR}
          className="w-full"
          defaultValue={doorToEdit.floor} // FIXME: this needs to be floorID
          items={floors.map(({ floorID, floorName }) => ({
            value: String(floorID),
            label: floorName,
          }))}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Zona</p>

        <Select
          name={EDIT_PAYLOAD.ZONE}
          className="w-full"
          defaultValue={doorToEdit.zone} // FIXME: this needs to be zoneID
          items={zones.map(({ zoneID, zoneName }) => ({
            value: String(zoneID),
            label: zoneName,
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
