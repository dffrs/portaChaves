import { FunctionComponent } from "react";
import { db } from "../../../wailsjs/go/models";
import { Status } from "../../components";
import { useQuery } from "../../hooks";
import { GetArchivesWithKeys } from "../../../wailsjs/go/main/App";

// TODO: create a const for this
const STATUS = ["success", "warning", "error"] as const;

type Props = {
  keyToEdit: db.ResultForKeysPage;
};

export const Edit: FunctionComponent<Props> = ({ keyToEdit }) => {
  const archives = useQuery({
    fn: GetArchivesWithKeys,
    key: "getArchivesWithKeys",
  });

  return (
    <form className="d-flex flex-column y-start g-md p-sm ink-muted w-full">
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
          placeholder="Ex.: Chave no arranjo..."
          style={{ resize: "none", height: "8ch" }}
          className="w-full borr-md bor-base-dim p-sm"
          defaultValue={keyToEdit.doorDescription} // FIXME: This needs to be statusNote
        />
      </div>
      <div className="d-flex flex-column g-sm y-start w-full">
        <p>Armário</p>
        <select className="w-full" defaultValue={keyToEdit.locker}>
          {archives.map(({ name, description }, i) => {
            return (
              <option key={i}>
                {description ? name + "-" + description : name}
              </option>
            );
          })}
        </select>
      </div>
      <div>
        <p>Porta que Abre</p>
      </div>
    </form>
  );
};
