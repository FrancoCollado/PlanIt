import { useCallback } from 'react';
import {
  createCategoriaRequest,
  getCategoriaRequest,
  updateCategoriaRequest
} from '../../../eventos/services/categoriaService';
import { listEventosRequest } from '../../../eventos/services/eventoService';
import { useFormularioEdicion } from '../../../../shared/hooks/useFormularioEdicion';
import { useListado } from '../../../../shared/hooks/useListado';

type FormCategoria = {
  nombre: string;
  descripcion: string;
  eventoId: number;
};

const categoriaVacia: FormCategoria = { nombre: '', descripcion: '', eventoId: 0 };

export default function FormularioCategoria({ token }: { token: string }) {
  const cargarEventos = useCallback(() => listEventosRequest(token), [token]);
  const eventos = useListado(cargarEventos, 'No se pudieron cargar los eventos');

  const cargar = useCallback(async (id: number): Promise<FormCategoria> => {
    const categoria = await getCategoriaRequest(id, token);
    return {
      nombre: categoria.nombre,
      descripcion: categoria.descripcion ?? '',
      eventoId: categoria.evento.id
    };
  }, [token]);

  async function guardar(form: FormCategoria, id?: number) {
    if (!form.eventoId) {
      throw new Error('Tenes que elegir un evento');
    }
    return id ? updateCategoriaRequest(id, form, token) : createCategoriaRequest(form, token);
  }

  const { form, setForm, mensaje, editando, enviar, cancelar } = useFormularioEdicion({
    vacio: categoriaVacia,
    cargar,
    guardar,
    volverA: '/categorias'
  });

  const error = mensaje || eventos.mensaje;

  return (
    <div className="caja">
      {error !== '' && <p className="mensaje-error">{error}</p>}

      <form className="formulario" onSubmit={enviar}>
        <h3>{editando ? 'Editar categoria' : 'Nueva categoria'}</h3>

        <label>Nombre</label>
        <input
          type="text"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          required
        />

        <label>Descripcion</label>
        <textarea
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        />

        <label>Evento</label>
        <select
          value={form.eventoId}
          onChange={(e) => setForm({ ...form, eventoId: Number(e.target.value) })}
          required
        >
          <option value={0} disabled>Elegi un evento</option>
          {eventos.items.map((evento) => (
            <option key={evento.id} value={evento.id}>{evento.nombre}</option>
          ))}
        </select>

        <div className="botones-formulario">
          <button type="submit">Guardar</button>
          <button type="button" onClick={cancelar}>Cancelar</button>
        </div>
      </form>
    </div>
  );
}
