import { useState, useEffect, useCallback } from "react";

const PriceRangeSlider = ({ products, onRangeChange }) => {
  const prices = products.map((p) => p.price);
  const absMin = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const absMax = prices.length ? Math.ceil(Math.max(...prices)) : 1000;

  const [minVal, setMinVal] = useState(absMin);
  const [maxVal, setMaxVal] = useState(absMax);

  useEffect(() => {
    setMinVal(absMin);
    setMaxVal(absMax);
  }, [absMin, absMax]);

  const handleMinChange = (e) => {
    const val = Math.min(Number(e.target.value), maxVal - 1);
    setMinVal(val);
    onRangeChange(val, maxVal);
  };

  const handleMaxChange = (e) => {
    const val = Math.max(Number(e.target.value), minVal + 1);
    setMaxVal(val);
    onRangeChange(minVal, val);
  };

  const getPercent = useCallback(
    (value) => Math.round(((value - absMin) / (absMax - absMin || 1)) * 100),
    [absMin, absMax]
  );

  return (
    <div className="price-range-slider">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="price-range-label">${minVal}</span>
        <span className="price-range-label">${maxVal}</span>
      </div>
      <div className="slider-container">
        <input
          type="range"
          min={absMin}
          max={absMax}
          value={minVal}
          onChange={handleMinChange}
          className="thumb thumb-min"
        />
        <input
          type="range"
          min={absMin}
          max={absMax}
          value={maxVal}
          onChange={handleMaxChange}
          className="thumb thumb-max"
        />
        <div className="slider-track">
          <div
            className="slider-range"
            style={{
              left: `${getPercent(minVal)}%`,
              width: `${getPercent(maxVal) - getPercent(minVal)}%`,
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default PriceRangeSlider;
