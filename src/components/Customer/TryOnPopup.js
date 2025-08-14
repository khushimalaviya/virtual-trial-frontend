import React, { useState } from "react";
import TryOnForm from "./TryOnForm"; // adjust path if needed
import "../../styles/TryOnPopup.css";
import "@fortawesome/fontawesome-free/css/all.min.css";


const TryOnPopup = ({ onClose }) => {
  const [showForm, setShowForm] = useState(false);
  const [minimized, setMinimized] = useState(false); // New state for minimized view

  const handleTryOnClick = () => {
    setShowForm(true);
    setMinimized(false); // Show the full form when clicked
  };

  const handleClosePopup = () => {
    setMinimized(true); // Minimize the popup instead of closing it
  };

  const handleReopenPopup = () => {
    setMinimized(false); // Reopen the popup
  };

  return (
    <div className={`tryon-popup-overlay ${minimized ? "minimized" : ""}`}>
      <div className="tryon-popup">
        {!minimized ? (
          <>
            <button className="close-btn" onClick={handleClosePopup}>
              ✕
            </button>
            <h5>👕 Size Recommendation</h5>
            <p>Want help choosing the right size?</p>

            {!showForm ? (
              <button className="popup-link" onClick={handleTryOnClick}>
                Start Virtual Try-On
              </button>
            ) : (
              <TryOnForm onClose={() => setShowForm(false)} />
            )}
          </>
        ) : (
          <button className="reopen-btn" onClick={handleReopenPopup}>
  <i className="fas fa-ruler" style={{ transform: "rotate(90deg)" }}></i>
</button>


        )}
      </div>
    </div>
  );
};

export default TryOnPopup;
