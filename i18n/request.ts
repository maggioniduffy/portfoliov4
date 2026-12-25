import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const wanted = locale ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, wanted)) notFound();
  return { locale: wanted, messages: (await import(`../messages/${wanted}.json`)).default };
});
