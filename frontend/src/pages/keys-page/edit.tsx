import { FunctionComponent } from "react";
import { db } from "../../../wailsjs/go/models";
import { Status } from "../../components";

type Props = {
  keyToEdit: db.ResultForKeysPage;
};

const status = ["success", "warning", "error"] as const;

export const Edit: FunctionComponent<Props> = ({ keyToEdit }) => {
  return (
    <form className="d-flex flex-column y-start g-md p-sm ink-muted w-full">
      <div className="text-start w-full">
        <p>ESTADO</p>
        <span className="d-flex w-full y-center x-space-between g-sm">
          {status.map((st) => (
            <label key={st} htmlFor={st} className="cursor-pointer">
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
      <div className="text-start w-full">
        <p>MAIS INFO.</p>
        <textarea
          id="justification"
          placeholder="Ex.: Chave no arranjo..."
          style={{ resize: "none", height: "8ch" }}
          className="w-full borr-md bor-base-dim p-sm"
          defaultValue={keyToEdit.doorDescription} // FIXME: This needs to be statusNote
        />
      </div>
      <div>
        <p>ARMáRIO</p>
      </div>
      <div>
        <p>PORTA QUE ABRE</p>
      </div>
    </form>
  );
};
