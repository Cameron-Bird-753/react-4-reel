// Lesson b08, Bad variant: the product fixture is JSON text, and JSON.parse
// returns `any`, so TypeScript accepts the string prices as the typed
// `price: number` prop. Adding them concatenates text, and the cart total shows
// "01212" instead of 24 (docs/architecture/lessons-m6-spec.md section b08;
// docs/architecture/lesson-spec.md sections 5 and 11). Typed TypeScript: typed
// props, no `any`.
type Product = { id: string; name: string; price: number };

// The prices are quoted strings in the JSON text; nothing checks the values.
const PRODUCTS_TEXT = `[
  { "id": "cable", "name": "Cable", "price": "12" },
  { "id": "adapter", "name": "Adapter", "price": "12" }
]`;

// JSON.parse returns `any`, so this assignment type-checks without complaint.
const PRODUCTS: Product[] = JSON.parse(PRODUCTS_TEXT);

type ProductCardProps = {
  product: Product;
};

function ProductCard({ product }: ProductCardProps) {
  return (
    <li>
      <p>{`${product.name} price: ${product.price}`}</p>
    </li>
  );
}

export function StringPrice() {
  // The type says number, so the checker believes this sum is a number; at
  // runtime the first + sees a string and joins text instead.
  const total = PRODUCTS.reduce((sum, product) => sum + product.price, 0);

  return (
    <div>
      <h3>A price that is a string</h3>
      <ul aria-label="Products">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
      <p>{`Cart total: ${total}`}</p>
    </div>
  );
}
