import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from './api';
import './App.css';

const initialStudentForm = {
  studentName: '',
  studentNumber: '',
  programme: '',
  email: '',
  phoneNumber: '',
};

const initialCourseForm = {
  courseName: '',
  courseCode: '',
  lecturer: '',
  semester: '',
};

const initialTopicForm = {
  topicName: '',
  description: '',
  coveredOn: '',
};

const initialAssessmentForm = {
  assessmentName: '',
  assessmentType: 'Quiz',
  score: '',
  maxScore: '',
  assessmentDate: '',
};

const assessmentTypes = ['Quiz', 'Test', 'Assignment', 'Exam'];

const toDateInput = (value) => {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  const adjustedDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjustedDate.toISOString().slice(0, 10);
};

const toDateLabel = (value) => {
  if (!value) {
    return 'Not set';
  }

  return new Date(value).toLocaleDateString();
};

const buildTopicPayload = (topic) => ({
  topicName: topic.topicName,
  description: topic.description,
  coveredOn: topic.coveredOn || undefined,
});

const buildAssessmentPayload = (assessment) => ({
  assessmentName: assessment.assessmentName,
  assessmentType: assessment.assessmentType,
  score: Number(assessment.score),
  maxScore: Number(assessment.maxScore),
  assessmentDate: assessment.assessmentDate || undefined,
});

function App() {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [editingStudentId, setEditingStudentId] = useState('');
  const [studentForm, setStudentForm] = useState(initialStudentForm);
  const [courseForm, setCourseForm] = useState(initialCourseForm);
  const [topicForms, setTopicForms] = useState({});
  const [assessmentForms, setAssessmentForms] = useState({});
  const [topicEdits, setTopicEdits] = useState({});
  const [assessmentEdits, setAssessmentEdits] = useState({});
  const [filterForm, setFilterForm] = useState({ programme: '', studentNumber: '' });
  const [appliedFilters, setAppliedFilters] = useState({ programme: '', studentNumber: '' });
  const [averageReport, setAverageReport] = useState([]);
  const [programmeReport, setProgrammeReport] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState({
    students: false,
    reports: false,
    action: false,
  });

  const selectedStudent = useMemo(
    () => students.find((student) => student._id === selectedStudentId) || null,
    [students, selectedStudentId],
  );

  const clearMessages = () => {
    setStatusMessage('');
    setErrorMessage('');
  };

  const loadStudents = useCallback(async (preferredId = selectedStudentId, filters = appliedFilters) => {
    setLoading((current) => ({ ...current, students: true }));

    try {
      const { data } = await api.get('/students', { params: filters });
      setStudents(data);

      const nextSelectedId = data.length
        ? preferredId && data.some((student) => student._id === preferredId)
          ? preferredId
          : data[0]._id
        : '';

      setSelectedStudentId(nextSelectedId);
      return nextSelectedId;
    } catch (error) {
      setStudents([]);
      setSelectedStudentId('');
      setErrorMessage(getErrorMessage(error));
      return '';
    } finally {
      setLoading((current) => ({ ...current, students: false }));
    }
  }, [appliedFilters, selectedStudentId]);

  const loadReports = useCallback(async () => {
    setLoading((current) => ({ ...current, reports: true }));

    try {
      const [averageResponse, programmeResponse] = await Promise.all([
        api.get('/reports/average-score-per-student'),
        api.get('/reports/students-per-programme'),
      ]);

      setAverageReport(averageResponse.data);
      setProgrammeReport(programmeResponse.data);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, reports: false }));
    }
  }, []);

  const refreshData = useCallback(async (preferredId = selectedStudentId, filters = appliedFilters) => {
    await Promise.all([loadStudents(preferredId, filters), loadReports()]);
  }, [appliedFilters, loadReports, loadStudents, selectedStudentId]);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      refreshData('').catch(() => {});
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [refreshData]);

  const handleStudentFormChange = (event) => {
    const { name, value } = event.target;
    setStudentForm((current) => ({ ...current, [name]: value }));
  };

  const handleCourseFormChange = (event) => {
    const { name, value } = event.target;
    setCourseForm((current) => ({ ...current, [name]: value }));
  };

  const handleTopicFormChange = (courseId, field, value) => {
    setTopicForms((current) => ({
      ...current,
      [courseId]: {
        ...(current[courseId] || initialTopicForm),
        [field]: value,
      },
    }));
  };

  const handleAssessmentFormChange = (courseId, field, value) => {
    setAssessmentForms((current) => ({
      ...current,
      [courseId]: {
        ...(current[courseId] || initialAssessmentForm),
        [field]: value,
      },
    }));
  };

  const handleTopicEditChange = (topic, field, value) => {
    setTopicEdits((current) => ({
      ...current,
      [topic._id]: {
        ...(current[topic._id] || {
          topicName: topic.topicName,
          description: topic.description || '',
          coveredOn: toDateInput(topic.coveredOn),
        }),
        [field]: value,
      },
    }));
  };

  const handleAssessmentEditChange = (assessment, field, value) => {
    setAssessmentEdits((current) => ({
      ...current,
      [assessment._id]: {
        ...(current[assessment._id] || {
          assessmentName: assessment.assessmentName,
          assessmentType: assessment.assessmentType,
          score: String(assessment.score),
          maxScore: String(assessment.maxScore),
          assessmentDate: toDateInput(assessment.assessmentDate),
        }),
        [field]: value,
      },
    }));
  };

  const startStudentEdit = (student) => {
    setEditingStudentId(student._id);
    setStudentForm({
      studentName: student.studentName,
      studentNumber: student.studentNumber,
      programme: student.programme,
      email: student.email,
      phoneNumber: student.phoneNumber,
    });
    clearMessages();
  };

  const resetStudentEditor = () => {
    setEditingStudentId('');
    setStudentForm(initialStudentForm);
  };

  const handleStudentSubmit = async (event) => {
    event.preventDefault();
    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      if (editingStudentId) {
        await api.put(`/students/${editingStudentId}`, studentForm);
        setStatusMessage('Student updated successfully.');
        await refreshData(editingStudentId);
      } else {
        const { data } = await api.post('/students', studentForm);
        setStatusMessage('Student added successfully.');
        await refreshData(data._id);
      }

      resetStudentEditor();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleDeleteStudent = async (student) => {
    if (!window.confirm(`Delete ${student.studentName}?`)) {
      return;
    }

    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.delete(`/students/${student._id}`);
      setStatusMessage('Student deleted successfully.');

      if (editingStudentId === student._id) {
        resetStudentEditor();
      }

      await refreshData(student._id);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleCourseSubmit = async (event) => {
    event.preventDefault();

    if (!selectedStudentId) {
      return;
    }

    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.post(`/students/${selectedStudentId}/courses`, courseForm);
      setCourseForm(initialCourseForm);
      setStatusMessage('Course added successfully.');
      await refreshData(selectedStudentId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!selectedStudentId || !window.confirm('Delete this course and all embedded topics and assessments?')) {
      return;
    }

    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.delete(`/students/${selectedStudentId}/courses/${courseId}`);
      setStatusMessage('Course removed successfully.');
      await refreshData(selectedStudentId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleTopicSubmit = async (event, courseId) => {
    event.preventDefault();

    if (!selectedStudentId) {
      return;
    }

    const topicForm = topicForms[courseId] || initialTopicForm;
    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.post(
        `/students/${selectedStudentId}/courses/${courseId}/topics`,
        buildTopicPayload(topicForm),
      );
      setTopicForms((current) => ({ ...current, [courseId]: initialTopicForm }));
      setStatusMessage('Topic added successfully.');
      await refreshData(selectedStudentId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleTopicUpdate = async (courseId, topic) => {
    if (!selectedStudentId) {
      return;
    }

    const topicPayload = topicEdits[topic._id] || {
      topicName: topic.topicName,
      description: topic.description || '',
      coveredOn: toDateInput(topic.coveredOn),
    };

    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.put(
        `/students/${selectedStudentId}/courses/${courseId}/topics/${topic._id}`,
        buildTopicPayload(topicPayload),
      );
      setTopicEdits((current) => {
        const next = { ...current };
        delete next[topic._id];
        return next;
      });
      setStatusMessage('Topic updated successfully.');
      await refreshData(selectedStudentId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleTopicDelete = async (courseId, topicId) => {
    if (!selectedStudentId || !window.confirm('Remove this topic?')) {
      return;
    }

    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.delete(`/students/${selectedStudentId}/courses/${courseId}/topics/${topicId}`);
      setStatusMessage('Topic removed successfully.');
      await refreshData(selectedStudentId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleAssessmentSubmit = async (event, courseId) => {
    event.preventDefault();

    if (!selectedStudentId) {
      return;
    }

    const assessmentForm = assessmentForms[courseId] || initialAssessmentForm;
    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.post(
        `/students/${selectedStudentId}/courses/${courseId}/assessments`,
        buildAssessmentPayload(assessmentForm),
      );
      setAssessmentForms((current) => ({ ...current, [courseId]: initialAssessmentForm }));
      setStatusMessage('Assessment added successfully.');
      await refreshData(selectedStudentId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleAssessmentUpdate = async (courseId, assessment) => {
    if (!selectedStudentId) {
      return;
    }

    const assessmentPayload = assessmentEdits[assessment._id] || {
      assessmentName: assessment.assessmentName,
      assessmentType: assessment.assessmentType,
      score: String(assessment.score),
      maxScore: String(assessment.maxScore),
      assessmentDate: toDateInput(assessment.assessmentDate),
    };

    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.put(
        `/students/${selectedStudentId}/courses/${courseId}/assessments/${assessment._id}`,
        buildAssessmentPayload(assessmentPayload),
      );
      setAssessmentEdits((current) => {
        const next = { ...current };
        delete next[assessment._id];
        return next;
      });
      setStatusMessage('Assessment updated successfully.');
      await refreshData(selectedStudentId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleAssessmentDelete = async (courseId, assessmentId) => {
    if (!selectedStudentId || !window.confirm('Remove this assessment?')) {
      return;
    }

    clearMessages();
    setLoading((current) => ({ ...current, action: true }));

    try {
      await api.delete(
        `/students/${selectedStudentId}/courses/${courseId}/assessments/${assessmentId}`,
      );
      setStatusMessage('Assessment removed successfully.');
      await refreshData(selectedStudentId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading((current) => ({ ...current, action: false }));
    }
  };

  const handleFilterSubmit = async (event) => {
    event.preventDefault();
    clearMessages();
    const nextFilters = { ...filterForm };
    setAppliedFilters(nextFilters);
    await refreshData(selectedStudentId, nextFilters);
  };

  const handleClearFilters = async () => {
    clearMessages();
    const emptyFilters = { programme: '', studentNumber: '' };
    setFilterForm(emptyFilters);
    setAppliedFilters(emptyFilters);
    await refreshData(selectedStudentId, emptyFilters);
  };

  return (
    <div className="app-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">MongoDB Student Management</p>
          <h1>Student Records Dashboard</h1>
          <p className="subtitle">
            Manage students, embedded courses, topics, assessments, search filters, and reports
            from one interface.
          </p>
        </div>
        <button
          type="button"
          className="secondary-button"
          onClick={() => refreshData(selectedStudentId)}
          disabled={loading.students || loading.reports || loading.action}
        >
          Refresh Data
        </button>
      </header>

      {statusMessage && <div className="banner success-banner">{statusMessage}</div>}
      {errorMessage && <div className="banner error-banner">{errorMessage}</div>}

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="panel-label">Search</p>
            <h2>Filter Students</h2>
          </div>
        </div>

        <form className="form-grid compact-grid" onSubmit={handleFilterSubmit}>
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
            <button type="button" className="ghost-button" onClick={handleClearFilters}>
              Clear
            </button>
          </div>
        </form>
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="panel-label">Students</p>
              <h2>Registered Students</h2>
            </div>
            <span className="stat-pill">{students.length}</span>
          </div>

          {loading.students ? (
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
                    onClick={() => setSelectedStudentId(student._id)}
                  >
                    <strong>{student.studentName}</strong>
                    <span>{student.studentNumber}</span>
                    <span>{student.programme}</span>
                  </button>
                  <div className="button-row">
                    <button type="button" className="secondary-button" onClick={() => startStudentEdit(student)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => handleDeleteStudent(student)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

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
              <button type="submit" disabled={loading.action}>
                {editingStudentId ? 'Save Changes' : 'Add Student'}
              </button>
              {editingStudentId && (
                <button
                  type="button"
                  className="ghost-button"
                  onClick={resetStudentEditor}
                  disabled={loading.action}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      </div>

      <section className="panel detail-panel">
        <div className="panel-header">
          <div>
            <p className="panel-label">Details</p>
            <h2>{selectedStudent ? selectedStudent.studentName : 'Select a Student'}</h2>
          </div>
          {selectedStudent && (
            <span className="stat-pill">{selectedStudent.courses.length} courses</span>
          )}
        </div>

        {!selectedStudent ? (
          <p className="empty-state">Choose a student from the list to view their full details.</p>
        ) : (
          <div className="detail-layout">
            <div className="detail-card">
              <h3>Student Profile</h3>
              <dl className="detail-list">
                <div>
                  <dt>Student Number</dt>
                  <dd>{selectedStudent.studentNumber}</dd>
                </div>
                <div>
                  <dt>Programme</dt>
                  <dd>{selectedStudent.programme}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{selectedStudent.email}</dd>
                </div>
                <div>
                  <dt>Phone Number</dt>
                  <dd>{selectedStudent.phoneNumber}</dd>
                </div>
              </dl>
            </div>

            <div className="detail-card">
              <h3>Add Course</h3>
              <form className="form-grid compact-grid" onSubmit={handleCourseSubmit}>
                <label>
                  Course Name
                  <input
                    type="text"
                    name="courseName"
                    value={courseForm.courseName}
                    onChange={handleCourseFormChange}
                    required
                  />
                </label>
                <label>
                  Course Code
                  <input
                    type="text"
                    name="courseCode"
                    value={courseForm.courseCode}
                    onChange={handleCourseFormChange}
                    required
                  />
                </label>
                <label>
                  Lecturer
                  <input
                    type="text"
                    name="lecturer"
                    value={courseForm.lecturer}
                    onChange={handleCourseFormChange}
                  />
                </label>
                <label>
                  Semester
                  <input
                    type="text"
                    name="semester"
                    value={courseForm.semester}
                    onChange={handleCourseFormChange}
                  />
                </label>
                <div className="button-row align-end">
                  <button type="submit" disabled={loading.action}>
                    Add Course
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {selectedStudent && (
          <div className="course-stack">
            {selectedStudent.courses.length === 0 ? (
              <p className="empty-state">No courses have been added for this student yet.</p>
            ) : (
              selectedStudent.courses.map((course) => {
                const topicForm = topicForms[course._id] || initialTopicForm;
                const assessmentForm = assessmentForms[course._id] || initialAssessmentForm;

                return (
                  <article key={course._id} className="course-card">
                    <div className="course-header">
                      <div>
                        <h3>
                          {course.courseName} ({course.courseCode})
                        </h3>
                        <p className="muted-text">
                          Lecturer: {course.lecturer || 'Not set'} | Semester:{' '}
                          {course.semester || 'Not set'}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => handleDeleteCourse(course._id)}
                      >
                        Remove Course
                      </button>
                    </div>

                    <div className="nested-grid">
                      <section className="nested-section">
                        <div className="section-header-row">
                          <h4>Topics Covered</h4>
                          <span className="stat-pill small-pill">{course.topics.length}</span>
                        </div>

                        {course.topics.length === 0 ? (
                          <p className="empty-state">No topics stored for this course.</p>
                        ) : (
                          <div className="stack">
                            {course.topics.map((topic) => {
                              const currentTopic = topicEdits[topic._id] || {
                                topicName: topic.topicName,
                                description: topic.description || '',
                                coveredOn: toDateInput(topic.coveredOn),
                              };

                              return (
                                <div key={topic._id} className="embedded-card">
                                  <label>
                                    Topic Name
                                    <input
                                      type="text"
                                      value={currentTopic.topicName}
                                      onChange={(event) =>
                                        handleTopicEditChange(topic, 'topicName', event.target.value)
                                      }
                                    />
                                  </label>
                                  <label>
                                    Description
                                    <textarea
                                      rows="3"
                                      value={currentTopic.description}
                                      onChange={(event) =>
                                        handleTopicEditChange(topic, 'description', event.target.value)
                                      }
                                    />
                                  </label>
                                  <label>
                                    Covered On
                                    <input
                                      type="date"
                                      value={currentTopic.coveredOn}
                                      onChange={(event) =>
                                        handleTopicEditChange(topic, 'coveredOn', event.target.value)
                                      }
                                    />
                                  </label>
                                  <p className="muted-text">Saved date: {toDateLabel(topic.coveredOn)}</p>
                                  <div className="button-row">
                                    <button
                                      type="button"
                                      className="secondary-button"
                                      onClick={() => handleTopicUpdate(course._id, topic)}
                                    >
                                      Update Topic
                                    </button>
                                    <button
                                      type="button"
                                      className="danger-button"
                                      onClick={() => handleTopicDelete(course._id, topic._id)}
                                    >
                                      Remove Topic
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <form className="form-grid compact-grid" onSubmit={(event) => handleTopicSubmit(event, course._id)}>
                          <label>
                            Topic Name
                            <input
                              type="text"
                              value={topicForm.topicName}
                              onChange={(event) =>
                                handleTopicFormChange(course._id, 'topicName', event.target.value)
                              }
                              required
                            />
                          </label>
                          <label>
                            Description
                            <textarea
                              rows="3"
                              value={topicForm.description}
                              onChange={(event) =>
                                handleTopicFormChange(course._id, 'description', event.target.value)
                              }
                            />
                          </label>
                          <label>
                            Covered On
                            <input
                              type="date"
                              value={topicForm.coveredOn}
                              onChange={(event) =>
                                handleTopicFormChange(course._id, 'coveredOn', event.target.value)
                              }
                            />
                          </label>
                          <div className="button-row align-end">
                            <button type="submit" disabled={loading.action}>
                              Add Topic
                            </button>
                          </div>
                        </form>
                      </section>

                      <section className="nested-section">
                        <div className="section-header-row">
                          <h4>Assessments</h4>
                          <span className="stat-pill small-pill">{course.assessments.length}</span>
                        </div>

                        {course.assessments.length === 0 ? (
                          <p className="empty-state">No assessments stored for this course.</p>
                        ) : (
                          <div className="stack">
                            {course.assessments.map((assessment) => {
                              const currentAssessment = assessmentEdits[assessment._id] || {
                                assessmentName: assessment.assessmentName,
                                assessmentType: assessment.assessmentType,
                                score: String(assessment.score),
                                maxScore: String(assessment.maxScore),
                                assessmentDate: toDateInput(assessment.assessmentDate),
                              };

                              return (
                                <div key={assessment._id} className="embedded-card">
                                  <label>
                                    Assessment Name
                                    <input
                                      type="text"
                                      value={currentAssessment.assessmentName}
                                      onChange={(event) =>
                                        handleAssessmentEditChange(
                                          assessment,
                                          'assessmentName',
                                          event.target.value,
                                        )
                                      }
                                    />
                                  </label>
                                  <label>
                                    Type
                                    <select
                                      value={currentAssessment.assessmentType}
                                      onChange={(event) =>
                                        handleAssessmentEditChange(
                                          assessment,
                                          'assessmentType',
                                          event.target.value,
                                        )
                                      }
                                    >
                                      {assessmentTypes.map((type) => (
                                        <option key={type} value={type}>
                                          {type}
                                        </option>
                                      ))}
                                    </select>
                                  </label>
                                  <div className="split-fields">
                                    <label>
                                      Score
                                      <input
                                        type="number"
                                        min="0"
                                        value={currentAssessment.score}
                                        onChange={(event) =>
                                          handleAssessmentEditChange(
                                            assessment,
                                            'score',
                                            event.target.value,
                                          )
                                        }
                                        required
                                      />
                                    </label>
                                    <label>
                                      Max Score
                                      <input
                                        type="number"
                                        min="1"
                                        value={currentAssessment.maxScore}
                                        onChange={(event) =>
                                          handleAssessmentEditChange(
                                            assessment,
                                            'maxScore',
                                            event.target.value,
                                          )
                                        }
                                        required
                                      />
                                    </label>
                                  </div>
                                  <label>
                                    Assessment Date
                                    <input
                                      type="date"
                                      value={currentAssessment.assessmentDate}
                                      onChange={(event) =>
                                        handleAssessmentEditChange(
                                          assessment,
                                          'assessmentDate',
                                          event.target.value,
                                        )
                                      }
                                    />
                                  </label>
                                  <p className="muted-text">
                                    Saved date: {toDateLabel(assessment.assessmentDate)}
                                  </p>
                                  <div className="button-row">
                                    <button
                                      type="button"
                                      className="secondary-button"
                                      onClick={() => handleAssessmentUpdate(course._id, assessment)}
                                    >
                                      Update Assessment
                                    </button>
                                    <button
                                      type="button"
                                      className="danger-button"
                                      onClick={() =>
                                        handleAssessmentDelete(course._id, assessment._id)
                                      }
                                    >
                                      Remove Assessment
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <form
                          className="form-grid compact-grid"
                          onSubmit={(event) => handleAssessmentSubmit(event, course._id)}
                        >
                          <label>
                            Assessment Name
                            <input
                              type="text"
                              value={assessmentForm.assessmentName}
                              onChange={(event) =>
                                handleAssessmentFormChange(
                                  course._id,
                                  'assessmentName',
                                  event.target.value,
                                )
                              }
                              required
                            />
                          </label>
                          <label>
                            Type
                            <select
                              value={assessmentForm.assessmentType}
                              onChange={(event) =>
                                handleAssessmentFormChange(
                                  course._id,
                                  'assessmentType',
                                  event.target.value,
                                )
                              }
                            >
                              {assessmentTypes.map((type) => (
                                <option key={type} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                          </label>
                          <div className="split-fields">
                            <label>
                              Score
                              <input
                                type="number"
                                min="0"
                                value={assessmentForm.score}
                                onChange={(event) =>
                                  handleAssessmentFormChange(
                                    course._id,
                                    'score',
                                    event.target.value,
                                  )
                                }
                                required
                              />
                            </label>
                            <label>
                              Max Score
                              <input
                                type="number"
                                min="1"
                                value={assessmentForm.maxScore}
                                onChange={(event) =>
                                  handleAssessmentFormChange(
                                    course._id,
                                    'maxScore',
                                    event.target.value,
                                  )
                                }
                                required
                              />
                            </label>
                          </div>
                          <label>
                            Assessment Date
                            <input
                              type="date"
                              value={assessmentForm.assessmentDate}
                              onChange={(event) =>
                                handleAssessmentFormChange(
                                  course._id,
                                  'assessmentDate',
                                  event.target.value,
                                )
                              }
                            />
                          </label>
                          <div className="button-row align-end">
                            <button type="submit" disabled={loading.action}>
                              Add Assessment
                            </button>
                          </div>
                        </form>
                      </section>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="panel-label">Reports</p>
            <h2>Summary Reporting</h2>
          </div>
          {loading.reports && <span className="muted-text">Refreshing reports...</span>}
        </div>

        <div className="report-grid">
          <div className="report-card">
            <h3>Average Score Per Student</h3>
            {averageReport.length === 0 ? (
              <p className="empty-state">No student results are available yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Student Number</th>
                      <th>Programme</th>
                      <th>Assessments</th>
                      <th>Average %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {averageReport.map((row) => (
                      <tr key={row.studentId}>
                        <td>{row.studentName}</td>
                        <td>{row.studentNumber}</td>
                        <td>{row.programme}</td>
                        <td>{row.totalAssessments}</td>
                        <td>{row.averagePercentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="report-card">
            <h3>Total Students Per Programme</h3>
            {programmeReport.length === 0 ? (
              <p className="empty-state">No programme totals are available yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Programme</th>
                      <th>Total Students</th>
                    </tr>
                  </thead>
                  <tbody>
                    {programmeReport.map((row) => (
                      <tr key={row.programme}>
                        <td>{row.programme}</td>
                        <td>{row.totalStudents}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default App;
