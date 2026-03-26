import React, { useState, useEffect } from 'react';
import { getCustomers, deleteCustomer } from "../../api/customerApi";
import './paused.css'; // Make sure this CSS file exists

function Paused() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // --- Helper: Get Date Range ---
  const getDateRange = (filter) => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    switch (filter) {
      case 'today': return { start: startOfDay, end: endOfDay };
      case 'yesterday':
        const startYesterday = new Date(startOfDay);
        startYesterday.setDate(startYesterday.getDate() - 1);
        return { start: startYesterday, end: startOfDay };
      case 'week':
        const startWeek = new Date(startOfDay);
        startWeek.setDate(startWeek.getDate() - 7);
        return { start: startWeek, end: endOfDay };
      default: return null;
    }
  };

  // --- Helper: Smart Data Formatting (MB/GB) ---
  const formatData = (valueInGB) => {
    // Agar value nahi hai ya 0 hai
    if (!valueInGB || isNaN(valueInGB)) return "0 MB";
    
    // Agar 1 GB se kam hai toh MB mein dikhao
    if (valueInGB < 1) {
      const mb = valueInGB * 1024;
      return `${mb.toFixed(0)} MB`;
    }
    // Warna GB mein dikhao
    return `${valueInGB.toFixed(2)} GB`;
  };

  // --- Load Customers ---
  const loadCustomers = async () => {
    try {
      const res = await getCustomers();
      if (res && res.data) {
        setCustomers(Array.isArray(res.data) ? res.data : []);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error("Error loading customers:", error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
    const interval = setInterval(loadCustomers, 5000); // Refresh every 5 sec
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (id) => {
    if(window.confirm("Are you sure you want to delete this customer?")) {
        try {
            await deleteCustomer(id);
            loadCustomers();
        } catch (err) {
            console.error("Delete failed", err);
            alert("Failed to delete customer");
        }
    }
  };

  // --- Process Data Logic ---
  const filteredCustomers = customers.filter(c => {
    const name = c.name || '';
    const phone = c.phone || '';
    return name.toLowerCase().includes(search.toLowerCase()) ||
           phone.includes(search);
  });

  let totalPeriodUsage = 0;
  let runningCount = 0;
  let pausedCount = 0;

  const processedCustomers = filteredCustomers.map(c => {
    // 1. Status Count
    const currentStatus = c.status || 'Unknown';
    if(currentStatus === 'Running') runningCount++;
    if(currentStatus === 'Paused') pausedCount++;

    // 2. Limit Detection (Package se limit nikalna)
    let limit = 10; // Default 10 GB agar package match nahi kare
    const pkg = (c.package || "").toLowerCase(); // Null check and Lowercase
    
    if(pkg.includes("100")) limit = 100;
    else if(pkg.includes("50")) limit = 50;
    else if(pkg.includes("30")) limit = 30;
    else if(pkg.includes("20")) limit = 20;
    else if(pkg.includes("unlimited")) limit = 10000; // Unlimited ke liye bada number
    else if(pkg.includes("10")) limit = 10;

    // 3. Usage Calculation (Date Filter ke hisaab se)
    let periodUsed = 0;
    const range = getDateRange(dateFilter);

    // Agar filter 'all' nahi hai aur history available hai
    if (range && c.usageHistory && Array.isArray(c.usageHistory)) {
      periodUsed = c.usageHistory
        .filter(log => {
            const logDate = new Date(log.date);
            return logDate >= range.start && logDate < range.end;
        })
        .reduce((sum, log) => sum + (log.gb || 0), 0);
    } else {
      // Default: Total usedData lena
      periodUsed = c.usedData || 0;
    }

    totalPeriodUsage += periodUsed;
    
    // 4. Progress Calculation
    const progressPercent = limit > 0 ? ( (periodUsed / limit) * 100 ) : 0;
    const remaining = limit - periodUsed;

    return { ...c, limit, periodUsed, progressPercent, remaining };
  });

  if (loading) {
    return <div className="p-container"><h2>Loading Data...</h2></div>;
  }

  return (
    <div className="p-container">
      <h1 className="p-title">Usage Overview</h1>

      {/* Stats Cards */}
      <div className="p-stats-grid">
        <div className="p-stat-card p-stat-blue">
          <h3>{customers.length}</h3>
          <p>Total Users</p>
        </div>
        <div className="p-stat-card p-stat-green">
          <h3>{totalPeriodUsage.toFixed(2)} GB</h3>
          <p>Usage ({dateFilter})</p>
        </div>
        <div className="p-stat-card p-stat-orange">
          <h3>{pausedCount}</h3>
          <p>Paused</p>
        </div>
        <div className="p-stat-card p-stat-purple">
          <h3>{runningCount}</h3>
          <p>Running</p>
        </div>
      </div>

      {/* Controls */}
      <div className="p-controls-row">
         <input
            type="text"
            placeholder="Search Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="p-input"
         />
         <select 
            value={dateFilter} 
            onChange={(e) => setDateFilter(e.target.value)}
            className="p-input"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">Last 7 Days</option>
          </select>
      </div>

      {/* Table */}
      <div className="p-table-wrapper">
        <table className="p-table">
          <thead>
            <tr className="p-table-head-row">
              <th className="p-th">User</th>
              <th className="p-th">Package</th>
              <th className="p-th">Usage (Used / Limit)</th>
              <th className="p-th">Progress</th>
              <th className="p-th">Status</th>
              <th className="p-th">Action</th>
            </tr>
          </thead>
          <tbody>
            {processedCustomers.length > 0 ? (
              processedCustomers.map((c) => (
                <tr key={c._id} className="p-table-row">
                  <td className="p-td">
                    <div className="p-user-cell">
                       <div className="p-avatar">
                         {c.name ? c.name.charAt(0).toUpperCase() : '?'}
                       </div>
                       <span>{c.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="p-td">
                    <span className="p-pkg-badge">
                      {c.package || "N/A"}
                    </span>
                  </td>
                  
                  <td className="p-td">
                    <div className="p-usage-text">
                       {formatData(c.periodUsed)} 
                       <span className="p-limit-text"> / {c.limit} GB</span>
                    </div>
                    <small className="p-remaining-text">
                       Remaining: {c.remaining > 0 ? formatData(c.remaining) : "0 MB"}
                    </small>
                  </td>

                  <td className="p-td p-progress-cell">
                    <div className="p-progress-bar-bg">
                      <div 
                        className={`p-progress-bar-fill ${c.progressPercent > 90 ? 'p-fill-red' : c.progressPercent > 60 ? 'p-fill-orange' : 'p-fill-green'}`}
                        style={{ width: `${Math.min(c.progressPercent, 100)}%` }} 
                      />
                    </div>
                  </td>
                  
                  <td className="p-td">
                    <span className={`p-status-badge ${c.status === 'Paused' ? 'p-status-paused' : 'p-status-running'}`}>
                      {c.status || "N/A"}
                    </span>
                  </td>
                  <td className="p-td">
                     <button
                        onClick={() => handleDelete(c._id)}
                        className="p-btn-delete"
                      >
                        Delete
                      </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-no-data">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Paused;