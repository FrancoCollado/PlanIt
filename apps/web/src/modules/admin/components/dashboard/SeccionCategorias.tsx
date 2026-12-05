import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { deleteCategoriaRequest, listCategoriasRequest } from '../../../eventos/services/categoriaService';
import type { Categoria } from '../../../eventos/services/categoriaService';
import { listEventosRequest } from '../../../eventos/services/eventoService';
import { useListado } from '../../../../shared/hooks/useListado';
import ListaCategorias from './ListaCategorias';

export default function SeccionCategorias({ token }: { token: string }) {
  const navigate = useNavigate();
  const cargarCategorias = useCallback(() => listCategoriasRequest(token), [token]);
  const cargarEventos = useCallback(() => listEventosRequest(token), [token]);
  const categorias = useListado(cargarCategorias, 'No se pudieron cargar las categorias');
  const eventos = useListado(cargarEventos, 'No se pudieron cargar los eventos');

  const hayEventos = eventos.items.length > 0;
  const mensaje = categorias.mensaje || eventos.mensaje;

  function borrar(categoria: Categoria) {
    categorias.ejecutar(
      () => deleteCategoriaRequest(categoria.id, token),
      'No se pudo borrar la categoria',
      'Seguro que queres borrar la categoria ' + categoria.nombre + '?'
    );
  }

  return (
    <div className="caja">
      <h2 className="subtitulo">Lista de categorias</h2>

      {mensaje !== '' && <p className="mensaje-error">{mensaje}</p>}

      <button className="boton-nuevo" onClick={() => navigate('/categorias/nueva')} disabled={!hayEventos}>
        Agregar categoria
      </button>

      <ListaCategorias
        hayEventos={hayEventos}
        categorias={categorias.items}
        onEditar={(categoria) => navigate(`/categorias/${categoria.id}`)}
        onBorrar={borrar}
      />
    </div>
  );
}
