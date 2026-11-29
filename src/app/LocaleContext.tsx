import { createContext, useContext } from "react";
import { getPack, type Locale } from "../content/locales";
export const LocaleContext = createContext<Locale>("en-IN");
export function useContent() {
  const locale = useContext(LocaleContext);
  return { ...getPack(locale), locale };
}
