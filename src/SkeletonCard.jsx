const SkeletonCard = () => {
  return (
    <div className="col-lg-4 col-md-6 col-sm-12 mb-4">
      <div className="card h-100 skeleton-card">
        <div className="skeleton-img skeleton-pulse"></div>
        <div className="card-body">
          <div className="skeleton-line skeleton-title skeleton-pulse"></div>
          <div className="skeleton-line skeleton-text skeleton-pulse"></div>
          <div className="skeleton-line skeleton-text short skeleton-pulse"></div>
          <div className="d-flex justify-content-between align-items-center mt-3">
            <div className="skeleton-line skeleton-price skeleton-pulse"></div>
            <div className="skeleton-line skeleton-btn skeleton-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
