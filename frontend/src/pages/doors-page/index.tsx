import { type FunctionComponent } from "react";
import { Table, usePopover } from "../../components";
import { columns } from "./util";
import { DoorClosed } from "lucide-react";
import { Summary } from "./summary";
import { useQuery } from "../../hooks";
import { GetDoors } from "../../../wailsjs/go/main/App";

export const DoorsPage: FunctionComponent<{
  filter: string | undefined;
}> = () => {
  const { open } = usePopover();

  const rows = useQuery({ fn: GetDoors, key: "getDoors" });

  return (
    <div className="w-full slideIn">
      <Table
        columns={columns}
        rows={rows}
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
