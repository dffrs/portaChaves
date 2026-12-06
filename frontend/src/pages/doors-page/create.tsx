import { Save } from "lucide-react";
import {
  FunctionComponent,
  SubmitEventHandler,
  useCallback,
  useState,
} from "react";
import {
  CreateDoor,
  GetFloors,
  GetZonesByFloor,
} from "../../../wailsjs/go/main/App";
import { Button, Error, Select } from "../../components";
import { invalidateKey, useQuery, useValidateForm } from "../../hooks";
import { translateError } from "../../util";

type Props = {
  onClose: () => void;
};

const CREATE_PAYLOAD = {
  DOOR_NAME: "name",
  DOOR_DESC: "description",
  FLOOR_ID: "floorID",
  ZONE_ID: "zoneID",
} as const;

export const Create: FunctionComponent<Props> = ({ onClose }) => {
  const { formRef, isValid } = useValidateForm();

  const [error, setError] = useState<string | null>(() => null);
  const [fID, setFID] = useState(() => "");

  const floors = useQuery({ fn: GetFloors, key: "getFloors" });
  const zonesByFloor = useQuery({
    fn: GetZonesByFloor,
    key: "getZonesByFloor",
  });

  const zonesForFloor = zonesByFloor[Number(fID)] ?? [];

  const onSubmit: SubmitEventHandler<HTMLFormElement> = useCallback(
    (ev) => {
      ev.preventDefault();

      const form = ev.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const name = String(values[CREATE_PAYLOAD.DOOR_NAME]);
      const description = String(values[CREATE_PAYLOAD.DOOR_DESC]);
      const floorID = Number(values[CREATE_PAYLOAD.FLOOR_ID]);
      const zoneID = Number(values[CREATE_PAYLOAD.ZONE_ID]);

      CreateDoor(name, description, floorID, zoneID)
        .then(() => {
          setError(null);

          invalidateKey("getDoors", "getFloors", "numberOfDoors");
          onClose();
        })
        .catch((err) => setError(translateError(err)));
    },
    [onClose],
  );

  return (
    <form
      ref={formRef}
      id="create-door-form"
      onSubmit={onSubmit}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="doorName">Nome</label>
        <input
          type="text"
          id="doorName"
          className="w-full"
          name={CREATE_PAYLOAD.DOOR_NAME}
          form="create-door-form"
          placeholder="Ex.: ZA 0.01..."
          required
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="doorDescription">Descrição</label>
        <textarea
          id="doorDescription"
          name={CREATE_PAYLOAD.DOOR_DESC}
          form="create-door-form"
          placeholder="Ex.: Porta principal..."
          className="w-full"
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <label htmlFor="floorID">Piso</label>
        <Select
          required
          id="floorID"
          className="w-full"
          name={CREATE_PAYLOAD.FLOOR_ID}
          value={fID}
          onChange={setFID}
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
          className="w-full"
          name={CREATE_PAYLOAD.ZONE_ID}
          disabled={!fID || zonesForFloor.length === 0}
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
        <Button variant="secondary" disabled={!isValid} className="font-md">
          <Save size={15} />
          <p>Criar</p>
        </Button>
      </div>
    </form>
  );
};
