import { Link } from "react-router-dom";
import { useState } from "react";
import "./sidebar.css";

import { MdDashboard, MdWifi, MdMenu, MdClose, MdDataUsage } from "react-icons/md";
import { FaUsers, FaPause, FaBox, FaUserPlus, FaRegCheckSquare } from "react-icons/fa";

function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="menu-btn" onClick={() => setOpen(!open)}>
        {open ? <MdClose /> : <MdMenu />}
      </div>

      <div className={open ? "sidebar active" : "sidebar"}>
        <h2> <MdWifi className="icon1" /> NetAdmin</h2>

        <ul>
          <p className="nav-category">Main Menu</p>
          <li>
            <Link to="/" onClick={() => setOpen(false)}>
              <MdDashboard className="icon" /> Dashboard
            </Link>
          </li>

          <p className="nav-category">Management</p>
          <li>
            <Link to="/AddCustmer" onClick={() => setOpen(false)}>
              <FaUserPlus className="icon" /> Add Customer
            </Link>
          </li>

          <li>
            <Link to="/PackageManager" onClick={() => setOpen(false)}>
              <FaBox className="icon" /> Packages
            </Link>
          </li>

          <p className="nav-category">Status & Reports</p>
          <li>
            <Link to="/running" onClick={() => setOpen(false)}>
              <MdWifi className="icon" /> Running
            </Link>
          </li>

          
          <li>
            <Link to="/paused" onClick={() => setOpen(false)}>
              <FaPause className="icon" /> Paused
            </Link>
          </li>

          
          <li>
            <Link to="/usage" onClick={() => setOpen(false)}>
              <MdDataUsage className="icon" /> Usage Overview
            </Link>
          </li>

          {/* <li>
            <Link to="/ChangePackage" onClick={() => setOpen(false)}>
              <FaRegCheckSquare className="icon" /> Reports
            </Link>
          </li> */}
        </ul>
      </div>
    </>
  );
}

export default Sidebar;