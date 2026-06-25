import { FunctionComponent } from "react";
import { Card, Badge, usePopover } from "../../components";
import { Archive } from "lucide-react";
import { Summary } from "./summary";

const archives: {
  keys: { name: string; description: string }[];
  name: string;
  description: string;
}[] = [
  {
    keys: [
      {
        name: "Chave 1",
        description: "Portaria Principal",
      },
      {
        name: "Chave 2",
        description: "Portaria Secundária",
      },
    ],
    name: "Chaveiro A",
    description: "Portaria Principal",
  },
  {
    keys: [
      { name: "Chave A", description: "Alarme" },
      { name: "Chave B", description: "Cerca" },
      { name: "Chave C", description: "Portão" },
      { name: "Chave D", description: "Sala de controle" },
    ],
    name: "Chaveiro B",
    description: "Segurança",
  },
  {
    keys: [
      { name: "Chave V1", description: "Portaria V1" },
      { name: "Chave V2", description: "Ronda V1" },
      { name: "Chave V3", description: "Alimentação V1" },
      { name: "Chave V4", description: "Emergência V1" },
      { name: "Chave V5", description: "Sala V1" },
      { name: "Chave V6", description: "Depósito V1" },
      { name: "Chave V7", description: "Garagem V1" },
      { name: "Chave V8", description: "Telhado V1" },
    ],
    name: "Chaveiro V1",
    description: "Vigilância 1",
  },
  {
    keys: [
      { name: "Chave V2.1", description: "Portaria V2" },
      { name: "Chave V2.2", description: "Ronda V2" },
      { name: "Chave V2.3", description: "Sala V2" },
    ],
    name: "Chaveiro V2",
    description: "Vigilância 2",
  },
];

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
                icon: <Archive />,
                content: <Summary description={description} keys={keys} />,
              });
            }}
          >
            <div className="w-full d-flex x-space-between">
              <Badge variant="neutral">
                <Archive />
              </Badge>
              <Badge variant="neutral">
                <p>{keys.length} chaves</p>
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
