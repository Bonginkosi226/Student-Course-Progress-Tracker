import { useCallback, useEffect, useMemo, useState } from 'react';
import { Routes, Route, useNavigate, useLocation, useParams } from 'react-router-dom';
import api, { getErrorMessage } from './api';
import './App.css';

// Components
import Navbar from './components/Navbar';
import FilterBar from './components/FilterBar';
import StudentList from './components/StudentList';
import StudentForm from './components/StudentForm';
import StudentDetails from './components/StudentDetails';
import Reports from './components/Reports';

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

const toDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const adjustedDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjustedDate.toISOString().slice(0, 10);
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
  const navigate = useNavigate();
  const location = useLocation();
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

  // Sync selectedStudentId and editingStudentId with URL
  useEffect(() => {
    const pathParts = location.pathname.split('/');
    if (pathParts[1] === 'student' && pathParts[2]) {
      setSelectedStudentId(pathParts[2]);
    } else if (pathParts[1] === 'edit-student' && pathParts[2]) {
      setEditingStudentId(pathParts[2]);
      // If we're editing but the form is empty, we might need to populate it
      // This happens on direct page refresh
      const student = students.find(s => s._id === pathParts[2]);
      if (student && !studentForm.studentName) {
        setStudentForm({
          studentName: student.studentName,
          studentNumber: student.studentNumber,
          programme: student.programme,
          email: student.email,
          phoneNumber: student.phoneNumber,
        });
      }
    } else if (pathParts[1] === 'add-student') {
      setEditingStudentId('');
      if (studentForm.studentName && editingStudentId) {
        setStudentForm(initialStudentForm);
      }
    }
  }, [location.pathname, students, studentForm.studentName, editingStudentId]);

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
      refreshData('').catch(() => { });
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
    navigate('/');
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
      navigate('/');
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
      <Navbar
        onRefresh={() => refreshData(selectedStudentId)}
        loading={loading.students || loading.reports || loading.action}
      />

      {statusMessage && <div className="banner success-banner">{statusMessage}</div>}
      {errorMessage && <div className="banner error-banner">{errorMessage}</div>}

      <main>
        <Routes>
          <Route path="/" element={
            <>
              <div className="page-hero">
                <div className="page-hero-text">
                  <h1 className="page-hero-title">Student Dashboard</h1>
                  <p className="page-hero-sub">Search, filter, and manage all enrolled students.</p>
                </div>
                <FilterBar
                  filterForm={filterForm}
                  setFilterForm={setFilterForm}
                  onFilterSubmit={handleFilterSubmit}
                  onClearFilters={handleClearFilters}
                />
              </div>
              <StudentList
                students={students}
                loading={loading.students}
                selectedStudentId={selectedStudentId}
                onSelectStudent={setSelectedStudentId}
                onEditStudent={startStudentEdit}
                onDeleteStudent={handleDeleteStudent}
              />
            </>
          } />

          <Route path="/add-student" element={
            <StudentForm
              editingStudentId={editingStudentId}
              studentForm={studentForm}
              handleStudentFormChange={handleStudentFormChange}
              handleStudentSubmit={handleStudentSubmit}
              resetStudentEditor={resetStudentEditor}
              loading={loading.action}
            />
          } />

          <Route path="/edit-student/:id" element={
            <StudentForm
              editingStudentId={editingStudentId}
              studentForm={studentForm}
              handleStudentFormChange={handleStudentFormChange}
              handleStudentSubmit={handleStudentSubmit}
              resetStudentEditor={resetStudentEditor}
              loading={loading.action}
            />
          } />

          <Route path="/student/:id" element={
            <StudentDetails
              selectedStudent={selectedStudent}
              courseForm={courseForm}
              handleCourseFormChange={handleCourseFormChange}
              handleCourseSubmit={handleCourseSubmit}
              handleDeleteCourse={handleDeleteCourse}
              topicForms={topicForms}
              handleTopicFormChange={handleTopicFormChange}
              handleTopicSubmit={handleTopicSubmit}
              topicEdits={topicEdits}
              handleTopicEditChange={handleTopicEditChange}
              handleTopicUpdate={handleTopicUpdate}
              handleTopicDelete={handleTopicDelete}
              assessmentForms={assessmentForms}
              handleAssessmentFormChange={handleAssessmentFormChange}
              handleAssessmentSubmit={handleAssessmentSubmit}
              assessmentEdits={assessmentEdits}
              handleAssessmentEditChange={handleAssessmentEditChange}
              handleAssessmentUpdate={handleAssessmentUpdate}
              handleAssessmentDelete={handleAssessmentDelete}
              loading={loading.action}
              initialTopicForm={initialTopicForm}
              initialAssessmentForm={initialAssessmentForm}
            />
          } />

          <Route path="/reports" element={
            <Reports
              averageReport={averageReport}
              programmeReport={programmeReport}
              loading={loading.reports}
            />
          } />
        </Routes>
      </main>
    </div>
  );
}

export default App;
