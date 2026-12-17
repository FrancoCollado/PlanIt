import { Navigate, Route, Routes } from 'react-router';
import './Dashboard.scss';
import BarraSuperior from './dashboard/BarraSuperior';
import MenuAdmin from './dashboard/MenuAdmin';
import SeccionEventos from './dashboard/SeccionEventos';
import FormularioEvento from './dashboard/FormularioEvento';
import SeccionCategorias from './dashboard/SeccionCategorias';
import FormularioCategoria from './dashboard/FormularioCategoria';
import SeccionCuentas from './dashboard/SeccionCuentas';
import SeccionServiciosRevision from './dashboard/SeccionServiciosRevision';

interface AdminDashboardProps {
  onLogout?: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  return (
    <div className="pagina-admin">
      <BarraSuperior onLogout={onLogout} />

      <div className="contenido">
        <h2 className="bienvenida">Bienvenido al panel de administracion</h2>

        <MenuAdmin />

        <Routes>
          <Route index element={<p className="texto-ayuda">Elegi una opcion del menu para empezar.</p>} />
          <Route path="eventos" element={<SeccionEventos />} />
          <Route path="eventos/nuevo" element={<FormularioEvento />} />
          <Route path="eventos/:id" element={<FormularioEvento />} />
          <Route path="categorias" element={<SeccionCategorias />} />
          <Route path="categorias/nueva" element={<FormularioCategoria />} />
          <Route path="categorias/:id" element={<FormularioCategoria />} />
          <Route path="cuentas" element={<SeccionCuentas />} />
          <Route path="servicios" element={<SeccionServiciosRevision />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
