"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, Laptop } from "lucide-react";

const themes = [
  { name: "light", icon: Sun },
  { name: "system", icon: Laptop },
  { name: "dark", icon: Moon },
];

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const currentTheme = theme || "system";
  const currentIndex = themes.findIndex((t) => t.name === currentTheme);

  return (
    <div className="relative flex h-[1lh] w-24 items-center justify-center border border-zinc-200 dark:border-zinc-800">
      <div
        className="absolute left-0 h-[calc(1lh-4px)] w-[calc(33.33%)] border border-zinc-200 dark:border-zinc-800 transition-transform"
        style={{ transform: `translateX(${currentIndex * 100}%)` }}
      />
      {themes.map(({ name, icon: Icon }) => (
        <button
          key={name}
          className={`relative z-10 flex h-[calc(1lh-4px)] w-1/3 items-center justify-center rounded-full text-sm transition-colors ${
            currentTheme === name
              ? "text-zinc-900 dark:text-zinc-100"
              : "text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
          }`}
          onClick={() => setTheme(name)}
          aria-label={`Switch to ${name} theme`}
        >
          <Icon className="h-4 w-4" />
          <span className="sr-only">{name} mode</span>
        </button>
      ))}
    </div>
  );
}
