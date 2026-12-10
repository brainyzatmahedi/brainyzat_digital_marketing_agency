"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ctaLabel, navItems, shellCopy } from "@/content/site";
import { Button } from "./ui/Button";
import { Container } from "./ui/Container";
import { Wordmark } from "./Wordmark";

export function Header({ logo }: { logo: string | null }) {
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (desktop.matches) menu.current?.close();
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      window.removeEventListener("scroll", update);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, []);

  function trapMenuFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls =
      event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
    const first = controls.item(0);
    const last = controls.item(controls.length - 1);

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function closeMenu() {
    menu.current?.close();
  }

  return (
    <header className={scrolled ? "site-header glass" : "site-header"}>
      <Container className="header-row">
        <Wordmark logo={logo} preload />
        <nav className="desktop-nav" aria-label={shellCopy.navigationLabel}>
          {navItems.map(({ label, href }) => (
            <Link key={label} href={href}>
              {label}
            </Link>
          ))}
          <Link className="button button--primary" href="/contact">
            {ctaLabel}
          </Link>
        </nav>
        <Button
          className="menu-toggle"
          variant="ghost"
          aria-haspopup="dialog"
          aria-controls="mobile-menu"
          onClick={() => menu.current?.showModal()}
        >
          {shellCopy.menu}
        </Button>
      </Container>
      <dialog
        id="mobile-menu"
        className="mobile-menu glass"
        ref={menu}
        onKeyDown={trapMenuFocus}
        data-lenis-prevent
        aria-labelledby="menu-title"
      >
        <div className="menu-heading">
          <h2 id="menu-title">{shellCopy.navigation}</h2>
          <Button variant="ghost" onClick={closeMenu}>
            {shellCopy.close}
          </Button>
        </div>
        <nav aria-label={shellCopy.navigationLabel}>
          {navItems.map(({ label, href }) => (
            <Link key={label} href={href} onClick={closeMenu}>
              {label}
            </Link>
          ))}
          <Link
            className="button button--primary"
            href="/contact"
            onClick={closeMenu}
          >
            {ctaLabel}
          </Link>
        </nav>
      </dialog>
    </header>
  );
}
