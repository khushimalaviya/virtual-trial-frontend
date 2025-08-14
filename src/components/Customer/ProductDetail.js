import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "../../styles/Catalog.css";

const ProductDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const initialBrandId = location.state?.brand_id || "";
  const initialCategoryId = location.state?.category_id || "";

  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [completeLookRecommendations, setCompleteLookRecommendations] = useState([]);
  const [sizeChart, setSizeChart] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [displayedImage, setDisplayedImage] = useState(null);

  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);

  // Helper: construct image path
  const getImagePath = (url) => {
    if (!url) return "/clothe-images/default-placeholder.jpg";
    const parts = url.split("/");
    const brand = parts[parts.length - 3];
    const category = parts[parts.length - 2];
    const filename = parts[parts.length - 1];
    return `/clothe-images/${brand}/${category}/${filename}`;
  };

  // Helper: get color image (custom or fallback)
  const getColorImagePath = (color) => {
    if (color.image_url) return getImagePath(color.image_url);
    if (!product) return "/clothe-images/default-placeholder.jpg";

    const brand = product.brand?.name?.toLowerCase() || "unknown";
    const category = product.category?.name?.toLowerCase() || "unknown";
    const colorName = color.name?.toLowerCase().replace(/\s/g, "-");
    return `/clothe-images/${brand}/${category}/${colorName}.jpg`;
  };

  const fetchProductById = async (chartId) => {
    const res = await axios.get("http://localhost:5001/api/clothes");
    const found = res.data.find(item => item.chart_id === chartId);
    return found || null;
  };

  const fetchSizesAndColors = async (brandId, categoryId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/product/${brandId}/${categoryId}`);
      setSizes(res.data.sizes || []);
      setColors(res.data.colors || []);
    } catch (err) {
      console.error("Error fetching sizes/colors:", err);
      setSizes([]);
      setColors([]);
    }
  };

  const fetchSizeChart = async (brandId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/size-chart/${brandId}`);
      setSizeChart(res.data);
    } catch (err) {
      console.error("Error fetching size chart:", err);
      setSizeChart(null);
    }
  };

  const loadProductData = async (chartId, brandId, categoryId) => {
    const prod = await fetchProductById(chartId);
    setProduct(prod);
    setDisplayedImage(getImagePath(prod?.image_url));
    setSelectedSize('');
    setSelectedColor('');
    fetchSizesAndColors(brandId, categoryId);
    fetchSizeChart(brandId);
  };

  useEffect(() => {
    loadProductData(id, initialBrandId, initialCategoryId);
    axios.get(`http://localhost:5001/api/recommend/${id}`)
      .then(res => setRecommendations(res.data))
      .catch(err => console.error("Error fetching recommendations:", err));

    axios.get(`http://localhost:5001/api/complete-look/${id}`)
      .then(res => setCompleteLookRecommendations(res.data))
      .catch(err => console.error("Error fetching complete look recommendations:", err));
  }, [id]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserId(parsedUser.userId || '');
    }
    setLoading(false);
  }, []);

  const handleSizeClick = (sizeId) => setSelectedSize(sizeId);

  const handleColorClick = (color) => {
    setSelectedColor(color._id);
    const imgPath = getColorImagePath(color);
    setDisplayedImage(imgPath);
  };

  const toggleSizeChartModal = () => setShowModal(!showModal);

  const handleRecommendationClick = async (rec) => {
    setRecommendations([]); // Optional: clear while loading
    setCompleteLookRecommendations([]);
    const newChartId = rec.chart_id;
    const brandId = rec.brand?._id || rec.brand_id;
    const categoryId = rec.category?._id || rec.category_id;
    await loadProductData(newChartId, brandId, categoryId);

    const [recRes, completeRes] = await Promise.all([
      axios.get(`http://localhost:5001/api/recommend/${newChartId}`),
      axios.get(`http://localhost:5001/api/complete-look/${newChartId}`)
    ]);

    setRecommendations(recRes.data);
    setCompleteLookRecommendations(completeRes.data);
  };

  return (
    <div className="container py-5">
      <br /><br />
      {product ? (
        <div className="card mb-5 shadow-sm p-4">
          <div className="row g-4">
            <div className="col-md-4">
              <img
                src={displayedImage}
                alt="product"
                className="img-fluid rounded"
                style={{ height: "350px", objectFit: "cover" }}
                onError={(e) => (e.target.src = "/clothe-images/default-placeholder.jpg")}
              />
            </div>
            <div className="col-md-8">
              <p style={{ color: "#8a445d" }}><strong>Brand:</strong> {product.brand?.name}</p>
              <p style={{ color: "#8a445d" }}><strong>Category:</strong> {product.category?.name}</p>

              <p style={{ color: "#8a445d" }}><strong>Available Sizes:</strong></p>
              <div className="row">
                <div className="d-flex flex-wrap justify-content-start">
                  {sizes.map((size, idx) => (
                    <div key={idx} className="size-item m-1">
                      <div
                        className={`size-item-container d-flex align-items-center justify-content-between ${selectedSize === size._id ? "highlighted" : ""}`}
                        onClick={() => handleSizeClick(size._id)}
                        style={{
                          cursor: "pointer",
                          padding: "8px 16px",
                          border: selectedSize === size._id ? "2px solid #8a445d" : "1px solid #ccc",
                          borderRadius: "25px",
                          backgroundColor: selectedSize === size._id ? "#f0e6f3" : "transparent",
                          transition: "all 0.3s ease"
                        }}
                      >
                        {size.size_id}
                      </div>
                    </div>
                  ))}
                  &nbsp;&nbsp;&nbsp;&nbsp;

                  {/* Show the "View Size Chart" button after all sizes */}
                  <div className="mt-2">
                    <button
                      onClick={toggleSizeChartModal}
                      className="btn btn-outline-secondary"
                    >
                      Size Chart
                    </button>
                  </div>
                </div>
              </div>

              <p style={{ color: "#8a445d" }}><strong>Available Colors:</strong></p>
              <div className="d-flex flex-wrap">
                {colors.map((color, idx) => (
                  <img
                    key={idx}
                    src={getColorImagePath(color)}
                    alt={color.name}
                    onClick={() => handleColorClick(color)}
                    style={{
                      width: "50px",
                      height: "50px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      border: selectedColor === color._id ? "3px solid #8a445d" : "1px solid #ccc",
                      marginRight: "8px",
                      cursor: "pointer"
                    }}
                    onError={(e) => (e.target.src = "/clothe-images/default-placeholder.jpg")}
                  />
                ))}
              </div>

              <div className="mt-3">
                {userId && (
                  <button
                    className="btn btn-warning me-3"
                    onClick={() => {
                      if (!selectedSize) {
                        alert("Please select a size before continuing to Try-On.");
                        return;
                      }
                      const brandObjectId = product.brand?._id || product.brand_id || '';
                      const categoryObjectId = product.category?._id || product.category_id || '';
                      const description = product.description || 'No description available'; // Product description
                      const imagePath = displayedImage || '/clothe-images/default-placeholder.jpg'; // Product image path

                      // 🔍 Log details
                      console.log("🔍 Try-On Details:", {
                        userId,
                        brandId: brandObjectId,
                        categoryId: categoryObjectId,
                        sizeId: selectedSize,
                        description,
                        image: imagePath,
                      });

                      navigate(
                        `/try-on?image=${encodeURIComponent(imagePath)}&userId=${userId}&brandId=${brandObjectId}&categoryId=${categoryObjectId}&sizeId=${selectedSize}&description=${encodeURIComponent(description)}`
                      );
                    }}
                  >
                    Try Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p>Loading product...</p>
      )}

      {showModal && sizeChart && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Size Chart for {sizeChart.brand_id?.name}</h5>
                <button type="button" className="btn-close" onClick={toggleSizeChartModal}></button>
              </div>
              <div className="modal-body">
                <table className="table table-bordered table-striped">
                  <thead>
                    <tr>
                      <th>Label</th>
                      <th>Bust (in)</th>
                      <th>Waist (in)</th>
                      <th>Hip (in)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sizeChart.sizes.map((sz, i) => (
                      <tr key={i}>
                        <td>{sz.size}</td>
                        <td>{sz.bust}</td>
                        <td>{sz.waist}</td>
                        <td>{sz.hip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={toggleSizeChartModal}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <hr />
      <h4 className="mb-4 text-gradient">Recommended Products</h4>
      <div className="row">
        {recommendations.length > 0 ? (
          recommendations.map((rec, idx) => (
            <div key={idx} className="col-md-3 mb-4">
              <div
                className="card h-100 shadow-sm"
                style={{ cursor: "pointer" }}
                onClick={() => handleRecommendationClick(rec)}
              >
                <img
                  src={getImagePath(rec.image_url)}
                  alt="rec"
                  className="card-img-top"
                  style={{ height: "350px", objectFit: "cover" }}
                  onError={(e) => (e.target.src = "/clothe-images/default-placeholder.jpg")}
                />
                <div className="card-body">
                  <p className="mb-1" style={{ color: "#8a445d" }}><strong>Brand:</strong> {rec.brand?.name}</p>
                  <p className="mb-1" style={{ color: "#8a445d" }}><strong>Category:</strong> {rec.category?.name}</p>
                  <p className="mb-1" style={{ color: "#8a445d" }}><strong>Size:</strong> {rec.size?.name}</p>
                  <p className="mb-1" style={{ color: "#8a445d" }}><strong>Color:</strong> {rec.color?.name}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No recommendations available.</p>
        )}
      </div>
      <hr />
      <h4 className="mb-4 text-success">Complete the Look</h4>
      <div className="row">
        {completeLookRecommendations.length > 0 ? (
          completeLookRecommendations.map((rec, idx) => (
            <div key={idx} className="col-md-3 mb-4">
              <div className="card h-100 shadow-sm" style={{ cursor: "pointer" }} onClick={() => handleRecommendationClick(rec)}>
                <img src={getImagePath(rec.image_url)} alt="rec" className="card-img-top" style={{ height: "350px", objectFit: "cover" }} />
                <div className="card-body">
                  <span className="badge bg-success mb-2">Pair it with</span>
                  <p className="mb-1" style={{ color: "#14532d" }}><strong>Brand:</strong> {rec.brand?.name}</p>
                  <p className="mb-1" style={{ color: "#14532d" }}><strong>Category:</strong> {rec.category?.name}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No matching combinations found.</p>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
