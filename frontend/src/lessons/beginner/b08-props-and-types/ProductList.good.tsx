// Lesson b08, Good variant: props carry data down and a callback carries an
// event up. The parent owns the product list and the cart total; a ProductCard
// receives its product and an onDiscount callback, and the discount itself runs
// in the parent with a brand-new product object
// (docs/architecture/lessons-m6-spec.md section b08;
// docs/architecture/lesson-spec.md sections 2 and 5). From b08 on demo files are
// typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type Product = { id: string; name: string; price: number };

type ProductCardProps = {
  product: Product;
  inCart: boolean;
  onDiscount: (id: string) => void;
  onAddToCart: (id: string) => void;
};

// Prices in the demo are shown with two decimals, like a price tag.
function formatPrice(price: number): string {
  return price.toFixed(2);
}

function ProductCard({ product, inCart, onDiscount, onAddToCart }: ProductCardProps) {
  return (
    <li>
      <p>{`${product.name} price: ${formatPrice(product.price)}`}</p>
      <button type="button" onClick={() => onDiscount(product.id)}>
        {`Apply 10% discount to ${product.name}`}
      </button>
      {inCart ? null : (
        <button type="button" onClick={() => onAddToCart(product.id)}>
          {`Add ${product.name} to cart`}
        </button>
      )}
    </li>
  );
}

const INITIAL_PRODUCTS: Product[] = [
  { id: 'desk-lamp', name: 'Desk lamp', price: 10 },
  { id: 'notebook', name: 'Notebook', price: 4 },
];

const INITIAL_CART: string[] = ['desk-lamp'];

export function ProductList() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<string[]>(INITIAL_CART);

  // The owner of the data changes it: a new array and a new product object.
  function handleDiscount(id: string) {
    setProducts(
      products.map((product) =>
        product.id === id ? { ...product, price: product.price * 0.9 } : product,
      ),
    );
  }

  function handleAddToCart(id: string) {
    setCart([...cart, id]);
  }

  // Derived from the owner's data, so the card and the total always agree.
  const cartTotal = products
    .filter((product) => cart.includes(product.id))
    .reduce((sum, product) => sum + product.price, 0);

  return (
    <div>
      <h3>Products and a cart total</h3>
      <ul aria-label="Products">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            inCart={cart.includes(product.id)}
            onDiscount={handleDiscount}
            onAddToCart={handleAddToCart}
          />
        ))}
      </ul>
      <p>{`Cart total: ${formatPrice(cartTotal)}`}</p>
    </div>
  );
}
