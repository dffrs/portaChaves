import { useMemo, type FunctionComponent } from "react";
import { NotFound, Table, usePopover } from "../../components";
import { columns } from "./util";
import { DoorClosed } from "lucide-react";
import { Summary } from "./summary";
import { useQuery } from "../../hooks";
import { GetDoors } from "../../../wailsjs/go/main/App";
import { doesRowInclude } from "../util";

export const DoorsPage: FunctionComponent<{
  filter: string | undefined;
}> = ({ filter }) => {
  const { open } = usePopover();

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

  if (filteredRows.length === 0) return <NotFound />;

  return (
    <div key="doors" className="w-full slideIn">
      <Table
        columns={columns}
        rows={filteredRows}
        onRowClick={(row) =>
          open({
            title: String(row.doorName),
            icon: <DoorClosed />,
            content: <Summary row={row} />,
          })
        }
      />
    </div>
  );
};
