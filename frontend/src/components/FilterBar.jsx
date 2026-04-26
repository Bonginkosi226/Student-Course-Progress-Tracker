function FilterBar({ filterForm, setFilterForm, onFilterSubmit, onClearFilters }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-label">Search</p>
          <h2>Filter Students</h2>
        </div>
      </div>

      <form className="form-grid compact-grid" onSubmit={onFilterSubmit}>
        <label>
          Programme
          <input
            type="text"
            name="programme"
            value={filterForm.programme}
            onChange={(event) =>
              setFilterForm((current) => ({ ...current, programme: event.target.value }))
            }
            placeholder="Filter by programme"
          />
        </label>
        <label>
          Student Number
          <input
            type="text"
            name="studentNumber"
            value={filterForm.studentNumber}
            onChange={(event) =>
              setFilterForm((current) => ({ ...current, studentNumber: event.target.value }))
            }
            placeholder="Filter by student number"
          />
        </label>
        <div className="button-row align-end">
          <button type="submit">Apply Filter</button>
          <button type="button" className="ghost-button" onClick={onClearFilters}>
            Clear
          </button>
        </div>
      </form>
    </section>
  );
}

export default FilterBar;
