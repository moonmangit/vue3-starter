import { useI18n } from "vue-i18n";
import type { Locale } from "@/types";

const LOCALE_KEY = "app-locale";

export function useLocale() {
  const { locale } = useI18n();

  const saved = localStorage.getItem(LOCALE_KEY) as Locale | null;
  if (saved) locale.value = saved;

  function setLocale(lang: Locale) {
    locale.value = lang;
    localStorage.setItem(LOCALE_KEY, lang);
  }

  return { locale, setLocale };
}
