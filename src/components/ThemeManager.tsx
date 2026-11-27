import React, { useEffect } from "react";
import { useStore } from "../store/StoreContext";

export const ThemeManager: React.FC = () => {
  const { theme } = useStore();

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", theme.primary);
    root.style.setProperty("--color-primary-hover", theme.primaryHover);
    root.style.setProperty("--color-on-primary", theme.onPrimary);
    root.style.setProperty("--color-bg", theme.bg);
    root.style.setProperty("--color-surface", theme.surface);
    root.style.setProperty("--color-card", theme.card);
    root.style.setProperty("--color-border", theme.border);
    root.style.setProperty("--color-text", theme.text);
    root.style.setProperty("--color-text-muted", theme.textMuted);

    root.style.setProperty("--prylo-primary", theme.primary);
    root.style.setProperty("--prylo-primary-hover", theme.primaryHover);
    root.style.setProperty("--prylo-on-primary", theme.onPrimary);
    root.style.setProperty("--prylo-bg", theme.bg);
    root.style.setProperty("--prylo-surface", theme.surface);
    root.style.setProperty("--prylo-card", theme.card);
    root.style.setProperty("--prylo-border", theme.border);
    root.style.setProperty("--prylo-text", theme.text);
    root.style.setProperty("--prylo-text-muted", theme.textMuted);
  }, [theme]);

  return null;
};
