import React, { useState, useEffect } from "react";
import { getCustomers, updateCustomer, deleteCustomer } from "../../api/customerApi";
import { FaPlay, FaEdit, FaTrash, FaRedo, FaTimes, FaSave } from "react-icons/fa";
import "./RunningConnections.css";

function RunningConnections() {
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadRunning();
  }, []);

  // Sirf Running Customers Load Karein
  const loadRunning = async () => {
    try {
      const res = await getCustomers();
      // Filter only Running customers
      const runningData = res.data.filter(c => c.status === "Running");
      setCustomers(runningData);
    } catch (error) {
      console.error("Error loading running connections", error);
    }
  };

  // Delete Function
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this connection?")) {
      await deleteCustomer(id);
      loadRunning();
      setSelected(null);
    }
  };

  // Renew Function (Expiry + 1 Month)
  const handleRenew = async (customer) => {
    if (!window.confirm(`Renew connection for ${customer.name}?`)) return;

    let newExpiry;
    // Agar expiry date hai to use karein, warna aaj ki date le lein
    if (customer.expiry) {
      newExpiry = new Date(customer.expiry);
    } else {
      newExpiry = new Date();
    }
    
    // 1 Month badha dein
    newExpiry.setMonth(newExpiry.getMonth() + 1);

    try {
      await updateCustomer(customer._id, { 
        expiry: newExpiry,
        status: "Running" // Ensure status remains running
      });
      alert("✅ Connection Renewed Successfully!");
      loadRunning();
      setSelected({...selected, expiry: newExpiry}); // UI update
    } catch (error) {
      console.error("Renew failed", error);
      alert("Error renewing connection");
    }
  };

  // Edit Form Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = {
      name: form.name.value,
      phone: form.phone.value,
      address: form.address.value,
      package: form.package.value,
      price: Number(form.price.value),
    };

    try {
      await updateCustomer(selected._id, data);
      setIsEdit(false);
      loadRunning();
    } catch (error) {
      console.error("Update failed", error);
    }
  };

  // Search Logic
  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <div className="rc-container">
      
      {/* Header */}
      <div className="rc-header">
        <div className="rc-title">
          <FaPlay className="rc-icon pulse" />
          <div>
            <h2>Running Connections</h2>
            <p>Active internet connections ({customers.length})</p>
          </div>
        </div>
        <input 
          type="text" 
          placeholder="🔍 Search..." 
          className="rc-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rc-content">
        {/* Table Section */}
        <div className="rc-table-wrapper">
          <table className="rc-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Package</th>
                <th>Expiry</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map(c => {
                  const isExpiringSoon = c.expiry && (new Date(c.expiry) < new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)); // 5 days left check
                  
                  return (
                    <tr 
                      key={c._id} 
                      onClick={() => { setSelected(c); setIsEdit(false); }}
                      className={selected?._id === c._id ? "active-row" : ""}
                    >
                      <td>{c.name}</td>
                      <td>{c.phone}</td>
                      <td><span className="pkg-badge">{c.package}</span></td>
                      <td className={isExpiringSoon ? "text-red" : ""}>
                        {c.expiry ? new Date(c.expiry).toLocaleDateString() : "N/A"}
                        {isExpiringSoon && <span className="expiring-tag">Expiring</span>}
                      </td>
                      <td className="action-btns">
                        <button className="btn-renew" onClick={(e) => { e.stopPropagation(); handleRenew(c); }} title="Renew 1 Month">
                          <FaRedo />
                        </button>
                        <button className="btn-edit-sm" onClick={(e) => { e.stopPropagation(); setSelected(c); setIsEdit(true); }} title="Edit">
                          <FaEdit />
                        </button>
                        <button className="btn-delete-sm" onClick={(e) => { e.stopPropagation(); handleDelete(c._id); }} title="Delete">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">No running connections found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Side Panel */}
        <div className="rc-panel">
          {selected ? (
            !isEdit ? (
              <div className="rc-card">
                <h3>{selected.name}</h3>
                <p className="sub-text">{selected.address}</p>
                
                <div className="detail-grid">
                  <div className="d-item">
                    <span>Phone</span>
                    <p>{selected.phone}</p>
                  </div>
                  <div className="d-item">
                    <span>Package</span>
                    <p>{selected.package}</p>
                  </div>
                  <div className="d-item">
                    <span>Price</span>
                    <p>${selected.price}</p>
                  </div>
                  <div className="d-item">
                    <span>Expiry</span>
                    <p>{selected.expiry ? new Date(selected.expiry).toLocaleDateString() : "N/A"}</p>
                  </div>
                </div>

                <div className="panel-actions">
                  <button className="btn-renew-large" onClick={() => handleRenew(selected)}>
                    <FaRedo /> Renew Connection
                  </button>
                  <button className="btn-edit-large" onClick={() => setIsEdit(true)}>
                    <FaEdit /> Edit
                  </button>
                  <button className="btn-delete-large" onClick={() => handleDelete(selected._id)}>
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            ) : (
              // Edit Form
              <div className="rc-card edit-form">
                <div className="edit-header">
                  <h3>Edit Customer</h3>
                  <button className="close-btn" onClick={() => setIsEdit(false)}><FaTimes /></button>
                </div>
                <form onSubmit={handleEditSubmit}>
                  <div className="form-group">
                    <label>Name</label>
                    <input name="name" defaultValue={selected.name} required />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input name="phone" defaultValue={selected.phone} required />
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <input name="address" defaultValue={selected.address} />
                  </div>
                  <div className="form-group">
                    <label>Package</label>
                    <input name="package" defaultValue={selected.package} required />
                  </div>
                  <div className="form-group">
                    <label>Price</label>
                    <input name="price" type="number" defaultValue={selected.price} required />
                  </div>
                  
                  <button type="submit" className="btn-save"><FaSave /> Save Changes</button>
                </form>
              </div>
            )
          ) : (
            <div className="rc-empty">
              <FaPlay />
              <p>Select a connection to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RunningConnections;