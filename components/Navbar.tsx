"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

const sections = [
  { id: "top", label: "~/" },
  { id: "experience", label: "work" },
  { id: "work", label: "projects" },
  { id: "techstack", label: "stack" },
  { id: "flow", label: "flow" },
  { id: "writing", label: "blog" },
  { id: "notes", label: "notes" },
  { id: "contact", label: "contact" },
];
  

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const isWriting = pathname === "/writing" || pathname.startsWith("/writing/");

  const [homeActive, setHomeActive] = useState("top");
  const [contactVisible, setContactVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const active = isHome
    ? homeActive
    : contactVisible
      ? "contact"
      : isWriting
        ? "writing"
        : "top";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      if (isHome && window.scrollY < 80) setHomeActive("top");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.target.id === "contact") {
            setContactVisible(e.isIntersecting);
          }
          if (isHome && e.isIntersecting) {
            setHomeActive(e.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );

    const targets = isHome ? sections.map((s) => s.id) : ["contact"];
    targets.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [isHome, pathname]);

  function go(id: string) {
  if (isHome) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setHomeActive(id);
      return;
    }
  }

  if (id === "contact") {
    const el = document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
  }

  if (id === "writing") {
    router.push("/writing");
  } else if (id === "top") {
    router.push("/");
  } else {
    router.push(`/#${id}`);
  }
}

  function handleBrandClick() {
    if (isHome) {
      const el = document.getElementById("top");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors ${
        scrolled
          ? "border-b border-border bg-bg/80 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-6 py-3">
        {/* Brand */}
        <button
          onClick={handleBrandClick}
          className="group flex items-center gap-2 text-xs"
          aria-label="Go to top / home"
        >
          <span className="text-accent">$</span>
          <span className="text-fg/80 group-hover:text-fg">sanjit</span>
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="inline-block h-3 w-[6px] bg-accent"
          />
        </button>

        {/* Section links */}
        <ul className="flex items-center gap-1 rounded-full border border-border bg-panel/70 p-1 backdrop-blur-sm">
          {sections.map((s) => {
            const isActive = active === s.id;
            return (
              <li key={s.id}>
                <button
                  onClick={() => go(s.id)}
                  className={`relative rounded-full px-3 py-1.5 text-[11px] transition-colors ${
                    isActive ? "text-[#0a0b0d]" : "text-muted hover:text-fg"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-accent"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                    />
                  )}
                  <span className="relative z-10">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Theme toggle */}
        <ThemeToggle />
      </nav>
    </header>
  );
}
