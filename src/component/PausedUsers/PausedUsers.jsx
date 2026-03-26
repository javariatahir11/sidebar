import React, { useState, useEffect } from 'react';
import { getCustomers, deleteCustomer, updateCustomer, renewCustomer } from "../../api/customerApi";
import { FaPlay, FaTrash, FaExchangeAlt, FaRedo } from "react-icons/fa";
import './PausedUsers.css'; 

function PausedUsers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => { loadPaused(); }, []);

  const loadPaused = async () => {
    try {
      const res = await getCustomers();
      const pausedData = res.data.filter(c => c.status === "Paused");
      setCustomers(pausedData);
    } catch (error) { console.error(error); }
  };

  const handleRenew = async (customer) => {
    try {
      await renewCustomer(customer._id);
      alert("Connection Renewed for 1 Month!");
      loadPaused();
    } catch (err) { alert("Failed to renew"); }
  };

  const handleChangePackage = async (customer) => {
    const newPkg = prompt("Enter New Package Name:", customer.package);
    if(newPkg && newPkg !== customer.package) {
        try {
            await updateCustomer(customer._id, { package: newPkg });
            alert("Package Updated!");
            loadPaused();
        } catch(err) { alert("Failed to update package"); }
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Delete this customer?")) {
      await deleteCustomer(id);
      loadPaused();
    }
  };

  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-container">
      <div className="p-header">
        <h2>Paused / Expired Connections</h2>
        <p className="p-subtext">Manage inactive accounts and renewals</p>
      </div>
      
      <div className="p-controls">
        <input 
          type="text" 
          placeholder="Search by name..." 
          className="p-input" 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
        />
      </div>
      
      <div className="p-table-wrapper">
        <table className="p-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Package</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map(c => (
              <tr key={c._id} className="paused-row">
                <td data-label="Name">{c.name}</td>
                <td data-label="Phone">{c.phone}</td>
                <td data-label="Package">{c.package}</td>
                <td data-label="Action" className="action-cell">
                  <button className="btn-action btn-renew" onClick={() => handleRenew(c)} title="Renew 1 Month">
                     <FaRedo /> <span>Renew</span>
                  </button>
                  <button className="btn-action btn-change" onClick={() => handleChangePackage(c)} title="Change Package">
                     <FaExchangeAlt /> <span>Change</span>
                  </button>
                  <button className="btn-action btn-delete" onClick={() => handleDelete(c._id)} title="Delete">
                     <FaTrash /> <span>Delete</span>
                  </button>
                </td>
              </tr>
            )) : <tr><td colSpan="4" className="no-data">No paused connections found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PausedUsers;