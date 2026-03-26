import React, { useState, useEffect } from "react";
import { getCustomers, deleteCustomer, updateCustomer } from "../../api/customerApi";
import { FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import "./dashbord.css";

function Dashboard() {
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [search, setSearch] = useState("");
  
  // --- NEW: Filter State (All, Current Month, Previous Month) ---
  const [timeFilter, setTimeFilter] = useState("all");

  // --- Notification State ---
  const [notification, setNotification] = useState({ show: false, message: "", type: "success" });

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" });
    }, 3000);
  };

  useEffect(() => { load(); }, []);
  
  const load = async () => {
    const res = await getCustomers();
    setCustomers(res.data);
  };

  const handleDelete = async (id) => {
    if(window.confirm("Are you sure you want to delete this customer?")) {
      try {
        await deleteCustomer(id);
        load();
        setSelected(null);
        setIsEdit(false);
        showNotification("Customer deleted successfully!", "error");
      } catch (err) {
        showNotification("Failed to delete customer", "error");
      }
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const form = e.target;
    
    const data = {
      name: form.name.value,          
      phone: form.phone.value,        
      package: form.package.value,
      price: Number(form.price.value), 
      expiry: form.expiry.value
    };
    
    try {
      await updateCustomer(selected._id, data);
      setIsEdit(false);
      load(); 
      showNotification("Customer updated successfully!");
    } catch (error) {
      console.error("Update failed", error);
      showNotification("Failed to update customer", "error");
    }
  };
 
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  // --- NEW: Helper function to get start and end of month ---
  const getDateRange = (type) => {
    const now = new Date();
    let start, end;

    if (type === "current") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0); // Last day of current month
    } else if (type === "previous") {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end = new Date(now.getFullYear(), now.getMonth(), 0); // Last day of previous month
    }

    return { start, end };
  };

  // --- NEW: Logic to calculate Revenue based on filter ---
  const calculateRevenue = (filterType) => {
    if (filterType === "all") {
      // Sum of all prices
      return customers.reduce((sum, c) => sum + (c.price || 0), 0);
    }

    const { start, end } = getDateRange(filterType);
    if (!start || !end) return 0;

    // Sum prices where expiry date falls in the range
    return customers.reduce((sum, c) => {
      if (!c.expiry) return sum;
      const expiryDate = new Date(c.expiry);
      
      // Check if expiry is within start and end (inclusive)
      if (expiryDate >= start && expiryDate <= end) {
        return sum + (c.price || 0);
      }
      return sum;
    }, 0);
  };

  // --- NEW: Get current month name for display ---
  const getCurrentMonthName = () => {
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const d = new Date();
    return monthNames[d.getMonth()];
  };

  const getPreviousMonthName = () => {
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return monthNames[d.getMonth()];
  };

  // Calculate Stats
  const running = customers.filter(c => c.status === "Running").length;
  const expired = customers.filter(c => c.status === "Expired").length;
  const paused = customers.filter(c => c.status === "Paused").length;
  
  // Calculate Price based on selected filter
  const displayRevenue = calculateRevenue(timeFilter);

  return (
    <div className="dashboard-container">
      
      {/* --- Notification Popup --- */}
      {notification.show && (
        <div className={`notification-toast ${notification.type}`}>
          {notification.type === 'success' ? <FaCheckCircle /> : <FaExclamationTriangle />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="dash-header">
        <div className="header-titles">
          <h2>Dashboard Overview</h2>
          <p>Manage your customers and connections</p>
        </div>
        <div className="header-actions">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input 
              type="text" 
              placeholder="Search by name or phone..." 
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* --- NEW: Filter Tabs --- */}
      <div className="filter-tabs" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button 
          className={`filter-btn ${timeFilter === 'all' ? 'active' : ''}`} 
          onClick={() => setTimeFilter('all')}
          style={{ padding: '8px 16px', cursor: 'pointer', background: timeFilter === 'all' ? '#4361ee' : '#eee', border: 'none', borderRadius: '5px', color: timeFilter === 'all' ? '#fff' : '#333' }}
        >
          All Time
        </button>
        <button 
          className={`filter-btn ${timeFilter === 'current' ? 'active' : ''}`} 
          onClick={() => setTimeFilter('current')}
          style={{ padding: '8px 16px', cursor: 'pointer', background: timeFilter === 'current' ? '#4361ee' : '#eee', border: 'none', borderRadius: '5px', color: timeFilter === 'current' ? '#fff' : '#333' }}
        >
          This Month ({getCurrentMonthName()})
        </button>
        <button 
          className={`filter-btn ${timeFilter === 'previous' ? 'active' : ''}`} 
          onClick={() => setTimeFilter('previous')}
          style={{ padding: '8px 16px', cursor: 'pointer', background: timeFilter === 'previous' ? '#4361ee' : '#eee', border: 'none', borderRadius: '5px', color: timeFilter === 'previous' ? '#fff' : '#333' }}
        >
          Last Month ({getPreviousMonthName()})
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        
        {/* NEW: Total Price Card */}
        <div className="stat-card price">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            {/* Display calculated revenue */}
            <h3>${displayRevenue.toFixed(2)}</h3>
            <p>
              {timeFilter === 'current' ? `Revenue (${getCurrentMonthName()})` : 
               timeFilter === 'previous' ? `Revenue (${getPreviousMonthName()})` : 
               "Total Revenue"}
            </p>
          </div>
        </div>

        <div className="stat-card total">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>{customers.length}</h3>
            <p>Total Customers</p>
          </div>
        </div>
        <div className="stat-card running">
          <div className="stat-icon">⚡</div>
          <div className="stat-info">
            <h3>{running}</h3>
            <p>Running</p>
          </div>
        </div>
        <div className="stat-card paused">
          <div className="stat-icon">⏸️</div>
          <div className="stat-info">
            <h3>{paused}</h3>
            <p>Paused</p>
          </div>
        </div>
        <div className="stat-card expired">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <h3>{expired}</h3>
            <p>Expired</p>
          </div>
        </div>
      </div>
     
      <div className="main-content-area">
        
        {/* Table Section */}
        <div className="table-section">
          <div className="section-header">
            <h3>Customer List</h3>
            <span className="count-badge">{filteredCustomers.length} records</span>
          </div>
          
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th className="tr">Name</th>
                  <th className="tr">Phone</th>
                  <th className="tr">Package</th>
                  <th className="tr">Status</th>
                  <th className="tr">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((c) => (
                    <tr 
                      key={c._id} 
                      onClick={() => { setSelected(c); setIsEdit(false); }}
                      className={selected?._id === c._id ? "active-row" : ""}
                    >
                      <td data-label="Name">
                        <div className="user-cell">
                          <div className="user-avatar">{c.name?.charAt(0)}</div>
                          {c.name}
                        </div>
                      </td>
                      <td data-label="Phone">{c.phone || "N/A"}</td>
                      <td data-label="Package"><span className="pkg-badge">{c.package || "N/A"}</span></td>
                      <td data-label="Status">
                        <span className={`status-dot status-${c.status?.toLowerCase()}`}></span>
                        {c.status || "Running"}
                      </td>
                      <td data-label="Action">
                        <button className="btn-delete" onClick={(e) => { e.stopPropagation(); handleDelete(c._id); }}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="no-data">
                      <div className="no-data-content">
                        <span role="img" aria-label="sad">😞</span>
                        <p>No customers found.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Profile / Edit Section */}
        <div className="profile-section">
          {selected ? (
            <div className="profile-card animated fadeIn">
              {!isEdit ? (
                <>
                  <div className="profile-card-header">
                    <div className="profile-avatar-large">{selected.name?.charAt(0)}</div>
                    <h3>{selected.name}</h3>
                    <span className={`status-badge-large ${selected.status?.toLowerCase()}`}>
                      {selected.status}
                    </span>
                  </div>
                  
                  <div className="profile-card-body">
                    <div className="detail-row">
                      <span className="detail-label">Phone</span>
                      <span className="detail-value">{selected.phone || "N/A"}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Address</span>
                      <span className="detail-value">{selected.address || "N/A"}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Package</span>
                      <span className="detail-value">{selected.package || "N/A"}</span>
                    </div>
                    <div className="detail-row highlight">
                      <span className="detail-label">Price</span>
                      <span className="detail-value">${selected.price || "0"}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Expiry</span>
                      <span className="detail-value">{selected.expiry ? new Date(selected.expiry).toLocaleDateString() : "N/A"}</span>
                    </div>
                  </div>

                  <div className="profile-card-footer">
                    <button className="btn-primary" onClick={() => setIsEdit(true)}>
                      Edit Details
                    </button>
                  </div>
                </>
              ) : (
                <div className="edit-form-container">
                  <div className="edit-header">
                    <h3>Edit Customer</h3>
                    <button className="btn-close" onClick={() => setIsEdit(false)}>×</button>
                  </div>
                  
                  <form onSubmit={handleUpdate}>
                    <div className="form-group">
                      <label>Customer Name</label>
                      <input name="name" defaultValue={selected.name} placeholder="Enter name" required />
                    </div>

                    <div className="form-group">
                      <label>Phone Number</label>
                      <input name="phone" defaultValue={selected.phone} placeholder="Enter phone" />
                    </div>

                    <div className="form-group">
                      <label>Package Name</label>
                      <input name="package" defaultValue={selected.package} placeholder="Enter package" />
                    </div>
                    <div className="form-group">
                      <label>Price ($)</label>
                      <input name="price" defaultValue={selected.price} placeholder="Enter price" type="number" />
                    </div>
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input name="expiry" defaultValue={selected.expiry?.split("T")[0]} type="date" />
                    </div>
                    
                    <div className="form-actions">
                      <button type="submit" className="btn-save">Save Changes</button>
                      <button type="button" className="btn-cancel" onClick={() => setIsEdit(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <h4>No Customer Selected</h4>
              <p>Click on a row in the table to view customer details</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;