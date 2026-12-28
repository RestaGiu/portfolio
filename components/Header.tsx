"use client";

import Link from "next/link";
import { contact } from "@/content/site";
import { ArrowUpRight } from "./Icons";
import { locales, type Locale } from "@/content/i18n";
import { useLocale } from "./LocaleProvider";

const languageNames: Record<Locale, string> = { en: "English", it: "Italiano", pt: "Português" };

/** `homeHref` is set outside the home page, so section links lead back to it. */
export function Header({ homeHref = "" }: { homeHref?: string }) {
  const { locale, setLocale, content } = useLocale();
  const { ui } = content;
  const linkedin = contact.linkedin || "#contact";
  const SectionLink = homeHref ? Link : "a";
  return (
    <header className="site-header">
      <SectionLink href={`${homeHref}#main`} className="brand" aria-label={ui.backToTop}><span className="brand-mark"><img src="/icon.png" alt="" aria-hidden="true" /></span><span className="brand-name">Resta Giuliano</span></SectionLink>
      <nav aria-label={ui.primaryNavigation}>
        <SectionLink href={`${homeHref}#about`}>{ui.about}</SectionLink><SectionLink href={`${homeHref}#projects`}>{ui.projects}</SectionLink>
        <a href={linkedin} {...(contact.linkedin ? { target: "_blank", rel: "noreferrer" } : {})}>LinkedIn <ArrowUpRight size={13} /></a>
        <a href="#contact">{ui.contact}</a>
        <div className="language-switcher" role="group" aria-label={ui.language}>
          {locales.map((item) => <button key={item} type="button" aria-label={languageNames[item]} aria-pressed={locale === item} onClick={() => setLocale(item)}>{item}</button>)}
        </div>
      </nav>
    </header>
  );
}
