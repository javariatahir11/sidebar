import React, { useState, useEffect } from "react";
import { getCustomers, getPackages } from "../../api/customerApi"; // Make sure API paths are correct
import { FaChartLine, FaDollarSign, FaExclamationTriangle, FaBox } from "react-icons/fa";
import "../dashbord/dashbord.css"; // Reusing existing CSS

function Reports() {
  const [customers, setCustomers] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const custRes = await getCustomers();
      const pkgRes = await getPackages();
      setCustomers(custRes.data || []);
      setPackages(pkgRes.data || []);
    } catch (error) {
      console.error("Error loading report data", error);
    } finally {
      setLoading(false);
    }
  };

  // --- Logic 1: Revenue Calculation (Running Users) ---
  const runningCustomers = customers.filter(c => c.status === "Running");
  const totalExpectedRevenue = runningCustomers.reduce((sum, c) => sum + (Number(c.price) || 0), 0);

  // --- Logic 2: Expiring This Month ---
  const getCurrentMonthRange = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0); // Last day of month
    return { start, end };
  };

  const { start: monthStart, end: monthEnd } = getCurrentMonthRange();

  const expiringThisMonth = customers.filter(c => {
    if (!c.expiry) return false;
    const expDate = new Date(c.expiry);
    return expDate >= monthStart && expDate <= monthEnd;
  });

  // --- Logic 3: Package Distribution ---
  // Count users per package
  const packageStats = packages.map(pkg => {
    const count = customers.filter(c => c.package === pkg.name).length;
    const revenue = customers
      .filter(c => c.package === pkg.name && c.status === "Running")
      .reduce((sum, c) => sum + (Number(c.price) || 0), 0);
    
    return {
      name: pkg.name,
      speed: pkg.speed,
      price: pkg.price,
      count: count,
      revenue: revenue
    };
  }).filter(p => p.count > 0); // Sirf woh packages dikhao jin mein users hain

  if (loading) return <div className="dashboard-container"><h2>Loading Reports...</h2></div>;

  return (
    <div className="dashboard-container">
      
      {/* Header */}
      <div className="dash-header">
        <div className="header-titles">
          <h2>Business Reports</h2>
          <p>Overview of revenue, expirations and usage</p>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>${totalExpectedRevenue}</h3>
            <p>Expected Revenue (Running)</p>
          </div>
        </div>
        <div className="stat-card running">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <h3>{runningCustomers.length}</h3>
            <p>Active Connections</p>
          </div>
        </div>
        <div className="stat-card expired">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>{expiringThisMonth.length}</h3>
            <p>Expiring This Month</p>
          </div>
        </div>
      </div>

      <div className="main-content-area" style={{ display: 'block' }}>
        
        {/* Section 1: Expiring This Month */}
        <div className="table-section" style={{ marginBottom: '30px' }}>
          <div className="section-header">
            <h3><FaExclamationTriangle style={{ color: '#e74c3c' }} /> Expiring This Month</h3>
            <span className="count-badge">{expiringThisMonth.length} Users</span>
          </div>
          
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Package</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {expiringThisMonth.length > 0 ? (
                  expiringThisMonth.map(c => (
                    <tr key={c._id}>
                      <td>{c.name}</td>
                      <td>{c.phone}</td>
                      <td><span className="pkg-badge">{c.package}</span></td>
                      <td>{new Date(c.expiry).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-dot status-${c.status?.toLowerCase()}`}></span>
                        {c.status}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="no-data">No expirations this month.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: Package Distribution & Revenue */}
        <div className="table-section">
          <div className="section-header">
            <h3><FaBox style={{ color: '#3498db' }} /> Package Distribution</h3>
          </div>
          
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Package Name</th>
                  <th>Speed</th>
                  <th>Unit Price</th>
                  <th>Total Users</th>
                  <th>Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {packageStats.length > 0 ? (
                  packageStats.map((p, index) => (
                    <tr key={index}>
                      <td><strong>{p.name}</strong></td>
                      <td>{p.speed}</td>
                      <td>${p.price}</td>
                      <td>{p.count}</td>
                      <td style={{ color: '#27ae60', fontWeight: 'bold' }}>${p.revenue}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="no-data">No package data available.</td>
                  </tr>
                )}
                
                {/* Total Row */}
                {packageStats.length > 0 && (
                  <tr style={{ background: '#f8f9fa', fontWeight: 'bold' }}>
                    <td colSpan="3">Total</td>
                    <td>{runningCustomers.length}</td>
                    <td style={{ color: '#27ae60' }}>${totalExpectedRevenue}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Reports;