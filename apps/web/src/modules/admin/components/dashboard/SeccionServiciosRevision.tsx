import { useCallback } from 'react';
import {
  aprobarServicioRequest,
  denegarServicioRequest,
  listServiciosRevisionRequest
} from '../../services/servicioAdminService';
import type { ServicioRevision } from '../../services/servicioAdminService';
import { useListado } from '../../../../shared/hooks/useListado';

export default function SeccionServiciosRevision({ token }: { token: string }) {
  const cargar = useCallback(() => listServiciosRevisionRequest(token), [token]);
  const servicios = useListado(cargar, 'No se pudieron cargar los servicios en revision');

  function aprobar(servicio: ServicioRevision) {
    servicios.ejecutar(
      () => aprobarServicioRequest(servicio.id, token),
      'No se pudo aprobar el servicio',
      'Seguro que queres aprobar y publicar el servicio ' + servicio.nombre + '?'
    );
  }

  function denegar(servicio: ServicioRevision) {
    servicios.ejecutar(
      () => denegarServicioRequest(servicio.id, token),
      'No se pudo denegar el servicio',
      'Seguro que queres denegar el servicio ' + servicio.nombre + '? Se va a borrar.'
    );
  }

  return (
    <div className="caja">
      <h2 className="subtitulo">Servicios esperando aprobacion</h2>

      {servicios.mensaje !== '' && <p className="mensaje-error">{servicios.mensaje}</p>}
      {servicios.items.length === 0 && (
        <p className="texto-ayuda">No hay servicios en revision por el momento.</p>
      )}

      <ul className="lista lista-servicios">
        {servicios.items.map((servicio) => (
          <li key={servicio.id} className="item-lista card-servicio">
            <span className="detalle-item">
              {servicio.imagen ? (
                <img src={servicio.imagen} alt="" className="imagen-servicio" />
              ) : null}
              <span>
                <b>{servicio.nombre}</b> - categoria: {servicio.categoria.nombre} - empresa: {servicio.empresa.nombre}
              </span>
            </span>
            <span className="botones-item">
              <button onClick={() => aprobar(servicio)}>Aprobar</button>
              <button onClick={() => denegar(servicio)}>Denegar</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
