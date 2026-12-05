import { NavLink } from 'react-router';

export default function MenuAdmin() {
  return (
    <nav className="menu">
      <NavLink className="boton-menu" to="/eventos">Eventos</NavLink>
      <NavLink className="boton-menu" to="/categorias">Categorias</NavLink>
      <NavLink className="boton-menu" to="/cuentas">Cuentas</NavLink>
      <NavLink className="boton-menu" to="/servicios">Servicios en revision</NavLink>
    </nav>
  );
}
