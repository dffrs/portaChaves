import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useEffect,
  useState,
} from "react";
import { db } from "../../../wailsjs/go/models";
import {
  GetFloors,
  GetZonesForFloor,
  EditDoor,
} from "../../../wailsjs/go/main/App.js";
import { Button, Select } from "../../components";
import { invalidateKey, useIsFormDirty, useQuery } from "../../hooks";
import { Save } from "lucide-react";

const EDIT_PAYLOAD = {
  DOOR_DESCRIPTION: "doorDescription",
  FLOOR: "floorID",
  ZONE: "zoneID",
} as const;

type Props = {
  doorToEdit: db.ResultForDoorsPage;
  onClose: () => void;
};

// TODO: Clean me up
// Instead of hitting DB everytime user changes floorID, better to just load every zone by floor (as in an object/map)
// and look for zones by floorID
export const Edit: FunctionComponent<Props> = ({ doorToEdit, onClose }) => {
  const [formRef, isDirty] = useIsFormDirty();
  const [floorID, setFloorID] = useState(String(doorToEdit.floorID));
  const [zoneID, setZoneID] = useState(String(doorToEdit.zoneID));
  const [zones, setZones] = useState<db.Zone[]>([]);

  const floors = useQuery({ fn: GetFloors, key: "getFloors" });

  useEffect(() => {
    GetZonesForFloor(Number(floorID)).then((result) => {
      setZones(result);
      setZoneID((current) =>
        result.some((zone) => String(zone.zoneID) === current)
          ? current
          : result[0]
            ? String(result[0].zoneID)
            : "",
      );
    });
  }, [floorID]);

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const doorID = doorToEdit.doorID;
      const doorDescription = String(values[EDIT_PAYLOAD.DOOR_DESCRIPTION]);
      const floorID = Number(values[EDIT_PAYLOAD.FLOOR]);
      const zoneID = Number(values[EDIT_PAYLOAD.ZONE]);

      EditDoor(doorID, doorDescription, floorID, zoneID).then(
        () => (invalidateKey("getDoors"), onClose()),
      );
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
          className="w-full"
          defaultValue={doorToEdit.doorDescription}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Piso</p>
        <Select
          name={EDIT_PAYLOAD.FLOOR}
          className="w-full"
          value={floorID}
          onChange={setFloorID}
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
          value={zoneID}
          onChange={setZoneID}
          disabled={zones.length === 0}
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
