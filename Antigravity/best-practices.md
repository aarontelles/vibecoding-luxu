# Buenas Prácticas para Aplicaciones de Bienes Raíces (Next.js)

## 🚀 Arquitectura y Rendimiento
* **Renderizado Híbrido:** Usar SSR para detalles de propiedades (SEO actualizado) e ISR para listados generales (velocidad).
* **Imágenes Optimizadas:** Usar `next/image` con `priority` para la foto principal y *lazy loading* para galerías.
* **Estado en la URL:** Guardar filtros (precio, ubicación) en los *Search Params* para permitir compartir enlaces.
* **Paginación en BD:** Paginación (limit/offset) directo en Supabase para no sobrecargar el navegador del cliente.

## 🔐 Autenticación y Seguridad
* **Login sin Fricción:** Implementar Social Login (Google, Apple) para que los usuarios guarden propiedades favoritas rápidamente.
* **Protección de Rutas:** Usar el `middleware.ts` de Next.js para proteger dashboards de usuarios o perfiles sin afectar el SEO de las propiedades públicas.
* **Mutaciones Seguras:** Validar siempre el usuario autenticado dentro de los *Server Actions* antes de permitir acciones como "Agendar Cita".

## ⚠️ Manejo de Errores y Resiliencia
* **Páginas de Error (404/500):** Si una propiedad fue eliminada (`not-found.tsx`), mostrar un diseño amigable sugiriendo "propiedades similares en la zona" en lugar de un error genérico.
* **Error Boundaries:** Envolver componentes pesados (mapas interactivos, calculadoras) en *Error Boundaries* para que si fallan, el resto de la página siga funcionando.
* **Feedback al Usuario:** Usar notificaciones tipo *Toast* para informar de errores al agendar citas o guardar propiedades, manejando excepciones con `try/catch` en llamadas al servidor.

## 🛡️ SEO y UX
* **URLs Amigables (Slugs):** En lugar de IDs numéricos (`/propiedades/123`), estructurar las rutas con slugs descriptivos (`/propiedades/casa-en-venta-polanco`) para beneficiar el posicionamiento en buscadores.
* **Schema Markup:** Agregar JSON-LD (`RealEstateListing`) para "Rich Snippets" en Google (precio, características).
* **Mapas Lazy-Loaded:** Cargar mapas interactivos bajo demanda (al hacer scroll) para mejorar la carga inicial.
* **Filtros Instantáneos:** Usar UI Optimista (`useTransition` o SWR) para que la búsqueda se sienta sin fricción.
* **Prevención de Saltos (CLS):** Usar *skeletons* con altura fija para evitar que la página brinque al cargar propiedades.

## 💡 Ideas para Diferenciarte
* **Comparador de Propiedades:** Vista lado a lado para comparar precios y amenidades de múltiples opciones.
* **Alertas Personalizadas:** Notificaciones automáticas cuando una propiedad nueva coincida con una búsqueda guardada.
* **Asistente IA Inmobiliario:** Chat para buscar propiedades usando lenguaje natural (ej. "Departamento pet-friendly").
* **Calculadora de Hipotecas:** Estimador de pagos mensuales integrado en la vista de cada propiedad.
* **Diseño Dark Mode:** Interfaz oscura premium para resaltar las fotografías de alta resolución.
* **Tours Virtuales 360°:** Integración de Matterport o videos cargados de forma diferida.
