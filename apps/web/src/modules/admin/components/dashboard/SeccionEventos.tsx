import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { deleteEventoRequest, listEventosRequest } from '../../../eventos/services/eventoService';
import type { Evento } from '../../../eventos/services/eventoService';
import { useListado } from '../../../../shared/hooks/useListado';
import ListaEventos from './ListaEventos';

export default function SeccionEventos({ token }: { token: string }) {
  const navigate = useNavigate();
  const cargar = useCallback(() => listEventosRequest(token), [token]);
  const eventos = useListado(cargar, 'No se pudieron cargar los eventos');

  function borrar(evento: Evento) {
    eventos.ejecutar(
      () => deleteEventoRequest(evento.id, token),
      'No se pudo borrar el evento',
      'Seguro que queres borrar el evento ' + evento.nombre + '?'
    );
  }

  return (
    <div className="caja">
      <h2 className="subtitulo">Lista de eventos</h2>

      {eventos.mensaje !== '' && <p className="mensaje-error">{eventos.mensaje}</p>}

      <button className="boton-nuevo" onClick={() => navigate('/eventos/nuevo')}>
        Agregar evento
      </button>

      <ListaEventos
        eventos={eventos.items}
        onEditar={(evento) => navigate(`/eventos/${evento.id}`)}
        onBorrar={borrar}
      />
    </div>
  );
}
