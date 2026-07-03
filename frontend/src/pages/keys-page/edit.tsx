import { FunctionComponent } from "react";
import { db } from "../../../wailsjs/go/models";
import { Status } from "../../components";

type Props = {
  keyToEdit: db.ResultForKeysPage;
};

export const Edit: FunctionComponent<Props> = () => {
  return (
    <form className="d-flex flex-column y-start g-md p-sm ink-muted w-full">
      <div className="text-start w-full">
        <p>ESTADO</p>
        <span className="d-flex w-full y-center x-space-between g-sm">
          <label htmlFor="success">
            <input type="radio" name="status" id="success" value="success" />
            <Status value="success" />
          </label>
          <label htmlFor="warning">
            <input type="radio" name="status" id="warning" value="warning" />
            <Status value="warning" />
          </label>
          <label htmlFor="error">
            <input type="radio" name="status" id="error" value="error" />
            <Status value="error" />
          </label>
        </span>
      </div>
      <div className="text-start w-full">
        <p>MAIS INFO.</p>
        <textarea
          id="justification"
          placeholder="Ex.: Chave no arranjo..."
          style={{ resize: "none", height: "8ch" }}
          className="w-full borr-md bor-base-dim p-sm"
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
