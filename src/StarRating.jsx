const StarRating = ({ rating, size = "1rem", interactive = false, onChange }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="star-rating d-inline-flex align-items-center gap-1">
      {stars.map((star) => (
        <span
          key={star}
          className={`star ${star <= (rating || 0) ? "star-filled" : "star-empty"} ${interactive ? "star-interactive" : ""}`}
          style={{ fontSize: size, cursor: interactive ? "pointer" : "default" }}
          onClick={() => interactive && onChange && onChange(star)}
          role={interactive ? "button" : undefined}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          {star <= (rating || 0) ? "★" : "☆"}
        </span>
      ))}
      {rating && <span className="rating-text ms-1 small text-muted">({rating}/5)</span>}
    </div>
  );
};

export default StarRating;
