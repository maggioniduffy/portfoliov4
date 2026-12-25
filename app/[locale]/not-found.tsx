import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("common");
  return (
    <main className="page min-h-screen content-center bg-bg" data-theme="geo">
      <div className="wrap">
        <h1 className="mb-6 text-5xl tracking-tight">{t("notFoundTitle")}</h1>
        <Link className="pill solid" href="/">
          {t("notFoundCta")}
        </Link>
      </div>
    </main>
  );
}
