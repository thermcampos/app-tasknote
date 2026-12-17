import { createContext } from 'react';
import { ThemeChoice } from '../utils/ThemeUtils';

export interface ThemeContextData {
  theme: ThemeChoice;
  changeTheme: (choice: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeContextData>({
  theme: 'system',
  changeTheme: () => undefined
});

export default ThemeContext;
