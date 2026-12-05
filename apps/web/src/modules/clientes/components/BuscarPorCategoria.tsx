import { useEffect, useState } from 'react';
import { listCategoriasRequest } from '../../eventos/services/categoriaService';
import type { Categoria } from '../../eventos/services/categoriaService';
import ListaParaElegir from './ListaParaElegir';
import ServiciosDeCategoria from './ServiciosDeCategoria';
import { mensajeDeError } from '../../../shared/api';

// Pantalla para buscar servicios eligiendo una categoria
export default function BuscarPorCategoria({ token, onVolver }: { token: string; onVolver: () => void }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaElegida, setCategoriaElegida] = useState<Categoria | null>(null);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function traerCategorias() {
      try {
        setCategorias(await listCategoriasRequest(token));
      } catch (error) {
        setMensaje(mensajeDeError(error, 'No se pudieron cargar las categorias'));
      }
    }

    traerCategorias();
  }, [token]);

  return (
    <div className="caja-cliente">
      <h2 className="subtitulo-cliente">Buscar por categoria</h2>
      <button className="boton-volver-cliente" onClick={onVolver}>Volver</button>

      {mensaje !== '' && <p className="mensaje-error-cliente">{mensaje}</p>}
      {categorias.length === 0 && <p className="texto-ayuda-cliente">No hay categorias disponibles.</p>}

      <ListaParaElegir
        items={categorias}
        texto={(categoria) => <><b>{categoria.nombre}</b> - evento: {categoria.evento.nombre}</>}
        textoBoton="Ver servicios"
        onElegir={setCategoriaElegida}
      />

      {categoriaElegida !== null && (
        <ServiciosDeCategoria key={categoriaElegida.id} categoria={categoriaElegida} token={token} />
      )}
    </div>
  );
}
