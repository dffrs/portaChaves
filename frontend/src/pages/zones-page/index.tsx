import { useEffect, useMemo, type FunctionComponent } from "react";
import { NotFound, Table, usePopover } from "../../components";
import { columns } from "./util";
import { MapPin } from "lucide-react";
import { Create } from "./create";
import { Summary } from "./summary";
import { useQuery } from "../../hooks";
import { GetZonesMetadata } from "../../../wailsjs/go/main/App";
import { doesRowInclude } from "../util";
import { AddDialogContent, RowsMetaData } from "..";

export const ZonesPage: FunctionComponent<{
  filter: string | undefined;
  setRowsMetaData: (arg: RowsMetaData) => void;
  setAddContent: (arg: AddDialogContent) => void;
  closeAddDialog: () => void;
}> = ({ filter, setRowsMetaData, setAddContent, closeAddDialog }) => {
  const { open, close } = usePopover();

  const rows = useQuery({ fn: GetZonesMetadata, key: "getZonesMetadata" });

  const filteredRows = useMemo(() => {
    if (!filter) return rows;

    return rows.filter(
      ({ zoneName, numberOfDoors, numberOfFloors, keysQuantityForZone }) =>
        doesRowInclude(
          filter,
          zoneName,
          numberOfDoors,
          numberOfFloors,
          keysQuantityForZone,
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
      title: "Criar Zona",
      content: <Create onClose={closeAddDialog} />,
    });
  }, [setAddContent, closeAddDialog]);

  if (filteredRows.length === 0) return <NotFound />;

  return (
    <div key="zones" className="w-full">
      <Table
        columns={columns}
        rows={filteredRows}
        onRowClick={(row) => {
          open({
            title: String(row.zoneName),
            icon: <MapPin />,
            content: <Summary row={row} onPopoverClose={close} />,
          });
        }}
      />
    </div>
  );
};
