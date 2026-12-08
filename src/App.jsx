
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
} from "react-router-dom";
import "./App.css";

function AppContent() {
  const [products, setProducts] = useState([]);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("");

  // Load products and allow retry
  async function loadProducts() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "https://fakestoreapi.com/products"
      );

      if (!response.ok) {
        throw new Error("Failed to load products");
      }

      const data = await response.json();
      setProducts(data);
    } catch {
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  function addToCart(product) {
    setCart((oldCart) => {
      const found = oldCart.find((item) => item.id === product.id);

      if (found) {
        return oldCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...oldCart, { ...product, quantity: 1 }];
    });

    alert("Product added to cart successfully!");
  }

  function changeQuantity(id, amount) {
    setCart((oldCart) =>
      oldCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(id) {
    setCart((oldCart) => oldCart.filter((item) => item.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setSort("");
  }

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const filteredProducts = products
    .filter((product) =>
      product.title.toLowerCase().includes(search.toLowerCase())
    )
    .filter(
      (product) =>
        category === "all" || product.category === category
    )
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0;
    });

  return (
    <>
      <nav className="navbar">
        <h2>My Store</h2>
        <div>
          <Link to="/">Home</Link>
          <Link to="/cart">Cart ({cartCount})</Link>
        </div>
      </nav>

      <Routes>
        <Route
          path="/"
          element={
            <main className="container">
              <h1>Welcome to My Store</h1>
              <p>Find your favourite products here!</p>

              <p className="product-count">
                Showing {filteredProducts.length} products
              </p>

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {[...new Set(products.map((p) => p.category))].map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  )
                )}
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="">Sort Products</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>

              <button onClick={clearFilters}>
                Clear Filters
              </button>

              {loading && <h2>Loading products...</h2>}

              {error && (
                <div>
                  <p>{error}</p>
                  <button onClick={loadProducts}>
                    Retry
                  </button>
                </div>
              )}

              {!loading &&
                !error &&
                filteredProducts.length === 0 && (
                  <h2>No products found!</h2>
                )}

              <div className="products">
                {!loading &&
                  !error &&
                  filteredProducts.map((product) => (
                    <div className="product-card" key={product.id}>
                      <img src={product.image} alt={product.title} />
                      <h3>{product.title}</h3>
                      <p>${product.price}</p>
                      <p>⭐ {product.rating.rate}</p>

                      <Link to={`/product/${product.id}`}>
                        View Details
                      </Link>

                      <button onClick={() => addToCart(product)}>
                        Add to Cart
                      </button>
                    </div>
                  ))}
              </div>
            </main>
          }
        />

        <Route
          path="/product/:id"
          element={
            <ProductPage
              products={products}
              addToCart={addToCart}
              loading={loading}
            />
          }
        />

        <Route
          path="/cart"
          element={
            <CartPage
              cart={cart}
              changeQuantity={changeQuantity}
              removeItem={removeItem}
              clearCart={clearCart}
            />
          }
        />

        <Route path="*" element={<h2>404 - Page Not Found</h2>} />
      </Routes>
    </>
  );
}

function ProductPage({ products, addToCart, loading }) {
  const { id } = useParams();
  const product = products.find((item) => item.id === Number(id));

  if (loading) return <h2>Loading product...</h2>;
  if (!product) return <h2>Product not found</h2>;

  return (
    <div className="product-details">
      <img src={product.image} alt={product.title} />
      <h2>{product.title}</h2>
      <p>{product.description}</p>
      <h3>${product.price}</h3>
      <p>Category: {product.category}</p>
      <p>Rating: ⭐ {product.rating.rate}</p>

      <button onClick={() => addToCart(product)}>
        Add to Cart
      </button>

      <br />
      <Link to="/">Continue Shopping</Link>
    </div>
  );
}

function CartPage({ cart, changeQuantity, removeItem, clearCart }) {
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  if (cart.length === 0) {
    return (
      <div className="cart">
        <h2>Your cart is empty!</h2>
        <Link to="/">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1>Shopping Cart</h1>

      <p>Total Items: {totalItems}</p>

      {cart.map((item) => (
        <div className="cart-item" key={item.id}>
          <img src={item.image} alt={item.title} />
          <h3>{item.title}</h3>
          <p>Price: ${item.price.toFixed(2)}</p>

          <button onClick={() => changeQuantity(item.id, -1)}>
            -
          </button>

          <span>{item.quantity}</span>

          <button onClick={() => changeQuantity(item.id, 1)}>
            +
          </button>

          <p>
            Subtotal: ${(item.price * item.quantity).toFixed(2)}
          </p>

          <button onClick={() => removeItem(item.id)}>
            Remove
          </button>
        </div>
      ))}

      <h2>Total: ${total.toFixed(2)}</h2>

      <button onClick={clearCart}>
        Clear Cart
      </button>

      <br />
      <Link to="/">Continue Shopping</Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
