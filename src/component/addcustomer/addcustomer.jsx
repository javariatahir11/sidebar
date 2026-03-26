import React, { useState, useEffect } from "react";
import { addCustomer } from "../../api/customerApi";
import { getPackages } from "../../api/packageApi";
import { FaUser, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaBox, FaCalendarAlt, FaWifi, FaDollarSign } from "react-icons/fa";
import "./addcustomer.css";

function AddCustomer() {
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState({ 
    name: "", 
    phone: "", 
    email: "",
    address: "",
    package: "", 
    speed: "", 
    price: "", 
    billingStart: "", // Naya field: Billing Start Date
    expiry: "" // Isko hum manually set nahi karen, auto calculate hoga
  });
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPackages().then(res => setPackages(res.data));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePackage = (e) => {
    const selectedPkgName = e.target.value;
    const pkg = packages.find(p => p.name === selectedPkgName);
    
    if (pkg) {
      setForm({ 
        ...form, 
        package: pkg.name, 
        speed: pkg.speed, 
        price: pkg.price 
      });
    } else {
      setForm({ ...form, package: "", speed: "", price: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation: Agar billing start date nahi hai to error
    if (!form.billingStart) {
      alert("Please select Billing Start Date");
      return;
    }

    setLoading(true);

    try {
      // --- Expiry Date Calculate Karna (1 Month Later) ---
      const startDate = new Date(form.billingStart);
      const expiryDate = new Date(startDate);
      
      // 1 Month badha dein
      expiryDate.setMonth(expiryDate.getMonth() + 1);
      
      // Format: YYYY-MM-DD (HTML date input format)
      const formattedExpiry = expiryDate.toISOString().split('T')[0];

      // Payload ready karein
      const payload = { 
        ...form, 
        price: Number(form.price),
        expiry: formattedExpiry, // Calculated expiry date
        status: "Running" // Naya customer by default Running hoga
      };

      await addCustomer(payload);
      alert(`Customer Added Successfully!\nExpiry Date: ${formattedExpiry}`);
     
      // Form Reset
      setForm({ 
        name: "", phone: "", email: "", address: "", 
        package: "", speed: "", price: "", billingStart: "", expiry: "" 
      });
    } catch (err) {
      alert("Error adding customer");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-cust-container">
      
      {/* Header */}
      <div className="ac-header">
        <div className="ac-title">
          <FaUser className="ac-icon" />
          <div>
            <h2>New Customer</h2>
            <p>Fill in the details to add a new connection</p>
          </div>
        </div>
      </div>

      <div className="ac-content">
        <form onSubmit={handleSubmit} className="ac-form-card">
          
          {/* Section 1: Personal Info */}
          <div className="form-section">
            <h3>Personal Information</h3>
            <div className="form-grid">
              <div className="input-group">
                <FaUser className="input-icon" />
                <input 
                  name="name" 
                  placeholder="Full Name" 
                  onChange={handleChange} 
                  value={form.name} 
                  required 
                />
              </div>
              
              <div className="input-group">
                <FaPhoneAlt className="input-icon" />
                <input 
                  name="phone" 
                  placeholder="Phone Number" 
                  onChange={handleChange} 
                  value={form.phone} 
                  required 
                />
              </div>

              <div className="input-group full-width">
                <FaEnvelope className="input-icon" />
                <input 
                  name="email" 
                  type="email"
                  placeholder="Email Address" 
                  onChange={handleChange} 
                  value={form.email} 
                />
              </div>

              <div className="input-group full-width">
                <FaMapMarkerAlt className="input-icon" />
                <input 
                  name="address" 
                  placeholder="Full Address" 
                  onChange={handleChange} 
                  value={form.address} 
                  required 
                />
              </div>
            </div>
          </div>

          {/* Section 2: Package Details */}
          <div className="form-section">
            <h3>Package Details</h3>
            
            <div className="input-group">
              <FaBox className="input-icon" />
              <select onChange={handlePackage} value={form.package} required>
                <option value="" disabled>Select Package</option>
                {packages.map(p => (
                  <option key={p._id} value={p.name}>{p.name}</option>
                ))}
              </select>
            </div>

            {form.package && (
              <div className="package-info-display animated fadeIn">
                <div className="pkg-detail-item">
                  <FaWifi className="pkg-icon" />
                  <div>
                    <span>Speed</span>
                    <p>{form.speed}</p>
                  </div>
                </div>
                <div className="pkg-detail-item highlight">
                  <FaDollarSign className="pkg-icon" />
                  <div>
                    <span>Price</span>
                    <p>${form.price}/mo</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Connection Settings (Updated) */}
          <div className="form-section">
            <h3>Connection Settings</h3>
            
            {/* Billing Start Date - User Input */}
            <div className="input-group">
              <FaCalendarAlt className="input-icon" />
              <input 
                name="billingStart" 
                type="date" 
                onChange={handleChange} 
                value={form.billingStart} 
                required 
              />
            </div>

            {/* Info Note for User */}
            {form.billingStart && (
              <p style={{ fontSize: "13px", color: "#666", marginTop: "5px" }}>
                ⏳ Customer will automatically expire after 1 month of the selected date.
              </p>
            )}
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "Saving..." : "Add Customer"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default AddCustomer;