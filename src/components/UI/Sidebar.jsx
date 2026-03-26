import React, { useState } from 'react';
import { FaPlus, FaChevronLeft } from 'react-icons/fa';
import RouteList from '../Routes/RouteList';
import RouteDetails from '../Routes/RouteDetails';
import './Sidebar.css';

const Sidebar = ({ 
  routes, 
  selectedRoute, 
  onSelectRoute, 
  onDeleteRoute, 
  onAddRoute,
  onAddPhoto,
  onDeletePhoto
}) => {
  const [showDetails, setShowDetails] = useState(false);

  const handleSelectRoute = (route) => {
    onSelectRoute(route);
    setShowDetails(true);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        {showDetails ? (
          <>
            <button className="back-btn" onClick={() => setShowDetails(false)}>
              <FaChevronLeft /> Назад
            </button>
            <h2>Детали маршрута</h2>
          </>
        ) : (
          <>
            <h2>Мои маршруты</h2>
            <button className="add-btn" onClick={onAddRoute}>
              <FaPlus />
            </button>
          </>
        )}
      </div>
      
      <div className="sidebar-content">
        {showDetails && selectedRoute ? (
          <RouteDetails
            route={selectedRoute}
            onAddPhoto={onAddPhoto}
            onDeletePhoto={onDeletePhoto}
          />
        ) : (
          <RouteList
            routes={routes}
            selectedRoute={selectedRoute}
            onSelectRoute={handleSelectRoute}
            onDeleteRoute={onDeleteRoute}
          />
        )}
      </div>
    </div>
  );
};

export default Sidebar;