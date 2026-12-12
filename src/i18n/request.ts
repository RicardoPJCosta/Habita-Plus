import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import ptMessages from "../../messages/pt.json";
import enMessages from "../../messages/en.json";
import frMessages from "../../messages/fr.json";

const SUPPORTED_LOCALES = ["pt", "en", "fr"];
const MESSAGES: Record<string, typeof ptMessages> = {
  pt: ptMessages,
  en: enMessages,
  fr: frMessages,
};

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const raw = cookieStore.get("locale")?.value ?? "pt";
  const locale = SUPPORTED_LOCALES.includes(raw) ? raw : "pt";

  return {
    locale,
    messages: MESSAGES[locale],
  };
});
