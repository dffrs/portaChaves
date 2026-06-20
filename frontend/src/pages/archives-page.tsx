import { FunctionComponent } from "react";
import { Card } from "../components";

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
          <Card key={index} className="base p-lg">
            {index}
          </Card>
        );
      })}
    </div>
  );
};
