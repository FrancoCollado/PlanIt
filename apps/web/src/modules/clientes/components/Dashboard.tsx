import { Navigate, Route, Routes, useNavigate } from 'react-router';
import './Dashboard.scss';
import BuscarPorEvento from './BuscarPorEvento';
import BuscarPorCategoria from './BuscarPorCategoria';
import MisTableros from './MisTableros';
import BarraSuperiorCliente from './dashboard/BarraSuperiorCliente';
import MenuCliente from './dashboard/MenuCliente';
import SeccionBuscarServicio from './dashboard/SeccionBuscarServicio';
import { useBusquedaServicios } from '../hooks/useBusquedaServicios';

interface ClienteDashboardProps {
  nombreUsuario: string;
  token: string;
  onLogout?: () => void;
}

export default function DashboardCliente({ nombreUsuario, token, onLogout }: ClienteDashboardProps) {
  const navigate = useNavigate();
  const busqueda = useBusquedaServicios();
  const volverAlInicio = () => navigate('/');

  return (
    <div className="pagina-cliente">
      <BarraSuperiorCliente onLogout={onLogout} />

      <div className="contenido-cliente">
        <h2 className="bienvenida-cliente">Bienvenido a planit,  {nombreUsuario}</h2>

        <MenuCliente />

        <Routes>
          <Route index element={<p className="texto-ayuda-cliente">Elegi una opcion del menu para empezar.</p>} />
          <Route
            path="buscar"
            element={
              <>
                {busqueda.mensaje !== '' && <p className="mensaje-error-cliente">{busqueda.mensaje}</p>}
                <SeccionBuscarServicio
                  token={token}
                  texto={busqueda.textoBusqueda}
                  zona={busqueda.zonaBusqueda}
                  empresa={busqueda.empresaBusqueda}
                  servicios={busqueda.servicios}
                  busquedaHecha={busqueda.busquedaHecha}
                  onTexto={busqueda.setTextoBusqueda}
                  onZona={busqueda.setZonaBusqueda}
                  onEmpresa={busqueda.setEmpresaBusqueda}
                  onSubmit={busqueda.buscarServicios}
                />
              </>
            }
          />
          <Route path="eventos" element={<BuscarPorEvento token={token} onVolver={volverAlInicio} />} />
          <Route path="categorias" element={<BuscarPorCategoria token={token} onVolver={volverAlInicio} />} />
          <Route path="tableros" element={<MisTableros token={token} onVolver={volverAlInicio} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
