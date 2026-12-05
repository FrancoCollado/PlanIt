interface ItemParaElegir {
  id: number;
  nombre: string;
  detalle?: string;
}

interface ListaParaElegirProps {
  items: ItemParaElegir[];
  textoBoton: string;
  onElegir: (id: number) => void;
}

export default function ListaParaElegir({ items, textoBoton, onElegir }: ListaParaElegirProps) {
  return (
    <ul className="lista-cliente">
      {items.map((item) => (
        <li key={item.id} className="item-lista-cliente">
          <span>
            <b>{item.nombre}</b>{item.detalle ? ' - ' + item.detalle : ''}
          </span>
          <span className="botones-item-cliente">
            <button onClick={() => onElegir(item.id)}>{textoBoton}</button>
          </span>
        </li>
      ))}
    </ul>
  );
}
