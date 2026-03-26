import React, { useState } from 'react';
import { FaPlus, FaTrash, FaTimes, FaImage } from 'react-icons/fa';
import './PhotoGallery.css';

const PhotoGallery = ({ photos = [], onAddPhoto, onDeletePhoto, routeName }) => {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPhoto, setNewPhoto] = useState({
    url: '',
    title: '',
    description: '',
    location: null
  });

  const handleAddPhoto = () => {
    if (newPhoto.url) {
      onAddPhoto({
        url: newPhoto.url,
        title: newPhoto.title || 'Без названия',
        description: newPhoto.description,
        location: newPhoto.location
      });
      setNewPhoto({ url: '', title: '', description: '', location: null });
      setShowAddModal(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setNewPhoto({ ...newPhoto, url: event.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="photo-gallery">
      <div className="gallery-header">
        <h4>
          <FaImage /> Фотографии маршрута
          <span className="photo-count">{photos.length} фото</span>
        </h4>
        <button className="add-photo-btn" onClick={() => setShowAddModal(true)}>
          <FaPlus /> Добавить фото
        </button>
      </div>

      {photos.length === 0 ? (
        <div className="empty-photos">
          <FaImage />
          <p>Нет фотографий</p>
          <span>Нажмите "+" чтобы добавить фото</span>
        </div>
      ) : (
        <div className="photos-grid">
          {photos.map(photo => (
            <div key={photo.id} className="photo-card">
              <img 
                src={photo.url} 
                alt={photo.title} 
                onClick={() => setSelectedPhoto(photo)}
              />
              <div className="photo-overlay">
                <h5>{photo.title}</h5>
                {photo.description && <p>{photo.description}</p>}
                {photo.location && (
                  <span className="photo-location">
                    📍 {photo.location.lat.toFixed(4)}°, {photo.location.lng.toFixed(4)}°
                  </span>
                )}
                <button 
                  className="delete-photo-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('Удалить фото?')) onDeletePhoto(photo.id);
                  }}
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Модальное окно добавления фото */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="photo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Добавить фото для "{routeName}"</h3>
              <button onClick={() => setShowAddModal(false)}><FaTimes /></button>
            </div>
            <div className="modal-body">
              <div className="photo-upload">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  id="photo-upload"
                />
                <label htmlFor="photo-upload" className="upload-label">
                  <FaImage /> Выбрать изображение
                </label>
                
                {newPhoto.url && (
                  <div className="photo-preview">
                    <img src={newPhoto.url} alt="preview" />
                  </div>
                )}
              </div>
              
              <div className="field">
                <label>Название</label>
                <input
                  type="text"
                  placeholder="Название фото"
                  value={newPhoto.title}
                  onChange={(e) => setNewPhoto({...newPhoto, title: e.target.value})}
                />
              </div>
              
              <div className="field">
                <label>Описание</label>
                <textarea
                  placeholder="Описание фото"
                  value={newPhoto.description}
                  onChange={(e) => setNewPhoto({...newPhoto, description: e.target.value})}
                  rows="2"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel" onClick={() => setShowAddModal(false)}>Отмена</button>
              <button className="save" onClick={handleAddPhoto} disabled={!newPhoto.url}>
                Добавить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно просмотра фото */}
      {selectedPhoto && (
        <div className="modal-overlay" onClick={() => setSelectedPhoto(null)}>
          <div className="photo-viewer" onClick={(e) => e.stopPropagation()}>
            <button className="close-viewer" onClick={() => setSelectedPhoto(null)}>
              <FaTimes />
            </button>
            <img src={selectedPhoto.url} alt={selectedPhoto.title} />
            <div className="viewer-info">
              <h3>{selectedPhoto.title}</h3>
              {selectedPhoto.description && <p>{selectedPhoto.description}</p>}
              {selectedPhoto.location && (
                <span>📍 {selectedPhoto.location.lat.toFixed(5)}°, {selectedPhoto.location.lng.toFixed(5)}°</span>
              )}
              <small>Добавлено: {new Date(selectedPhoto.createdAt).toLocaleDateString('ru-RU')}</small>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoGallery;