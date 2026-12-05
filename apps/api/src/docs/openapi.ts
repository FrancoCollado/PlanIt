// Documentación de la API en formato OpenAPI 3.
// Se ve en /api/docs (Swagger UI) y el JSON crudo en /api/docs.json.

const conToken = [{ bearerAuth: [] }];

const idPath = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const usuarioIdQuery = { name: 'usuarioId', in: 'query', required: true, schema: { type: 'integer' } };

const ref = (nombre: string) => ({ $ref: `#/components/schemas/${nombre}` });

const jsonBody = (schema: object) => ({
  required: true,
  content: { 'application/json': { schema } }
});

const respuestaOk = (descripcion: string, schema?: object) => ({
  description: descripcion,
  ...(schema ? { content: { 'application/json': { schema } } } : {})
});

// Respuestas de error comunes. Todas tienen el formato del schema Error.
const error = (descripcion: string) => ({
  description: descripcion,
  content: { 'application/json': { schema: ref('Error') } }
});

const erroresComunes = {
  400: error('Datos inválidos'),
  401: error('No inició sesión o el token no es válido'),
  403: error('No tiene permisos para esta operación')
};

const erroresConId = { ...erroresComunes, 404: error('No encontrado') };

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'PlanIt API',
    version: '1.0.0',
    description:
      'API de PlanIt. Las rutas protegidas necesitan el header `Authorization: Bearer <token>`; ' +
      'el token se obtiene con /api/auth/login o /api/auth/register.'
  },
  servers: [{ url: '/' }],
  tags: [
    { name: 'Auth' },
    { name: 'Eventos' },
    { name: 'Categorías' },
    { name: 'Servicios' },
    { name: 'Tableros', description: 'Solo clientes' },
    { name: 'Usuarios' },
    { name: 'Estadísticas' },
    { name: 'Pagos', description: 'Plan Pro con Mercado Pago (solo empresas)' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Evento no encontrado' },
          code: { type: 'string', example: 'NOT_FOUND' },
          details: { type: 'object', description: 'Solo en errores de validación' }
        }
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          email: { type: 'string' },
          rol: { type: 'string', enum: ['cliente', 'empresa', 'administrador'] },
          creadoEn: { type: 'string', format: 'date-time' }
        }
      },
      Sesion: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          token: { type: 'string' },
          user: ref('Usuario')
        }
      },
      Evento: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string', example: 'Casamiento' },
          descripcion: { type: 'string' },
          imagen: { type: 'string' },
          draft: { type: 'boolean' },
          creadoEn: { type: 'string', format: 'date-time' }
        }
      },
      EventoInput: {
        type: 'object',
        required: ['nombre'],
        properties: {
          nombre: { type: 'string' },
          descripcion: { type: 'string' },
          imagen: { type: 'string' },
          draft: { type: 'boolean' }
        }
      },
      Categoria: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string', example: 'Catering' },
          descripcion: { type: 'string' },
          creadoEn: { type: 'string', format: 'date-time' },
          evento: { type: 'object', properties: { id: { type: 'integer' }, nombre: { type: 'string' } } }
        }
      },
      CategoriaInput: {
        type: 'object',
        required: ['nombre', 'eventoId'],
        properties: {
          nombre: { type: 'string' },
          descripcion: { type: 'string' },
          eventoId: { type: 'integer' }
        }
      },
      Servicio: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          descripcion: { type: 'string' },
          imagen: { type: 'string' },
          estado: { type: 'string', enum: ['borrador', 'revision', 'publicado'] },
          creadoEn: { type: 'string', format: 'date-time' },
          categoria: { type: 'object', properties: { id: { type: 'integer' }, nombre: { type: 'string' } } },
          empresa: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              nombre: { type: 'string' },
              telefono: { type: 'integer' },
              zona: { type: 'string' }
            }
          }
        }
      },
      ServicioInput: {
        type: 'object',
        required: ['nombre', 'categoriaId', 'usuarioId'],
        properties: {
          nombre: { type: 'string' },
          descripcion: { type: 'string' },
          imagen: { type: 'string' },
          categoriaId: { type: 'integer' },
          usuarioId: { type: 'integer', description: 'Tiene que ser el id del usuario logueado' },
          estado: { type: 'string', enum: ['borrador', 'revision'] }
        }
      },
      Tablero: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          evento: { type: 'object', properties: { id: { type: 'integer' }, nombre: { type: 'string' } } },
          fechaCreacion: { type: 'string', format: 'date-time' },
          servicios: { type: 'array', items: ref('Servicio') }
        }
      },
      TableroInput: {
        type: 'object',
        required: ['nombre', 'eventoId'],
        properties: {
          nombre: { type: 'string' },
          eventoId: { type: 'integer' }
        }
      },
      Preferencia: {
        type: 'object',
        properties: {
          preferenceId: { type: 'string' },
          initPoint: { type: 'string' },
          sandboxInitPoint: { type: 'string' }
        }
      }
    }
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Auth'],
        summary: 'Verifica que la API esté funcionando',
        responses: { 200: respuestaOk('La API está funcionando') }
      }
    },

    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Iniciar sesión',
        requestBody: jsonBody({
          type: 'object',
          required: ['email', 'password'],
          properties: { email: { type: 'string' }, password: { type: 'string' } }
        }),
        responses: {
          200: respuestaOk('Sesión iniciada', ref('Sesion')),
          400: error('Datos inválidos'),
          401: error('Credenciales inválidas'),
          403: error('Cuenta suspendida')
        }
      }
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrar un cliente o una empresa',
        description: 'Si el rol es empresa, zona, cuit y telefono son obligatorios.',
        requestBody: jsonBody({
          type: 'object',
          required: ['nombre', 'email', 'password', 'confirmarContrasena', 'aceptaTerminos', 'role'],
          properties: {
            nombre: { type: 'string' },
            email: { type: 'string' },
            password: { type: 'string' },
            confirmarContrasena: { type: 'string' },
            aceptaTerminos: { type: 'boolean', enum: [true] },
            role: { type: 'string', enum: ['cliente', 'empresa'] },
            zona: { type: 'string' },
            cuit: { type: 'integer' },
            telefono: { type: 'integer' }
          }
        }),
        responses: {
          201: respuestaOk('Usuario creado', ref('Sesion')),
          400: error('Datos inválidos'),
          409: error('El email ya está registrado')
        }
      }
    },

    '/api/eventos': {
      get: {
        tags: ['Eventos'],
        summary: 'Listar eventos',
        description: 'El administrador también ve los eventos en borrador.',
        security: conToken,
        responses: {
          200: respuestaOk('Lista de eventos', { type: 'object', properties: { eventos: { type: 'array', items: ref('Evento') } } }),
          ...erroresComunes
        }
      },
      post: {
        tags: ['Eventos'],
        summary: 'Crear evento (administrador)',
        security: conToken,
        requestBody: jsonBody(ref('EventoInput')),
        responses: { 201: respuestaOk('Evento creado'), ...erroresComunes }
      }
    },
    '/api/eventos/{id}': {
      parameters: [idPath],
      get: {
        tags: ['Eventos'],
        summary: 'Obtener un evento',
        security: conToken,
        responses: { 200: respuestaOk('Evento', { type: 'object', properties: { evento: ref('Evento') } }), ...erroresConId }
      },
      put: {
        tags: ['Eventos'],
        summary: 'Editar evento (administrador)',
        security: conToken,
        requestBody: jsonBody(ref('EventoInput')),
        responses: { 200: respuestaOk('Evento actualizado'), ...erroresConId }
      },
      delete: {
        tags: ['Eventos'],
        summary: 'Borrar evento (administrador)',
        security: conToken,
        responses: { 200: respuestaOk('Evento eliminado'), ...erroresConId }
      }
    },

    '/api/categorias': {
      get: {
        tags: ['Categorías'],
        summary: 'Listar categorías',
        security: conToken,
        responses: {
          200: respuestaOk('Lista de categorías', { type: 'object', properties: { categorias: { type: 'array', items: ref('Categoria') } } }),
          ...erroresComunes
        }
      },
      post: {
        tags: ['Categorías'],
        summary: 'Crear categoría (administrador)',
        security: conToken,
        requestBody: jsonBody(ref('CategoriaInput')),
        responses: { 201: respuestaOk('Categoría creada'), ...erroresConId }
      }
    },
    '/api/categorias/{id}': {
      parameters: [idPath],
      get: {
        tags: ['Categorías'],
        summary: 'Obtener una categoría',
        security: conToken,
        responses: { 200: respuestaOk('Categoría', { type: 'object', properties: { categoria: ref('Categoria') } }), ...erroresConId }
      },
      put: {
        tags: ['Categorías'],
        summary: 'Editar categoría (administrador)',
        security: conToken,
        requestBody: jsonBody(ref('CategoriaInput')),
        responses: { 200: respuestaOk('Categoría actualizada'), ...erroresConId }
      },
      delete: {
        tags: ['Categorías'],
        summary: 'Borrar categoría (administrador)',
        security: conToken,
        responses: { 200: respuestaOk('Categoría eliminada'), ...erroresConId }
      }
    },

    '/api/servicios': {
      get: {
        tags: ['Servicios'],
        summary: 'Listar los servicios de la empresa logueada',
        security: conToken,
        parameters: [usuarioIdQuery],
        responses: {
          200: respuestaOk('Servicios de la empresa', { type: 'object', properties: { servicios: { type: 'array', items: ref('Servicio') } } }),
          ...erroresComunes
        }
      },
      post: {
        tags: ['Servicios'],
        summary: 'Crear servicio (empresa)',
        security: conToken,
        requestBody: jsonBody(ref('ServicioInput')),
        responses: { 201: respuestaOk('Servicio creado'), ...erroresConId }
      }
    },
    '/api/servicios/{id}': {
      parameters: [idPath],
      put: {
        tags: ['Servicios'],
        summary: 'Editar servicio (empresa dueña)',
        security: conToken,
        requestBody: jsonBody(ref('ServicioInput')),
        responses: { 200: respuestaOk('Servicio actualizado'), ...erroresConId }
      },
      delete: {
        tags: ['Servicios'],
        summary: 'Borrar servicio (empresa dueña)',
        security: conToken,
        parameters: [usuarioIdQuery],
        responses: { 200: respuestaOk('Servicio eliminado'), ...erroresConId }
      }
    },
    '/api/servicios/buscar': {
      get: {
        tags: ['Servicios'],
        summary: 'Buscar servicios publicados',
        description: 'Hay que mandar al menos uno de los tres filtros.',
        parameters: [
          { name: 'nombre', in: 'query', schema: { type: 'string' } },
          { name: 'zona', in: 'query', schema: { type: 'string' } },
          { name: 'empresa', in: 'query', schema: { type: 'string' } }
        ],
        responses: {
          200: respuestaOk('Servicios encontrados', { type: 'object', properties: { servicios: { type: 'array', items: ref('Servicio') } } }),
          400: error('No se mandó ningún filtro')
        }
      }
    },
    '/api/servicios/categoria/{categoriaId}': {
      get: {
        tags: ['Servicios'],
        summary: 'Servicios publicados de una categoría',
        parameters: [{ name: 'categoriaId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: respuestaOk('Servicios de la categoría', { type: 'object', properties: { servicios: { type: 'array', items: ref('Servicio') } } }),
          400: error('Id inválido')
        }
      }
    },
    '/api/servicios/admin/revision': {
      get: {
        tags: ['Servicios'],
        summary: 'Servicios esperando aprobación (administrador)',
        security: conToken,
        responses: {
          200: respuestaOk('Servicios en revisión', { type: 'object', properties: { servicios: { type: 'array', items: ref('Servicio') } } }),
          ...erroresComunes
        }
      }
    },
    '/api/servicios/admin/{id}/aprobar': {
      post: {
        tags: ['Servicios'],
        summary: 'Aprobar y publicar un servicio (administrador)',
        security: conToken,
        parameters: [idPath],
        responses: { 200: respuestaOk('Servicio publicado'), ...erroresConId }
      }
    },
    '/api/servicios/admin/{id}/denegar': {
      post: {
        tags: ['Servicios'],
        summary: 'Denegar un servicio, se borra (administrador)',
        security: conToken,
        parameters: [idPath],
        responses: { 200: respuestaOk('Servicio eliminado'), ...erroresConId }
      }
    },

    '/api/tableros': {
      get: {
        tags: ['Tableros'],
        summary: 'Listar mis tableros',
        security: conToken,
        responses: {
          200: respuestaOk('Tableros del cliente', { type: 'object', properties: { tableros: { type: 'array', items: ref('Tablero') } } }),
          ...erroresComunes
        }
      },
      post: {
        tags: ['Tableros'],
        summary: 'Crear tablero',
        security: conToken,
        requestBody: jsonBody(ref('TableroInput')),
        responses: { 201: respuestaOk('Tablero creado'), ...erroresConId }
      }
    },
    '/api/tableros/{id}': {
      parameters: [idPath],
      get: {
        tags: ['Tableros'],
        summary: 'Obtener un tablero',
        security: conToken,
        responses: { 200: respuestaOk('Tablero', { type: 'object', properties: { tablero: ref('Tablero') } }), ...erroresConId }
      },
      put: {
        tags: ['Tableros'],
        summary: 'Editar tablero',
        security: conToken,
        requestBody: jsonBody(ref('TableroInput')),
        responses: { 200: respuestaOk('Tablero actualizado'), ...erroresConId }
      },
      delete: {
        tags: ['Tableros'],
        summary: 'Borrar tablero',
        security: conToken,
        responses: { 204: respuestaOk('Tablero eliminado'), ...erroresConId }
      }
    },
    '/api/tableros/{id}/servicios': {
      post: {
        tags: ['Tableros'],
        summary: 'Guardar un servicio en el tablero',
        security: conToken,
        parameters: [idPath],
        requestBody: jsonBody({ type: 'object', required: ['servicioId'], properties: { servicioId: { type: 'integer' } } }),
        responses: {
          201: respuestaOk('Servicio guardado'),
          ...erroresConId,
          409: error('El servicio ya está en el tablero')
        }
      }
    },
    '/api/tableros/{id}/servicios/{servicioId}': {
      delete: {
        tags: ['Tableros'],
        summary: 'Quitar un servicio del tablero',
        security: conToken,
        parameters: [idPath, { name: 'servicioId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 204: respuestaOk('Servicio quitado'), ...erroresConId }
      }
    },

    '/api/usuarios': {
      get: {
        tags: ['Usuarios'],
        summary: 'Listar usuarios (administrador)',
        security: conToken,
        parameters: [{ name: 'rol', in: 'query', schema: { type: 'string', enum: ['cliente', 'empresa', 'administrador'] } }],
        responses: { 200: respuestaOk('Lista de usuarios'), ...erroresComunes }
      }
    },
    '/api/usuarios/empresas': {
      get: {
        tags: ['Usuarios'],
        summary: 'Datos públicos de las empresas activas',
        responses: { 200: respuestaOk('Lista de empresas') }
      }
    },
    '/api/usuarios/{id}': {
      get: {
        tags: ['Usuarios'],
        summary: 'Perfil de un usuario (el propio, o cualquiera si es administrador)',
        security: conToken,
        parameters: [idPath],
        responses: { 200: respuestaOk('Perfil del usuario'), ...erroresConId }
      }
    },
    '/api/usuarios/{id}/activo': {
      patch: {
        tags: ['Usuarios'],
        summary: 'Suspender o reactivar una cuenta (administrador)',
        security: conToken,
        parameters: [idPath],
        requestBody: jsonBody({ type: 'object', required: ['activo'], properties: { activo: { type: 'boolean' } } }),
        responses: { 200: respuestaOk('Estado actualizado'), ...erroresConId }
      }
    },

    '/api/stats/admin': {
      get: {
        tags: ['Estadísticas'],
        summary: 'Estadísticas generales (administrador)',
        security: conToken,
        responses: { 200: respuestaOk('Estadísticas'), ...erroresComunes }
      }
    },
    '/api/stats/business': {
      get: {
        tags: ['Estadísticas'],
        summary: 'Estadísticas de la empresa logueada',
        security: conToken,
        parameters: [usuarioIdQuery],
        responses: { 200: respuestaOk('Estadísticas'), ...erroresComunes }
      }
    },

    '/api/payment/plan-pro/preference': {
      post: {
        tags: ['Pagos'],
        summary: 'Iniciar el pago del plan Pro',
        security: conToken,
        requestBody: jsonBody({
          type: 'object',
          required: ['usuarioId', 'origin'],
          properties: {
            usuarioId: { type: 'integer' },
            origin: { type: 'string', description: 'URL del front a la que vuelve Mercado Pago' }
          }
        }),
        responses: {
          201: respuestaOk('Preferencia creada', ref('Preferencia')),
          ...erroresComunes,
          502: error('Falló Mercado Pago'),
          503: error('Mercado Pago no está configurado')
        }
      }
    },
    '/api/payment/plan-pro/confirmar': {
      post: {
        tags: ['Pagos'],
        summary: 'Confirmar el pago del plan Pro',
        security: conToken,
        requestBody: jsonBody({
          type: 'object',
          required: ['usuarioId', 'paymentId'],
          properties: { usuarioId: { type: 'integer' }, paymentId: { type: 'string' } }
        }),
        responses: {
          200: respuestaOk('La cuenta pasó a Pro'),
          ...erroresConId,
          502: error('Falló Mercado Pago')
        }
      }
    },
    '/api/payment/preferences': {
      post: {
        tags: ['Pagos'],
        summary: 'Crear una preferencia de pago genérica',
        security: conToken,
        requestBody: jsonBody({
          type: 'object',
          required: ['usuarioId', 'items'],
          properties: {
            usuarioId: { type: 'integer' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: { title: { type: 'string' }, quantity: { type: 'integer' }, unit_price: { type: 'number' } }
              }
            }
          }
        }),
        responses: { 201: respuestaOk('Preferencia creada', ref('Preferencia')), ...erroresComunes, 502: error('Falló Mercado Pago') }
      }
    },
    '/api/payment/test': {
      post: {
        tags: ['Pagos'],
        summary: 'Probar la conexión con Mercado Pago',
        security: conToken,
        parameters: [usuarioIdQuery],
        responses: { 200: respuestaOk('La integración funciona'), ...erroresComunes, 502: error('Falló Mercado Pago') }
      }
    }
  }
};
