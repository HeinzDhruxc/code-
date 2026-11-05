export const Colors = {
  // Green ramp
  green50: '#EAF3DE',
  green100: '#C0DD97',
  green200: '#97C459',
  green400: '#639922',
  green600: '#3B6D11',
  green800: '#27500A',
  green900: '#173404',

  // Teal ramp
  teal50: '#E1F5EE',
  teal100: '#9FE1CB',
  teal200: '#5DCAA5',
  teal400: '#1D9E75',
  teal600: '#0F6E56',
  teal800: '#085041',

  // Amber ramp
  amber50: '#FAEEDA',
  amber100: '#FAC775',
  amber400: '#BA7517',
  amber800: '#633806',

  // Gray ramp
  gray50: '#F1EFE8',
  gray100: '#D3D1C7',
  gray200: '#B4B2A9',
  gray400: '#888780',
  gray600: '#5F5E5A',
  gray800: '#444441',

  // Coral
  coral50: '#FAECE7',
  coral400: '#D85A30',

  // Blue
  blue50: '#E6F1FB',
  blue400: '#378ADD',

  // Semantic
  danger: '#E24B4A',
  white: '#FFFFFF',
  black: '#1A1A1A',
};

// ==========================================
// LIGHT THEME
// ==========================================

export const LightTheme = {
  background: Colors.gray50,
  surface: Colors.white,
  surfaceSecondary: '#F8F7F2',

  textPrimary: Colors.gray800,
  textSecondary: Colors.gray600,
  textMuted: Colors.gray400,

  border: Colors.gray100,

  primary: Colors.green600,
  primaryDark: Colors.green800,
  primaryLight: Colors.green50,

  success: Colors.green600,
  danger: Colors.danger,

  hero: Colors.green600,
};

// ==========================================
// DARK THEME
// ==========================================

export const DarkTheme = {
  background: '#111A14',
  surface: '#1B261E',
  surfaceSecondary: '#243128',

  textPrimary: '#F1F4EE',
  textSecondary: '#C4CEC3',
  textMuted: '#8D998D',

  border: '#344238',

  primary: Colors.green200,
  primaryDark: Colors.green100,
  primaryLight: '#29401F',

  success: Colors.green200,
  danger: Colors.danger,

  hero: Colors.green900,
};

// ==========================================
// OTHER DESIGN VALUES
// ==========================================

export const FontSize = {
  xs: 10,
  sm: 11,
  base: 13,
  md: 14,
  lg: 15,
  xl: 17,
  xxl: 22,
  xxxl: 28,
  huge: 42,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 18,
  xxl: 20,
  full: 999,
};