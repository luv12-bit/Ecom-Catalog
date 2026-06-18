import StarRating from "./StarRating";
import { ShoppingCart, Heart, X } from "lucide-react";

const ProductDetailModal = ({ product, onClose, onAddToCart, onToggleWishlist, isInWishlist }) => {
  if (!product) return null;

  return (
    <div className="detail-modal-backdrop" onClick={onClose}>
      <div className="detail-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="detail-modal-close d-flex align-items-center justify-content-center" onClick={onClose} aria-label="Close"><X size={20} /></button>

        <div className="detail-modal-body">
          {/* Image Section */}
          <div className="detail-modal-image-wrapper">
            <img
              src={product.imageUrl || "https://placehold.co/600x400"}
              alt={product.name}
              className="detail-modal-image"
            />
            <span className="detail-modal-category-badge">
              {product.category?.name}
            </span>
          </div>

          {/* Info Section */}
          <div className="detail-modal-info">
            <h2 className="detail-modal-title">{product.name}</h2>

            <div className="mb-3">
              <StarRating rating={product.rating} size="1.3rem" />
            </div>

            <p className="detail-modal-price">${product.price.toFixed(2)}</p>

            <div className="detail-modal-divider"></div>

            <h6 className="text-muted mb-2">Description</h6>
            <p className="detail-modal-description">
              {product.description || "No description available for this product."}
            </p>

            <div className="detail-modal-divider"></div>

            <div className="detail-modal-actions">
              <button
                className="btn detail-btn-cart d-flex align-items-center justify-content-center gap-2"
                onClick={() => onAddToCart(product)}
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>
              <button
                className={`btn detail-btn-wishlist d-flex align-items-center justify-content-center gap-2 ${isInWishlist ? "wishlisted" : ""}`}
                onClick={() => onToggleWishlist(product)}
              >
                <Heart size={18} className={isInWishlist ? "text-danger" : ""} fill={isInWishlist ? "currentColor" : "none"} /> {isInWishlist ? "In Wishlist" : "Add to Wishlist"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
