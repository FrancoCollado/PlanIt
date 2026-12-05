import { useEffect, useState } from 'react';
import { mensajeDeError } from '../api';

// Carga una lista desde el backend y permite ejecutar acciones sobre ella
// (borrar, aprobar, etc.): despues de cada accion la lista se vuelve a cargar.
// `cargar` tiene que venir envuelta en useCallback para no recargar en cada render.
export function useListado<T>(cargar: () => Promise<T[]>, errorCarga: string) {
  const [items, setItems] = useState<T[]>([]);
  const [mensaje, setMensaje] = useState('');
  // Cambiar este numero hace que el efecto vuelva a traer la lista
  const [recargas, setRecargas] = useState(0);

  useEffect(() => {
    async function traerLista() {
      try {
        setItems(await cargar());
      } catch (error) {
        setMensaje(mensajeDeError(error, errorCarga));
      }
    }

    traerLista();
  }, [cargar, errorCarga, recargas]);

  async function ejecutar(accion: () => Promise<unknown>, errorAccion: string, confirmacion?: string) {
    if (confirmacion && !window.confirm(confirmacion)) return;

    setMensaje('');
    try {
      await accion();
      setRecargas((actual) => actual + 1);
    } catch (error) {
      setMensaje(mensajeDeError(error, errorAccion));
    }
  }

  return { items, mensaje, ejecutar };
}
