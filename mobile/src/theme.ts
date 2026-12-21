export const COLORS = {
  paper: "#efe8da",
  paperDeep: "#e3d9c6",
  card: "#faf6ed",
  ink: "#1f1b18",
  muted: "#6d655b",
  lime: "#c6ea45",
  butter: "#f7dc6f",
  orange: "#f06a3a",
  sky: "#8bd3f4",
  mint: "#86e0b3",
  coral: "#ff8c7a",
  white: "#ffffff",
} as const;

export const CATEGORY_COLOR: Record<string, string> = {
  explore: COLORS.sky,
  social: COLORS.butter,
  creativity: COLORS.coral,
  courage: COLORS.orange,
  awareness: COLORS.mint,
};

export const BORDER = {
  borderWidth: 3,
  borderColor: COLORS.ink,
} as const;

export const HARD_SHADOW = {
  shadowColor: COLORS.ink,
  shadowOffset: { width: 4, height: 4 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 4,
} as const;

export const HARD_SHADOW_SM = {
  shadowColor: COLORS.ink,
  shadowOffset: { width: 2, height: 2 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 2,
} as const;
