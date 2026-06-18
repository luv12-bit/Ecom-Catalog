import "./App.css";
import { useState, useEffect, useCallback } from "react";
import ProductList from "./ProductList";
import AdminDashboard from "./AdminDashboard";
import ProductDetailModal from "./ProductDetailModal";
import ShoppingCart from "./ShoppingCart";
import WishlistDrawer from "./WishlistDrawer";
import SkeletonCard from "./SkeletonCard";
import PriceRangeSlider from "./PriceRangeSlider";
import PaginationComp from "./Pagination";
import ToastNotification from "./ToastNotification";
import { ShoppingCart as ShoppingCartIcon, Store, Settings, Sun, Moon, Heart, Search } from "lucide-react";

const ITEMS_PER_PAGE = 12;

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentView, setCurrentView] = useState("store");
  const [isLoading, setIsLoading] = useState(true);

  // Price range filter
  const [priceRange, setPriceRange] = useState({ min: 0, max: 99999 });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Product detail modal
  const [detailProduct, setDetailProduct] = useState(null);

  // Cart state (persisted to localStorage)
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ecom_cart")) || []; }
    catch { return []; }
  });
  const [cartOpen, setCartOpen] = useState(false);

  // Wishlist state (persisted to localStorage)
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ecom_wishlist")) || []; }
    catch { return []; }
  });
  const [wishlistOpen, setWishlistOpen] = useState(false);

  // Dark mode
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("ecom_dark_mode") === "true";
  });

  // Mobile nav toggle
  const [navOpen, setNavOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem("ecom_cart", JSON.stringify(cart));
  }, [cart]);

  // Persist wishlist to localStorage
  useEffect(() => {
    localStorage.setItem("ecom_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Apply dark mode
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("ecom_dark_mode", darkMode.toString());
  }, [darkMode]);

  // Fetch data
  const refreshData = useCallback(() => {
    setIsLoading(true);
    Promise.all([
      fetch("http://localhost:8080/api/products").then((r) => r.json()),
      fetch("http://localhost:8080/api/categories").then((r) => r.json()),
    ])
      .then(([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching data:", err);
        setIsLoading(false);
        addToast("error", "Failed to connect to backend. Is the server running?");
      });
  }, [addToast]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Cart operations
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    addToast("success", `${product.name} added to cart!`);
  };

  const updateCartQty = (id, newQty) => {
    if (newQty < 1) return;
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty: newQty } : item))
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    addToast("info", "Item removed from cart.");
  };

  const clearCart = () => {
    setCart([]);
    addToast("info", "Cart cleared.");
  };

  // Wishlist operations
  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        addToast("info", `${product.name} removed from wishlist.`);
        return prev.filter((item) => item.id !== product.id);
      }
      addToast("success", `${product.name} added to wishlist!`);
      return [...prev, product];
    });
  };

  const moveToCart = (product) => {
    addToCart(product);
    setWishlist((prev) => prev.filter((item) => item.id !== product.id));
  };

  const removeFromWishlist = (id) => {
    setWishlist((prev) => prev.filter((item) => item.id !== id));
  };

  // Filter + sort logic
  const filteredProducts = products
    .filter((p) => (selectedCategory ? p.category?.id === selectedCategory : true))
    .filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter((p) => p.price >= priceRange.min && p.price <= priceRange.max)
    .sort((a, b) => (sortOrder === "asc" ? a.price - b.price : b.price - a.price));

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchTerm, sortOrder, priceRange]);

  const cartItemCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="app-wrapper">
      {/* Toast Notifications */}
      <ToastNotification toasts={toasts} removeToast={removeToast} />

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark mb-4 px-3 header-nav">
        <div className="container">
          <span
            className="navbar-brand d-flex align-items-center cursor-pointer"
            onClick={() => setCurrentView("store")}
          >
            <ShoppingCartIcon className="me-2" size={24} />
            <span className="fw-bold tracking-tight">E-Catalog Store</span>
          </span>

          {/* Mobile hamburger */}
          <button
            className="navbar-toggler-custom d-lg-none"
            onClick={() => setNavOpen(!navOpen)}
            aria-label="Toggle navigation"
          >
            <span className={`hamburger ${navOpen ? "open" : ""}`}>
              <span></span><span></span><span></span>
            </span>
          </button>

          <div className={`nav-links-wrapper ${navOpen ? "nav-mobile-open" : ""}`}>
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <button
                className={`btn btn-nav px-4 d-flex align-items-center gap-2 ${currentView === "store" ? "btn-nav-active" : ""}`}
                onClick={() => { setCurrentView("store"); setNavOpen(false); }}
              >
                <Store size={18} /> Store
              </button>
              <button
                className={`btn btn-nav px-4 d-flex align-items-center gap-2 ${currentView === "admin" ? "btn-nav-active" : ""}`}
                onClick={() => { setCurrentView("admin"); setNavOpen(false); }}
              >
                <Settings size={18} /> Admin Panel
              </button>

              <div className="nav-divider d-none d-lg-block"></div>

              {/* Dark Mode Toggle */}
              <button
                className="btn btn-nav btn-icon"
                onClick={() => setDarkMode(!darkMode)}
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {/* Wishlist */}
              <button
                className="btn btn-nav btn-icon position-relative"
                onClick={() => { setWishlistOpen(true); setNavOpen(false); }}
              >
                <Heart size={20} />
                {wishlist.length > 0 && (
                  <span className="nav-badge">{wishlist.length}</span>
                )}
              </button>

              {/* Cart */}
              <button
                className="btn btn-nav btn-icon position-relative"
                onClick={() => { setCartOpen(true); setNavOpen(false); }}
              >
                <ShoppingCartIcon size={20} />
                {cartItemCount > 0 && (
                  <span className="nav-badge">{cartItemCount}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container py-2">
        {currentView === "store" ? (
          <div>
            {/* Filter row */}
            <div className="row align-items-end mb-4 filter-container p-3 rounded shadow-sm">
              {/* Category filter */}
              <div className="col-lg-2 col-md-4 col-sm-12 mb-2 mb-lg-0">
                <label className="form-label text-muted small fw-bold">Category</label>
                <select
                  className="form-select filter-select"
                  onChange={(e) =>
                    setSelectedCategory(e.target.value ? Number(e.target.value) : null)
                  }
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Search */}
              <div className="col-lg-3 col-md-4 col-sm-12 mb-2 mb-lg-0">
                <label className="form-label text-muted small fw-bold">Search</label>
                <input
                  type="text"
                  className="form-control search-input"
                  placeholder="What are you looking for?"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Sort */}
              <div className="col-lg-2 col-md-4 col-sm-12 mb-2 mb-lg-0">
                <label className="form-label text-muted small fw-bold">Sort By Price</label>
                <select
                  className="form-select filter-select"
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="asc">Low to High</option>
                  <option value="desc">High to Low</option>
                </select>
              </div>

              {/* Price Range */}
              <div className="col-lg-5 col-md-12 col-sm-12 mb-2 mb-lg-0">
                <label className="form-label text-muted small fw-bold">Price Range</label>
                <PriceRangeSlider
                  products={products}
                  onRangeChange={(min, max) => setPriceRange({ min, max })}
                />
              </div>
            </div>

            {/* Product grid */}
            {isLoading ? (
              <div className="row">
                {[...Array(6)].map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : paginatedProducts.length ? (
              <>
                <ProductList
                  products={paginatedProducts}
                  onAddToCart={addToCart}
                  onToggleWishlist={toggleWishlist}
                  wishlist={wishlist}
                  onProductClick={setDetailProduct}
                />
                <PaginationComp
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </>
            ) : (
              <div className="no-products-view text-center py-5">
                <Search size={48} className="text-muted mb-3" />
                <h4 className="text-secondary fw-normal mt-3">No Products Found</h4>
                <p className="text-muted small">Try adjusting your filters or search terms.</p>
              </div>
            )}
          </div>
        ) : (
          <AdminDashboard
            products={products}
            categories={categories}
            onRefresh={refreshData}
            addToast={addToast}
          />
        )}
      </div>

      {/* Product Detail Modal */}
      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onAddToCart={addToCart}
          onToggleWishlist={toggleWishlist}
          isInWishlist={wishlist.some((w) => w.id === detailProduct.id)}
        />
      )}

      {/* Shopping Cart Drawer */}
      <ShoppingCart
        cart={cart}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClear={clearCart}
        onClose={() => setCartOpen(false)}
        isOpen={cartOpen}
      />

      {/* Wishlist Drawer */}
      <WishlistDrawer
        wishlist={wishlist}
        onRemove={removeFromWishlist}
        onMoveToCart={moveToCart}
        onClose={() => setWishlistOpen(false)}
        isOpen={wishlistOpen}
      />
    </div>
  );
}

export default App;