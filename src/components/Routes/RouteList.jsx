import React from 'react';
import { FaTrash, FaMapMarkerAlt } from 'react-icons/fa';
import { calculateTotalDistance } from '../../utils/calculations';
import { formatDistance } from '../../utils/formatters';
import './RouteList.css';

const RouteList = ({ routes, selectedRoute, onSelectRoute, onDeleteRoute }) => {
  return (
    <div className="route-list">
      {routes.length === 0 ? (
        <div className="empty">
          <p>Нет маршрутов</p>
          <span>Нажмите + чтобы создать</span>
        </div>
      ) : (
        routes.map(route => {
          const distance = calculateTotalDistance(route.points);
          
          return (
            <div
              key={route.id}
              className={`route-item ${selectedRoute?.id === route.id ? 'selected' : ''}`}
              onClick={() => onSelectRoute(route)}
            >
              <div className="route-icon">
                <FaMapMarkerAlt />
              </div>
              <div className="route-info">
                <h4>{route.name}</h4>
                <p>{route.description || 'Без описания'}</p>
                <div className="stats">
                  <span>📍 {route.points?.length || 0} точек</span>
                  <span>📏 {formatDistance(distance)}</span>
                </div>
              </div>
              <button
                className="delete"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm('Удалить маршрут?')) onDeleteRoute(route.id);
                }}
              >
                <FaTrash />
              </button>
            </div>
          );
        })
      )}
    </div>
  );
};

export default RouteList;