import { useEffect, useMemo, type FunctionComponent } from "react";
import { Card, Badge, NotFound, usePopover } from "../../components";
import { Archive } from "lucide-react";
import { Summary } from "./summary";
import { useQuery } from "../../hooks";
import { GetArchivesWithKeys } from "../../../wailsjs/go/main/App";
import { doesRowInclude } from "../util";
import { AddDialogContent, RowsMetaData } from "..";
import { Create } from "./create";

const descriptionFallback = "Sem info.";

export const ArchivesPage: FunctionComponent<{
  filter: string | undefined;
  setRowsMetaData: (arg: RowsMetaData) => void;
  setAddContent: (arg: AddDialogContent) => void;
  closeAddDialog: () => void;
}> = ({ filter, setRowsMetaData, setAddContent, closeAddDialog }) => {
  const { open, close } = usePopover();

  const archives = useQuery({
    fn: GetArchivesWithKeys,
    key: "getArchivesWithKeys",
  });

  const filteredArchives = useMemo(() => {
    if (!filter) return archives;

    return archives.filter(({ name, description }) =>
      doesRowInclude(filter, name, description || descriptionFallback),
    );
  }, [archives, filter]);

  useEffect(() => {
    setRowsMetaData({
      current: filteredArchives.length,
      total: archives.length,
    });
  }, [archives.length, filteredArchives.length, setRowsMetaData]);

  useEffect(() => {
    setAddContent({
      title: "Criar Armário",
      content: <Create onClose={closeAddDialog} />,
    });
  }, [setAddContent, closeAddDialog]);

  if (filteredArchives.length === 0) return <NotFound />;

  return (
    <div
      key="archives"
      className="w-full"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
        gridAutoRows: "250px",
        gap: "var(--spacing-lg)",
        padding: "var(--spacing-lg)",
      }}
    >
      {filteredArchives.map((archive) => {
        const { keys, name, description } = archive;

        return (
          <Card
            key={name}
            className="base p-lg d-flex flex-column x-space-between g-lg cursor-pointer"
            onClick={() => {
              open({
                title: name,
                icon: <Archive />,
                content: <Summary archive={archive} onPopoverClose={close} />,
              });
            }}
          >
            <div className="w-full d-flex x-space-between slideIn">
              <Badge variant="neutral">
                <Archive />
              </Badge>
              <Badge variant="neutral">
                <p>
                  {keys.length} {keys.length === 1 ? "chave" : "chaves"}
                </p>
              </Badge>
            </div>
            <div className="w-full d-flex x-start slideIn text-start">
              <span className="d-flex x-start y-start flex-column g-sm">
                <p className="ink weight-lg font-md">{name}</p>
                <p className="ink-dim type-sm weight-sm">
                  {description || descriptionFallback}
                </p>
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
