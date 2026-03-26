import React, { createContext, useState, useContext, useEffect } from 'react';

const RouteContext = createContext();

export const useRoutes = () => {
  const context = useContext(RouteContext);
  return context;
};

export const RouteProvider = ({ children }) => {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('touristRoutes');
    if (saved) setRoutes(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('touristRoutes', JSON.stringify(routes));
  }, [routes]);

  const addRoute = (route) => {
    const newRoute = {
      ...route,
      id: Date.now(),
      points: [],
      photos: [],
      createdAt: new Date().toISOString()
    };
    setRoutes([...routes, newRoute]);
    setSelectedRoute(newRoute);
  };

  const updateRoute = (updated) => {
    setRoutes(routes.map(r => r.id === updated.id ? updated : r));
    if (selectedRoute?.id === updated.id) setSelectedRoute(updated);
  };

  const deleteRoute = (id) => {
    setRoutes(routes.filter(r => r.id !== id));
    if (selectedRoute?.id === id) setSelectedRoute(null);
  };

  const addPhotoToRoute = (routeId, photo) => {
    const route = routes.find(r => r.id === routeId);
    if (route) {
      const newPhoto = { ...photo, id: Date.now(), createdAt: new Date().toISOString() };
      updateRoute({ ...route, photos: [...(route.photos || []), newPhoto] });
    }
  };

  const deletePhotoFromRoute = (routeId, photoId) => {
    const route = routes.find(r => r.id === routeId);
    if (route) {
      updateRoute({ ...route, photos: (route.photos || []).filter(p => p.id !== photoId) });
    }
  };

  return (
    <RouteContext.Provider value={{
      routes, selectedRoute, setSelectedRoute,
      addRoute, updateRoute, deleteRoute,
      addPhotoToRoute, deletePhotoFromRoute
    }}>
      {children}
    </RouteContext.Provider>
  );
};