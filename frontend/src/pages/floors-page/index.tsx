import { useEffect, useMemo, type FunctionComponent } from "react";
import { NotFound, Table, usePopover } from "../../components";
import { columns } from "./util";
import { Building2 } from "lucide-react";
import { Summary } from "./summary";
import { Create } from "./create";
import { useQuery } from "../../hooks";
import { GetFloorsMetadata } from "../../../wailsjs/go/main/App";
import { doesRowInclude } from "../util";
import { AddDialogContent, RowsMetaData } from "..";

export const FloorsPage: FunctionComponent<{
  filter: string | undefined;
  setRowsMetaData: (arg: RowsMetaData) => void;
  setAddContent: (arg: AddDialogContent) => void;
  closeAddDialog: () => void;
}> = ({ filter, setRowsMetaData, setAddContent, closeAddDialog }) => {
  const { open, close } = usePopover();

  const rows = useQuery({ fn: GetFloorsMetadata, key: "getFloorsMetadata" });

  const filteredRows = useMemo(() => {
    if (!filter) return rows;

    return rows.filter(
      ({ floorName, numberOfDoors, numberOfZones, keysQuantityForFloor }) =>
        doesRowInclude(
          filter,
          floorName,
          numberOfDoors,
          numberOfZones,
          keysQuantityForFloor,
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
      title: "Criar Piso",
      content: <Create onClose={closeAddDialog} />,
    });
  }, [setAddContent, closeAddDialog]);

  if (filteredRows.length === 0) return <NotFound />;

  return (
    <div key="floors" className="w-full">
      <Table
        columns={columns}
        rows={filteredRows}
        onRowClick={(row) => {
          open({
            title: String(row.floorName),
            icon: <Building2 />,
            content: <Summary row={row} onPopoverClose={close} />,
          });
        }}
      />
    </div>
  );
};
