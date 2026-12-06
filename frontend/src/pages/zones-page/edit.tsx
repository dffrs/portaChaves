import { Save } from "lucide-react";
import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import { db } from "../../../wailsjs/go/models.ts";
import { EditZone, GetFloors } from "../../../wailsjs/go/main/App";
import { Button, Error, Select } from "../../components";
import { invalidateKey, useQuery, useValidateForm } from "../../hooks";
import { translateError } from "../../util";

type Props = {
  zoneToEdit: db.ZoneMetadata;
  onClose: () => void;
};

const EDIT_PAYLOAD = {
  ZONE_NAME: "name",
  FLOOR_ID: "floorID",
} as const;

export const Edit: FunctionComponent<Props> = ({ zoneToEdit, onClose }) => {
  const { formRef, isDirty, isValid } = useValidateForm();
  const [error, setError] = useState<string | null>(() => null);

  const floors = useQuery({ fn: GetFloors, key: "getFloors" });

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;

      const formData = new FormData(form);

      const name = String(formData.get(EDIT_PAYLOAD.ZONE_NAME));
      const selectedFloorIDs =
        formData.getAll(EDIT_PAYLOAD.FLOOR_ID)?.map(Number) ?? [];

      EditZone(zoneToEdit.zoneID, name, selectedFloorIDs)
        .then(() => {
          setError(null);

          invalidateKey(
            "getZonesMetadata",
            "getZonesByFloor",
            "getFloorsMetadata",
            "numberOfZones",
            "getDoors",
            "getKeys",
          );
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [onClose, zoneToEdit.zoneID],
  );

  return (
    <form
      ref={formRef}
      id="edit-zone-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="zoneName">Nome</label>
        <input
          type="text"
          id="zoneName"
          className="w-full"
          name={EDIT_PAYLOAD.ZONE_NAME}
          form="edit-zone-form"
          placeholder="Ex.: Zona A..."
          defaultValue={zoneToEdit.zoneName}
          required
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="floorID">Piso</label>
        <Select
          multiple
          required
          id="floorID"
          className="w-full"
          placeholder="Ex.: Piso 1..."
          name={EDIT_PAYLOAD.FLOOR_ID}
          defaultValue={[String(zoneToEdit.floors[0].floorID)]}
          items={floors.map(({ floorID, floorName }) => ({
            value: String(floorID),
            label: floorName,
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
