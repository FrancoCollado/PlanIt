import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { mensajeDeError } from '../api';

interface Opciones<F> {
  vacio: F;
  // Trae los datos del elemento a editar (cuando la ruta tiene :id).
  // Tiene que venir envuelta en useCallback.
  cargar: (id: number) => Promise<F>;
  guardar: (form: F, id?: number) => Promise<unknown>;
  // Ruta a la que se vuelve al guardar o cancelar
  volverA: string;
}

// Formulario que sirve para crear (ruta .../nuevo) y para editar (ruta .../:id)
export function useFormularioEdicion<F>({ vacio, cargar, guardar, volverA }: Opciones<F>) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<F>(vacio);
  const [mensaje, setMensaje] = useState('');

  const idEditando = id ? Number(id) : undefined;

  useEffect(() => {
    if (idEditando === undefined) return;

    async function traerDatos(idATraer: number) {
      try {
        setForm(await cargar(idATraer));
      } catch (error) {
        setMensaje(mensajeDeError(error, 'No se pudieron cargar los datos'));
      }
    }

    traerDatos(idEditando);
  }, [idEditando, cargar]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setMensaje('');

    try {
      await guardar(form, idEditando);
      navigate(volverA);
    } catch (error) {
      setMensaje(mensajeDeError(error, 'No se pudo guardar'));
    }
  }

  return {
    form,
    setForm,
    mensaje,
    editando: idEditando !== undefined,
    enviar,
    cancelar: () => navigate(volverA)
  };
}
