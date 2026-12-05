import { useCallback } from 'react';
import { createEventoRequest, getEventoRequest, updateEventoRequest } from '../../../eventos/services/eventoService';
import { useFormularioEdicion } from '../../../../shared/hooks/useFormularioEdicion';
import { formatearTitulo } from '../../../../shared/formatters';

type FormEvento = {
  nombre: string;
  descripcion: string;
  imagen: string;
  draft: boolean;
};

const eventoVacio: FormEvento = { nombre: '', descripcion: '', imagen: '', draft: true };

export default function FormularioEvento({ token }: { token: string }) {
  const cargar = useCallback(async (id: number): Promise<FormEvento> => {
    const evento = await getEventoRequest(id, token);
    return {
      nombre: evento.nombre,
      descripcion: evento.descripcion ?? '',
      imagen: evento.imagen ?? '',
      draft: evento.draft
    };
  }, [token]);

  function guardar(form: FormEvento, id?: number) {
    const datos = { ...form, nombre: formatearTitulo(form.nombre) };
    return id ? updateEventoRequest(id, datos, token) : createEventoRequest(datos, token);
  }

  const { form, setForm, mensaje, editando, enviar, cancelar } = useFormularioEdicion({
    vacio: eventoVacio,
    cargar,
    guardar,
    volverA: '/eventos'
  });

  return (
    <div className="caja">
      {mensaje !== '' && <p className="mensaje-error">{mensaje}</p>}

      <form className="formulario" onSubmit={enviar}>
        <h3>{editando ? 'Editar evento' : 'Nuevo evento'}</h3>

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

        <label>Imagen (URL)</label>
        <input
          type="text"
          value={form.imagen}
          onChange={(e) => setForm({ ...form, imagen: e.target.value })}
        />

        <label className="label-check">
          <input
            type="checkbox"
            checked={form.draft}
            onChange={(e) => setForm({ ...form, draft: e.target.checked })}
          />
          Guardar como borrador
        </label>

        <div className="botones-formulario">
          <button type="submit">Guardar</button>
          <button type="button" onClick={cancelar}>Cancelar</button>
        </div>
      </form>
    </div>
  );
}
