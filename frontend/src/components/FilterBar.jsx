function FilterBar({ filterForm, setFilterForm, onFilterSubmit, onClearFilters }) {
  return (
    <div className="filter-bar">
      <form className="filter-bar-form" onSubmit={onFilterSubmit}>
        <div className="filter-bar-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
        </div>
        <input
          className="filter-bar-input"
          type="text"
          name="programme"
          value={filterForm.programme}
          onChange={(event) =>
            setFilterForm((current) => ({ ...current, programme: event.target.value }))
          }
          placeholder="Search programme..."
          aria-label="Filter by programme"
        />
        <div className="filter-bar-divider" />
        <input
          className="filter-bar-input"
          type="text"
          name="studentNumber"
          value={filterForm.studentNumber}
          onChange={(event) =>
            setFilterForm((current) => ({ ...current, studentNumber: event.target.value }))
          }
          placeholder="Search student #..."
          aria-label="Filter by student number"
        />
        <div className="filter-bar-actions">
          <button type="submit" className="filter-apply-btn">Search</button>
          <button type="button" className="filter-clear-btn" onClick={onClearFilters}>Clear</button>
        </div>
      </form>
    </div>
  );
}

export default FilterBar;
