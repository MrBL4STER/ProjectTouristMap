import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [newRouteName, setNewRouteName] = useState('');
  const [drawingMode, setDrawingMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  // Функция расчета расстояния между двумя точками (формула гаверсинусов)
  const calculateDistanceBetweenPoints = (point1, point2) => {
    const R = 6371; // Радиус Земли в км
    const lat1 = point1.lat * Math.PI / 180;
    const lat2 = point2.lat * Math.PI / 180;
    const deltaLat = (point2.lat - point1.lat) * Math.PI / 180;
    const deltaLng = (point2.lng - point1.lng) * Math.PI / 180;
    
    const a = Math.sin(deltaLat/2) * Math.sin(deltaLat/2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(deltaLng/2) * Math.sin(deltaLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    
    return R * c;
  };

  // Функция расчета общей длины маршрута
  const calculateTotalDistance = (points) => {
    if (!points || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      total += calculateDistanceBetweenPoints(points[i-1], points[i]);
    }
    return total;
  };

  // Форматирование расстояния
  const formatDistance = (km) => {
    if (km < 1) return `${Math.round(km * 1000)} м`;
    return `${km.toFixed(1)} км`;
  };

  // Проверка размера экрана
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Загрузка маршрутов
  useEffect(() => {
    const saved = localStorage.getItem('routes');
    if (saved) setRoutes(JSON.parse(saved));
  }, []);

  // Сохранение маршрутов
  useEffect(() => {
    localStorage.setItem('routes', JSON.stringify(routes));
  }, [routes]);

  // Инициализация карты
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    window.ymaps.ready(() => {
      mapInstance.current = new window.ymaps.Map(mapRef.current, {
        center: [55.751244, 37.618423],
        zoom: 10,
        controls: ['zoomControl', 'fullscreenControl']
      });
      setMapReady(true);
      console.log('Карта готова');
    });
  }, []);

  // Отрисовка маршрутов
  useEffect(() => {
    if (!mapInstance.current || !mapReady) return;

    if (window.objects) {
      window.objects.forEach(obj => mapInstance.current.geoObjects.remove(obj));
    }
    window.objects = [];

    if (selectedRoute && selectedRoute.points && selectedRoute.points.length > 0) {
      const coords = selectedRoute.points.map(p => [p.lat, p.lng]);
      const distance = calculateTotalDistance(selectedRoute.points);
      
      // Линия с подписью расстояния
      const polyline = new window.ymaps.Polyline(coords, {
        balloonContent: `📏 Протяженность: ${formatDistance(distance)}`,
        hintContent: `Длина маршрута: ${formatDistance(distance)}`
      }, {
        strokeColor: '#ff4444',
        strokeWidth: 4,
        geodesic: true
      });
      mapInstance.current.geoObjects.add(polyline);
      window.objects.push(polyline);

      // Маркеры
      selectedRoute.points.forEach((point, idx) => {
        const isStart = idx === 0;
        const isEnd = idx === selectedRoute.points.length - 1;
        const color = isStart ? '#10b981' : (isEnd ? '#f59e0b' : '#667eea');
        const symbol = isStart ? '🏁' : (isEnd ? '🏆' : (idx + 1).toString());
        
        let additionalInfo = '';
        if (idx > 0) {
          const segmentDistance = calculateDistanceBetweenPoints(selectedRoute.points[idx-1], point);
          additionalInfo = `<br/>📏 От предыдущей точки: ${formatDistance(segmentDistance)}`;
        }
        
        const marker = new window.ymaps.Placemark([point.lat, point.lng], {
          hintContent: `${selectedRoute.name} - точка ${idx + 1}`,
          balloonContent: `
            <div style="padding: 8px;">
              <strong>${selectedRoute.name}</strong><br/>
              <strong>📍 Точка ${idx + 1}</strong><br/>
              🗺️ ${point.lat.toFixed(5)}°, ${point.lng.toFixed(5)}°<br/>
              ${additionalInfo}
            </div>
          `
        }, {
          preset: 'islands#circleIcon',
          iconColor: color,
          iconContent: symbol
        });
        mapInstance.current.geoObjects.add(marker);
        window.objects.push(marker);
      });

      // Центрируем карту
      const bounds = coords.reduce((bounds, coord) => {
        return bounds.extend(coord);
      }, new window.ymaps.geometry.PixelBounds(coords[0]));
      mapInstance.current.setBounds(bounds, { checkZoomRange: true, zoomMargin: 50 });
    }
  }, [selectedRoute, mapReady]);

  // Рисование точек
  useEffect(() => {
    if (!mapInstance.current || !mapReady) return;

    const handleClick = (e) => {
      if (!drawingMode || !selectedRoute) return;
      
      const coords = e.get('coords');
      const newPoint = { lat: coords[0], lng: coords[1] };
      
      const updatedRoute = {
        ...selectedRoute,
        points: [...selectedRoute.points, newPoint]
      };
      setRoutes(routes.map(r => r.id === updatedRoute.id ? updatedRoute : r));
      setSelectedRoute(updatedRoute);
      
      const tempMarker = new window.ymaps.Placemark(coords, {}, {
        preset: 'islands#dotIcon',
        iconColor: '#f59e0b'
      });
      mapInstance.current.geoObjects.add(tempMarker);
      setTimeout(() => mapInstance.current.geoObjects.remove(tempMarker), 500);
    };

    mapInstance.current.events.add('click', handleClick);
    
    return () => {
      if (mapInstance.current) {
        mapInstance.current.events.remove('click', handleClick);
      }
    };
  }, [drawingMode, selectedRoute, routes, mapReady]);

  const createRoute = () => {
    if (!newRouteName.trim()) {
      alert('Введите название маршрута');
      return;
    }
    const newRoute = {
      id: Date.now(),
      name: newRouteName,
      points: [],
      createdAt: new Date().toLocaleDateString()
    };
    setRoutes([...routes, newRoute]);
    setSelectedRoute(newRoute);
    setNewRouteName('');
    setShowForm(false);
    if (isMobile) setSidebarOpen(false);
  };

  const deleteRoute = (id) => {
    if (confirm('Удалить маршрут?')) {
      setRoutes(routes.filter(r => r.id !== id));
      if (selectedRoute?.id === id) setSelectedRoute(null);
    }
  };

  const clearRoute = () => {
    if (selectedRoute && confirm('Очистить все точки?')) {
      const updated = { ...selectedRoute, points: [] };
      setRoutes(routes.map(r => r.id === updated.id ? updated : r));
      setSelectedRoute(updated);
      setDrawingMode(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const selectRoute = (route) => {
    setSelectedRoute(route);
    if (isMobile) setSidebarOpen(false);
  };

  // Расчет общей дистанции для выбранного маршрута
  const totalDistance = selectedRoute ? calculateTotalDistance(selectedRoute.points) : 0;

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          {isMobile && (
            <button className="menu-btn" onClick={toggleSidebar}>
              ☰
            </button>
          )}
          <div className="logo">
            <span>🗺️</span>
            <h1>Туристические маршруты</h1>
          </div>
        </div>
        <button className="create-btn" onClick={() => setShowForm(true)}>+ Новый маршрут</button>
      </header>

      <div className="main">
        {/* Сайдбар */}
        <div className={`sidebar ${isMobile && sidebarOpen ? 'open' : ''}`}>
          <h3>Мои маршруты</h3>
          <div className="route-list">
            {routes.length === 0 ? (
              <p className="empty">Нет маршрутов. Создайте первый!</p>
            ) : (
              routes.map(route => {
                const routeDistance = calculateTotalDistance(route.points);
                return (
                  <div
                    key={route.id}
                    className={`route-item ${selectedRoute?.id === route.id ? 'active' : ''}`}
                    onClick={() => selectRoute(route)}
                  >
                    <div className="route-name">{route.name}</div>
                    <div className="route-info">
                      <span>📍 {route.points?.length || 0} точек</span>
                      <span>📏 {formatDistance(routeDistance)}</span>
                      <button className="delete-btn" onClick={(e) => {
                        e.stopPropagation();
                        deleteRoute(route.id);
                      }}>🗑️</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Карта */}
        <div className="map-container">
          <div ref={mapRef} className="map" />
          
          {selectedRoute && (
            <div className="drawing-panel">
              {!drawingMode ? (
                <>
                  <button className="draw-btn" onClick={() => setDrawingMode(true)}>
                    ✏️ Рисовать
                  </button>
                  {selectedRoute.points?.length > 0 && (
                    <button className="clear-btn" onClick={clearRoute}>
                      🗑️ Очистить
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button className="stop-btn" onClick={() => setDrawingMode(false)}>
                    ⏹️ Закончить
                  </button>
                  <div className="drawing-hint">Кликайте по карте</div>
                </>
              )}
            </div>
          )}
          
          {selectedRoute && selectedRoute.points?.length > 0 && (
            <div className="route-stats">
              <div>📍 {selectedRoute.name}</div>
              <div>📏 {formatDistance(totalDistance)} • {selectedRoute.points.length} точек</div>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Создать маршрут</h3>
            <input
              type="text"
              placeholder="Название маршрута"
              value={newRouteName}
              onChange={e => setNewRouteName(e.target.value)}
              autoFocus
            />
            <div className="modal-buttons">
              <button onClick={() => setShowForm(false)}>Отмена</button>
              <button onClick={createRoute}>Создать</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;