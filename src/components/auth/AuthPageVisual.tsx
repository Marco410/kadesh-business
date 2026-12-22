import { Location01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { DataChip, DeviceFrame, MediaStage } from "kadesh/components/brand";
import { HOME_SHOTS } from "kadesh/components/home/images";

/**
 * Product on stage next to the auth forms (desktop only): the real extraction screenshot in a
 * laptop frame with two data chips that are true of it (DESIGN.md → MediaStage). Same capture
 * and chips as the home hero, so signing up continues what the visitor just saw.
 */
export default function AuthPageVisual() {
  const shot = HOME_SHOTS.extraction;
  return (
    <MediaStage padding="flush" className="flex h-full flex-col justify-center px-10 py-14 xl:px-14">
      <div className="max-w-[30rem]">
        <p className="font-k-display text-[1.9rem] font-bold leading-[1.05] tracking-[-0.03em] text-white text-balance">
          Leads B2B desde Google Maps
        </p>
        <p className="mt-3 text-base leading-relaxed text-white/70 text-pretty">
          Elige ubicación, categoría y radio. Los datos se sincronizan con tu CRM.
        </p>
      </div>

      <div className="relative mt-10 pb-8 pt-8">
        <DeviceFrame
          variant="laptop"
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes="(min-width: 1440px) 40rem, 45vw"
        />
        <DataChip
          icon={Tick02Icon}
          iconTone="ink"
          value="18 leads nuevos"
          label="Restaurantes en Morelia"
          className="k-chip-in absolute -left-3 top-0"
        />
        <DataChip
          icon={Location01Icon}
          value="Radio de 2 km"
          label="Tú eliges el punto en el mapa"
          className="k-chip-in absolute -right-3 bottom-0 [--k-chip-delay:160ms]"
        />
      </div>
    </MediaStage>
  );
}
