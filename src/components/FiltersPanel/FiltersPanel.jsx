import { memo } from 'react';
import { useEvents } from '../../hooks/useEvents';
import { CATEGORY_LIST } from '../../config/api';
import './FiltersPanel.css';

function FiltersPanel() {
  const { filters, toggleFilter, setAllFilters, stats, lastUpdate, refreshData } = useEvents();
  
  const allChecked = Object.values(filters).every(v => v);

  const handleAllChange = () => {
    setAllFilters(!allChecked);
  };

  return (
    <aside className="filters-panel">
      <div className="filters-header">
        <h3>ACTIVE FILTERS</h3>
        <button className="refresh-btn" onClick={refreshData} title="REFRESH INTEL">
          ⟳
        </button>
      </div>
      
      {lastUpdate && (
        <div className="last-update">
          LAST UPDATE: {lastUpdate.toISOString().slice(11, 19)} Z
        </div>
      )}

      <div className="stats-bar">
        <span>AERIAL: {stats.flights}</span>
        <span>METEO: {stats.weather}</span>
        <span>HAZARD: {stats.disaster}</span>
        <span>HOSTILE: {stats.conflicts}</span>
      </div>

      <div className="filter-group">
        <div className="filter-header-row">
           <span className="h-label">SECTOR CONTROL</span>
           <span className="h-status">AUTO</span>
        </div>
        <label className="filter-item all-item">
          <input 
            type="checkbox" 
            checked={allChecked}
            onChange={handleAllChange}
          />
          <span className="toggle-switch all"></span>
          <span className="filter-name">MASTER ENABLE</span>
        </label>
        
        {CATEGORY_LIST.map(cat => (
          <label 
            key={cat.id} 
            className="filter-item"
          >
            <input 
              type="checkbox" 
              checked={filters[cat.id]}
              onChange={() => toggleFilter(cat.id)}
            />
            <span className="toggle-switch"></span>
            <span className="filter-name">{cat.name}</span>
            <span className="filter-count">[{stats[cat.id] || 0}]</span>
          </label>
        ))}
      </div>
    </aside>
  );
}

export default memo(FiltersPanel);
