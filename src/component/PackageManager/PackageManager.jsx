import React, { useState, useEffect } from "react";
import { getPackages, addPackage, deletePackage, updatePackage } from "../../api/packageApi";
import { FaRocket, FaWifi, FaTrashAlt, FaPlusCircle, FaDollarSign, FaEdit, FaTimes } from "react-icons/fa";
import "./PackageManager.css";

function PackageManager() {
  const [packages, setPackages] = useState([]);
  const [name, setName] = useState("");
  const [speed, setSpeed] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  
  // --- NEW STATE for Editing ---
  const [editId, setEditId] = useState(null); // Stores the ID of the package being edited

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const res = await getPackages();
      setPackages(res.data);
    } catch (error) {
      console.error("Error fetching packages", error);
    }
  };

  // --- Handle Edit Button Click ---
  const handleEditClick = (pkg) => {
    setEditId(pkg._id);
    setName(pkg.name);
    setSpeed(pkg.speed);
    setPrice(pkg.price);
    // Optional: Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- Handle Cancel Edit ---
  const handleCancelEdit = () => {
    setEditId(null);
    setName("");
    setSpeed("");
    setPrice("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !speed || !price) return;
    
    setLoading(true);
    try {
      if (editId) {
        // --- UPDATE LOGIC ---
        await updatePackage(editId, { name, speed, price: Number(price) });
        alert("Package updated successfully!");
      } else {
        // --- ADD LOGIC ---
        await addPackage({ name, speed, price: Number(price) });
      }
      
      // Reset form
      handleCancelEdit();
      fetchPackages();
    } catch (error) {
      console.error("Error saving package", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Delete this package?")) {
      // If deleting the item currently being edited, clear the form
      if (editId === id) handleCancelEdit();
      
      await deletePackage(id);
      fetchPackages();
    }
  };

  return (
    <div className="pm-container">
      
      {/* Header */}
      <div className="pm-header">
        <div className="pm-title">
          <FaRocket className="pm-icon" />
          <div>
            <h2>Package Manager</h2>
            <p>Create and manage your service plans</p>
          </div>
        </div>
      </div>

      <div className="pm-content">
        
        {/* Left Side: Add/Edit Form */}
        <div className="pm-form-card">
          {/* Change Title based on mode */}
          <div className="form-card-header">
            <h3>{editId ? "Edit Package" : "Add New Package"}</h3>
            {editId && (
              <button onClick={handleCancelEdit} className="btn-cancel-edit">
                <FaTimes /> Cancel
              </button>
            )}
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Package Name</label>
              <div className="input-icon-wrapper">
                <input 
                  placeholder="e.g. Basic, Premium" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Speed</label>
              <div className="input-icon-wrapper">
                <FaWifi className="input-icon" />
                <input 
                  placeholder="e.g. 10 Mbps" 
                  value={speed} 
                  onChange={(e) => setSpeed(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Price ($)</label>
              <div className="input-icon-wrapper">
                <FaDollarSign className="input-icon" />
                <input 
                  placeholder="e.g. 20" 
                  value={price} 
                  onChange={(e) => setPrice(e.target.value)} 
                  required 
                  type="number"
                />
              </div>
            </div>

            <button 
              type="submit" 
              className={`btn-add ${editId ? 'btn-update' : ''}`} 
              disabled={loading}
            >
              <FaPlusCircle /> {loading ? "Saving..." : (editId ? "Update Package" : "Add Package")}
            </button>
          </form>
        </div>

        {/* Right Side: List */}
        <div className="pm-list-section">
          <div className="list-header">
            <h3>Available Plans ({packages.length})</h3>
          </div>

          <div className="pm-grid">
            {packages.length > 0 ? (
              packages.map(p => (
                <div key={p._id} className={`pm-card ${editId === p._id ? 'editing' : ''}`}>
                  <div className="pm-card-top">
                    <h4>{p.name}</h4>
                    {/* Action Buttons */}
                    <div className="pm-card-actions">
                      <button 
                        onClick={() => handleEditClick(p)} 
                        className="btn-edit-icon"
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        onClick={() => handleDelete(p._id)} 
                        className="btn-delete-icon"
                        title="Delete"
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  </div>
                  
                  <div className="pm-card-body">
                    <div className="pm-stat">
                      <FaWifi /> <span>{p.speed}</span>
                    </div>
                    <div className="pm-price-tag">
                      ${p.price}<span>/mo</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-packages">
                <p>No packages found. Add your first plan!</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default PackageManager;