export const PROJECT_COLORS = [
  // Blues & Cyans (7)
  { id: 'blue', name: 'Blue', group: 'blue', hex: '#3B82F6', cap: '#60A5FA', collar: '#2563EB', textColor: '#0F172A' },
  { id: 'royal-blue', name: 'Royal', group: 'blue', hex: '#1D4ED8', cap: '#3B82F6', collar: '#1E40AF', textColor: '#FFFFFF' },
  { id: 'navy-blue', name: 'Navy', group: 'blue', hex: '#1E3A8A', cap: '#2563EB', collar: '#172554', textColor: '#FFFFFF' },
  { id: 'sky', name: 'Sky', group: 'blue', hex: '#0EA5E9', cap: '#38BDF8', collar: '#0284C7', textColor: '#0F172A' },
  { id: 'light-sky', name: 'Ice Sky', group: 'blue', hex: '#38BDF8', cap: '#7DD3FC', collar: '#0284C7', textColor: '#0F172A' },
  { id: 'deep-sky', name: 'Deep Sky', group: 'blue', hex: '#0369A1', cap: '#0EA5E9', collar: '#075985', textColor: '#FFFFFF' },
  { id: 'cyan', name: 'Cyan', group: 'blue', hex: '#06B6D4', cap: '#22D3EE', collar: '#0891B2', textColor: '#0F172A' },

  // Purples & Pinks (6)
  { id: 'indigo', name: 'Indigo', group: 'purple', hex: '#6366F1', cap: '#818CF8', collar: '#4F46E5', textColor: '#FFFFFF' },
  { id: 'violet', name: 'Violet', group: 'purple', hex: '#8B5CF6', cap: '#A78BFA', collar: '#7C3AED', textColor: '#0F172A' },
  { id: 'lavender', name: 'Lavender', group: 'purple', hex: '#A78BFA', cap: '#C4B5FD', collar: '#7C3AED', textColor: '#0F172A' },
  { id: 'deep-violet', name: 'Plum', group: 'purple', hex: '#5B21B6', cap: '#7C3AED', collar: '#4C1D95', textColor: '#FFFFFF' },
  { id: 'pink', name: 'Pink', group: 'purple', hex: '#EC4899', cap: '#F472B6', collar: '#DB2777', textColor: '#0F172A' },
  { id: 'rose', name: 'Rose', group: 'purple', hex: '#F43F5E', cap: '#FB7185', collar: '#E11D48', textColor: '#0F172A' },

  // Greens & Teals (4)
  { id: 'teal', name: 'Teal', group: 'green', hex: '#14B8A6', cap: '#2DD4BF', collar: '#0D9488', textColor: '#0F172A' },
  { id: 'deep-teal', name: 'Pine', group: 'green', hex: '#0D9488', cap: '#14B8A6', collar: '#0F766E', textColor: '#FFFFFF' },
  { id: 'emerald', name: 'Emerald', group: 'green', hex: '#10B981', cap: '#34D399', collar: '#059669', textColor: '#0F172A' },
  { id: 'forest', name: 'Forest', group: 'green', hex: '#047857', cap: '#10B981', collar: '#065F46', textColor: '#FFFFFF' },

  // Yellows, Oranges & Reds (5)
  { id: 'yellow', name: 'Yellow', group: 'warm', hex: '#FBBF24', cap: '#FDE68A', collar: '#D97706', textColor: '#0F172A' },
  { id: 'amber', name: 'Amber', group: 'warm', hex: '#F59E0B', cap: '#FBBF24', collar: '#D97706', textColor: '#0F172A' },
  { id: 'ochre', name: 'Ochre', group: 'warm', hex: '#B45309', cap: '#D97706', collar: '#92400E', textColor: '#FFFFFF' },
  { id: 'orange', name: 'Orange', group: 'warm', hex: '#EA580C', cap: '#FB923C', collar: '#C2410C', textColor: '#0F172A' },
  { id: 'red', name: 'Red', group: 'warm', hex: '#B91C1C', cap: '#EF4444', collar: '#991B1B', textColor: '#FFFFFF' },

  // Neutrals & Darks (4)
  { id: 'slate', name: 'Slate', group: 'neutral', hex: '#64748B', cap: '#94A3B8', collar: '#475569', textColor: '#0F172A' },
  { id: 'charcoal', name: 'Charcoal', group: 'neutral', hex: '#334155', cap: '#475569', collar: '#1E293B', textColor: '#FFFFFF' },
  { id: 'dark-navy', name: 'Deep Navy', group: 'neutral', hex: '#11234A', cap: '#1B365F', collar: '#091630', textColor: '#FFFFFF' },
  { id: 'midnight', name: 'Midnight', group: 'neutral', hex: '#0B1429', cap: '#101D36', collar: '#070E20', textColor: '#FFFFFF' },
];

// Version 1: Deep, dark, richly saturated high-contrast colors (no pale/pastel tones)
export const DARK_VIBRANT_COLORS = [
  // Blues & Cyans (7)
  { id: 'blue', name: 'Deep Blue', group: 'blue', hex: '#1D4ED8', cap: '#2563EB', collar: '#1E3A8A', textColor: '#FFFFFF' },
  { id: 'royal-blue', name: 'Cobalt', group: 'blue', hex: '#1E40AF', cap: '#1D4ED8', collar: '#172554', textColor: '#FFFFFF' },
  { id: 'navy-blue', name: 'Navy', group: 'blue', hex: '#172554', cap: '#1E3A8A', collar: '#0F172A', textColor: '#FFFFFF' },
  { id: 'sky', name: 'Dark Azure', group: 'blue', hex: '#0369A1', cap: '#0284C7', collar: '#0C4A6E', textColor: '#FFFFFF' },
  { id: 'light-sky', name: 'Steel Blue', group: 'blue', hex: '#075985', cap: '#0369A1', collar: '#082F49', textColor: '#FFFFFF' },
  { id: 'deep-sky', name: 'Abyss Blue', group: 'blue', hex: '#0C4A6E', cap: '#075985', collar: '#082F49', textColor: '#FFFFFF' },
  { id: 'cyan', name: 'Deep Cyan', group: 'blue', hex: '#0E7490', cap: '#0891B2', collar: '#155E75', textColor: '#FFFFFF' },

  // Purples & Pinks (6)
  { id: 'indigo', name: 'Deep Indigo', group: 'purple', hex: '#3730A3', cap: '#4338CA', collar: '#312E81', textColor: '#FFFFFF' },
  { id: 'violet', name: 'Royal Purple', group: 'purple', hex: '#5B21B6', cap: '#6D28D9', collar: '#4C1D95', textColor: '#FFFFFF' },
  { id: 'lavender', name: 'Dark Grape', group: 'purple', hex: '#4C1D95', cap: '#5B21B6', collar: '#2E1065', textColor: '#FFFFFF' },
  { id: 'deep-violet', name: 'Plum', group: 'purple', hex: '#701A75', cap: '#86198F', collar: '#4A044E', textColor: '#FFFFFF' },
  { id: 'pink', name: 'Magenta', group: 'purple', hex: '#9D174D', cap: '#BE185D', collar: '#831843', textColor: '#FFFFFF' },
  { id: 'rose', name: 'Dark Rose', group: 'purple', hex: '#9F1239', cap: '#BE123C', collar: '#881337', textColor: '#FFFFFF' },

  // Greens & Teals (4)
  { id: 'teal', name: 'Deep Teal', group: 'green', hex: '#115E59', cap: '#0F766E', collar: '#134E4A', textColor: '#FFFFFF' },
  { id: 'deep-teal', name: 'Pine', group: 'green', hex: '#0F766E', cap: '#0D9488', collar: '#115E59', textColor: '#FFFFFF' },
  { id: 'emerald', name: 'Jade', group: 'green', hex: '#047857', cap: '#059669', collar: '#065F46', textColor: '#FFFFFF' },
  { id: 'forest', name: 'Forest', group: 'green', hex: '#064E3B', cap: '#065F46', collar: '#022C22', textColor: '#FFFFFF' },

  // Yellows, Oranges & Reds (5)
  { id: 'yellow', name: 'Dark Gold', group: 'warm', hex: '#A16207', cap: '#CA8A04', collar: '#854D0E', textColor: '#FFFFFF' },
  { id: 'amber', name: 'Burnt Amber', group: 'warm', hex: '#92400E', cap: '#B45309', collar: '#78350F', textColor: '#FFFFFF' },
  { id: 'ochre', name: 'Bronze', group: 'warm', hex: '#78350F', cap: '#92400E', collar: '#451A03', textColor: '#FFFFFF' },
  { id: 'orange', name: 'Rust', group: 'warm', hex: '#9A3412', cap: '#C2410C', collar: '#7C2D12', textColor: '#FFFFFF' },
  { id: 'red', name: 'Crimson', group: 'warm', hex: '#991B1B', cap: '#B91C1C', collar: '#7F1D1D', textColor: '#FFFFFF' },

  // Neutrals & Darks (4)
  { id: 'slate', name: 'Gunmetal', group: 'neutral', hex: '#334155', cap: '#475569', collar: '#1E293B', textColor: '#FFFFFF' },
  { id: 'charcoal', name: 'Obsidian', group: 'neutral', hex: '#1E293B', cap: '#334155', collar: '#0F172A', textColor: '#FFFFFF' },
  { id: 'dark-navy', name: 'Deep Navy', group: 'neutral', hex: '#11234A', cap: '#1B365F', collar: '#091630', textColor: '#FFFFFF' },
  { id: 'midnight', name: 'Midnight', group: 'neutral', hex: '#0B1429', cap: '#101D36', collar: '#070E20', textColor: '#FFFFFF' },
];

export const COLOR_GROUPS = [
  { id: 'all', label: 'All' },
  { id: 'blue', label: 'Blue' },
  { id: 'purple', label: 'Violet' },
  { id: 'green', label: 'Green' },
  { id: 'warm', label: 'Yellow/Red' },
  { id: 'neutral', label: 'Dark' },
];

export function getPalette(version = 'v1') {
  return version === 'v1' ? DARK_VIBRANT_COLORS : PROJECT_COLORS;
}

export function getGridLayout(count) {
  const n = Math.max(1, count);
  const cols = n <= 4 ? n : n <= 8 ? 4 : n <= 15 ? 5 : 6;
  const rows = Math.ceil(n / cols);
  return { cols, rows };
}

export function resolveColors(group = 'all', count = null, version = 'v1') {
  const base = getPalette(version);
  const filtered = group === 'all' ? base : base.filter((c) => c.group === group);
  if (count === null || count === undefined) return filtered;
  return filtered.slice(0, Math.max(1, Math.min(filtered.length, count)));
}
