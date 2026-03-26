import React from 'react';
import { FaMapMarkerAlt, FaClock, FaMountain, FaRuler, FaCalendar, FaImage } from 'react-icons/fa';
import PhotoGallery from './PhotoGallery';
import { calculateTotalDistance } from '../../utils/calculations';
import { formatTime, formatDistance, formatDate } from '../../utils/formatters';
import { DIFFICULTY_LEVELS } from '../../utils/constants';
import './RouteDetails.css';

const RouteDetails = ({ route, onAddPhoto, onDeletePhoto }) => {
  if (!route) return null;

  const distance = calculateTotalDistance(route.points);
  const difficulty = DIFFICULTY_LEVELS[route.difficulty] || DIFFICULTY_LEVELS.easy;
  const formattedDate = route.createdAt ? formatDate(route.createdAt) : 'Не указано';

  return (
    <div className="route-details">
      <div className="details-header">
        <h3>{route.name}</h3>
        <span className="difficulty-badge" style={{ background: difficulty.color }}>
          {difficulty.icon} {difficulty.name}
        </span>
      </div>

      {route.description && (
        <div className="details-section">
          <p className="description">{route.description}</p>
        </div>
      )}

      <div className="details-stats">
        <div className="stat">
          <FaRuler />
          <div>
            <span>Протяженность</span>
            <strong>{formatDistance(distance)}</strong>
          </div>
        </div>
        <div className="stat">
          <FaMapMarkerAlt />
          <div>
            <span>Точки маршрута</span>
            <strong>{route.points?.length || 0}</strong>
          </div>
        </div>
        {route.estimatedTime && (
          <div className="stat">
            <FaClock />
            <div>
              <span>Время в пути</span>
              <strong>{formatTime(route.estimatedTime)}</strong>
            </div>
          </div>
        )}
        <div className="stat">
          <FaCalendar />
          <div>
            <span>Создан</span>
            <strong>{formattedDate}</strong>
          </div>
        </div>
      </div>

      {route.points && route.points.length > 0 && (
        <div className="details-section">
          <h4>📍 Точки маршрута</h4>
          <div className="points-list">
            {route.points.map((point, index) => (
              <div key={index} className="point-item">
                <span className="point-number">{index + 1}</span>
                <span className="point-coords">
                  {point.lat.toFixed(5)}°, {point.lng.toFixed(5)}°
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <PhotoGallery
        photos={route.photos || []}
        onAddPhoto={(photo) => onAddPhoto(route.id, photo)}
        onDeletePhoto={(photoId) => onDeletePhoto(route.id, photoId)}
        routeName={route.name}
      />
    </div>
  );
};

export default RouteDetails;