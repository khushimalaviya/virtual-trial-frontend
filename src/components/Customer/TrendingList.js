import React, { useEffect, useState } from "react";
import { Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../../styles/TrendingList.css";

const TrendingList = ({ selectedBrand, selectedCategory }) => {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/trending")
      .then((res) => res.json())
      .then((data) => {
        setTrending(data.trending || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ Failed to fetch trending items:", err);
        setLoading(false);
      });
  }, []);

  // ✅ Filter based on selected brand & category
  const filteredTrending = trending.filter((item) => {
    const matchBrand =
      !selectedBrand || item.brand_id === selectedBrand;
    const matchCategory =
      !selectedCategory || item.category_id === selectedCategory;
    return matchBrand && matchCategory;
  });

  if (loading) return <p>Loading trending items...</p>;
  if (filteredTrending.length === 0) return <p>No trending items found.</p>;

  return (
    <div className="trending-list mb-5">
      <h3 className="mb-3 text-gradient">🔥 Trending Now</h3>
      <div className="row g-4">
        {filteredTrending.slice(0, 4).map((product, idx) => (
          <div
            key={product._id || `${product.brand_id}-${product.category_id}-${idx}`}
            className="col-md-3"
          >
            <Card className="shadow border-0 trending-card">
              <Card.Img
                variant="top"
                src={product.image_url}
                alt={`${product.brand_name || "Brand"} - ${product.category_name || "Category"}`}
                className="img-fluid"
              />
              <Card.Body className="text-center">
                <Card.Title className="text-muted small">
                  {product.brand_name || "Unknown Brand"}
                </Card.Title>
                <Card.Text className="text-muted">
                  {product.category_name || "Unknown Item"}
                </Card.Text>
                <Button
                  className="w-80 try-now-btn"
                  onClick={() =>
                    navigate(`/product/${product.chart_id || product._id}`, {
                      state: {
                        brand_id: product.brand_id,
                        category_id: product.category_id,
                      },
                    })
                  }
                >
                  View More
                </Button>
              </Card.Body>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrendingList;
