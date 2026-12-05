import type { ReactNode } from 'react';

interface ListaParaElegirProps<T extends { id: number }> {
  items: T[];
  texto: (item: T) => ReactNode;
  textoBoton: string;
  onElegir: (item: T) => void;
}

export default function ListaParaElegir<T extends { id: number }>({ items, texto, textoBoton, onElegir }: ListaParaElegirProps<T>) {
  return (
    <ul className="lista-cliente">
      {items.map((item) => (
        <li key={item.id} className="item-lista-cliente">
          <span>{texto(item)}</span>
          <span className="botones-item-cliente">
            <button onClick={() => onElegir(item)}>{textoBoton}</button>
          </span>
        </li>
      ))}
    </ul>
  );
}
