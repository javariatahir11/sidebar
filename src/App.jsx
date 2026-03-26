import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./component/sidebar/sidebar";
import Dashboard from "./component/dashbord/dashbord";
import AddCustomer from "./component/addcustomer/addcustomer";
import PackageManager from "./component/PackageManager/PackageManager";
import RunningConnections from "./component/RunningConnections/RunningConnections";
import PausedUsers from "./component/PausedUsers/PausedUsers"; 
import UsageOverview from "./component/paused/paused"; 



function App() {
  return (
    <BrowserRouter>
      <div style={{ display: "flex" }}>
        <Sidebar />
        <div style={{ flex: 1, padding: "20px", background: "#f4f7f6", minHeight: "100vh" }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/AddCustmer" element={<AddCustomer />} />
            <Route path="/PackageManager" element={<PackageManager />} />
            <Route path="/running" element={<RunningConnections />} />
            <Route path="/paused" element={<PausedUsers />} />
            <Route path="/usage" element={<UsageOverview />} />
            
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;