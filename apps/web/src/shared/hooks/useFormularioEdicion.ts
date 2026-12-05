import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { mensajeDeError } from '../api';

// Formulario que sirve para crear (ruta .../nuevo) y para editar (ruta .../:id).
// - cargar: trae los datos del elemento que se edita
// - guardar: crea o actualiza (si recibe id, es una edicion)
// - volverA: ruta a la que se vuelve al guardar o cancelar
export function useFormularioEdicion<F>(
  vacio: F,
  cargar: (id: number, token: string) => Promise<F>,
  guardar: (form: F, id?: number) => Promise<unknown>,
  token: string,
  volverA: string
) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<F>(vacio);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    if (!id) return;

    async function traerDatos(idATraer: number) {
      try {
        setForm(await cargar(idATraer, token));
      } catch (error) {
        setMensaje(mensajeDeError(error, 'No se pudieron cargar los datos'));
      }
    }

    traerDatos(Number(id));
  }, [id, cargar, token]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setMensaje('');

    try {
      await guardar(form, id ? Number(id) : undefined);
      navigate(volverA);
    } catch (error) {
      setMensaje(mensajeDeError(error, 'No se pudo guardar'));
    }
  }

  function cancelar() {
    navigate(volverA);
  }

  return { form, setForm, mensaje, editando: id !== undefined, enviar, cancelar };
}
