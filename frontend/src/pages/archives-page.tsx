import { FunctionComponent, useRef } from "react";
import { Card, Badge, Button } from "../components";
import { Archive, X } from "lucide-react";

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

export const ArchivesPage: FunctionComponent = () => {
  const ref = useRef<HTMLDivElement>(null);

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
              const popover = ref.current;
              if (!popover) return;

              popover.togglePopover();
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
            <div ref={ref} popover="auto" id="id" className="h-full">
              <div className="d-flex y-center g-md p-sm">
                <div
                  className="d-flex y-center g-md"
                  style={{ width: "300px" }}
                >
                  <Badge variant="neutral">
                    <Archive />
                  </Badge>
                  <p className="ink font-md">{name}</p>
                </div>
                <Button variant="secondary">
                  <X></X>
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
