// Async drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'async-old-results',
    entryId: 'old-results-appear',
    snippet: `function Results({ query }: { query: string }) {
  const [rows, setRows] = useState<string[]>([]);

  useEffect(() => {
    fetchResults(query).then(setRows);
  }, [query]);

  return <ul>{rows.map((row) => <li key={row}>{row}</li>)}</ul>;
}`,
    question: 'The learner types a new query before the previous request finishes. What can happen?',
    choices: [
      'The slow earlier response can arrive last and overwrite the newer results.',
      'React cancels the earlier request automatically.',
      'The effect cannot run again until the first request finishes.',
      'The earlier response is discarded because the query changed.',
    ],
    answer: 0,
    why: 'Nothing ties a response to the query that asked for it, so a slow earlier response can win. Ignore stale responses in the effect cleanup (or cancel them with AbortController) before setting state.',
  },
  {
    id: 'async-await-in-effect',
    entryId: 'await-in-useeffect',
    snippet: `function Products() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(async () => {
    const response = await fetch('/products');
    setProducts(await response.json());
  }, []);

  return (
    <ul>
      {products.map((product) => <li key={product.id}>{product.name}</li>)}
    </ul>
  );
}`,
    question: 'What is wrong with this effect?',
    choices: [
      'fetch cannot be called from an effect.',
      'The effect callback returns a Promise, but React expects a cleanup function or nothing.',
      'setProducts must be awaited.',
      'The effect needs `products` in its dependency array.',
    ],
    answer: 1,
    why: 'An async function returns a Promise, so React gets a value it cannot call as cleanup. Define an async function inside the effect and call it (or use then), and ignore or cancel the result on cleanup.',
  },
];

export default drills;
