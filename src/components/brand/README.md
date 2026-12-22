# Brand v2 (`kadesh/components/brand`)

Componentes reutilizables del sistema de marca v2 (ver `DESIGN.md` en la raíz). Los usa la home de Negocios y los adoptarán, paso a paso, `/servicios`, `/precios`, el panel y los otros productos (Pet, Food, POS).

## Cómo se usa

1. Envuelve la página en `BrandScope` con su producto: pone la clase `brand-v2` (lienzo, fuente del cuerpo, selección y foco) y `data-product`, del que sale el acento.
2. Arma cada bloque con `Section` + `SectionHeading` y las piezas de abajo.
3. Usa los colores con el prefijo `k-` (`bg-k-canvas`, `text-k-ink`, `bg-k-accent`…). Ya cambian con el tema: no repitas `dark:`.

```tsx
<BrandScope product="negocios">
  <BrandNavigation />
  <main>
    <Section id="precios">
      <SectionHeading title={<>Planes desde $399. Empieza <Accent>gratis.</Accent></>} question="¿Cuánto cuesta?" lead="…" />
      …
    </Section>
  </main>
</BrandScope>
```

## Piezas

| Componente | Para qué | Notas |
|---|---|---|
| `BrandScope` | Raíz de una página v2 | `product`: `negocios`, `pet`, `food`, `pos` (POS usa el naranja hasta tener color). |
| `PillButton` | Botón píldora partido | Una `accent` por vista. La secundaria va en `ghost` con `arrow={false}`. Sobre fondo oscuro: `light` o `ghost-on-dark`. |
| `Section`, `Container`, `SectionHeading` | Ritmo, ancho y H2 | `question` abre el párrafo en negritas (para buscadores y motores de IA). No pongas etiquetas encima del título. |
| `Accent` | La palabra serif del título | Una por sección como máximo. `onDark` sobre bandas oscuras. |
| `MonoMeta` | Línea de datos en monoespaciada | Solo datos y especificaciones. |
| `MediaStage`, `DeviceFrame`, `DataChip` | Producto en escena | Solo capturas reales. Máximo tres fichas; cada una debe ser cierta para la captura. |
| `BigStat` | Una cifra grande | Una por bloque. `tone`: `default`, `onDark`, `onInk`. |
| `ChipGroup` | Chips con selección en tinta | `mode="tabs"` con `chipPanelProps(idPrefix, id)` en el panel, o `mode="radio"` para elegir un valor. Teclado: flechas, Inicio, Fin. |
| `BentoGrid`, `BentoTile` | Composición bento | Seis columnas desde `md`; el tamaño de cada tile va en `className` (`md:col-span-4 md:row-span-2`). |
| `FaqAccordion` | Preguntas frecuentes | Respuestas en el HTML aunque estén cerradas; deben coincidir con el JSON-LD. |

`BrandNavigation` vive en `kadesh/components/layout` (usa sesión, tema y campana).

## Decisiones

- **Sin `dark:` en los componentes:** los tokens `--k-*` cambian con `.dark`, así un componente sirve en los dos temas y en los cuatro productos.
- **El relleno de acento lleva texto de tinta,** no blanco: blanco sobre `#f7945e` no pasa AA.
- **`accent-deep`** existe porque las fichas de datos son blancas en los dos temas: el `accent-strong` del modo oscuro (claro) no se leería encima.
- **Estilos base en `@layer base`:** las reglas de `.brand-v2` (selección, foco, hover de enlaces) van en la capa base para que las utilidades de Tailwind sigan ganando.
- **Un solo movimiento de autor por página.** Los componentes no traen animaciones de entrada; la página decide su momento (en la home, `k-chip-in`).
