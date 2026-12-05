import { NavLink } from 'react-router';

export default function MenuCliente() {
  return (
    <nav className="menu-cliente">
      <NavLink className="boton-menu-cliente" to="/buscar">Buscar servicio</NavLink>
      <NavLink className="boton-menu-cliente" to="/eventos">Eventos</NavLink>
      <NavLink className="boton-menu-cliente" to="/categorias">Categorias</NavLink>
      <NavLink className="boton-menu-cliente" to="/tableros">Mis tableros</NavLink>
    </nav>
  );
}
