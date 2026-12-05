import { useEffect, useState } from 'react';
import { buscarServiciosPorCategoriaRequest } from '../services/servicioService';
import type { Servicio } from '../services/servicioService';
import type { Categoria } from '../../eventos/services/categoriaService';
import ItemServicio from './ItemServicio';
import { mensajeDeError } from '../../../shared/api';

export default function ServiciosDeCategoria({ categoria, token }: { categoria: Categoria; token: string }) {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function traerServicios() {
      try {
        setServicios(await buscarServiciosPorCategoriaRequest(categoria.id));
      } catch (error) {
        setMensaje(mensajeDeError(error, 'No se pudieron buscar los servicios'));
      }
    }

    traerServicios();
  }, [categoria.id]);

  return (
    <div>
      <h3>Servicios de {categoria.nombre}</h3>

      {mensaje !== '' && <p className="mensaje-error-cliente">{mensaje}</p>}
      {servicios.length === 0 && <p className="texto-ayuda-cliente">No hay servicios en esta categoria.</p>}

      <ul className="lista-cliente lista-servicios-cliente">
        {servicios.map((servicio) => (
          <ItemServicio key={servicio.id} servicio={servicio} token={token} />
        ))}
      </ul>
    </div>
  );
}
