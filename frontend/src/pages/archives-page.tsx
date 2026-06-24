import { FunctionComponent } from "react";
import { Card, Badge, usePopover } from "../components";
import { Archive } from "lucide-react";

const archives = [
  {
    keys: 2,
    name: "Chaveiro A",
    description: "Portaria Principal",
  },
  {
    keys: 4,
    name: "Chaveiro B",
    description: "Segurança",
  },
  {
    keys: 8,
    name: "Chaveiro V1",
    description: "Vigilância 1",
  },
  {
    keys: 3,
    name: "Chaveiro V2",
    description: "Vigilância 2",
  },
];

type Props = {
  description: string;
  keys: number;
};

const Summary: FunctionComponent<Props> = ({ description, keys }) => {
  return (
    <div className="d-flex y-start flex-column w-full">
      <span className="d-flex flex-column p-sm y-start g-sm">
        <p className="font-lg ink-muted">Localização</p>
        <p className="font-sm ink-dim">{description}</p>
      </span>
      <span className="d-flex flex-column p-sm y-start g-sm">
        <p className="font-lg ink-muted">Total de chaves</p>
        <p className="font-lg ink-base">
          {keys} <span className="font-sm ink-dim">presentes</span>
        </p>
      </span>
    </div>
  );
};

export const ArchivesPage: FunctionComponent = () => {
  const { open } = usePopover();

  return (
    <div
      className="w-full slideIn"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gridAutoRows: "250px",
        gap: "var(--spacing-lg)",
        padding: "var(--spacing-lg)",
      }}
    >
      {archives.map(({ keys, name, description }) => {
        return (
          <Card
            key={name}
            className="base p-lg d-flex flex-column x-space-between g-lg cursor-pointer"
            onClick={() => {
              open({
                title: name,
                content: (
                  <Summary
                    key={description}
                    description={description}
                    keys={keys}
                  />
                ),
              });
            }}
          >
            <div className="w-full d-flex x-space-between">
              <Badge variant="neutral">
                <Archive />
              </Badge>
              <Badge variant="neutral">
                <p>{keys} chaves</p>
              </Badge>
            </div>
            <div className="w-full d-flex x-start">
              <span className="d-flex x-start y-start flex-column g-sm">
                <p className="ink weight-lg font-md">{name}</p>
                <p className="ink-dim type-sm weight-sm">{description}</p>
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
