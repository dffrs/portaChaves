import { useMemo, type FunctionComponent } from "react";
import { Table, usePopover } from "../../components";
import { columns } from "./util";
import { Key, Search } from "lucide-react";
import { Summary } from "./summary";
import { GetKeys } from "../../../wailsjs/go/main/App";
import { useQuery } from "../../hooks";

export const KeysPage: FunctionComponent<{
  filter: string | undefined;
}> = ({ filter }) => {
  const { open } = usePopover();

  const rows = useQuery({ fn: GetKeys, key: "getKeys" });

  const filteredRows = useMemo(() => {
    if (!filter) return rows;

    // TODO: clean me up
    return rows.filter(
      ({ keyName, doorDescription, locker, quantity, status }) => {
        const includesKeyName = keyName
          .toLowerCase()
          .includes(filter.toLowerCase());
        const includesDoorDescr = doorDescription
          .toLowerCase()
          .includes(filter.toLowerCase());
        const includesLocker = locker
          .toLowerCase()
          .includes(filter.toLowerCase());
        const includesQuantity = String(quantity)
          .toLowerCase()
          .includes(filter.toLowerCase());
        const includesStatus = status
          .toLowerCase()
          .includes(filter.toLowerCase());

        return (
          includesKeyName ||
          includesDoorDescr ||
          includesLocker ||
          includesQuantity ||
          includesStatus
        );
      },
    );
  }, [rows, filter]);

  if (filteredRows.length === 0)
    return (
      <div
        key="no-data"
        className="w-full h-full slideIn d-flex y-center x-center ink-muted g-sm"
      >
        <Search size={50} />
        <p className="font-lg weight-md">No data found</p>
      </div>
    );

  return (
    <div key="table" className="w-full slideIn">
      <Table
        columns={columns}
        rows={filteredRows}
        onRowClick={(row) =>
          open({
            title: String(row.keyName),
            icon: <Key />,
            content: <Summary row={row} />,
          })
        }
      />
    </div>
  );
};
