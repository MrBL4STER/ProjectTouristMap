import React from 'react';
import { FaMapMarkedAlt, FaBars } from 'react-icons/fa';
import './Header.css';

const Header = ({ toggleSidebar }) => {
  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-btn" onClick={toggleSidebar}>
          <FaBars />
        </button>
        <div className="logo">
          <FaMapMarkedAlt />
          <h1>Туристические маршруты</h1>
        </div>
      </div>
    </header>
  );
};

export default Header;