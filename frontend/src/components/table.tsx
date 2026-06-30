import { FunctionComponent } from "react";
import { clnames } from "../util";

export type TableColumn<K extends string = string> = {
  title: string;
  key: K;
  Renderer?: FunctionComponent<{ value: unknown }>;
  width?: string; // NOTE: css units
};

export type TableRow<Cols extends TableColumn[]> = {
  [K in Cols[number]["key"]]: unknown;
};

type TableProps<Cols extends TableColumn[], R extends TableRow<Cols>> = {
  columns: Cols;
  rows: R[];
  onRowClick?: (col: R) => void;
};

export function Table<Cols extends TableColumn[], R extends TableRow<Cols>>({
  columns,
  rows,
  onRowClick,
}: TableProps<Cols, R>) {
  return (
    <table className="table">
      <thead className="thead">
        <tr className="thead-tr">
          {columns.map((col) => (
            <th className="th" key={col.key} style={{ width: col.width }}>
              {col.title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="tbody" key={rows.length}>
        {rows.map((row, i) => (
          <tr className="tbody-tr" key={i}>
            {columns.map((col) => {
              const key = col.key as Cols[number]["key"];

              return (
                <td
                  className={clnames("td", onRowClick && "cursor-pointer")}
                  key={col.key}
                  style={{ width: col.width }}
                  onClick={() => onRowClick?.(row)}
                >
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
