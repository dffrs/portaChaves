import { FunctionComponent } from "react";

type Props = {
  description: string;
  keys: number;
};

export const Summary: FunctionComponent<Props> = ({ description, keys }) => {
  return (
    <div className="d-flex y-start flex-column w-full">
      <span className="d-flex flex-column p-sm y-start g-sm">
        <p className="font-md ink-muted">Localização</p>
        <p className="font-sm ink-dim">{description}</p>
      </span>
      <span className="d-flex flex-column p-sm y-start g-sm">
        <p className="font-md ink-muted">Total de chaves</p>
        <p className="font-lg ink-base">
          {keys} <span className="font-sm ink-dim">presentes</span>
        </p>
      </span>
    </div>
  );
};
