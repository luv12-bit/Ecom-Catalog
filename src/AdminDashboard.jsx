import { useState } from "react";
import StarRating from "./StarRating";
import { Package, Tags, DollarSign, Star, Edit2, Trash2, PlusCircle, Check, X } from "lucide-react";

const AdminDashboard = ({ products, categories, onRefresh, addToast }) => {
  const [showProductModal, setShowProductModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form states for Product
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodImgUrl, setProdImgUrl] = useState("");
  const [prodCategoryId, setProdCategoryId] = useState("");
  const [prodRating, setProdRating] = useState(0);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      addToast("info", "Uploading image...");
      const response = await fetch("http://localhost:8080/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const url = await response.text();
        setProdImgUrl(url);
        addToast("success", "Image uploaded successfully!");
      } else {
        addToast("error", "Failed to upload image.");
      }
    } catch (err) {
      addToast("error", "Network error during upload.");
    }
  };

  // Form state for Category
  const [newCatName, setNewCatName] = useState("");

  // Admin search
  const [adminSearch, setAdminSearch] = useState("");

  // Bulk delete
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Category rename
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState("");

  // Stats
  const totalProducts = products.length;
  const totalCategories = categories.length;
  const minPrice = products.length ? Math.min(...products.map((p) => p.price)) : 0;
  const maxPrice = products.length ? Math.max(...products.map((p) => p.price)) : 0;
  const avgRating = products.length
    ? (products.reduce((sum, p) => sum + (p.rating || 0), 0) / products.filter((p) => p.rating).length || 0).toFixed(1)
    : "N/A";

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedProduct(null);
    setProdName("");
    setProdDesc("");
    setProdPrice("");
    setProdImgUrl("");
    setProdCategoryId(categories[0]?.id || "");
    setProdRating(0);
    setShowProductModal(true);
  };

  const handleOpenEdit = (product) => {
    setIsEditing(true);
    setSelectedProduct(product);
    setProdName(product.name);
    setProdDesc(product.description || "");
    setProdPrice(product.price);
    setProdImgUrl(product.imageUrl || "");
    setProdCategoryId(product.category?.id || "");
    setProdRating(product.rating || 0);
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();

    if (!prodName.trim()) {
      addToast("error", "Product name is required.");
      return;
    }
    if (!prodCategoryId) {
      addToast("error", "Please select a category.");
      return;
    }
    if (isNaN(parseFloat(prodPrice)) || parseFloat(prodPrice) <= 0) {
      addToast("error", "Please enter a valid price greater than 0.");
      return;
    }

    const payload = {
      name: prodName.trim(),
      description: prodDesc.trim(),
      price: parseFloat(prodPrice),
      imageUrl: prodImgUrl.trim() || "https://placehold.co/600x400",
      rating: prodRating || null,
      category: { id: Number(prodCategoryId) },
    };

    try {
      let response;
      if (isEditing && selectedProduct) {
        response = await fetch(`http://localhost:8080/api/products/${selectedProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        response = await fetch("http://localhost:8080/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (response.ok) {
        addToast("success", `Product successfully ${isEditing ? "updated" : "added"}!`);
        setShowProductModal(false);
        onRefresh();
      } else {
        addToast("error", "Failed to save product. Check backend logs.");
      }
    } catch (err) {
      addToast("error", "Network error: unable to connect to backend.");
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/products/${id}`, { method: "DELETE" });
      if (response.ok) {
        addToast("success", "Product deleted successfully.");
        onRefresh();
      } else {
        addToast("error", "Failed to delete product.");
      }
    } catch (err) {
      addToast("error", "Network error while deleting product.");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    try {
      await Promise.all(
        [...selectedIds].map((id) =>
          fetch(`http://localhost:8080/api/products/${id}`, { method: "DELETE" })
        )
      );
      addToast("success", `${count} product(s) deleted successfully.`);
      setSelectedIds(new Set());
      onRefresh();
    } catch (err) {
      addToast("error", "Error during bulk delete.");
    }
  };

  const toggleSelectId = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredAdminProducts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredAdminProducts.map((p) => p.id)));
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      addToast("error", "Category name cannot be empty.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCatName.trim() }),
      });

      if (response.ok) {
        addToast("success", "Category created successfully!");
        setNewCatName("");
        onRefresh();
      } else {
        addToast("error", "Failed to create category.");
      }
    } catch (err) {
      addToast("error", "Network error while creating category.");
    }
  };

  const handleRenameCategory = async (id) => {
    if (!editingCatName.trim()) return;
    try {
      const response = await fetch(`http://localhost:8080/api/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingCatName.trim() }),
      });
      if (response.ok) {
        addToast("success", "Category renamed.");
        setEditingCatId(null);
        onRefresh();
      } else {
        addToast("error", "Failed to rename category.");
      }
    } catch (err) {
      addToast("error", "Network error while renaming category.");
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/categories/${id}`, { method: "DELETE" });
      if (response.ok) {
        addToast("success", "Category and its products deleted.");
        onRefresh();
      } else {
        addToast("error", "Failed to delete category.");
      }
    } catch (err) {
      addToast("error", "Network error while deleting category.");
    }
  };

  const filteredAdminProducts = products.filter((p) =>
    p.name.toLowerCase().includes(adminSearch.toLowerCase())
  );

  return (
    <div className="admin-container">
      {/* Stats Cards */}
      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="stat-card stat-card-products">
            <div className="stat-icon"><Package size={32} /></div>
            <div className="stat-info">
              <span className="stat-value">{totalProducts}</span>
              <span className="stat-label">Total Products</span>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="stat-card stat-card-categories">
            <div className="stat-icon"><Tags size={32} /></div>
            <div className="stat-info">
              <span className="stat-value">{totalCategories}</span>
              <span className="stat-label">Categories</span>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="stat-card stat-card-price">
            <div className="stat-icon"><DollarSign size={32} /></div>
            <div className="stat-info">
              <span className="stat-value">${minPrice.toFixed(0)}–${maxPrice.toFixed(0)}</span>
              <span className="stat-label">Price Range</span>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="stat-card stat-card-rating">
            <div className="stat-icon"><Star size={32} /></div>
            <div className="stat-info">
              <span className="stat-value">{avgRating}</span>
              <span className="stat-label">Avg Rating</span>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Category Panel */}
        <div className="col-lg-4 col-md-12">
          <div className="card admin-card p-4 h-100">
            <h4 className="mb-3">Manage Categories</h4>
            <form onSubmit={handleAddCategory} className="mb-4">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="New Category Name"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">Add</button>
              </div>
            </form>

            <ul className="list-group list-group-flush max-height-list">
              {categories.map((cat) => (
                <li key={cat.id} className="list-group-item d-flex justify-content-between align-items-center bg-transparent border-border py-3">
                  {editingCatId === cat.id ? (
                    <div className="d-flex gap-2 flex-grow-1">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={editingCatName}
                        onChange={(e) => setEditingCatName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleRenameCategory(cat.id)}
                        autoFocus
                      />
                      <button className="btn btn-sm btn-success" onClick={() => handleRenameCategory(cat.id)}><Check size={16} /></button>
                      <button className="btn btn-sm btn-secondary" onClick={() => setEditingCatId(null)}><X size={16} /></button>
                    </div>
                  ) : (
                    <>
                      <span
                        className="category-name-editable d-flex align-items-center gap-2"
                        onClick={() => { setEditingCatId(cat.id); setEditingCatName(cat.name); }}
                        title="Click to rename"
                      >
                        {cat.name} <Edit2 size={14} className="text-muted" />
                      </span>
                      <button
                        className="btn btn-outline-danger btn-sm rounded-circle px-2 py-1"
                        onClick={() => handleDeleteCategory(cat.id)}
                        title="Delete Category"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Product Panel */}
        <div className="col-lg-8 col-md-12">
          <div className="card admin-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <h4 className="mb-0">Manage Products</h4>
              <div className="d-flex gap-2 align-items-center">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Search products..."
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  style={{ width: "200px" }}
                />
                {selectedIds.size > 0 && (
                  <button className="btn btn-danger btn-sm d-flex align-items-center gap-1" onClick={handleBulkDelete}>
                    <Trash2 size={16} /> Delete {selectedIds.size} Selected
                  </button>
                )}
                <button className="btn btn-success px-4 py-2 d-flex align-items-center gap-1" onClick={handleOpenAdd}>
                  <PlusCircle size={18} /> Add New Product
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle custom-table">
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        checked={selectedIds.size === filteredAdminProducts.length && filteredAdminProducts.length > 0}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Rating</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdminProducts.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(prod.id)}
                          onChange={() => toggleSelectId(prod.id)}
                        />
                      </td>
                      <td>
                        <img
                          src={prod.imageUrl || "https://placehold.co/600x400"}
                          alt={prod.name}
                          className="admin-table-img"
                        />
                      </td>
                      <td>
                        <strong>{prod.name}</strong>
                        <div className="small text-muted text-truncate" style={{ maxWidth: "200px" }}>{prod.description}</div>
                      </td>
                      <td>
                        <span className="badge bg-secondary">{prod.category?.name}</span>
                      </td>
                      <td>${prod.price.toFixed(2)}</td>
                      <td><StarRating rating={prod.rating} size="0.85rem" /></td>
                      <td className="text-end">
                        <button className="btn btn-outline-primary btn-sm me-2" onClick={() => handleOpenEdit(prod)}>
                          <Edit2 size={14} className="me-1" /> Edit
                        </button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => handleDeleteProduct(prod.id)}>
                          <Trash2 size={14} className="me-1" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredAdminProducts.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-muted">No products found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Backdrop & Dialog */}
      {showProductModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content admin-modal">
              <div className="modal-header border-bottom border-secondary">
                <h5 className="modal-title">{isEditing ? "Edit Product" : "Add Product"}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowProductModal(false)}></button>
              </div>
              <form onSubmit={handleProductSubmit}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-8">
                      <div className="mb-3">
                        <label className="form-label text-light">Product Name</label>
                        <input
                          type="text"
                          className="form-control bg-dark border-secondary text-white"
                          placeholder="e.g. Mechanical Keyboard"
                          value={prodName}
                          onChange={(e) => setProdName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label text-light">Category</label>
                        <select
                          className="form-select bg-dark border-secondary text-white"
                          value={prodCategoryId}
                          onChange={(e) => setProdCategoryId(e.target.value)}
                          required
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="row">
                        <div className="col-6 mb-3">
                          <label className="form-label text-light">Price ($)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            className="form-control bg-dark border-secondary text-white"
                            placeholder="e.g. 59.99"
                            value={prodPrice}
                            onChange={(e) => setProdPrice(e.target.value)}
                            required
                          />
                        </div>
                        <div className="col-6 mb-3">
                          <label className="form-label text-light">Rating</label>
                          <StarRating rating={prodRating} size="1.3rem" interactive={true} onChange={setProdRating} />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="form-label text-light">Image (URL or Upload)</label>
                        <div className="mb-2">
                          <input
                            type="text"
                            className="form-control bg-dark border-secondary text-white"
                            placeholder="e.g. https://example.com/image.jpg"
                            value={prodImgUrl}
                            onChange={(e) => setProdImgUrl(e.target.value)}
                          />
                        </div>
                        <input
                          type="file"
                          className="form-control bg-dark border-secondary text-white form-control-sm"
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label text-light">Description</label>
                        <textarea
                          className="form-control bg-dark border-secondary text-white"
                          rows="3"
                          placeholder="Product details and specifications..."
                          value={prodDesc}
                          onChange={(e) => setProdDesc(e.target.value)}
                        ></textarea>
                      </div>
                    </div>
                    {/* Image Preview */}
                    <div className="col-md-4 d-flex align-items-center justify-content-center">
                      <div className="image-preview-container">
                        <p className="text-muted small mb-2 text-center">Image Preview</p>
                        <img
                          src={prodImgUrl || "https://placehold.co/300x200?text=No+Image"}
                          alt="Preview"
                          className="image-preview-img"
                          onError={(e) => { e.target.src = "https://placehold.co/300x200?text=Invalid+URL"; }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top border-secondary">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowProductModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success">{isEditing ? "Save Changes" : "Create Product"}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
