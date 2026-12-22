"use client";

import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from "react";
import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Cancel01Icon,
  CenterFocusIcon,
  CheckmarkCircle02Icon,
  FilterHorizontalIcon,
  Location01Icon,
  MentoringIcon,
  MinusSignIcon,
  PlusSignIcon,
  Radar01Icon,
  Search01Icon,
  StarIcon,
  ZapIcon,
} from "@hugeicons/core-free-icons";
import {
  GOOGLE_PLACE_CATEGORIES,
  INEGI_DENUE_CATEGORIES,
  getInegiDenueKeyword,
  toInegiDenueKeyword,
} from "kadesh/constants/constans";
import {
  useSyncLeadsArea,
  type LeadSyncSource,
} from "kadesh/components/profile/sales/obtener-clientes/hooks";
import RoleAccessDeniedSection from "../RoleAccessDeniedSection";
import { useIsClient } from "kadesh/utils/useIsClient";
import { useUser } from "kadesh/utils/UserContext";
import { isAdminCompanyUser } from "kadesh/utils/user-roles";
import { sileo } from "sileo";
import { Routes } from "kadesh/core/routes";
import {
  Autocomplete,
  type AutocompleteOption,
} from "kadesh/components/shared";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import LeadsStatsCards, { type LeadsStatsCardsHandle } from "./LeadsStatsCards";
import LeadMapCategoryPanel from "./LeadMapCategoryPanel";
import { GoogleMapsMark, InegiMark } from "./SourceMarks";
import { useCompanyLeadLocations } from "./hooks/useCompanyLeadLocations";
import {
  UNCATEGORIZED_LEAD_CATEGORY,
  buildLeadCategoryStats,
  clientDotRadius,
  readLeadCoordinate,
} from "./leadCategoryColors";
import { readLeadMapView, writeLeadMapView } from "./leadMapView";
import { useFitLeadMapStage } from "./useFitLeadMapStage";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { cn } from "kadesh/utils/cn";
import { TONE_TILE_CLASS, ToneIcon } from "kadesh/components/app-shell";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FIELD_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "../clientesStyles";

const GOOGLE_CATEGORY_OPTIONS: AutocompleteOption[] =
  GOOGLE_PLACE_CATEGORIES.map((opt) => ({
    id: opt.value,
    label: opt.label,
  }));

const INEGI_CATEGORY_OPTIONS: AutocompleteOption[] = INEGI_DENUE_CATEGORIES.map(
  (opt) => ({
    id: opt.id,
    label: opt.label,
  }),
);

const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_JS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
// Exact versions: with a floating version a new release changes the map under us. 0.1.4 of the
// Leaflet plugin no longer reads the global `maplibregl` and broke the panel
// ("maplibre_gl.Map is not a constructor"); 0.1.3 does.
const MAPLIBRE_CSS = "https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.css";
const MAPLIBRE_JS = "https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.js";
const MAPLIBRE_LEAFLET_JS =
  "https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.1.3/leaflet-maplibre-gl.js";

/** Liberty en ambos modos; el aspecto dark se logra con filtros CSS (estilo Google dark). */
const LEAD_MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

function getLeadMapStyle(): string {
  return LEAD_MAP_STYLE;
}

const LEAD_MAP_PIN_SIZE = { width: 36, height: 44 } as const;

function createLeadMapPinIcon(L: NonNullable<Window["L"]>) {
  const pinSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 44" width="36" height="44" aria-hidden="true">
      <path
        fill="#e07c3a"
        stroke="#ffffff"
        stroke-width="2"
        d="M18 2C10.82 2 5 7.82 5 15c0 9.75 13 25.5 13 25.5S31 24.75 31 15C31 7.82 25.18 2 18 2z"
      />
      <circle cx="18" cy="15" r="5.5" fill="#ffffff" />
      <circle cx="18" cy="15" r="3" fill="#f7945e" />
    </svg>
  `.trim();

  return L.divIcon({
    className: "lead-map-pin-icon",
    html: pinSvg,
    iconSize: [LEAD_MAP_PIN_SIZE.width, LEAD_MAP_PIN_SIZE.height],
    iconAnchor: [LEAD_MAP_PIN_SIZE.width / 2, LEAD_MAP_PIN_SIZE.height],
  });
}

function raiseLeadMapOverlays(
  marker: LeafletMarker | null,
  circle: LeafletCircle | null,
) {
  circle?.bringToFront?.();
  marker?.bringToFront?.();
}

function sortPointsFromCenter<T extends { lat: number; lng: number }>(
  points: readonly T[],
  center: { lat: number; lng: number },
): T[] {
  return [...points].sort((a, b) => {
    const da = (a.lat - center.lat) ** 2 + (a.lng - center.lng) ** 2;
    const db = (b.lat - center.lat) ** 2 + (b.lng - center.lng) ** 2;
    return da - db;
  });
}

/** El velo sigue hasta que las calles están pintadas, no solo hasta que carga el script. */
function watchLeadMapFirstPaint(
  getLayer: () => LeafletTileLayer | null,
  onPainted: () => void,
): () => void {
  let disposed = false;
  let painted = false;
  let pollId = 0;
  let timeoutId = 0;
  let bound: MapLibreMapHandle | null = null;
  let onSignal: (() => void) | null = null;

  const finish = () => {
    if (disposed || painted) return;
    painted = true;
    window.clearTimeout(timeoutId);
    window.clearInterval(pollId);
    if (bound && onSignal) {
      try {
        bound.off("idle", onSignal);
        bound.off("load", onSignal);
      } catch {
        // El mapa ya no está; igual hay que quitar el velo.
      }
    }
    onPainted();
  };

  const bind = () => {
    if (disposed || bound) return;
    const gl = getLayer()?.getMaplibreMap?.();
    if (!gl || typeof gl.loaded !== "function" || typeof gl.on !== "function") {
      return;
    }
    bound = gl;
    onSignal = () => {
      try {
        if (!gl.loaded()) return;
      } catch {
        return;
      }
      finish();
    };
    try {
      gl.on("load", onSignal);
      gl.on("idle", onSignal);
      onSignal();
    } catch {
      bound = null;
      onSignal = null;
    }
  };

  timeoutId = window.setTimeout(finish, MAP_PAINT_TIMEOUT_MS);
  bind();
  if (!bound) {
    pollId = window.setInterval(() => {
      bind();
      if (bound) window.clearInterval(pollId);
    }, 50);
  }

  return () => {
    disposed = true;
    window.clearTimeout(timeoutId);
    window.clearInterval(pollId);
    if (bound && onSignal) {
      bound.off("idle", onSignal);
      bound.off("load", onSignal);
    }
  };
}

function isDarkMapTheme(resolvedTheme: string | undefined): boolean {
  if (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark")
  ) {
    return true;
  }
  return resolvedTheme === "dark";
}

function applyLeadMapThemeClass(
  container: HTMLElement | null,
  resolvedTheme: string | undefined,
) {
  if (!container) return;
  const isDark = isDarkMapTheme(resolvedTheme);
  container.classList.toggle("lead-exploration-map--night", isDark);
  container.classList.toggle("lead-exploration-map--standard", !isDark);
}

/** Ciudad de México — ubicación por defecto al cargar el mapa */
const DEFAULT_CENTER = { lat: 19.4326, lng: -99.1332 };
const DEFAULT_ZOOM = 10;
/** Si las calles no avisan, el velo no se queda para siempre. */
const MAP_PAINT_TIMEOUT_MS = 8000;
/** Si el velo sigue, el usuario puede recargar la página. */
const MAP_RELOAD_BUTTON_DELAY_MS = 5000;
/** El mapa se lee primero; los puntos entran cuando el velo ya se está yendo. */
const CLIENT_DOTS_REVEAL_DELAY_MS = 420;
const CLIENT_DOTS_INTRO_MS = 680;
/** Tras una búsqueda, cada cliente nuevo se pinta desde el centro, no todos a la vez. */
const SEARCH_DOT_STAGGER_MS = 48;
const SEARCH_DOTS_MAX_MS = 2600;
/** Un anillo llega al borde del radio y el siguiente ya salió. */
const SEARCH_RADAR_RING_COUNT = 3;
const DEFAULT_RADIUS_KM = 5;
const RADIUS_OPTIONS_KM = [2, 5, 10, 25, 50] as const;
/** DENUE en vivo no pasa de 5 km; el catálogo en BD sí admite radios mayores, pero aquí solo ofrecemos 2 y 5. */
const INEGI_RADIUS_OPTIONS_KM = [2, 5] as const;

const LEAD_SOURCE_TOGGLE = [
  { id: "google" as const, label: "Google Maps", Mark: GoogleMapsMark },
  { id: "inegi" as const, label: "INEGI", Mark: InegiMark },
];
const CUSTOM_SEARCH_MIN_LENGTH = 2;
const CUSTOM_SEARCH_MAX_LENGTH = 80;

const FOCUS_RING = FOCUS_RING_CLASS;

const MOTION_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

/** Segment button (brand v2): the selected one sits on an ink pill (`SEGMENT_PILL_CLASS`). */
function segmentClass(isActive: boolean) {
  return `relative inline-flex h-9 items-center justify-center gap-1.5 cursor-pointer rounded-full px-3.5 font-k-display text-sm font-semibold tracking-[-0.01em] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING} ${
    isActive ? "text-dash-on-ink" : "text-dash-soft hover:text-dash-ink"
  }`;
}

/** Ink pill behind the selected segment (moves with `layoutId`). */
const SEGMENT_PILL_CLASS = "absolute inset-0 z-0 rounded-full bg-dash-ink";

/** Segmented control track. */
const SEGMENT_TRACK_CLASS =
  "relative inline-flex w-full rounded-full bg-dash-surface-2 p-1 sm:w-auto sm:shrink-0";

/** Floating control on the map (zoom, location, CDMX): surface circle with border and soft shadow. */
const MAP_FAB_CLASS = `flex size-11 cursor-pointer items-center justify-center rounded-full border border-dash-line bg-dash-surface text-dash-ink shadow-dash transition-colors duration-150 hover:bg-dash-surface-2 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`;

/** Small mono chip for search stats («14 nuevos», «4 ya estaban en Kadesh»). */
const STAT_CHIP_CLASS =
  "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums";

function getWiderRadius(
  current: number,
  options: readonly number[],
): number | null {
  return options.find((km) => km > current) ?? null;
}

function formatSecondarySearchStats(
  stats: {
    created: number;
    alreadyInDb: number;
    skippedLowRating: number;
    source: LeadSyncSource;
  } | null,
): string | null {
  if (!stats) return null;
  const parts: string[] = [];
  // alreadyInDb = negocios que Kadesh ya tenía (de otras búsquedas) y ahora son tuyos.
  if (stats.alreadyInDb > 0) {
    if (stats.created > 0) parts.push(`${stats.created} nuevos`);
    parts.push(`${stats.alreadyInDb} ya estaban en Kadesh`);
  }
  if (stats.source === "google" && stats.skippedLowRating > 0) {
    parts.push(`${stats.skippedLowRating} omitidos por rating`);
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}

function sanitizeBusinessSearchTerm(value: string): string {
  return value
    .replace(/[^\p{L}\p{N}\s&.,\-]/gu, "")
    .replace(/\s+/g, " ")
    .slice(0, CUSTOM_SEARCH_MAX_LENGTH);
}

function normalizeBusinessSearchTerm(value: string): string {
  return sanitizeBusinessSearchTerm(value).trim();
}

function isBusinessSearchTermValid(value: string): boolean {
  if (value.length < CUSTOM_SEARCH_MIN_LENGTH) return false;
  return /[\p{L}\p{N}]/u.test(value);
}

/**
 * One promise per URL, resolved when the file has really loaded. Checking only whether the tag
 * exists was not enough: StrictMode runs the effect twice and the second pass found the tags still
 * downloading, so the map was marked ready before the MapLibre plugin existed (empty map), or the
 * plugin ran before maplibre-gl (crash).
 */
const externalResources = new Map<string, Promise<void>>();

function loadExternalResource(
  tag: "link" | "script",
  attrs: Record<string, string>,
): Promise<void> {
  const attrKey = tag === "link" ? "href" : "src";
  const url = attrs[attrKey];
  const cached = externalResources.get(url);
  if (cached) return cached;

  const promise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLElement>(`${tag}[${attrKey}="${url}"]`);
    if (existing?.dataset.loaded === "true") {
      resolve();
      return;
    }
    const el = existing ?? document.createElement(tag);
    el.addEventListener(
      "load",
      () => {
        el.dataset.loaded = "true";
        resolve();
      },
      { once: true },
    );
    el.addEventListener(
      "error",
      () => {
        externalResources.delete(url);
        reject(new Error(`Failed to load ${tag} ${url}`));
      },
      { once: true },
    );
    if (!existing) {
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      // Run in insertion order: the Leaflet plugin needs maplibre-gl already defined.
      if (el instanceof HTMLScriptElement) el.async = false;
      document.head.appendChild(el);
    }
  });
  externalResources.set(url, promise);
  return promise;
}

interface LeafletDivIcon {
  options: {
    className: string;
    html: string;
    iconSize: [number, number];
    iconAnchor: [number, number];
  };
}
interface LeafletLayer {
  addTo(map: LeafletMap): void;
  remove(): void;
  bringToBack?(): LeafletLayer;
  bringToFront?(): LeafletLayer;
}
interface LeafletTileLayer extends LeafletLayer {
  getMaplibreMap?: () => MapLibreMapHandle | undefined;
}
interface LeafletMap {
  setView(center: [number, number], zoom: number): LeafletMap;
  getZoom(): number;
  zoomIn(): LeafletMap;
  zoomOut(): LeafletMap;
  fitBounds(bounds: unknown, options?: { padding?: [number, number] }): void;
  on(
    event: string,
    fn: (e: { latlng: { lat: number; lng: number } }) => void,
  ): void;
  off(
    event: string,
    fn: (e: { latlng: { lat: number; lng: number } }) => void,
  ): void;
  getCenter(): { lat: number; lng: number };
  removeLayer(layer: LeafletTileLayer): LeafletMap;
  invalidateSize(): void;
  remove(): void;
  createPane(name: string): void;
  getPane(name: string): HTMLElement | undefined;
}
interface MapLibreMapHandle {
  loaded(): boolean;
  on(event: string, fn: () => void): void;
  off(event: string, fn: () => void): void;
}
interface LeafletCircleMarker {
  setRadius(radius: number): void;
  setStyle(style: { fillColor?: string; radius?: number }): void;
  addTo(layer: LeafletLayerGroup): LeafletCircleMarker;
}
interface LeafletLayerGroup {
  addTo(map: LeafletMap): LeafletLayerGroup;
  clearLayers(): void;
  removeLayer(layer: LeafletCircleMarker): void;
}
interface LeafletMarker {
  setLatLng(latlng: [number, number]): LeafletMarker;
  addTo(map: LeafletMap): LeafletMarker;
  bringToFront?(): LeafletMarker;
  remove(): void;
}
interface LeafletSvgRenderer {
  readonly kind?: "svg";
}
interface LeafletCircle {
  setLatLng(latlng: [number, number]): LeafletCircle;
  setRadius(m: number): LeafletCircle;
  getBounds(): unknown;
  addTo(map: LeafletMap): LeafletCircle;
  bringToFront?(): LeafletCircle;
  remove(): void;
}
declare global {
  interface Window {
    L?: {
      map(el: HTMLElement, options?: { preferCanvas?: boolean; zoomControl?: boolean }): LeafletMap;
      divIcon(options: {
        className: string;
        html: string;
        iconSize: [number, number];
        iconAnchor: [number, number];
      }): LeafletDivIcon;
      marker(
        latlng: [number, number],
        options?: { icon: LeafletDivIcon },
      ): LeafletMarker;
      svg(): LeafletSvgRenderer;
      circle(
        latlng: [number, number],
        options: {
          radius: number;
          color?: string;
          fillColor?: string;
          fillOpacity?: number;
          opacity?: number;
          weight?: number;
          dashArray?: string;
          className?: string;
          interactive?: boolean;
          renderer?: LeafletSvgRenderer;
        },
      ): LeafletCircle;
      circleMarker(
        latlng: [number, number],
        options: {
          pane?: string;
          radius: number;
          color?: string;
          opacity?: number;
          fillColor?: string;
          fillOpacity?: number;
          weight?: number;
          interactive?: boolean;
        },
      ): LeafletCircleMarker;
      layerGroup(): LeafletLayerGroup;
      tileLayer(
        url: string,
        options: { attribution: string; subdomains?: string; maxZoom?: number },
      ): LeafletTileLayer;
      maplibreGL(options: { style: string; pane?: string }): LeafletTileLayer;
    };
  }
}

/**
 * Height and shape of the map. Standalone route: full screen under the site bar. Inside the panel
 * shell (`/panel`, brand v2): under the page header, a 20px surface card with border. The fit hook
 * sets the stage height to what is left of the window; the stage's bottom padding keeps the card
 * off the window edge, and the card fills the rest (`h-full`). On phones the header and the
 * stacked search island take room, so the stage keeps at least 44rem (the page scrolls a little).
 */
const MAP_STAGE_CLASS = {
  fullscreen: "relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] h-[calc(100dvh-7.75rem)] w-screen",
  shell: "relative h-[calc(100dvh-12rem)] min-h-[44rem] pb-4 sm:min-h-[30rem] sm:pb-6",
} as const;

const MAP_CARD_CLASS = {
  fullscreen: "relative h-full overflow-visible bg-dash-surface-2",
  shell:
    "relative h-full overflow-visible rounded-[20px] border border-dash-line bg-dash-surface-2 shadow-dash",
} as const;

export default function ObtenerClientesSection({
  onLeadsSyncSuccess,
  inShell = false,
  companyName = null,
}: {
  onLeadsSyncSuccess?: () => void | Promise<void>;
  /** Dentro de `PanelShell` (menú lateral y barra de los paneles). */
  inShell?: boolean;
  /** Company name for the page header meta (already loaded by the page; no extra request). */
  companyName?: string | null;
} = {}) {
  const [searchMode, setSearchMode] = useState<"category" | "custom">(
    "category",
  );
  const [leadSource, setLeadSource] = useState<LeadSyncSource>("google");
  const [category, setCategory] = useState("");
  const [customSearch, setCustomSearch] = useState("");
  const [radiusKm, setRadiusKm] = useState<number>(DEFAULT_RADIUS_KM);
  const [minRating, setMinRating] = useState<number>(0);
  const [minReviews, setMinReviews] = useState<number>(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [pin, setPin] = useState<{ lat: number; lng: number }>(DEFAULT_CENTER);
  const [message, setMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [stats, setStats] = useState<{
    created: number;
    alreadyInDb: number;
    skippedLowRating: number;
    /** Leads que quedaron en la lista de la empresa (nuevos + los que Kadesh ya tenía). */
    synced: number;
    source: LeadSyncSource;
  } | null>(null);
  const [showZeroResultsHint, setShowZeroResultsHint] = useState(false);
  const [resultDismissed, setResultDismissed] = useState(false);
  const [leafletReady, setLeafletReady] = useState(false);
  const [mapVisualReady, setMapVisualReady] = useState(false);
  const [pinIntroDone, setPinIntroDone] = useState(false);
  const [mapReloadDue, setMapReloadDue] = useState(false);
  const [clientDotsDelayDone, setClientDotsDelayDone] = useState(false);
  const [mapEpoch, setMapEpoch] = useState(0);
  const [locatingUser, setLocatingUser] = useState(false);
  const [hiddenCategories, setHiddenCategories] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const {
    syncLeadsArea,
    loading: isLoading,
    error: syncError,
  } = useSyncLeadsArea();
  const { user, loading: sessionLoading, sessionPending } = useUser();
  // Sesión sin confirmar por red: se espera, no se manda al login.
  const userLoading = sessionLoading || sessionPending;
  const canExtractLeads = isAdminCompanyUser(user);
  const { leads: companyLeads, refetch: refetchMapLeads } =
    useCompanyLeadLocations(canExtractLeads && !userLoading);
  const { resolvedTheme } = useTheme();
  const themeMounted = useIsClient();
  const reduceMotion = useReducedMotion();
  const motionTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: MOTION_EASE };

  const statsRef = useRef<LeadsStatsCardsHandle>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const invalidateMapSize = useCallback(() => {
    mapRef.current?.invalidateSize();
  }, []);
  const setMapStage = useFitLeadMapStage(invalidateMapSize);
  const tileLayerRef = useRef<LeafletTileLayer | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const circleRef = useRef<LeafletCircle | null>(null);
  const radiusRendererRef = useRef<LeafletSvgRenderer | null>(null);
  const clientDotsRef = useRef<LeafletLayerGroup | null>(null);
  const dotsIntroPlayedRef = useRef(false);
  const paintIncomingRef = useRef(false);
  const markersByIdRef = useRef<Map<string, LeafletCircleMarker>>(new Map());
  const pinRef = useRef(pin);
  // Handlers also write pinRef directly; this keeps it in step with the state.
  useLayoutEffect(() => {
    pinRef.current = pin;
  }, [pin]);
  /** El pin restaurado no debe volver a centrar el mapa encima de la última vista. */
  const restoredPinRef = useRef<{ lat: number; lng: number } | null>(null);
  const filtersPopoverRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const applyLeadMapBaseLayer = useCallback(() => {
    const L = window.L;
    const map = mapRef.current;
    if (!map) return;
    if (!L?.maplibreGL) {
      // The loader only marks the map ready once the plugin exists; this would be a real bug.
      console.error("MapLibre Leaflet plugin is not loaded: the clients map has no base layer");
      return;
    }

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const baseLayer = L.maplibreGL({
      style: getLeadMapStyle(),
      pane: "leadMapBase",
    });
    baseLayer.addTo(map);
    baseLayer.bringToBack?.();
    tileLayerRef.current = baseLayer;

    raiseLeadMapOverlays(markerRef.current, circleRef.current);
  }, []);

  useEffect(() => {
    if (!themeMounted || !leafletReady || !mapRef.current) return;
    applyLeadMapThemeClass(mapContainerRef.current, resolvedTheme);
    raiseLeadMapOverlays(markerRef.current, circleRef.current);
  }, [themeMounted, leafletReady, resolvedTheme]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadExternalResource("link", {
          rel: "stylesheet",
          href: LEAFLET_CSS,
        });
        await loadExternalResource("link", {
          rel: "stylesheet",
          href: MAPLIBRE_CSS,
        });
        await loadExternalResource("script", { src: LEAFLET_JS });
        await loadExternalResource("script", { src: MAPLIBRE_JS });
        await loadExternalResource("script", { src: MAPLIBRE_LEAFLET_JS });
        if (!cancelled) setLeafletReady(true);
      } catch (e) {
        console.error("Leaflet load error", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateMapOverlays = useCallback(
    (lat: number, lng: number, rKm: number, recenter = true) => {
      const L = window.L;
      const map = mapRef.current;
      if (!L || !map) return;

      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], {
          icon: createLeadMapPinIcon(L),
        }).addTo(map);
      }

      if (!radiusRendererRef.current && L.svg) {
        radiusRendererRef.current = L.svg();
      }

      const radiusM = rKm * 1000;
      if (circleRef.current) {
        circleRef.current.setLatLng([lat, lng]).setRadius(radiusM);
      } else {
        circleRef.current = L.circle([lat, lng], {
          radius: radiusM,
          renderer: radiusRendererRef.current ?? undefined,
          className: "lead-map-radius",
          color: "#e07c3a",
          fillColor: "#f7945e",
          fillOpacity: 0.14,
          weight: 3,
          dashArray: "6, 6",
        }).addTo(map);
      }

      raiseLeadMapOverlays(markerRef.current, circleRef.current);

      if (!recenter) return;

      const currentZoom = map.getZoom();
      map.setView([lat, lng], currentZoom);
    },
    [],
  );

  useEffect(() => {
    const L = window.L;
    const container = mapContainerRef.current;
    if (!leafletReady || !container || !L) return;

    const storedView = readLeadMapView();
    const cameraLat = storedView?.lat ?? DEFAULT_CENTER.lat;
    const cameraLng = storedView?.lng ?? DEFAULT_CENTER.lng;
    const cameraZoom = storedView?.zoom ?? DEFAULT_ZOOM;
    const pinLat = storedView?.pinLat ?? DEFAULT_CENTER.lat;
    const pinLng = storedView?.pinLng ?? DEFAULT_CENTER.lng;
    const restoredPin = { lat: pinLat, lng: pinLng };

    // No Leaflet zoom control: top-left sits under the search bar. Zoom lives in the button column.
    const map = L.map(container, { preferCanvas: true, zoomControl: false }).setView(
      [cameraLat, cameraLng],
      cameraZoom,
    );
    mapRef.current = map;
    pinRef.current = restoredPin;
    restoredPinRef.current = restoredPin;
    setPin(restoredPin);

    map.createPane("leadMapBase");
    const basePane = map.getPane("leadMapBase");
    if (basePane) {
      basePane.style.zIndex = "200";
    }

    map.createPane("leadClients");
    const clientsPane = map.getPane("leadClients");
    if (clientsPane) {
      clientsPane.style.zIndex = "400";
      clientsPane.style.pointerEvents = "none";
    }
    clientDotsRef.current = L.layerGroup().addTo(map);
    setMapEpoch((epoch) => epoch + 1);

    applyLeadMapBaseLayer();
    applyLeadMapThemeClass(container, resolvedTheme);
    setMapVisualReady(false);

    map.on("click", (e: { latlng: { lat: number; lng: number } }) => {
      const { lat, lng } = e.latlng;
      pinRef.current = { lat, lng };
      setPin({ lat, lng });
    });

    updateMapOverlays(pinLat, pinLng, radiusKm, false);

    const persistView = () => {
      const center = map.getCenter();
      const currentPin = pinRef.current;
      writeLeadMapView({
        lat: center.lat,
        lng: center.lng,
        zoom: map.getZoom(),
        pinLat: currentPin.lat,
        pinLng: currentPin.lng,
      });
    };
    map.on("moveend", persistView);

    const stopWatchingPaint = watchLeadMapFirstPaint(
      () => tileLayerRef.current,
      () => setMapVisualReady(true),
    );

    requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      stopWatchingPaint();
      map.off("moveend", persistView);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
      radiusRendererRef.current = null;
      clientDotsRef.current = null;
      markersByIdRef.current.clear();
    };
  }, [leafletReady, updateMapOverlays, applyLeadMapBaseLayer]); // eslint-disable-line react-hooks/exhaustive-deps

  // The flags below are derived from mapVisualReady; the effects only run the timers, and their
  // cleanup resets the flag so the delay starts over the next time.
  const showMapReload = mapReloadDue && !mapVisualReady;
  useEffect(() => {
    if (mapVisualReady) return;
    const reloadId = window.setTimeout(
      () => setMapReloadDue(true),
      MAP_RELOAD_BUTTON_DELAY_MS,
    );
    return () => {
      window.clearTimeout(reloadId);
      setMapReloadDue(false);
    };
  }, [mapVisualReady]);

  const clientDotsReady = mapVisualReady && (reduceMotion || clientDotsDelayDone);
  useEffect(() => {
    if (!mapVisualReady || reduceMotion) return;
    const revealId = window.setTimeout(
      () => setClientDotsDelayDone(true),
      CLIENT_DOTS_REVEAL_DELAY_MS,
    );
    return () => {
      window.clearTimeout(revealId);
      setClientDotsDelayDone(false);
    };
  }, [mapVisualReady, reduceMotion]);

  useEffect(() => {
    if (!pin || !mapRef.current) return;
    const restored = restoredPinRef.current;
    if (restored) {
      if (restored.lat === pin.lat && restored.lng === pin.lng) {
        restoredPinRef.current = null;
        updateMapOverlays(pin.lat, pin.lng, radiusKm, false);
      }
      return;
    }
    updateMapOverlays(pin.lat, pin.lng, radiusKm);
  }, [pin, radiusKm, updateMapOverlays]);

  // The pin plays its intro for 560 ms each time the map becomes ready.
  const pinIntro = mapVisualReady && !reduceMotion && !pinIntroDone;
  useEffect(() => {
    if (!mapVisualReady || reduceMotion) return;
    const introId = window.setTimeout(() => setPinIntroDone(true), 560);
    return () => {
      window.clearTimeout(introId);
      setPinIntroDone(false);
    };
  }, [mapVisualReady, reduceMotion]);

  useEffect(() => {
    if (!isLoading || reduceMotion || mapEpoch === 0) return;
    const L = window.L;
    const map = mapRef.current;
    const renderer = radiusRendererRef.current;
    if (!L || !map || !renderer) return;

    const { lat, lng } = pinRef.current;
    const radiusM = radiusKm * 1000;
    const rings = Array.from({ length: SEARCH_RADAR_RING_COUNT }, (_, index) =>
      L.circle([lat, lng], {
        radius: radiusM,
        renderer,
        className: `lead-map-search-ring lead-map-search-ring--${index}`,
        color: "#e07c3a",
        fillColor: "#f7945e",
        fillOpacity: 0.08,
        opacity: 1,
        weight: 2,
        interactive: false,
      }).addTo(map),
    );

    return () => {
      rings.forEach((ring) => ring.remove());
    };
  }, [isLoading, reduceMotion, radiusKm, pin, mapEpoch]);

  const categoryStats = useMemo(
    () => buildLeadCategoryStats(companyLeads),
    [companyLeads],
  );

  const mapPoints = useMemo(() => {
    const colorByCategory = new Map(
      categoryStats.categories.map((item) => [item.category, item.hex]),
    );
    const points: { id: string; lat: number; lng: number; color: string }[] =
      [];
    for (const lead of companyLeads) {
      const key = lead.category ?? UNCATEGORIZED_LEAD_CATEGORY;
      if (hiddenCategories.has(key)) continue;
      const coord = readLeadCoordinate(lead.lat, lead.lng);
      if (!coord) continue;
      points.push({
        id: lead.id,
        lat: coord.lat,
        lng: coord.lng,
        color: colorByCategory.get(key) ?? "#9e9e9e",
      });
    }
    return points;
  }, [companyLeads, categoryStats.categories, hiddenCategories]);

  useEffect(() => {
    if (!clientDotsReady) return;
    const L = window.L;
    const map = mapRef.current;
    const group = clientDotsRef.current;
    if (!L?.circleMarker || !map || !group || mapEpoch === 0) return;

    const markers = markersByIdRef.current;
    const radiusNow = () => clientDotRadius(map.getZoom());
    const visibleIds = new Set(mapPoints.map((point) => point.id));

    for (const [id, marker] of markers) {
      if (visibleIds.has(id)) continue;
      group.removeLayer(marker);
      markers.delete(id);
    }

    for (const point of mapPoints) {
      const marker = markers.get(point.id);
      if (!marker) continue;
      marker.setStyle({ fillColor: point.color, radius: radiusNow() });
    }

    const fresh = mapPoints.filter((point) => !markers.has(point.id));
    const paintSearch =
      paintIncomingRef.current && fresh.length > 0 && !reduceMotion;
    const paintIntro =
      !paintSearch &&
      !dotsIntroPlayedRef.current &&
      fresh.length > 0 &&
      !reduceMotion;

    const addPoint = (point: (typeof mapPoints)[number]) => {
      if (markers.has(point.id)) return;
      markers.set(
        point.id,
        L.circleMarker([point.lat, point.lng], {
          pane: "leadClients",
          radius: radiusNow(),
          weight: 1,
          color: "#ffffff",
          opacity: 0.85,
          fillColor: point.color,
          fillOpacity: 0.7,
          interactive: false,
        }).addTo(group),
      );
    };

    const onZoom = () => {
      const nextRadius = clientDotRadius(map.getZoom());
      for (const marker of markers.values()) marker.setRadius(nextRadius);
    };
    map.on("zoomend", onZoom);

    let cancelled = false;
    let raf = 0;

    if (!paintSearch && !paintIntro) {
      for (const point of fresh) addPoint(point);
      raiseLeadMapOverlays(markerRef.current, circleRef.current);
    } else {
      const ordered = sortPointsFromCenter(
        fresh,
        paintSearch ? pinRef.current : map.getCenter(),
      );
      const duration = paintSearch
        ? Math.min(
            SEARCH_DOTS_MAX_MS,
            Math.max(640, ordered.length * SEARCH_DOT_STAGGER_MS),
          )
        : CLIENT_DOTS_INTRO_MS;
      let cursor = 0;

      const step = (now: number, startedAt: number) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = paintSearch ? progress : 1 - (1 - progress) ** 3;
        const targetCount =
          progress >= 1
            ? ordered.length
            : Math.max(1, Math.ceil(ordered.length * eased));
        while (cursor < targetCount) {
          const point = ordered[cursor];
          cursor += 1;
          if (point) addPoint(point);
        }
        if (cursor < ordered.length) {
          raf = requestAnimationFrame((next) => step(next, startedAt));
          return;
        }
        raiseLeadMapOverlays(markerRef.current, circleRef.current);
      };

      raf = requestAnimationFrame((now) => {
        if (cancelled) return;
        if (paintSearch) paintIncomingRef.current = false;
        if (paintIntro || paintSearch) dotsIntroPlayedRef.current = true;
        step(now, now);
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      map.off("zoomend", onZoom);
    };
  }, [mapEpoch, mapPoints, clientDotsReady, reduceMotion]);

  const toggleMapCategory = useCallback((category: string) => {
    setHiddenCategories((current) => {
      const next = new Set(current);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }, []);

  const showAllMapCategories = useCallback(() => {
    setHiddenCategories(new Set());
  }, []);

  const hideAllMapCategories = useCallback(() => {
    setHiddenCategories(
      new Set(categoryStats.categories.map((item) => item.category)),
    );
  }, [categoryStats.categories]);

  useEffect(() => {
    if (!showAdvancedFilters) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        filtersPopoverRef.current &&
        !filtersPopoverRef.current.contains(event.target as Node)
      ) {
        setShowAdvancedFilters(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [showAdvancedFilters]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (showAdvancedFilters) {
        setShowAdvancedFilters(false);
        return;
      }
      if (hasSearched && !resultDismissed) {
        setResultDismissed(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showAdvancedFilters, hasSearched, resultDismissed]);

  const goToMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      sileo.error({ title: "Tu navegador no soporta geolocalización" });
      return;
    }
    setLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nextPin = { lat: latitude, lng: longitude };
        pinRef.current = nextPin;
        setPin(nextPin);
        mapRef.current?.setView([latitude, longitude], 8);
        setLocatingUser(false);
      },
      () => {
        sileo.error({
          title:
            "No se pudo obtener tu ubicación. Verifica los permisos del navegador.",
        });
        setLocatingUser(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  const centerOnMexicoCity = useCallback(() => {
    pinRef.current = DEFAULT_CENTER;
    setPin(DEFAULT_CENTER);
    mapRef.current?.setView(
      [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng],
      DEFAULT_ZOOM,
    );
  }, []);

  const radiusOptions =
    leadSource === "inegi" ? INEGI_RADIUS_OPTIONS_KM : RADIUS_OPTIONS_KM;
  const showRatingFilters = leadSource === "google";
  const categoryOptions =
    leadSource === "inegi" ? INEGI_CATEGORY_OPTIONS : GOOGLE_CATEGORY_OPTIONS;
  const filtersActive = showRatingFilters && (minRating > 0 || minReviews > 0);
  const widerRadiusKm = getWiderRadius(radiusKm, radiusOptions);
  const activeSearchLabel =
    searchMode === "custom"
      ? normalizeBusinessSearchTerm(customSearch)
      : leadSource === "inegi"
        ? (INEGI_DENUE_CATEGORIES.find((c) => c.id === category)?.label ??
          category)
        : (GOOGLE_PLACE_CATEGORIES.find((c) => c.value === category)?.label ??
          category);
  const showResultPanel =
    hasSearched &&
    !resultDismissed &&
    Boolean(stats || showZeroResultsHint || message);
  const secondarySearchStats = formatSecondarySearchStats(stats);
  // Mismo número que el aviso: lo que se agregó a la lista, no solo lo recién creado en Kadesh.
  const addedCount = stats?.synced ?? 0;

  const selectLeadSource = (next: LeadSyncSource) => {
    setLeadSource(next);
    setCategory("");
    setShowAdvancedFilters(false);
    if (
      next === "inegi" &&
      !(INEGI_RADIUS_OPTIONS_KM as readonly number[]).includes(radiusKm)
    ) {
      setRadiusKm(DEFAULT_RADIUS_KM);
    }
  };

  const runSync = async () => {
    setMessage(null);
    setStats(null);
    setShowZeroResultsHint(false);
    setResultDismissed(false);

    const rawSearchTerm =
      searchMode === "custom"
        ? normalizeBusinessSearchTerm(customSearch)
        : category;

    if (!rawSearchTerm) {
      sileo.error({
        title:
          searchMode === "category"
            ? "Selecciona una categoría"
            : "Escribe qué tipo de negocio buscas",
      });
      return;
    }
    if (searchMode === "custom" && !isBusinessSearchTermValid(rawSearchTerm)) {
      sileo.error({
        title: "Búsqueda no válida",
        description: `Escribe al menos ${CUSTOM_SEARCH_MIN_LENGTH} caracteres usando letras.`,
      });
      return;
    }

    const categoryForApi =
      leadSource === "inegi"
        ? searchMode === "custom"
          ? toInegiDenueKeyword(rawSearchTerm)
          : getInegiDenueKeyword(rawSearchTerm)
        : rawSearchTerm;

    const categoryLabel =
      searchMode === "custom"
        ? rawSearchTerm
        : leadSource === "inegi"
          ? (INEGI_DENUE_CATEGORIES.find((c) => c.id === category)?.label ??
            category)
          : (GOOGLE_PLACE_CATEGORIES.find((c) => c.value === category)?.label ??
            category);

    const fetchData = async () => {
      const result = await syncLeadsArea({
        source: leadSource,
        lat: pin.lat,
        lng: pin.lng,
        radiusKm,
        category: categoryForApi,
        maxResults: 60,
        ...(leadSource === "google"
          ? {
              minRating: minRating > 0 ? minRating : null,
              minReviews: minReviews > 0 ? minReviews : null,
            }
          : {}),
      });

      if (!result) {
        throw new Error(syncError?.message ?? "Error al sincronizar");
      }

      if (!result.success) {
        throw new Error(result.message ?? "Error al sincronizar");
      }

      const created = result.created ?? 0;
      const alreadyInDb = result.alreadyInDb ?? 0;
      const skipped = result.skippedLowRating ?? 0;
      const syncedLeadsCount = result.syncedLeadsCount ?? 0;

      setMessage({
        type: "ok",
        text: result.message ?? "Sincronización completada",
      });
      setStats({
        created,
        alreadyInDb,
        skippedLowRating: skipped,
        synced: syncedLeadsCount,
        source: leadSource,
      });
      setHasSearched(true);
      setShowZeroResultsHint(syncedLeadsCount === 0);

      if (syncedLeadsCount > 0) {
        paintIncomingRef.current = true;
        void refetchMapLeads();
        statsRef.current?.refetch();
      }

      void onLeadsSyncSuccess?.();

      return { syncedLeadsCount, categoryLabel };
    };

    sileo.promise(fetchData(), {
      loading: {
        title: `Buscando leads de ${categoryLabel.toLowerCase()} en la zona…`,
      },
      success: (data) => {
        const count = data.syncedLeadsCount;
        if (count === 0) {
          return { title: "No se encontraron leads nuevos en esta zona" };
        }
        const countText = count === 1 ? "1 lead" : `${count} leads`;
        return {
          title: `${countText} de ${data.categoryLabel} ${count === 1 ? "agregado" : "agregados"}`,
          description: `Se han agregado ${countText} de ${data.categoryLabel} a tu base de datos`,
        };
      },
      error: (err) => ({
        title: friendlyErrorText(err, "Error al sincronizar"),
      }),
    });
  };

  if (userLoading) {
    return (
      <div className="flex justify-center py-20" role="status">
        <span
          className="size-10 rounded-full border-2 border-dash-line-strong border-t-dash-ink motion-safe:animate-spin"
          aria-hidden
        />
        <span className="sr-only">Cargando</span>
      </div>
    );
  }

  if (!isAdminCompanyUser(user)) {
    return (
      <div className="space-y-6">
        <RoleAccessDeniedSection
          title="No tienes acceso a Obtener clientes"
          description="Esta herramienta está pensada para el equipo comercial. Como vendedor no puedes importar negocios desde el mapa."
          backHref={`${Routes.panel}?tab=clientes`}
          backLabel="Volver a Clientes"
        />
      </div>
    );
  }

  const stageVariant = inShell ? "shell" : "fullscreen";
  const searchStatChips = stats
    ? [
        stats.alreadyInDb > 0 && stats.created > 0
          ? { key: "created", text: `${stats.created} nuevos`, tone: TONE_TILE_CLASS.teal }
          : null,
        stats.alreadyInDb > 0
          ? {
              key: "already",
              text: `${stats.alreadyInDb} ya estaban en Kadesh`,
              tone: TONE_TILE_CLASS.gray,
            }
          : null,
        stats.source === "google" && stats.skippedLowRating > 0
          ? {
              key: "skipped",
              text: `${stats.skippedLowRating} omitidos por rating`,
              tone: TONE_TILE_CLASS.amber,
            }
          : null,
      ].filter((chip): chip is { key: string; text: string; tone: string } => chip != null)
    : [];

  return (
    <div className="space-y-5 sm:space-y-6">
      {inShell && (
        <header className="min-w-0">
          <div className="flex items-center gap-3 sm:gap-3.5">
            {/* Color layer: section tone and icon = the sidebar's (Extracción B2B = orange tint). */}
            <ToneIcon icon={ZapIcon} tone="orange" size="page" />
            <h2 className="font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink">
              Extracción B2B
            </h2>
          </div>
          <p className={cn(META_CLASS, "mt-2.5 text-[0.7rem]")}>
            {companyName ?? "Tu empresa"}
            {categoryStats.total > 0 ? (
              <>
                {" · "}
                <span className="tabular-nums">
                  {categoryStats.total.toLocaleString("es-MX")}
                </span>{" "}
                clientes obtenidos
              </>
            ) : null}
          </p>
        </header>
      )}

      <div
        ref={setMapStage}
        className={MAP_STAGE_CLASS[stageVariant]}
        aria-label="Búsqueda de leads en mapa"
      >
      <div className={MAP_CARD_CLASS[stageVariant]}>
        <div
          ref={mapContainerRef}
          className={`lead-exploration-map absolute inset-0 z-0 h-full w-full overflow-hidden ${inShell ? "rounded-[19px] " : ""}${
            themeMounted && isDarkMapTheme(resolvedTheme)
              ? "lead-exploration-map--night"
              : "lead-exploration-map--standard"
          } ${mapVisualReady ? "lead-exploration-map--ready" : ""} ${
            pinIntro ? "lead-exploration-map--pin-intro" : ""
          } ${isLoading && !reduceMotion ? "lead-exploration-map--searching" : ""}`}
          role="application"
          aria-busy={!mapVisualReady || isLoading}
          aria-label="Mapa interactivo. Los clientes obtenidos se ven como puntos de color. Haz clic para mover el punto de búsqueda."
        />
        <AnimatePresence>
          {!mapVisualReady && (
            <motion.div
              key="lead-map-loading"
              className={cn(
                "absolute inset-0 z-[1] flex items-center justify-center overflow-hidden bg-dash-surface-2",
                inShell && "rounded-[19px]",
              )}
              role="status"
              aria-live="polite"
              aria-busy="true"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 0.45, ease: MOTION_EASE }
              }
            >
              <div className="relative flex flex-col items-center gap-4 px-6 text-center">
                <div className="relative flex size-36 items-center justify-center" aria-hidden>
                  <span className="lead-map-loading-ring absolute size-32 rounded-full border-2 border-dashed border-dash-line-strong" />
                  <span className="lead-map-loading-ring lead-map-loading-ring--inner absolute size-[4.5rem] rounded-full border border-dashed border-dash-line-strong" />
                  <svg
                    className="lead-map-loading-pin relative"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 36 44"
                    width="36"
                    height="44"
                  >
                    <path
                      fill="#e07c3a"
                      stroke="#ffffff"
                      strokeWidth="2"
                      d="M18 2C10.82 2 5 7.82 5 15c0 9.75 13 25.5 13 25.5S31 24.75 31 15C31 7.82 25.18 2 18 2z"
                    />
                    <circle cx="18" cy="15" r="5.5" fill="#ffffff" />
                    <circle cx="18" cy="15" r="3" fill="#f7945e" />
                  </svg>
                </div>
                <p className={cn(META_CLASS, "text-[0.68rem]")}>Cargando mapa…</p>
                <AnimatePresence>
                  {showMapReload && (
                    <motion.button
                      type="button"
                      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0 }}
                      transition={motionTransition}
                      onClick={() => window.location.reload()}
                      className={cn(GHOST_PILL_CLASS, "h-11 px-5 text-sm")}
                    >
                      Recargar
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-2.5 pt-2.5 sm:px-4 sm:pt-4">
          <motion.div
            className="pointer-events-none relative isolate mx-auto w-full max-w-6xl"
            initial={reduceMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={motionTransition}
          >
            <div
              className="pointer-events-auto overflow-visible rounded-[18px] border border-dash-line bg-dash-surface p-2 shadow-dash"
              role="search"
              aria-busy={isLoading}
            >
              <div className="flex min-w-0 flex-col gap-2 overflow-visible xl:flex-row xl:items-center">
                <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
                  <div
                    className={SEGMENT_TRACK_CLASS}
                    role="group"
                    aria-label="Fuente de búsqueda"
                  >
                    {LEAD_SOURCE_TOGGLE.map((option) => {
                      const isActive = leadSource === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => selectLeadSource(option.id)}
                          disabled={isLoading}
                          aria-pressed={isActive}
                          className={`flex-1 pl-1.5 sm:flex-none ${segmentClass(isActive)}`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="lead-source-pill"
                              className={SEGMENT_PILL_CLASS}
                              transition={motionTransition}
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-2">
                            {/* Color layer: Google Maps = blue tint, INEGI = teal tint (as in Clientes). */}
                            <span
                              aria-hidden
                              className={cn(
                                "inline-grid size-[26px] place-items-center rounded-full",
                                option.id === "google"
                                  ? TONE_TILE_CLASS.blue
                                  : TONE_TILE_CLASS.teal,
                              )}
                            >
                              <option.Mark size={15} />
                            </span>
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className={SEGMENT_TRACK_CLASS}
                    role="group"
                    aria-label="Tipo de búsqueda"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode("category");
                        setCustomSearch("");
                      }}
                      disabled={isLoading}
                      aria-pressed={searchMode === "category"}
                      className={`flex-1 sm:flex-none ${segmentClass(searchMode === "category")}`}
                    >
                      {searchMode === "category" && (
                        <motion.span
                          layoutId="search-mode-pill"
                          className={SEGMENT_PILL_CLASS}
                          transition={motionTransition}
                        />
                      )}
                      <span className="relative z-10">Categoría</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode("custom");
                        setCategory("");
                      }}
                      disabled={isLoading}
                      aria-pressed={searchMode === "custom"}
                      className={`flex-1 sm:flex-none ${segmentClass(searchMode === "custom")}`}
                    >
                      {searchMode === "custom" && (
                        <motion.span
                          layoutId="search-mode-pill"
                          className={SEGMENT_PILL_CLASS}
                          transition={motionTransition}
                        />
                      )}
                      <span className="relative z-10">Búsqueda libre</span>
                    </button>
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative z-40 flex h-11 min-w-0 flex-1 items-center gap-2 overflow-visible rounded-full border border-dash-line-strong bg-dash-surface pl-3.5 pr-2 transition-colors duration-150 focus-within:border-dash-ink">
                  <HugeiconsIcon
                    icon={Search01Icon}
                    size={17}
                    className="shrink-0 text-dash-muted"
                    aria-hidden
                  />
                  {searchMode === "category" ? (
                    <Autocomplete
                      id="obtener-clientes-category"
                      label="Buscar categoría"
                      value={category}
                      options={categoryOptions}
                      onChange={() => {}}
                      onSelect={(option) => setCategory(option.id)}
                      placeholder="Buscar categoría..."
                      disabled={isLoading}
                      disableBrowserAutocomplete
                      className="min-w-0 flex-1 overflow-visible [&>label]:sr-only [&>label]:mb-0 [&_input]:border-0 [&_input]:bg-transparent [&_input]:px-0 [&_input]:py-2 [&_input]:pr-8 [&_input]:text-sm [&_input]:text-dash-ink [&_input]:shadow-none [&_input]:placeholder:text-dash-faint [&_input]:focus:ring-0 dark:[&_input]:bg-transparent"
                      dropdownClassName="!mt-2.5 -left-10 !w-[calc(100%+3rem)] !rounded-2xl !border-dash-line !bg-dash-surface p-1 !shadow-dash-lift [&>button]:rounded-xl [&>button]:!bg-transparent [&>button]:text-sm [&>button]:!text-dash-ink [&>button:hover]:!bg-dash-surface-2"
                    />
                  ) : (
                    <label className="flex min-w-0 flex-1 items-center gap-2">
                      <span className="sr-only">Búsqueda libre</span>
                      <input
                        type="text"
                        value={customSearch}
                        onChange={(e) =>
                          setCustomSearch(
                            sanitizeBusinessSearchTerm(e.target.value),
                          )
                        }
                        disabled={isLoading}
                        placeholder="Ej. Constructoras, Clínicas..."
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        name="kadesh-lead-free-search"
                        data-lpignore="true"
                        data-1p-ignore
                        data-form-type="other"
                        className="min-w-0 flex-1 border-0 bg-transparent text-sm text-dash-ink placeholder:text-dash-faint focus:outline-none focus:ring-0"
                        maxLength={CUSTOM_SEARCH_MAX_LENGTH}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void runSync();
                        }}
                      />
                    </label>
                  )}
                </div>

                <div className="flex items-center gap-2 sm:shrink-0">
                  <label className="sr-only" htmlFor="obtener-clientes-radius">
                    Radio de búsqueda
                  </label>
                  <div className="relative shrink-0">
                    <select
                      id="obtener-clientes-radius"
                      value={radiusKm}
                      onChange={(e) => setRadiusKm(Number(e.target.value))}
                      disabled={isLoading}
                      className={`h-11 cursor-pointer appearance-none rounded-full border border-dash-line-strong bg-dash-surface pl-3.5 pr-8 sm:pl-4 sm:pr-9 font-k-display text-sm font-semibold tracking-[-0.01em] text-dash-ink transition-colors duration-150 hover:border-dash-ink ${FOCUS_RING} disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      {radiusOptions.map((km) => (
                        <option key={km} value={km}>
                          A {km} km
                        </option>
                      ))}
                    </select>
                    <HugeiconsIcon
                      icon={ArrowDown01Icon}
                      size={16}
                      className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-dash-muted sm:right-3"
                      aria-hidden
                    />
                  </div>

                  {showRatingFilters && (
                    <div ref={filtersPopoverRef} className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowAdvancedFilters((v) => !v)}
                        className={cn(
                          "relative flex size-11 cursor-pointer items-center justify-center rounded-full border transition-colors duration-150",
                          FOCUS_RING,
                          filtersActive
                            ? "border-dash-ink bg-dash-ink text-dash-on-ink"
                            : "border-dash-line-strong bg-dash-surface text-dash-ink hover:border-dash-ink",
                        )}
                        aria-expanded={showAdvancedFilters}
                        aria-controls="obtener-clientes-advanced-filters"
                        aria-label={
                          filtersActive
                            ? "Filtros de calificación, hay filtros activos"
                            : "Filtros de calificación"
                        }
                      >
                        <HugeiconsIcon
                          icon={FilterHorizontalIcon}
                          size={19}
                          aria-hidden
                        />
                      </button>

                      <AnimatePresence>
                        {showAdvancedFilters && (
                          <motion.div
                            id="obtener-clientes-advanced-filters"
                            initial={
                              reduceMotion ? false : { opacity: 0, y: -8 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={motionTransition}
                            className="absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-2.5rem)] rounded-[20px] border border-dash-line bg-dash-surface p-4 shadow-dash-lift"
                          >
                            <h3 className={cn(META_CLASS, "mb-4 flex items-center gap-2")}>
                              <ToneIcon icon={StarIcon} tone="amber" size="card" />
                              Calificación y reseñas
                            </h3>

                            <div className="space-y-4">
                              <div>
                                <div className="mb-2 flex items-center justify-between gap-2">
                                  <label
                                    htmlFor="obtener-clientes-min-rating"
                                    className="text-sm font-semibold text-dash-ink"
                                  >
                                    Calificación mínima
                                  </label>
                                  <span
                                    className={cn(
                                      "font-k-mono text-xs font-medium tabular-nums",
                                      minRating > 0 ? "text-tint-amber-fg" : "text-dash-muted",
                                    )}
                                  >
                                    {minRating > 0
                                      ? `${minRating}+`
                                      : "Sin filtro"}
                                  </span>
                                </div>
                                <input
                                  id="obtener-clientes-min-rating"
                                  type="range"
                                  min={0}
                                  max={5}
                                  step={1}
                                  value={minRating}
                                  onChange={(e) =>
                                    setMinRating(Number(e.target.value))
                                  }
                                  disabled={isLoading}
                                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-dash-surface-3 accent-[var(--dash-ink)]"
                                />
                                <div className="mt-2 flex gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => {
                                    const isActive = star <= minRating;
                                    return (
                                      <button
                                        key={star}
                                        type="button"
                                        onClick={() =>
                                          setMinRating(
                                            star <= minRating && minRating === 1
                                              ? 0
                                              : star,
                                          )
                                        }
                                        disabled={isLoading}
                                        aria-pressed={isActive}
                                        aria-label={`Mínimo ${star} estrellas`}
                                        className={`inline-flex size-11 cursor-pointer items-center justify-center rounded-xl transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING} ${
                                          isActive
                                            ? TONE_TILE_CLASS.amber
                                            : "border border-dash-line bg-transparent text-dash-muted hover:bg-dash-hover"
                                        }`}
                                      >
                                        <HugeiconsIcon
                                          icon={StarIcon}
                                          size={16}
                                          aria-hidden
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div>
                                <label
                                  htmlFor="obtener-clientes-min-reviews"
                                  className="mb-2 block text-sm font-semibold text-dash-ink"
                                >
                                  Mínimo de reseñas
                                </label>
                                <input
                                  id="obtener-clientes-min-reviews"
                                  type="number"
                                  min={0}
                                  step={1}
                                  value={minReviews}
                                  onChange={(e) =>
                                    setMinReviews(Number(e.target.value) || 0)
                                  }
                                  disabled={isLoading}
                                  placeholder="Ej. 10, 50, 100"
                                  className={FIELD_CLASS}
                                />
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => void runSync()}
                    disabled={isLoading}
                    data-tour="extraccion-buscar-leads"
                    className={cn(
                      ACCENT_PILL_CLASS,
                      "h-11 min-w-0 flex-1 justify-between gap-2 pr-1 pl-4 text-[0.9rem] disabled:!opacity-80 sm:flex-none sm:gap-2.5 sm:pl-[18px] sm:text-[0.95rem]",
                    )}
                  >
                    <span className="whitespace-nowrap">
                      {isLoading ? "Buscando…" : "Buscar leads"}
                    </span>
                    <span className={ACCENT_PILL_DOT_CLASS}>
                      <motion.span
                        animate={
                          isLoading && !reduceMotion
                            ? { rotate: 360 }
                            : { rotate: 0 }
                        }
                        transition={
                          isLoading && !reduceMotion
                            ? { duration: 0.9, repeat: Infinity, ease: "linear" }
                            : { duration: 0 }
                        }
                        className="inline-flex"
                      >
                        <HugeiconsIcon
                          icon={Radar01Icon}
                          size={16}
                          strokeWidth={2}
                          aria-hidden
                        />
                      </motion.span>
                    </span>
                  </button>
                </div>
                </div>
              </div>
            </div>

            <p className="pointer-events-none mx-auto mt-2 w-fit max-w-full rounded-2xl border border-dash-line bg-dash-surface px-3 py-1.5 text-center text-xs font-medium text-dash-soft shadow-dash sm:rounded-full">
              {leadSource === "inegi"
                ? "Haz clic en el mapa para mover el centro. En INEGI el radio es 2 o 5 km; no hay calificación ni reseñas."
                : "Haz clic en el mapa para mover el centro de búsqueda."}
            </p>

            {/* Result notice: left, right under the search island, so it never covers the
                category panel (bottom left), the map tools (right) or the chat (bottom right). */}
            <AnimatePresence>
              {showResultPanel && (
                <motion.div
                  key="lead-search-result"
                  className="pointer-events-auto mt-2 max-h-[50vh] w-[min(22rem,calc(100%-3.5rem))] overflow-y-auto"
                  initial={reduceMotion ? false : { opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
                  transition={motionTransition}
                  role="status"
                  aria-live="polite"
                >
                  <div className="rounded-[20px] border border-dash-line bg-dash-surface p-4 shadow-dash-lift">
                    <div className="flex items-start gap-3">
                      {/* Color layer: leads added = green (done), nothing new = amber (try again). */}
                      <span
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-[13px]",
                          showZeroResultsHint || addedCount === 0
                            ? TONE_TILE_CLASS.amber
                            : TONE_TILE_CLASS.green,
                        )}
                      >
                        <HugeiconsIcon
                          icon={
                            showZeroResultsHint
                              ? Location01Icon
                              : CheckmarkCircle02Icon
                          }
                          size={20}
                          strokeWidth={1.8}
                          aria-hidden
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="pt-0.5 font-k-display text-[0.98rem] leading-snug font-bold tracking-[-0.015em] text-dash-ink">
                            {showZeroResultsHint
                              ? "No se encontraron negocios nuevos en esta zona"
                              : addedCount > 0
                                ? `${addedCount === 1 ? "1 lead" : `${addedCount} leads`} de ${activeSearchLabel} ${addedCount === 1 ? "agregado" : "agregados"}`
                                : "No hay leads nuevos en esta búsqueda"}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setResultDismissed(true)}
                            className={`-mt-2 -mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-dash-muted transition-colors duration-150 hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING}`}
                            aria-label="Cerrar resultado"
                          >
                            <HugeiconsIcon
                              icon={Cancel01Icon}
                              size={18}
                              aria-hidden
                            />
                          </button>
                        </div>

                        {secondarySearchStats && !showZeroResultsHint && (
                          <p className="mt-2 flex flex-wrap gap-1.5">
                            <span className="sr-only">{secondarySearchStats}</span>
                            {searchStatChips.map((chip) => (
                              <span
                                key={chip.key}
                                aria-hidden
                                className={cn(STAT_CHIP_CLASS, chip.tone)}
                              >
                                {chip.text}
                              </span>
                            ))}
                          </p>
                        )}

                        {showZeroResultsHint && (
                          <p className="mt-1 text-sm text-dash-soft">
                            Prueba otro giro o haz clic en otra zona del mapa.
                          </p>
                        )}

                        {(showZeroResultsHint &&
                          (widerRadiusKm != null || filtersActive)) ||
                        addedCount > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {showZeroResultsHint && widerRadiusKm != null && (
                              <button
                                type="button"
                                onClick={() => setRadiusKm(widerRadiusKm)}
                                className={cn(GHOST_PILL_CLASS, "h-10 px-4 text-sm")}
                              >
                                Ampliar a {widerRadiusKm} km
                              </button>
                            )}
                            {showZeroResultsHint && filtersActive && (
                              <button
                                type="button"
                                onClick={() => {
                                  setMinRating(0);
                                  setMinReviews(0);
                                }}
                                className={cn(GHOST_PILL_CLASS, "h-10 px-4 text-sm")}
                              >
                                Quitar filtros
                              </button>
                            )}
                            {addedCount > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(`${Routes.panel}?tab=clientes`)
                                }
                                className={cn(GHOST_PILL_CLASS, "h-10 px-4 text-sm")}
                              >
                                <HugeiconsIcon
                                  icon={MentoringIcon}
                                  size={16}
                                  aria-hidden
                                />
                                Ver en Clientes
                              </button>
                            )}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <motion.div
          className="absolute bottom-28 right-3 z-20 flex flex-col items-center gap-2 sm:bottom-auto sm:right-4 sm:top-1/2 sm:-translate-y-1/2"
          initial={reduceMotion ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...motionTransition, delay: reduceMotion ? 0 : 0.08 }}
        >
          <div className="flex flex-col overflow-hidden rounded-full border border-dash-line bg-dash-surface shadow-dash">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              disabled={!leafletReady}
              className={`flex size-11 cursor-pointer items-center justify-center text-dash-ink transition-colors duration-150 hover:bg-dash-surface-2 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
              title="Acercar"
              aria-label="Acercar"
            >
              <HugeiconsIcon icon={PlusSignIcon} size={19} aria-hidden />
            </button>
            <span className="mx-2.5 h-px bg-dash-line" aria-hidden />
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              disabled={!leafletReady}
              className={`flex size-11 cursor-pointer items-center justify-center text-dash-ink transition-colors duration-150 hover:bg-dash-surface-2 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
              title="Alejar"
              aria-label="Alejar"
            >
              <HugeiconsIcon icon={MinusSignIcon} size={19} aria-hidden />
            </button>
          </div>
          <button
            type="button"
            onClick={goToMyLocation}
            disabled={locatingUser || !leafletReady}
            className={MAP_FAB_CLASS}
            title="Centrar en mi ubicación"
            aria-label="Centrar en mi ubicación"
          >
            <HugeiconsIcon
              icon={CenterFocusIcon}
              size={20}
              className={
                locatingUser
                  ? "text-tint-blue-fg motion-safe:animate-pulse"
                  : undefined
              }
              aria-hidden
            />
          </button>
          <button
            type="button"
            onClick={centerOnMexicoCity}
            disabled={!leafletReady}
            className={cn(MAP_FAB_CLASS, "font-k-mono text-[0.62rem] font-semibold tracking-[0.04em]")}
            title="Centrar en Ciudad de México"
            aria-label="Centrar en Ciudad de México"
          >
            CDMX
          </button>
        </motion.div>

        <LeadMapCategoryPanel
          categories={categoryStats.categories}
          hiddenCategories={hiddenCategories}
          onToggle={toggleMapCategory}
          onShowAll={showAllMapCategories}
          onHideAll={hideAllMapCategories}
        />

      </div>
      </div>

      <LeadsStatsCards
        ref={statsRef}
        lastSearch={stats && hasSearched ? stats : null}
      />
    </div>
  );
}
