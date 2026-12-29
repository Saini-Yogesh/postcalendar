import { createContext, useContext } from 'react';
import { useTheme } from '../../hooks/useTheme.js';

export const ThemeContext = createContext(null);

export function useSharedTheme() {
  const shared = useContext(ThemeContext);
  const fallback = useTheme();
  return shared || fallback;
}
