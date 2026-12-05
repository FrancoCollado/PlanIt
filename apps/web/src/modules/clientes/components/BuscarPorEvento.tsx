import { useEffect, useState } from 'react';
import { listEventosRequest } from '../../eventos/services/eventoService';
import type { Evento } from '../../eventos/services/eventoService';
import { listCategoriasRequest } from '../../eventos/services/categoriaService';
import type { Categoria } from '../../eventos/services/categoriaService';
import ListaParaElegir from './ListaParaElegir';
import ServiciosDeCategoria from './ServiciosDeCategoria';
import { mensajeDeError } from '../../../shared/api';

// Pantalla para buscar servicios eligiendo primero un evento y despues una categoria
export default function BuscarPorEvento({ token, onVolver }: { token: string; onVolver: () => void }) {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [eventoElegido, setEventoElegido] = useState<Evento | null>(null);
  const [categoriaElegida, setCategoriaElegida] = useState<Categoria | null>(null);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function traerDatos() {
      try {
        const listaEventos = await listEventosRequest(token);
        const listaCategorias = await listCategoriasRequest(token);

        // Los borradores no los muestro porque todavia no estan publicados
        setEventos(listaEventos.filter((evento) => !evento.draft));
        setCategorias(listaCategorias);
      } catch (error) {
        setMensaje(mensajeDeError(error, 'No se pudieron cargar los eventos'));
      }
    }

    traerDatos();
  }, [token]);

  function elegirEvento(id: number) {
    setEventoElegido(eventos.find((evento) => evento.id === id) ?? null);
    setCategoriaElegida(null);
  }

  function elegirCategoria(id: number) {
    setCategoriaElegida(categorias.find((categoria) => categoria.id === id) ?? null);
  }

  const categoriasDelEvento = eventoElegido
    ? categorias.filter((categoria) => categoria.evento.id === eventoElegido.id)
    : [];

  return (
    <div className="caja-cliente">
      <h2 className="subtitulo-cliente">Buscar por evento</h2>
      <button className="boton-volver-cliente" onClick={onVolver}>Volver</button>

      {mensaje !== '' && <p className="mensaje-error-cliente">{mensaje}</p>}
      {eventos.length === 0 && <p className="texto-ayuda-cliente">No hay eventos disponibles.</p>}

      <ListaParaElegir
        items={eventos}
        textoBoton="Ver categorias"
        onElegir={elegirEvento}
      />

      {eventoElegido !== null && (
        <div>
          <h3>Categorias de {eventoElegido.nombre}</h3>

          {categoriasDelEvento.length === 0 && (
            <p className="texto-ayuda-cliente">Este evento no tiene categorias.</p>
          )}

          <ListaParaElegir
            items={categoriasDelEvento}
            textoBoton="Ver servicios"
            onElegir={elegirCategoria}
          />
        </div>
      )}

      {categoriaElegida !== null && (
        <ServiciosDeCategoria key={categoriaElegida.id} categoria={categoriaElegida} token={token} />
      )}
    </div>
  );
}
