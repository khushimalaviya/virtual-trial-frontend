import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../styles/TryOnForm.css";

const TryOnForm = ({ onClose }) => {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState("");
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hips, setHips] = useState("");
  const [userId, setUserId] = useState(""); // Dynamic user ID
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [apiError, setApiError] = useState("");

  // Load userId from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.userId) {
          setUserId(parsedUser.userId);
        } else {
          setError("User ID missing in stored data.");
        }
      } catch {
        setError("Invalid user data. Please login again.");
      }
    } else {
      setError("User not found. Please login again.");
    }
    setLoading(false);
  }, []);

  const isFormValid = () => {
    return (
      height > 0 &&
      weight > 0 &&
      age > 0 &&
      bust > 0 &&
      waist > 0 &&
      userId
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormValid()) {
      alert("Please fill out all required fields with valid values.");
      return;
    }

    const formData = {
      user_id: userId,
      height,
      weight,
      age,
      bust,
      waist,
    };

    if (hips) formData.hips = hips;

    try {
      const res = await axios.post(
        "http://localhost:5000/api/sizerecommendations/recommend-size",
        formData
      );
      setResult(res.data);
      setApiError("");
    } catch (err) {
      console.error(err);
      setApiError("Could not get size recommendation. Please try again.");
    }
  };

  return (
    <div className="tryon-form-container">
      <button className="close-btn" onClick={onClose}>
        ✕
      </button>
      <h3>📏 Body Measurements</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-section">
          {[
            "Weight (kg)",
            "Age",
            "Height (cm)",
            "Bust (cm)",
            "Waist (cm)",
            "Hips (cm) (Optional)",
          ].map((label, i) => {
            const keys = ["weight", "age", "height", "bust", "waist", "hips"];
            const setters = [
              setWeight,
              setAge,
              setHeight,
              setBust,
              setWaist,
              setHips,
            ];
            const values = [weight, age, height, bust, waist, hips];

            return (
              <div className="form-group" key={i}>
                <label>{label}</label>
                <input
                  type="number"
                  value={values[i]}
                  onChange={(e) => setters[i](e.target.value)}
                  placeholder={`Enter your ${keys[i]}`}
                  min="1"
                />
              </div>
            );
          })}
        </div>

        <button className="submit-btn" type="submit" disabled={!isFormValid()}>
          Get Size
        </button>
      </form>

      {apiError && <p style={{ color: "red" }}>{apiError}</p>}

      {result && (
        <div className="result-section">
          <p>✅ Recommended Size: {result.size}</p>
        </div>
      )}
    </div>
  );
};

export default TryOnForm;
