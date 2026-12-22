# Conócenos (`kadesh/components/about`)

`ConocenosPage` arma `/conocenos`: manifiesto, el problema, la historia (de Kadesh Pet al Radar de Prospección), visión y valores, y la invitación a la prueba. Metadatos en `src/app/conocenos/layout.tsx`; el JSON-LD `AboutPage` va dentro del componente.

## Diseño (brand v2, 2026-12-21)

Migrada al sistema v2 (`DESIGN.md`, `kadesh/components/brand`) para que se vea igual que la home:

- **Server Component.** Se quitaron los fundidos de framer-motion de cada sección (regla: nada de animaciones idénticas por sección); la página ya no carga JS propio.
- **Sin etiquetas encima de los títulos.** «El manifiesto KADESH», «El caos que terminamos», «Detrás del código» y «Visión y valores» eran kickers; se quitaron. El título y el párrafo dicen lo mismo.
- **Hero de texto** (H1 a la izquierda, párrafo a la derecha) y una línea en monoespaciada con lo que incluye el ecosistema.
- **Problema en filas** (título y descripción con divisores), no en tres tarjetas iguales con ícono.
- **Valores en bento:** «Transparencia total» en `surface`, «Tarifa justa» en tinta, «Compromiso dual» en `tile` y «Lo que creemos» como tile ancho.
- **Cierre** en la banda oscura con `PillButton` `light` (prueba) y `ghost-on-dark` (precios).

## Imágenes

Solo capturas reales de `HOME_SHOTS` (`kadesh/components/home/images`): la tabla de clientes del CRM en «Un ecosistema, no un parche más» y la pantalla de extracción con el radio en la historia del motor de geolocalización. Antes usaba `public/images/sections/product.png` y `geo-search.png`; esta última es una persona generada con IA frente a una pantalla, que el sistema v2 prohíbe.
