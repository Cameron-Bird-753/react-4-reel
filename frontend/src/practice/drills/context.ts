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
      <DeepTree />
    </SettingsContext.Provider>
  );
}`,
    question: 'Why does every consumer re-render on each keystroke?',
    choices: [
      'Context always re-renders every consumer on every render of the app.',
      'The provider receives a new object for `value` on each render, so Object.is sees a new value; memoize it.',
      'DeepTree ignores the context value.',
      'setName must be called inside an effect.',
    ],
    answer: 1,
    why: 'The value prop is a fresh object each render, so all consumers see a change even when theme and name are the same. Memoize the value with useMemo, and split unrelated values into separate providers.',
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
