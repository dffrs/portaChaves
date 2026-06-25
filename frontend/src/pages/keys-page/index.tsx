import { type FunctionComponent } from "react";
import { Table, usePopover } from "../../components";
import { columns, rows } from "./util";
import { Key } from "lucide-react";

export const KeysPage: FunctionComponent = () => {
  const { open } = usePopover();

  return (
    <div className="w-full slideIn">
      <Table
        columns={columns}
        rows={rows}
        onRowClick={(row) => {
          open({
            title: String(row.keyCode),
            icon: <Key />,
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
