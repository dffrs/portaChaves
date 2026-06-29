import { FunctionComponent } from "react";
import { Card, Badge, usePopover } from "../../components";
import { Archive } from "lucide-react";
import { Summary } from "./summary";
import { useQuery } from "../../hooks";
import { GetArchivesWithKeys } from "../../../wailsjs/go/main/App";

export const ArchivesPage: FunctionComponent<{
  filter: string | undefined;
}> = () => {
  const { open } = usePopover();

  const archives = useQuery({
    fn: GetArchivesWithKeys,
    key: "getArchivesWithKeys",
  });

  return (
    <div
      className="w-full slideIn"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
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
                <p>
                  {keys.length} {keys.length === 1 ? "chave" : "chaves"}
                </p>
              </Badge>
            </div>
            <div className="w-full d-flex x-start">
              <span className="d-flex x-start y-start flex-column g-sm">
                <p className="ink weight-lg font-md">{name}</p>
                <p className="ink-dim type-sm weight-sm">
                  {description || "Sem info."}
                </p>
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
