import { FunctionComponent } from "react";

export const KeysPage: FunctionComponent = () => {
  return (
    <div className="w-full slideIn">
      <table className="table">
        <thead className="thead">
          <tr className="thead-tr">
            <th className="th">Chave Nº</th>
            <th className="th">Porta</th>
            <th className="th">Armário</th>
            <th className="th">Qtd.</th>
            <th className="th">Estado</th>
          </tr>
        </thead>
        <tbody className="tbody">
          <tr className="tbody-tr">
            <td className="td">ZB 0.01</td>
            <td className="td">
              Arrecadação da administração entre piso-1 e piso 0
            </td>
            <td className="td">Chaveiro A</td>
            <td className="td">1</td>
            <td className="td">Disponivel</td>
          </tr>
          <tr className="tbody-tr">
            <td className="td">ZB 0.02</td>
            <td className="td">
              Arrecadação da administração entre piso0 e piso 2
            </td>
            <td className="td">Chaveiro B</td>
            <td className="td">0</td>
            <td className="td">Ausente</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
