const toDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const adjustedDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjustedDate.toISOString().slice(0, 10);
};

const toDateLabel = (value) => {
  if (!value) return 'Not set';
  return new Date(value).toLocaleDateString();
};

const assessmentTypes = ['Quiz', 'Test', 'Assignment', 'Exam'];

function StudentDetails({
  selectedStudent,
  courseForm,
  handleCourseFormChange,
  handleCourseSubmit,
  handleDeleteCourse,
  topicForms,
  handleTopicFormChange,
  handleTopicSubmit,
  topicEdits,
  handleTopicEditChange,
  handleTopicUpdate,
  handleTopicDelete,
  assessmentForms,
  handleAssessmentFormChange,
  handleAssessmentSubmit,
  assessmentEdits,
  handleAssessmentEditChange,
  handleAssessmentUpdate,
  handleAssessmentDelete,
  loading,
  initialTopicForm,
  initialAssessmentForm
}) {
  if (!selectedStudent) {
    return (
      <section className="panel detail-panel">
        <div className="panel-header">
          <div>
            <p className="panel-label">Details</p>
            <h2>Select a Student</h2>
          </div>
        </div>
        <p className="empty-state">Choose a student from the list to view their full details.</p>
      </section>
    );
  }

  return (
    <section className="panel detail-panel">
      <div className="panel-header">
        <div>
          <p className="panel-label">Details</p>
          <h2>{selectedStudent.studentName}</h2>
        </div>
        <span className="stat-pill">{selectedStudent.courses.length} courses</span>
      </div>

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
              <button type="submit" disabled={loading}>
                Add Course
              </button>
            </div>
          </form>
        </div>
      </div>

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
                        <button type="submit" disabled={loading}>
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
                              handleAssessmentFormChange(course._id, 'score', event.target.value)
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
                              handleAssessmentFormChange(course._id, 'maxScore', event.target.value)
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
                        <button type="submit" disabled={loading}>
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
    </section>
  );
}

export default StudentDetails;
