import { ShoppingCart as CartIcon, Trash2 } from "lucide-react";

const ShoppingCart = ({ cart, onUpdateQty, onRemove, onClear, onClose, isOpen }) => {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <>
      {isOpen && <div className="drawer-backdrop" onClick={onClose}></div>}
      <div className={`cart-drawer ${isOpen ? "drawer-open" : ""}`}>
        <div className="drawer-header">
          <h5 className="mb-0 d-flex align-items-center gap-2"><CartIcon /> Shopping Cart</h5>
          <button className="drawer-close" onClick={onClose}>×</button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="drawer-empty">
              <div className="drawer-empty-icon"><CartIcon size={48} /></div>
              <p className="text-muted">Your cart is empty</p>
              <p className="text-muted small">Add some products to get started!</p>
            </div>
          ) : (
            cart.map((item) => (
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
                <div className="cart-item-controls">
                  <button
                    className="qty-btn"
                    onClick={() => onUpdateQty(item.id, item.qty - 1)}
                    disabled={item.qty <= 1}
                  >
                    −
                  </button>
                  <span className="qty-value">{item.qty}</span>
                  <button
                    className="qty-btn"
                    onClick={() => onUpdateQty(item.id, item.qty + 1)}
                  >
                    +
                  </button>
                </div>
                <button className="cart-remove-btn" onClick={() => onRemove(item.id)} title="Remove">
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            <div className="cart-summary">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-muted">Items</span>
                <span>{totalItems}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="fw-bold">Subtotal</span>
                <span className="fw-bold cart-subtotal">${subtotal.toFixed(2)}</span>
              </div>
            </div>
            <button className="btn btn-clear-cart w-100 mt-2 d-flex align-items-center justify-content-center gap-2" onClick={onClear}>
              <Trash2 size={18} /> Clear Cart
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default ShoppingCart;
