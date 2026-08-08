/**
 * Catppuccin 主题资源：Prism 语法高亮 + Mermaid 配色
 *
 * 配色依据官方 style-guide（docs/style-guide.md）的语义映射：
 *   关键字 mauve · 字符串 green · 数字/常量 peach · 函数/属性 blue
 *   类型/类 yellow · 运算符 sky · 注释/标点 overlay2 · 参数 maroon
 *   内建 red · 正则/转义 pink · 宏 rosewater
 * CSS 变量版调色板见 app/globals.css（--ctp-*），这里是 JS 侧副本，
 * 供 react-syntax-highlighter 与 mermaid.initialize 使用。
 */

import type { CSSProperties } from "react";

export interface CatppuccinPalette {
  rosewater: string;
  flamingo: string;
  pink: string;
  mauve: string;
  red: string;
  maroon: string;
  peach: string;
  yellow: string;
  green: string;
  teal: string;
  sky: string;
  sapphire: string;
  blue: string;
  lavender: string;
  text: string;
  subtext1: string;
  subtext0: string;
  overlay2: string;
  overlay1: string;
  overlay0: string;
  surface2: string;
  surface1: string;
  surface0: string;
  base: string;
  mantle: string;
  crust: string;
}

export const catppuccinMocha: CatppuccinPalette = {
  rosewater: "#f5e0dc",
  flamingo: "#f2cdcd",
  pink: "#f5c2e7",
  mauve: "#cba6f7",
  red: "#f38ba8",
  maroon: "#eba0ac",
  peach: "#fab387",
  yellow: "#f9e2af",
  green: "#a6e3a1",
  teal: "#94e2d5",
  sky: "#89dceb",
  sapphire: "#74c7ec",
  blue: "#89b4fa",
  lavender: "#b4befe",
  text: "#cdd6f4",
  subtext1: "#bac2de",
  subtext0: "#a6adc8",
  overlay2: "#9399b2",
  overlay1: "#7f849c",
  overlay0: "#6c7086",
  surface2: "#585b70",
  surface1: "#45475a",
  surface0: "#313244",
  base: "#1e1e2e",
  mantle: "#181825",
  crust: "#11111b",
};

export const catppuccinLatte: CatppuccinPalette = {
  rosewater: "#dc8a78",
  flamingo: "#dd7878",
  pink: "#ea76cb",
  mauve: "#8839ef",
  red: "#d20f39",
  maroon: "#e64553",
  peach: "#fe640b",
  yellow: "#df8e1d",
  green: "#40a02b",
  teal: "#179299",
  sky: "#04a5e5",
  sapphire: "#209fb5",
  blue: "#1e66f5",
  lavender: "#7287fd",
  text: "#4c4f69",
  subtext1: "#5c5f77",
  subtext0: "#6c6f85",
  overlay2: "#7c7f93",
  overlay1: "#8c8fa1",
  overlay0: "#9ca0b0",
  surface2: "#acb0be",
  surface1: "#bcc0cc",
  surface0: "#ccd0da",
  base: "#eff1f5",
  mantle: "#e6e9ef",
  crust: "#dce0e8",
};

export type PrismTheme = { [selector: string]: CSSProperties };

/** 按 Catppuccin style-guide 的 Language Defaults 映射 prism token。 */
function buildPrismTheme(p: CatppuccinPalette): PrismTheme {
  return {
    'code[class*="language-"]': {
      color: p.text,
      background: "none",
      textShadow: "none",
      fontFamily: "inherit",
    },
    'pre[class*="language-"]': {
      color: p.text,
      background: "none",
      textShadow: "none",
      fontFamily: "inherit",
    },
    // Comments
    comment: { color: p.overlay2, fontStyle: "italic" },
    prolog: { color: p.overlay2 },
    doctype: { color: p.overlay2 },
    cdata: { color: p.overlay2 },
    // Braces, Delimiters
    punctuation: { color: p.overlay2 },
    // Keywords
    keyword: { color: p.mauve },
    tag: { color: p.mauve },
    atrule: { color: p.mauve },
    rule: { color: p.mauve },
    important: { color: p.mauve, fontWeight: "bold" },
    // Strings
    string: { color: p.green },
    char: { color: p.green },
    "attr-value": { color: p.green },
    inserted: { color: p.green },
    // Constants, Numbers
    number: { color: p.peach },
    boolean: { color: p.peach },
    constant: { color: p.peach },
    // Symbols, Atoms / Builtins
    symbol: { color: p.red },
    deleted: { color: p.red },
    builtin: { color: p.red },
    // Escape Sequences, Regex
    regex: { color: p.pink },
    // Operators
    operator: { color: p.sky, background: "none" },
    url: { color: p.sky },
    // Methods, Functions / Property (JSON keys)
    function: { color: p.blue },
    property: { color: p.blue },
    "function-variable": { color: p.blue },
    // Parameters
    variable: { color: p.maroon },
    "template-punctuation": { color: p.sky },
    "template-string": { color: p.green },
    // Classes, Interfaces, Types
    "class-name": { color: p.yellow },
    "attr-name": { color: p.yellow },
    namespace: { color: p.yellow },
    // Macros
    selector: { color: p.mauve },
    entity: { color: p.blue },
    // Plain text
    plain: { color: p.text },
    bold: { fontWeight: "bold" },
    italic: { fontStyle: "italic" },
  };
}

export const catppuccinMochaPrism: PrismTheme = buildPrismTheme(catppuccinMocha);
export const catppuccinLattePrism: PrismTheme = buildPrismTheme(catppuccinLatte);

/** 聊天代码块 / 文件查看器共用的语法高亮主题。 */
export function catppuccinPrismTheme(isDark: boolean): PrismTheme {
  return isDark ? catppuccinMochaPrism : catppuccinLattePrism;
}

/**
 * Mermaid 初始化配置（theme: "base" + themeVariables）。
 * Active Border = Lavender、选中/连线用 overlay 层级，与全局 style-guide 一致。
 */
export function catppuccinMermaidConfig(isDark: boolean) {
  const p = isDark ? catppuccinMocha : catppuccinLatte;
  return {
    theme: "base" as const,
    themeVariables: {
      background: p.crust,
      primaryColor: p.surface0,
      primaryBorderColor: p.blue,
      primaryTextColor: p.text,
      secondaryColor: p.mantle,
      tertiaryColor: colorMixForMermaid(p.surface1, p.base),
      lineColor: p.subtext1,
      textColor: p.text,
      mainBkg: p.surface0,
      secondBkg: p.mantle,
      nodeBorder: p.blue,
      clusterBkg: p.mantle,
      clusterBorder: p.mauve,
      edgeLabelBackground: p.crust,
      actorBkg: p.surface0,
      actorBorder: p.mauve,
      actorTextColor: p.text,
      actorLineColor: p.subtext1,
      signalColor: p.text,
      signalTextColor: p.text,
      labelBoxBkgColor: p.mantle,
      labelBoxBorderColor: p.green,
      labelTextColor: p.green,
      loopTextColor: p.text,
      noteBkgColor: p.mantle,
      noteTextColor: p.yellow,
      activationBkgColor: p.surface1,
      sequenceNumberColor: p.base,
      fontFamily: "inherit",
    },
  };
}

/** mermaid themeVariables 只接受纯色值，这里近似一个 50% 混合。 */
function colorMixForMermaid(hexA: string, hexB: string): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const mix = (shift: number) =>
    Math.round((((a >> shift) & 0xff) + ((b >> shift) & 0xff)) / 2);
  const r = mix(16);
  const g = mix(8);
  const bl = mix(0);
  return `#${((r << 16) | (g << 8) | bl).toString(16).padStart(6, "0")}`;
}
