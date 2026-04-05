import { useI18n } from "vue-i18n";
import type { Locale } from "@/types";

const LOCALE_KEY = "app-locale";
const _savedLocale = localStorage.getItem(LOCALE_KEY) as Locale | null;

export function useLocale() {
  const { locale } = useI18n();

  if (_savedLocale) locale.value = _savedLocale;

  function setLocale(lang: Locale) {
    locale.value = lang;
    localStorage.setItem(LOCALE_KEY, lang);
  }

  return { locale, setLocale };
}
