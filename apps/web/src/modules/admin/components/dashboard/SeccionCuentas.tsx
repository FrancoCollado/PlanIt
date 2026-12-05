import { listUsuariosRequest, setUsuarioActivoRequest } from '../../services/usuarioService';
import type { Usuario } from '../../services/usuarioService';
import { useListado } from '../../../../shared/hooks/useListado';

async function cargarCuentas(token: string): Promise<Usuario[]> {
  const empresas = await listUsuariosRequest('empresa', token);
  const clientes = await listUsuariosRequest('cliente', token);
  return [...empresas, ...clientes];
}

export default function SeccionCuentas({ token }: { token: string }) {
  const cuentas = useListado(cargarCuentas, token, 'No se pudieron cargar las cuentas');

  function cambiarEstado(cuenta: Usuario) {
    cuentas.ejecutar(
      () => setUsuarioActivoRequest(cuenta.id, !cuenta.activo, token),
      'No se pudo cambiar el estado de la cuenta',
      'Queres cambiar el estado de la cuenta ' + cuenta.nombre + '?'
    );
  }

  return (
    <div className="caja">
      <h2 className="subtitulo">Empresas y clientes</h2>

      {cuentas.mensaje !== '' && <p className="mensaje-error">{cuentas.mensaje}</p>}
      {cuentas.items.length === 0 && <p className="texto-ayuda">No hay cuentas registradas.</p>}

      <ul className="lista">
        {cuentas.items.map((cuenta) => (
          <li key={cuenta.id} className="item-lista">
            <span>
              <b>{cuenta.nombre}</b> - {cuenta.rol === 'empresa' ? 'Empresa' : 'Cliente'} - {cuenta.email} ({cuenta.activo ? 'activa' : 'suspendida'})
            </span>
            <span className="botones-item">
              <button onClick={() => cambiarEstado(cuenta)}>
                {cuenta.activo ? 'Suspender' : 'Activar'}
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
