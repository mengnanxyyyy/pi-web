"use client";

import { useCallback, useEffect, useState } from "react";

/** 显示设置：字体缩放系数 + markdown 字体族，存 localStorage 并写 CSS 变量。 */

const SCALE_KEY = "pi-font-scale";
const FAMILY_KEY = "pi-md-font-family";
const AUTO_SCALE = 1;
/** 缩放范围 60% – 160%，步进 1%（滑块上 step=0.01） */
export const SCALE_MIN = 0.6;
export const SCALE_MAX = 1.6;

export type MarkdownFont = "default" | "wenkai" | "mono";

export const MARKDOWN_FONTS: Record<MarkdownFont, string> = {
  default: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  wenkai: "'LXGW WenKai Screen', 'LXGW WenKai', 'Kaiti SC', 'STKaiti', 'KaiTi', 'Microsoft YaHei', system-ui, sans-serif",
  mono: "var(--font-mono)",
};

function readNumber(key: string, fallback: number): number {
  if (typeof localStorage === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const n = Number(raw);
    return Number.isFinite(n) && n >= SCALE_MIN && n <= SCALE_MAX ? n : fallback;
  } catch {
    return fallback;
  }
}

function readFont(): MarkdownFont {
  if (typeof localStorage === "undefined") return "default";
  try {
    const raw = localStorage.getItem(FAMILY_KEY);
    return raw === "wenkai" || raw === "mono" ? raw : "default";
  } catch {
    return "default";
  }
}

export function useDisplaySettings() {
  const [scale, setScale] = useState<number>(() => readNumber(SCALE_KEY, AUTO_SCALE));
  const [font, setFont] = useState<MarkdownFont>(() => readFont());

  // 写 CSS 变量：--font-scale 叠在分辨率自适应 clamp 之上，--md-font-family 控制 markdown 字体
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--font-scale", String(scale));
    root.style.setProperty("--md-font-family", MARKDOWN_FONTS[font]);
  }, [scale, font]);

  const updateScale = useCallback((next: number) => {
    const clamped = Math.min(SCALE_MAX, Math.max(SCALE_MIN, Math.round(next * 100) / 100));
    setScale(clamped);
    try {
      localStorage.setItem(SCALE_KEY, String(clamped));
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateFont = useCallback((next: MarkdownFont) => {
    setFont(next);
    try {
      localStorage.setItem(FAMILY_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const reset = useCallback(() => {
    setScale(AUTO_SCALE);
    setFont("default");
    try {
      localStorage.removeItem(SCALE_KEY);
      localStorage.removeItem(FAMILY_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  return { scale, font, updateScale, updateFont, reset };
}
