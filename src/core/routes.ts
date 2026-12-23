/**
 * Centralized routes for the application
 * All route paths should be defined here for consistency and easy maintenance
 */

export const Routes = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    registerWithReferral: (code: string): string =>
      `/auth/register?referral=${code}`,
    /** «¿Olvidaste tu contraseña?»: asks for the link by email. `email` prefills the field. */
    forgotPassword: (email?: string): string =>
      email ? `/auth/recuperar?email=${encodeURIComponent(email)}` : "/auth/recuperar",
    /** Where the emailed link lands (kadesh-back `utils/auth/passwordReset.ts` builds it for "saas"). */
    resetPassword: "/auth/restablecer",
  },
  // Home
  home: "/",

  // Navigation sections (anchors on home page)
  navigation: {
    lostAnimals: "#animales",
    veterinarians: "#veterinarias",
    stories: "#historias",
    donations: "#donaciones",
    howItWorks: "#como-funciona",
    kadeshAi: "#kadesh-ai",
    scheduleDemo: "#agendar-demo",
    roadmap: "#roadmap",
  },

  // Legal
  terms: "/terminos",
  privacy: "/privacidad",
  /** Estado de eliminación de datos (callback de Meta). Pública, sin login. */
  dataDeletion: "/eliminacion-de-datos",
  contact: "/contacto",

  // Profile
  /** `/panel` sin `?tab=` es Extracción B2B. Cualquier `?tab=` abre Panel de control. */
  panel: "/panel",
  panelProfile: "/panel?tab=profile",
  panelAi: "/panel?tab=ai",
  panelCalendar: "/panel?tab=calendar",
  /** Redirect URI de OAuth de Google Calendar (debe coincidir con GOOGLE_CALENDAR_REDIRECT_URI del backend). */
  panelGoogleCalendarCallback: "/panel/google-calendar/callback",
  panelLead: (id: string): string => `/panel/clientes/lead/${id}`,
  panelProject: (id: string): string => `/panel/clientes/proyecto/${id}`,
  panelQuotation: (id: string): string => `/panel/cotizacion/${id}`,
  publicQuotation: (slug: string): string => `/cotizacion/${slug}`,
  panelAddLead: "/panel/clientes/lead/agregar",
  panelAddSalesperson: "/panel/clientes/agregar-vendedor",
  panelAddCompanyUser: "/panel/espacios/agregar-usuario",
  panelPlans: "/panel/clientes/planes",
  /** Operaciones internas. Solo rol `admin` de plataforma. */
  panelAdmin: "/panel/clientes/admin",
  /** Una pestaña de Operaciones con sus parámetros (vista, detalle…). */
  panelAdminTab: (tab: string, params: Record<string, string> = {}): string =>
    `/panel/clientes/admin?${new URLSearchParams({ tab, ...params }).toString()}`,
  panelPlanSubscribe: (planId: string): string =>
    `/panel/clientes/planes/suscripcion/${planId}`,
  panelPlanSubscriptionSuccess: "/panel/clientes/planes/suscripcion/success",
  panelCredits: "/panel/creditos",
  panelCreditPurchase: (creditId: string): string =>
    `/panel/creditos/comprar/${creditId}`,
  panelCreditPurchaseSuccess: "/panel/creditos/comprar/success",

  // About
  conocenos: "/conocenos",
  /** Desarrollo a la medida (sistemas, apps, páginas web). `#diagnostico` es el formulario. */
  servicios: "/servicios",
  /** Privacy notice of the services only; `/privacidad` describes the Kadesh Negocios platform. */
  serviciosPrivacy: "/servicios/privacidad",
  serviciosDiagnosis: "/servicios#diagnostico",
  precios: "/precios",
  /** Programa de referidos (antes era una sección de la home). */
  referidos: "/referidos",
  /** Landing solo para anuncios (sin menú). `?angulo=` cambia el titular según el anuncio. */
  prueba: "/prueba",
  novedades: "/novedades",

  // Blog
  blog: {
    index: "/blog",
    post: (url: string): string => `/blog/${url}`,
    /** Portada estable para compartir (la del CMS es una URL firmada que caduca). */
    postImage: (url: string): string => `/blog/${url}/og`,
    unsubscribe: "/blog/desuscribirse",
  },
} as const;
