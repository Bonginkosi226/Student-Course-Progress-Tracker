import { Link } from 'react-router-dom';

function Navbar({ onRefresh, loading }) {
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">MongoDB Student Management</p>
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <h1>Student Records Dashboard</h1>
        </Link>
        <p className="subtitle">
          Manage students, embedded courses, topics, assessments, search filters, and reports.
        </p>
      </div>
      <div className="button-row">
        <Link to="/reports" className="secondary-button" style={{ textDecoration: 'none' }}>
          View Reports
        </Link>
        <Link to="/add-student" className="secondary-button" style={{ textDecoration: 'none' }}>
          Add Student
        </Link>
        <button
          type="button"
          className="secondary-button"
          onClick={onRefresh}
          disabled={loading}
        >
          Refresh Data
        </button>
      </div>
    </header>
  );
}

export default Navbar;
