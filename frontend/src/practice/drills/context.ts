// Context drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'context-object-value',
    entryId: 'everything-rerenders-when-typing',
    snippet: `function App() {
  const [name, setName] = useState('');

  return (
    <SettingsContext.Provider value={{ theme: 'dark', name }}>
      <NameInput value={name} onChange={setName} />
      <ThemePanel />
    </SettingsContext.Provider>
  );
}`,
    question: 'ThemePanel is wrapped in memo and reads only theme from the context. Why does it still render on each keystroke?',
    choices: [
      'Context always re-renders every consumer on every render of the app.',
      'The provider gets a new `value` object on every keystroke, so every consumer renders; keep `name` in a separate context from `theme`.',
      'memo stops working for any component that sits below a provider.',
      'setName must be called inside an effect.',
    ],
    answer: 1,
    why: 'memo compares props only; a changed context value still renders its consumers. The value is a fresh object each render, and here it really changes because it carries name, so useMemo alone would not help. Split the values into separate contexts.',
  },
  {
    id: 'context-default-value',
    entryId: 'value-is-default',
    snippet: `const ThemeContext = createContext('light');

function App() {
  return (
    <>
      <Menu />
      <ThemeContext.Provider value="dark">
        <Panel />
      </ThemeContext.Provider>
    </>
  );
}

function Menu() {
  const theme = useContext(ThemeContext);
  return <p>{theme}</p>;
}`,
    question: 'The menu shows "light" even though a provider with "dark" is rendered. Why?',
    choices: [
      'Context values may only be strings.',
      'The provider must be the app root element.',
      'Menu is outside the provider, so it reads the context default value.',
      'useContext must be called before useState.',
    ],
    answer: 2,
    why: 'A consumer reads the nearest provider above it in the tree. Menu is a sibling of the provider, so it sees the default "light"; move it inside the provider (or lift the provider up).',
  },
];

export default drills;
