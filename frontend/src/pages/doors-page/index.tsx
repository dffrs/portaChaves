import { type FunctionComponent } from "react";
import { Table, usePopover } from "../../components";
import { columns, rows } from "./util";
import { DoorClosed } from "lucide-react";

export const DoorsPage: FunctionComponent = () => {
  const { open } = usePopover();

  return (
    <div className="w-full slideIn">
      <Table
        columns={columns}
        rows={rows}
        onRowClick={(row) => {
          open({
            title: String(row.porta),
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
