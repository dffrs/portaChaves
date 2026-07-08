import { useEffect, useMemo, type FunctionComponent } from "react";
import { NotFound, Table, usePopover } from "../../components";
import { columns } from "./util";
import { DoorClosed } from "lucide-react";
import { Summary } from "./summary";
import { useQuery } from "../../hooks";
import { GetDoors, GetKeysForDoor } from "../../../wailsjs/go/main/App";
import { doesRowInclude } from "../util";
import { AddDialogContent, RowsMetaData } from "..";
import { Create } from "./create";

export const DoorsPage: FunctionComponent<{
  filter: string | undefined;
  setRowsMetaData: (arg: RowsMetaData) => void;
  setAddContent: (arg: AddDialogContent) => void;
  closeAddDialog: () => void;
}> = ({ filter, setRowsMetaData, setAddContent, closeAddDialog }) => {
  const { open, close } = usePopover();

  const rows = useQuery({ fn: GetDoors, key: "getDoors" });

  const filteredRows = useMemo(() => {
    if (!filter) return rows;

    return rows.filter(
      ({ doorName, doorDescription, floor, zone, keyQuantity }) =>
        doesRowInclude(
          filter,
          doorName,
          doorDescription,
          floor,
          zone,
          keyQuantity,
        ),
    );
  }, [rows, filter]);

  useEffect(() => {
    setRowsMetaData({
      current: filteredRows.length,
      total: rows.length,
    });
  }, [rows.length, filteredRows.length, setRowsMetaData]);

  useEffect(() => {
    setAddContent({
      title: "Criar Porta",
      content: <Create onClose={closeAddDialog} />,
    });
  }, [setAddContent, closeAddDialog]);

  if (filteredRows.length === 0) return <NotFound />;

  return (
    <div key="doors" className="w-full">
      <Table
        columns={columns}
        rows={filteredRows}
        onRowClick={async (row) => {
          const keys = await GetKeysForDoor(row.doorID);

          open({
            title: String(row.doorName),
            icon: <DoorClosed />,
            content: <Summary row={row} keys={keys} onPopoverClose={close} />,
          });
        }}
      />
    </div>
  );
};
