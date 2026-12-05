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
  token: string;
  onLogout?: () => void;
}

export default function AdminDashboard({ token, onLogout }: AdminDashboardProps) {
  return (
    <div className="pagina-admin">
      <BarraSuperior onLogout={onLogout} />

      <div className="contenido">
        <h2 className="bienvenida">Bienvenido al panel de administracion</h2>

        <MenuAdmin />

        <Routes>
          <Route index element={<p className="texto-ayuda">Elegi una opcion del menu para empezar.</p>} />
          <Route path="eventos" element={<SeccionEventos token={token} />} />
          <Route path="eventos/nuevo" element={<FormularioEvento token={token} />} />
          <Route path="eventos/:id" element={<FormularioEvento token={token} />} />
          <Route path="categorias" element={<SeccionCategorias token={token} />} />
          <Route path="categorias/nueva" element={<FormularioCategoria token={token} />} />
          <Route path="categorias/:id" element={<FormularioCategoria token={token} />} />
          <Route path="cuentas" element={<SeccionCuentas token={token} />} />
          <Route path="servicios" element={<SeccionServiciosRevision token={token} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
