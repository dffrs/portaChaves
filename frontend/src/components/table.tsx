import { FunctionComponent } from "react";

export type TableColumn<K extends string = string> = {
  title: string;
  key: K;
  Renderer?: FunctionComponent<{ value: unknown }>;
};

export type TableRow<Cols extends TableColumn[]> = {
  [K in Cols[number]["key"]]: unknown;
};

type TableProps<Cols extends TableColumn[]> = {
  columns: Cols;
  rows: TableRow<Cols>[];
};

export function Table<Cols extends TableColumn[]>({
  columns,
  rows,
}: TableProps<Cols>) {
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
            {columns.map((col) => {
              const key = col.key as Cols[number]["key"];

              return (
                <td className="td" key={col.key}>
                  {col.Renderer ? (
                    <col.Renderer value={row[key]} />
                  ) : (
                    <p>{String(row[key] ?? "")}</p>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
