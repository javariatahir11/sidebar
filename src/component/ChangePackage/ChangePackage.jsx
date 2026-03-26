import { useState, useEffect } from "react";
import { changePackage } from "../../api/customerApi";
import { getPackages } from "../../api/packageApi";
import "../dashbord/dashbord.css";

function ChangePackage({ onClose, customerName, customerId }) {
  const [selectedPkg, setSelectedPkg] = useState("");
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const res = await getPackages();
        setPackages(res.data);
      } catch (err) {
        console.error("Failed to load packages");
      }
    };
    fetchPackages();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedPkg) {
      setMessage("Please select a package");
      return;
    }
    
    // Find package details to update price/speed as well
    const pkgDetails = packages.find(p => p.name === selectedPkg);

    try {
      setLoading(true);
      // Sending package name, price, and speed to backend
      await changePackage(customerId, { 
        package: selectedPkg,
        price: pkgDetails.price,
        speed: pkgDetails.speed
      });
      setMessage("Package changed successfully!");
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      console.error(err);
      setMessage("Error changing package");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-package-notif">
      <button className="close-btn" onClick={onClose}>×</button>

      <h4>Change Package {customerName ? `for ${customerName}` : ""}</h4>

      {message && <p className="message">{message}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Select New Package*</label>
          <select 
            value={selectedPkg} 
            onChange={(e) => setSelectedPkg(e.target.value)}
            required
          >
            <option value="">-- Select Package --</option>
            {packages.map(p => (
              <option key={p._id} value={p.name}>
                {p.name} ({p.speed} - ${p.price})
              </option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Package"}
        </button>
      </form>
    </div>
  );
}

export default ChangePackage;