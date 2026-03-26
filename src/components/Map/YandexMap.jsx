import React, { useEffect, useRef, useState } from 'react';

const YandexMap = ({ routes, selectedRoute, onUpdateRoute }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [tempPoints, setTempPoints] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);

  // Инициализация карты
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    window.ymaps.ready(() => {
      mapInstance.current = new window.ymaps.Map(mapRef.current, {
        center: [55.751244, 37.618423],
        zoom: 10,
        controls: ['zoomControl', 'fullscreenControl']
      });
      console.log('Карта загружена');
    });
  }, []);

  // Отрисовка маршрутов
  useEffect(() => {
    if (!mapInstance.current) return;

    // Очищаем старые объекты
    if (window.objects) {
      window.objects.forEach(obj => {
        try {
          mapInstance.current.geoObjects.remove(obj);
        } catch(e) {}
      });
    }
    window.objects = [];

    // Рисуем маршруты
    routes.forEach(route => {
      if (route.points && route.points.length > 0) {
        const coords = route.points.map(p => [p.lat, p.lng]);
        const isSelected = route.id === selectedRoute?.id;
        
        // Линия
        const polyline = new window.ymaps.Polyline(coords, {}, {
          strokeColor: isSelected ? '#ff4444' : '#667eea',
          strokeWidth: isSelected ? 5 : 3,
          geodesic: true
        });
        mapInstance.current.geoObjects.add(polyline);
        window.objects.push(polyline);

        // Маркеры
        route.points.forEach((point, idx) => {
          const isStart = idx === 0;
          const isEnd = idx === route.points.length - 1;
          const color = isStart ? '#10b981' : (isEnd ? '#f59e0b' : '#667eea');
          const symbol = isStart ? '🏁' : (isEnd ? '🏆' : (idx + 1).toString());
          
          const marker = new window.ymaps.Placemark([point.lat, point.lng], {
            hintContent: `${route.name} - точка ${idx + 1}`,
            balloonContent: `<strong>${route.name}</strong><br/>Точка ${idx + 1}<br/>${point.lat.toFixed(5)}°, ${point.lng.toFixed(5)}°`
          }, {
            preset: 'islands#circleIcon',
            iconColor: color,
            iconContent: symbol
          });
          mapInstance.current.geoObjects.add(marker);
          window.objects.push(marker);
        });
      }
    });
  }, [routes, selectedRoute]);

  // Добавление точки по координатам
  const addPoint = (lat, lng) => {
    if (!selectedRoute) {
      alert('Сначала выберите маршрут');
      return false;
    }
    
    const newPoint = { lat, lng };
    const updatedPoints = [...selectedRoute.points, newPoint];
    onUpdateRoute({ ...selectedRoute, points: updatedPoints });
    return true;
  };

  // Добавление точки в текущее местоположение
  const addCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          addPoint(latitude, longitude);
          // Центрируем карту на добавленной точке
          if (mapInstance.current) {
            mapInstance.current.setCenter([latitude, longitude], 15);
          }
        },
        (error) => {
          alert('Не удалось определить местоположение: ' + error.message);
        }
      );
    } else {
      alert('Геолокация не поддерживается');
    }
  };

  // Добавление точки по клику на карту
  const startDrawingMode = () => {
    if (!selectedRoute) {
      alert('Сначала выберите маршрут');
      return;
    }
    setIsDrawing(true);
    
    // Меняем курсор
    if (mapInstance.current) {
      mapInstance.current.container.getElement().style.cursor = 'crosshair';
      
      // Добавляем обработчик клика
      const clickHandler = (e) => {
        const coords = e.get('coords');
        addPoint(coords[0], coords[1]);
        
        // Визуальный эффект - временный маркер
        const tempMarker = new window.ymaps.Placemark(coords, {}, {
          preset: 'islands#dotIcon',
          iconColor: '#f59e0b'
        });
        mapInstance.current.geoObjects.add(tempMarker);
        setTimeout(() => {
          mapInstance.current.geoObjects.remove(tempMarker);
        }, 500);
      };
      
      mapInstance.current.events.add('click', clickHandler);
      window.tempClickHandler = clickHandler;
    }
  };

  const stopDrawingMode = () => {
    setIsDrawing(false);
    if (mapInstance.current) {
      mapInstance.current.container.getElement().style.cursor = '';
      if (window.tempClickHandler) {
        mapInstance.current.events.remove('click', window.tempClickHandler);
        window.tempClickHandler = null;
      }
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      
      {/* Панель управления */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        right: '20px',
        display: 'flex',
        gap: '10px',
        justifyContent: 'center',
        zIndex: 1000
      }}>
        {!isDrawing ? (
          <>
            <button
              onClick={startDrawingMode}
              disabled={!selectedRoute}
              style={{
                padding: '12px 24px',
                background: !selectedRoute ? '#ccc' : '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: !selectedRoute ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
              }}
            >
              ✏️ Рисовать на карте
            </button>
            
            <button
              onClick={addCurrentLocation}
              disabled={!selectedRoute}
              style={{
                padding: '12px 24px',
                background: !selectedRoute ? '#ccc' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: !selectedRoute ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
              }}
            >
              📍 Моё местоположение
            </button>
          </>
        ) : (
          <>
            <button
              onClick={stopDrawingMode}
              style={{
                padding: '12px 24px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
              }}
            >
              ⏹️ Остановить рисование
            </button>
            <div style={{
              padding: '12px 24px',
              background: 'rgba(0,0,0,0.8)',
              color: '#f59e0b',
              borderRadius: '12px',
              fontSize: '14px'
            }}>
              ✏️ Кликайте по карте чтобы добавить точки
            </div>
          </>
        )}
      </div>
      
      {/* Информация о выбранном маршруте */}
      {selectedRoute && (
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '8px',
          fontSize: '14px',
          zIndex: 1000
        }}>
          📍 {selectedRoute.name} • {selectedRoute.points?.length || 0} точек
        </div>
      )}
    </div>
  );
};

export default YandexMap;