import { FunctionComponent } from "react";
import { Card } from "../../components";
import { db } from "../../../wailsjs/go/models";
import { Status } from "../keys-page/util";

type Props = {
  description: string;
  keys: db.SimpleKey[];
};

export const Summary: FunctionComponent<Props> = ({ description, keys }) => {
  return (
    <div
      className="d-flex y-start flex-column w-full"
      style={{ width: "250px" }}
    >
      <span className="d-flex flex-column p-sm y-start g-sm">
        <p className="font-md ink-muted">Descrição</p>
        <p className="font-sm ink-dim">{description || "Sem info."}</p>
      </span>
      <span className="d-flex flex-column p-sm y-start g-sm">
        <p className="font-md ink-muted">Total de chaves</p>
        <p className="font-lg ink-base">
          {keys.length} <span className="font-sm ink-dim">presentes</span>
        </p>
      </span>
      <span className="d-flex flex-column p-sm y-start g-sm w-full">
        <p className="font-md ink-muted">Chaves</p>
        <ul className="d-flex flex-column g-sm w-full">
          {keys.map((key) => (
            <li
              key={key.name}
              className="d-flex w-full flex-column g-sm y-start"
            >
              <Card className="base d-flex flex-column y-start g-sm p-sm">
                <p className="font-sm weight-md ink-base d-flex y-center x-space-between w-full">
                  {key.name} <Status variant="icon" value={key.statusName} />
                </p>
                <p className="font-sm ink-dim text-start">{key.description}</p>
              </Card>
            </li>
          ))}
        </ul>
      </span>
    </div>
  );
};
