import { useEffect, useMemo, type FunctionComponent } from "react";
import { NotFound, Table, usePopover } from "../../components";
import { columns } from "./util";
import { Key } from "lucide-react";
import { Summary } from "./summary";
import { GetKeys } from "../../../wailsjs/go/main/App";
import { useQuery } from "../../hooks";
import { doesRowInclude, translateKeyStatus } from "../util";
import { RowsMetaData } from "..";

export const KeysPage: FunctionComponent<{
  filter: string | undefined;
  setRowsMetaData: (arg: RowsMetaData) => void;
}> = ({ filter, setRowsMetaData }) => {
  const { open, close } = usePopover();

  const rows = useQuery({ fn: GetKeys, key: "getKeys" });

  const filteredRows = useMemo(() => {
    if (!filter) return rows;

    return rows.filter(
      ({ keyName, doorDescription, locker, quantity, status }) =>
        doesRowInclude(
          filter,
          keyName,
          doorDescription,
          locker,
          quantity,
          translateKeyStatus(status),
        ),
    );
  }, [rows, filter]);

  useEffect(() => {
    setRowsMetaData({ current: filteredRows.length, total: rows.length });
  }, [filteredRows.length, rows.length, setRowsMetaData]);

  if (filteredRows.length === 0) return <NotFound />;

  return (
    <div key="table" className="w-full">
      <Table
        columns={columns}
        rows={filteredRows}
        onRowClick={(row) =>
          open({
            title: String(row.keyName),
            icon: <Key />,
            content: <Summary row={row} onPopoverClose={close} />,
          })
        }
      />
    </div>
  );
};
