import React, { useState } from 'react';
import './RouteForm.css';

const RouteForm = ({ onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('easy');
  const [time, setTime] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Введите название маршрута');
      return;
    }
    // Вызываем onSave и передаем данные
    onSave({
      name: name.trim(),
      description: description.trim(),
      difficulty,
      estimatedTime: time ? parseFloat(time) : null,
      points: []
    });
    // onSave закроет окно через App.jsx
  };

  return (
    <form className="route-form" onSubmit={handleSubmit}>
      <div className="field">
        <label>Название маршрута *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Например: Горный перевал"
          autoFocus
        />
      </div>

      <div className="field">
        <label>Описание</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Опишите маршрут..."
          rows="3"
        />
      </div>

      <div className="field">
        <label>Сложность</label>
        <div className="difficulty">
          <button
            type="button"
            className={`diff easy ${difficulty === 'easy' ? 'active' : ''}`}
            onClick={() => setDifficulty('easy')}
          >
            🟢 Легкий
          </button>
          <button
            type="button"
            className={`diff medium ${difficulty === 'medium' ? 'active' : ''}`}
            onClick={() => setDifficulty('medium')}
          >
            🟡 Средний
          </button>
          <button
            type="button"
            className={`diff hard ${difficulty === 'hard' ? 'active' : ''}`}
            onClick={() => setDifficulty('hard')}
          >
            🔴 Сложный
          </button>
        </div>
      </div>

      <div className="field">
        <label>Время (часы)</label>
        <input
          type="number"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          placeholder="2.5"
          step="0.5"
        />
      </div>

      <div className="actions">
        <button type="button" className="cancel" onClick={onCancel}>
          Отмена
        </button>
        <button type="submit" className="save">
          Создать
        </button>
      </div>
    </form>
  );
};

export default RouteForm;