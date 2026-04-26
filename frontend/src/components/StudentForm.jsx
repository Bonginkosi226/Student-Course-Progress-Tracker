function StudentForm({ 
  editingStudentId, 
  studentForm, 
  handleStudentFormChange, 
  handleStudentSubmit, 
  resetStudentEditor, 
  loading 
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-label">{editingStudentId ? 'Update' : 'Create'}</p>
          <h2>{editingStudentId ? 'Edit Student' : 'Add Student'}</h2>
        </div>
      </div>

      <form className="form-grid" onSubmit={handleStudentSubmit}>
        <label>
          Student Name
          <input
            type="text"
            name="studentName"
            value={studentForm.studentName}
            onChange={handleStudentFormChange}
            required
          />
        </label>
        <label>
          Student Number
          <input
            type="text"
            name="studentNumber"
            value={studentForm.studentNumber}
            onChange={handleStudentFormChange}
            required
          />
        </label>
        <label>
          Programme
          <input
            type="text"
            name="programme"
            value={studentForm.programme}
            onChange={handleStudentFormChange}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            name="email"
            value={studentForm.email}
            onChange={handleStudentFormChange}
            required
          />
        </label>
        <label>
          Phone Number
          <input
            type="tel"
            name="phoneNumber"
            value={studentForm.phoneNumber}
            onChange={handleStudentFormChange}
            required
          />
        </label>
        <div className="button-row align-end">
          <button type="submit" disabled={loading}>
            {editingStudentId ? 'Save Changes' : 'Add Student'}
          </button>
          {editingStudentId && (
            <button
              type="button"
              className="ghost-button"
              onClick={resetStudentEditor}
              disabled={loading}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default StudentForm;
