import { type FunctionComponent } from "react";
import { Table, usePopover } from "../../components";
import { columns, rows } from "./util";
import { Key } from "lucide-react";
import { Summary } from "./summary";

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
            content: <Summary row={row} />,
          });
        }}
      />
    </div>
  );
};
