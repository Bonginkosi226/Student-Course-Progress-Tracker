import { useNavigate } from 'react-router-dom';

function StudentList({ students, loading, selectedStudentId, onSelectStudent, onEditStudent, onDeleteStudent }) {
  const navigate = useNavigate();

  const handleViewDetails = (id) => {
    onSelectStudent(id);
    navigate(`/student/${id}`);
  };

  const handleEdit = (student) => {
    onEditStudent(student);
    navigate(`/edit-student/${student._id}`);
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-label">Students</p>
          <h2>Registered Students</h2>
        </div>
        <span className="stat-pill">{students.length}</span>
      </div>

      {loading ? (
        <p className="muted-text">Loading students...</p>
      ) : students.length === 0 ? (
        <p className="empty-state">No student records match the current filter.</p>
      ) : (
        <div className="stack">
          {students.map((student) => (
            <article
              key={student._id}
              className={`student-card ${student._id === selectedStudentId ? 'selected' : ''}`}
            >
              <button
                type="button"
                className="student-select"
                onClick={() => handleViewDetails(student._id)}
              >
                <strong>{student.studentName}</strong>
                <span>{student.studentNumber}</span>
                <span>{student.programme}</span>
              </button>
              <div className="button-row">
                <button type="button" className="secondary-button" onClick={() => handleEdit(student)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => onDeleteStudent(student)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default StudentList;
