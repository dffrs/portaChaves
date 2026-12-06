import { Save } from "lucide-react";
import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import { CreateZone, GetFloors } from "../../../wailsjs/go/main/App";
import { Button, Error, Select } from "../../components";
import { invalidateKey, useQuery, useValidateForm } from "../../hooks";
import { translateError } from "../../util";

type Props = {
  onClose: () => void;
};

const CREATE_PAYLOAD = {
  ZONE_NAME: "name",
  FLOOR_ID: "floorID",
} as const;

export const Create: FunctionComponent<Props> = ({ onClose }) => {
  const { formRef, isValid } = useValidateForm();
  const [error, setError] = useState<string | null>(() => null);

  const floors = useQuery({ fn: GetFloors, key: "getFloors" });

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const name = String(values[CREATE_PAYLOAD.ZONE_NAME]);
      const floorID = Number(values[CREATE_PAYLOAD.FLOOR_ID]);

      CreateZone(name, floorID)
        .then(() => {
          setError(null);

          invalidateKey(
            "getZonesMetadata",
            "getZonesByFloor",
            "getFloorsMetadata",
            "getDoors",
            "numberOfZones",
          );
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [onClose],
  );

  return (
    <form
      ref={formRef}
      id="create-zone-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="zoneName">Nome</label>
        <input
          type="text"
          id="zoneName"
          className="w-full"
          name={CREATE_PAYLOAD.ZONE_NAME}
          form="create-zone-form"
          placeholder="Ex.: Zona A..."
          required
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="floorID">Piso</label>
        <Select
          required
          id="floorID"
          className="w-full"
          name={CREATE_PAYLOAD.FLOOR_ID}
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
        <Button variant="secondary" disabled={!isValid} className="font-md">
          <Save size={15} />
          <p>Criar</p>
        </Button>
      </div>
    </form>
  );
};
