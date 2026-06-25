import { FunctionComponent } from "react";

export type TableRow = {
  keyCode: string;
  door: string;
  cabinet: string;
  quantity: number;
  status: string;
};

export type TableColumn = {
  title: string;
  key: keyof TableRow & string;
  Renderer?: FunctionComponent<{ value: TableRow[keyof TableRow] }>;
};

type TableProps = {
  columns: TableColumn[];
  rows: TableRow[];
};

export const Table: FunctionComponent<TableProps> = ({ columns, rows }) => {
  return (
    <table className="table">
      <thead className="thead">
        <tr className="thead-tr">
          {columns.map((col) => (
            <th className="th" key={col.key}>
              {col.title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="tbody">
        {rows.map((row, i) => (
          <tr className="tbody-tr" key={i}>
            {columns.map((col) => (
              <td className="td" key={col.key}>
                {col.Renderer ? (
                  <col.Renderer value={row[col.key]} />
                ) : (
                  <p>{String(row[col.key] ?? "")}</p>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
