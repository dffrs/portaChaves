import {
  FunctionComponent,
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { db } from "../../../wailsjs/go/models";
import { Button, Select, Status } from "../../components";
import { useQuery } from "../../hooks";
import { GetArchivesWithKeys, GetDoors } from "../../../wailsjs/go/main/App";
import { Save } from "lucide-react";
import { deepEqual } from "../../util";

// TODO: create a const for this
const STATUS = ["success", "warning", "error"] as const;

type Props = {
  keyToEdit: db.ResultForKeysPage;
  onClose: () => void;
};

export const Edit: FunctionComponent<Props> = ({ keyToEdit, onClose }) => {
  const formRef = useRef<HTMLFormElement>(null);
  const defaultValues = useRef<{ [k: string]: FormDataEntryValue } | null>(
    null,
  );

  const [isDirty, setIsDirty] = useState(() => false);

  const archives = useQuery({
    fn: GetArchivesWithKeys,
    key: "getArchivesWithKeys",
  });

  const doors = useQuery({
    fn: GetDoors,
    key: "getDoors",
  });

  useSyncExternalStore(
    () => {
      const form = formRef.current;
      if (!form) return () => null;

      const comp = (e: Event) => {
        const formData = new FormData(e.currentTarget as HTMLFormElement);
        const currentValues = Object.fromEntries(formData);
        const oldValues = defaultValues.current;

        setIsDirty(!deepEqual(currentValues, oldValues));
      };

      form.addEventListener("input", comp);

      return () => {
        form.removeEventListener("input", comp);
      };
    },
    () => false,
    () => false,
  );

  return (
    <form
      id="edit-form"
      ref={useCallback((el: HTMLFormElement) => {
        if (el == null) return;

        formRef.current = el;

        if (defaultValues.current === null)
          defaultValues.current = Object.fromEntries(new FormData(el));
      }, [])}
      className="d-flex flex-column y-start g-md p-sm ink-muted w-full overflow-hidden"
    >
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Estado</p>
        <span className="d-flex w-full y-center x-space-between g-sm">
          {STATUS.map((st) => (
            <label key={st} htmlFor={st} className="radio-label">
              <input
                type="radio"
                name="status"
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
          id="justification"
          name="justification"
          form="edit-form"
          placeholder="Ex.: Chave no arranjo..."
          style={{ resize: "none", height: "8ch" }}
          className="w-full borr-md bor-base-dim p-sm base ink-base"
          defaultValue={keyToEdit.doorDescription} // FIXME: This needs to be statusNote
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Armário</p>
        <Select
          name="locker"
          defaultValue={keyToEdit.locker}
          items={archives.map(({ name, description }) => ({
            value: name,
            label: description ? `${name}: ${description}` : name,
          }))}
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Porta que Abre</p>
        <Select
          name="doors"
          defaultValue={keyToEdit.keyName}
          items={doors.map(({ doorName, doorDescription }) => ({
            value: doorName,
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
        <Button type="button" variant="secondary" onClick={onClose}>
          <p>Cancelar</p>
        </Button>
        <Button variant="secondary" disabled={!isDirty}>
          <Save size={15} />
          <p>Guardar</p>
        </Button>
      </div>
    </form>
  );
};
