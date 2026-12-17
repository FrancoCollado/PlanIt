import { ApiError, apiGet, apiPost } from '../../../shared/api';

export interface MercadoPagoCheckoutResponse {
  preferenceId: string;
  initPoint: string;
  sandboxInitPoint?: string;
}

type CheckoutBody = {
  preferenceId?: unknown;
  initPoint?: unknown;
  sandboxInitPoint?: unknown;
  error?: string;
};

type UsuarioPlanResponse = {
  usuario: {
    plan: 'gratis' | 'pro';
  };
};

function validarCheckout(data: CheckoutBody): MercadoPagoCheckoutResponse {
  if (
    typeof data.preferenceId !== 'string' ||
    typeof data.initPoint !== 'string' ||
    (data.sandboxInitPoint !== undefined && typeof data.sandboxInitPoint !== 'string')
  ) {
    throw new ApiError('Mercado Pago devolvió una respuesta inválida al iniciar el pago', 0);
  }

  return {
    preferenceId: data.preferenceId,
    initPoint: data.initPoint,
    ...(data.sandboxInitPoint ? { sandboxInitPoint: data.sandboxInitPoint } : {})
  };
}

export const crearCheckoutPlanProRequest = async (
  usuarioId: number
): Promise<MercadoPagoCheckoutResponse> => {
  const data = await apiPost<CheckoutBody>(
    '/api/payment/plan-pro/preference',
    { usuarioId, origin: window.location.origin }
  );

  return validarCheckout(data);
};

export const confirmarPlanProRequest = async (
  usuarioId: number,
  paymentId: string
): Promise<'pro'> => {
  await apiPost('/api/payment/plan-pro/confirmar', { usuarioId, paymentId });
  return 'pro';
};

export const getUsuarioPlanRequest = async (usuarioId: number): Promise<'gratis' | 'pro'> => {
  const data = await apiGet<UsuarioPlanResponse>(`/api/usuarios/${usuarioId}`);
  return data.usuario.plan;
};
