import { FunctionComponent } from "react";
import { Card, Badge } from "../components";
import { Archive } from "lucide-react";

export const ArchivesPage: FunctionComponent = () => {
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
      {Array.from({ length: 4 }, (_, i) => i + 1).map((index) => {
        return (
          <Card
            key={index}
            className="base p-lg d-flex flex-column x-space-between g-lg"
          >
            <div className="w-full d-flex x-space-between">
              <Badge variant="neutral">
                <Archive />
              </Badge>
              <Badge variant="neutral">
                <p>{index} chaves</p>
              </Badge>
            </div>
            <div className="w-full d-flex x-start">
              <span className="d-flex x-start y-start flex-column g-sm">
                <p style={{ fontWeight: "bold" }} className="ink-base">
                  nome do chaveiro
                </p>
                <p style={{ fontSize: ".825rem" }} className="ink-dim">
                  descricao
                </p>
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
