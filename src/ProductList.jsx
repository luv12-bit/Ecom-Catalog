import StarRating from "./StarRating";
import { ShoppingCart, Heart } from "lucide-react";

const ProductList = ({ products, onAddToCart, onToggleWishlist, wishlist, onProductClick }) => {
  const isInWishlist = (id) => wishlist.some((item) => item.id === id);

  return (
    <div className="row">
      {products.map((product) => (
        <div className="col-lg-4 col-md-6 col-sm-12 mb-4" key={product.id}>
          <div className="card h-100 product-card">
            <div className="card-img-wrapper" onClick={() => onProductClick(product)} style={{ cursor: "pointer" }}>
              <img
                src={product.imageUrl || "https://placehold.co/600x400"}
                className="card-img-top"
                alt={product.name}
              />
              <span className="card-category-badge">{product.category?.name}</span>
            </div>
            <div className="card-body d-flex flex-column">
              <h5
                className="card-title"
                onClick={() => onProductClick(product)}
                style={{ cursor: "pointer" }}
              >
                {product.name}
              </h5>
              <p className="card-text text-muted small flex-grow-1">
                {product.description}
              </p>
              <div className="mb-2">
                <StarRating rating={product.rating} size="0.95rem" />
              </div>
              <div className="d-flex justify-content-between align-items-center mt-auto">
                <span className="product-price">
                  ${product.price.toFixed(2)}
                </span>
                <div className="d-flex gap-2">
                  <button
                    className={`btn btn-sm btn-wishlist ${isInWishlist(product.id) ? "wishlisted" : ""}`}
                    onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
                    title={isInWishlist(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <Heart size={16} className={isInWishlist(product.id) ? "text-danger" : ""} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
                  </button>
                  <button
                    className="btn btn-sm btn-add-cart d-flex align-items-center"
                    onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                  >
                    <ShoppingCart size={16} className="me-1" /> Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;
