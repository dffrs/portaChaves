import { Key } from "lucide-react";
import { TableColumn, Badge, TableRow } from "../../components";

export const columns = [
  {
    key: "porta",
    title: "Porta",
    Renderer: ({ value }) => {
      return <p className="weight-lg">{String(value)}</p>;
    },
  },
  { key: "descricao", title: "Descrição" },
  { key: "piso", title: "Piso" },
  { key: "zona", title: "Zona" },
  {
    key: "chaves",
    title: "Chaves",
    Renderer: ({ value }) => {
      return (
        <Badge variant="neutral">
          <Key size={15} />
          <p>{String(value)}</p>
        </Badge>
      );
    },
  },
] as const satisfies TableColumn[];

export const rows: TableRow<typeof columns>[] = [
  {
    porta: "ZB 0.01",
    descricao: "Arrecadação da administração entre piso-1 e piso 0",
    piso: "Piso -1 / 0",
    zona: "Zona A",
    chaves: 1,
  },
  {
    porta: "ZB 0.02",
    descricao: "Arrecadação da administração entre piso0 e piso 2",
    piso: "Piso 0 / 2",
    zona: "Zona B",
    chaves: 0,
  },
  {
    porta: "ZB 0.03",
    descricao: "Sala de reuniões - piso 1",
    piso: "Piso 1",
    zona: "Zona C",
    chaves: 2,
  },
  {
    porta: "ZB 0.04",
    descricao: "Depósito - piso -1",
    piso: "Piso -1",
    zona: "Zona A",
    chaves: 1,
  },
  {
    porta: "ZB 0.05",
    descricao: "Escritório 4 - piso 2",
    piso: "Piso 2",
    zona: "Zona B",
    chaves: 3,
  },
];
