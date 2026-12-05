import { useEffect, useState } from 'react';
import { listCategoriasRequest } from '../../eventos/services/categoriaService';
import type { Categoria } from '../../eventos/services/categoriaService';
import ListaParaElegir from './ListaParaElegir';
import ServiciosDeCategoria from './ServiciosDeCategoria';
import { mensajeDeError } from '../../../shared/api';

// Pantalla para buscar servicios eligiendo una categoria
export default function BuscarPorCategoria({ token, onVolver }: { token: string; onVolver: () => void }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaElegida, setCategoriaElegida] = useState<Categoria | null>(null);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function traerCategorias() {
      try {
        setCategorias(await listCategoriasRequest(token));
      } catch (error) {
        setMensaje(mensajeDeError(error, 'No se pudieron cargar las categorias'));
      }
    }

    traerCategorias();
  }, [token]);

  function elegirCategoria(id: number) {
    setCategoriaElegida(categorias.find((categoria) => categoria.id === id) ?? null);
  }

  // Para cada categoria muestro tambien a que evento pertenece
  const itemsCategorias = categorias.map((categoria) => ({
    id: categoria.id,
    nombre: categoria.nombre,
    detalle: 'evento: ' + categoria.evento.nombre
  }));

  return (
    <div className="caja-cliente">
      <h2 className="subtitulo-cliente">Buscar por categoria</h2>
      <button className="boton-volver-cliente" onClick={onVolver}>Volver</button>

      {mensaje !== '' && <p className="mensaje-error-cliente">{mensaje}</p>}
      {categorias.length === 0 && <p className="texto-ayuda-cliente">No hay categorias disponibles.</p>}

      <ListaParaElegir
        items={itemsCategorias}
        textoBoton="Ver servicios"
        onElegir={elegirCategoria}
      />

      {categoriaElegida !== null && (
        <ServiciosDeCategoria key={categoriaElegida.id} categoria={categoriaElegida} token={token} />
      )}
    </div>
  );
}
