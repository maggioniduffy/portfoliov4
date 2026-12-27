import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { SOFTWARE_PROJECTS as P } from "@/content/projects";

const PHONE = "(max-width: 900px) 1px, 17vw";
const COVER = "(max-width: 900px) 1px, 45vw";

/** Project images beside the cards on wide screens. The active section decides which one shows. */
export function Stage() {
  const locale = useLocale(), t = useTranslations("software.shots");
  const { kkFilters, kkMap, kkSpot } = P.kkapp.images;
  return (
    <div className="stage">
      <a className="kkapp" href={P.kkapp.href[locale]} aria-label={t("kkapp")}>
        {[kkFilters, kkSpot, kkMap].map((image) => (
          <span key={image.src} className="phone">
            <Image src={image} alt="" sizes={PHONE} />
          </span>
        ))}
      </a>
      {(["thingteca", "colchoncito", "vivac"] as const).map((id) => (
        <a key={id} className={id} href={P[id].href[locale]} aria-label={t(id)}>
          <span className="cover">
            <Image src={P[id].image[locale]} alt="" sizes={COVER} />
          </span>
        </a>
      ))}
    </div>
  );
}
