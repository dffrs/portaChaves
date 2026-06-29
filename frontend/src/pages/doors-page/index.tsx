import { type FunctionComponent } from "react";
import { Table, usePopover } from "../../components";
import { columns } from "./util";
import { DoorClosed } from "lucide-react";
import { useQuery } from "../../hooks";
import { GetDoors } from "../../../wailsjs/go/main/App";

export const DoorsPage: FunctionComponent = () => {
  const { open } = usePopover();

  const rows = useQuery({ fn: GetDoors, key: "getDoors" });

  return (
    <div className="w-full slideIn">
      <Table
        columns={columns}
        rows={rows}
        onRowClick={(row) => {
          open({
            title: String(row.doorName),
            icon: <DoorClosed />,
            content: (
              <ul>
                {Object.keys(row).map((key, i) => {
                  return (
                    <li key={i}>{String(row[key as keyof typeof row])}</li>
                  );
                })}
              </ul>
            ),
          });
        }}
      />
    </div>
  );
};
