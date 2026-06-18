import { Heart, ShoppingCart, X } from "lucide-react";

const WishlistDrawer = ({ wishlist, onRemove, onMoveToCart, onClose, isOpen }) => {
  return (
    <>
      {isOpen && <div className="drawer-backdrop" onClick={onClose}></div>}
      <div className={`wishlist-drawer ${isOpen ? "drawer-open" : ""}`}>
        <div className="drawer-header">
          <h5 className="mb-0 d-flex align-items-center gap-2"><Heart /> Wishlist</h5>
          <button className="drawer-close" onClick={onClose}>×</button>
        </div>

        <div className="drawer-body">
          {wishlist.length === 0 ? (
            <div className="drawer-empty">
              <div className="drawer-empty-icon"><Heart size={48} /></div>
              <p className="text-muted">Your wishlist is empty</p>
              <p className="text-muted small">Heart some products to save them here!</p>
            </div>
          ) : (
            wishlist.map((item) => (
              <div key={item.id} className="cart-item">
                <img
                  src={item.imageUrl || "https://placehold.co/80x60"}
                  alt={item.name}
                  className="cart-item-img"
                />
                <div className="cart-item-info">
                  <h6 className="cart-item-name">{item.name}</h6>
                  <p className="cart-item-price">${item.price.toFixed(2)}</p>
                </div>
                <div className="wishlist-item-actions">
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => onMoveToCart(item)}
                    title="Move to Cart"
                  >
                    <ShoppingCart size={16} />
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onRemove(item.id)}
                    title="Remove"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default WishlistDrawer;
