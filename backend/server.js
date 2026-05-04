require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Student = require('./models/Student');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickStudentFields = (payload) => ({
  studentName: payload.studentName,
  studentNumber: payload.studentNumber,
  programme: payload.programme,
  email: payload.email,
  phoneNumber: payload.phoneNumber,
});

const calculateStudentAverage = (student) => {
  const assessments = student.courses.flatMap((course) => course.assessments || []);
  const totalAssessments = assessments.length;
  const totalScore = assessments.reduce((sum, assessment) => sum + Number(assessment.score || 0), 0);
  const totalMaxScore = assessments.reduce(
    (sum, assessment) => sum + Number(assessment.maxScore || 0),
    0,
  );
  const averagePercentage =
    totalMaxScore > 0 ? Number(((totalScore / totalMaxScore) * 100).toFixed(2)) : 0;

  return {
    totalAssessments,
    totalScore,
    totalMaxScore,
    averagePercentage,
  };
};

const findStudent = async (studentId) => {
  if (!mongoose.Types.ObjectId.isValid(studentId)) {
    return null;
  }

  return Student.findById(studentId);
};

const findCourse = (student, courseId) => {
  if (!student || !courseId) {
    return null;
  }

  return student.courses.id(courseId);
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/students', async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.programme) {
      filter.programme = new RegExp(escapeRegex(req.query.programme.trim()), 'i');
    }

    if (req.query.studentNumber) {
      filter.studentNumber = new RegExp(escapeRegex(req.query.studentNumber.trim()), 'i');
    }

    const students = await Student.find(filter).sort({ studentName: 1 });
    res.json(students);
  } catch (error) {
    next(error);
  }
});

app.get('/api/students/:studentId', async (req, res, next) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    return res.json(student);
  } catch (error) {
    return next(error);
  }
});

app.post('/api/students', async (req, res, next) => {
  try {
    const student = await Student.create({
      ...pickStudentFields(req.body),
      courses: [],
    });

    res.status(201).json(student);
  } catch (error) {
    next(error);
  }
});

app.post('/api/students/import', async (req, res, next) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ message: 'Payload must be an array of students.' });
    }

    const studentsToInsert = req.body.map(payload => ({
      ...pickStudentFields(payload),
      courses: [],
    }));

    // ordered: false allows valid documents to be inserted even if some fail
    const result = await Student.insertMany(studentsToInsert, { ordered: false });
    
    res.status(201).json({
      message: `Successfully imported ${result.length} students.`,
      count: result.length,
      students: result
    });
  } catch (error) {
    // If ordered is false, a BulkWriteError will be thrown if any document fails
    // We can still report partial success
    if (error.name === 'BulkWriteError' && error.result && error.result.nInserted > 0) {
      return res.status(207).json({
        message: `Partially successful. Imported ${error.result.nInserted} students, but some failed (likely duplicates).`,
        count: error.result.nInserted,
        errors: error.writeErrors
      });
    }
    next(error);
  }
});

app.put('/api/students/:studentId', async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.studentId, pickStudentFields(req.body), {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    return res.json(student);
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/students/:studentId', async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    return res.json({ message: 'Student deleted successfully.' });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/students/:studentId/courses', async (req, res, next) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    student.courses.push({
      courseName: req.body.courseName,
      courseCode: req.body.courseCode,
      lecturer: req.body.lecturer,
      semester: req.body.semester,
      topics: [],
      assessments: [],
    });

    await student.save();
    return res.status(201).json(student);
  } catch (error) {
    return next(error);
  }
});

app.put('/api/students/:studentId/courses/:courseId', async (req, res, next) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const course = findCourse(student, req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    course.courseName = req.body.courseName;
    course.courseCode = req.body.courseCode;
    course.lecturer = req.body.lecturer;
    course.semester = req.body.semester;

    await student.save();
    return res.json(student);
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/students/:studentId/courses/:courseId', async (req, res, next) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const course = findCourse(student, req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    course.deleteOne();
    await student.save();
    return res.json(student);
  } catch (error) {
    return next(error);
  }
});

app.post('/api/students/:studentId/courses/:courseId/topics', async (req, res, next) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const course = findCourse(student, req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    course.topics.push({
      topicName: req.body.topicName,
      description: req.body.description,
      coveredOn: req.body.coveredOn,
    });

    await student.save();
    return res.status(201).json(student);
  } catch (error) {
    return next(error);
  }
});

app.put('/api/students/:studentId/courses/:courseId/topics/:topicId', async (req, res, next) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const course = findCourse(student, req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const topic = course.topics.id(req.params.topicId);

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    topic.topicName = req.body.topicName;
    topic.description = req.body.description;
    topic.coveredOn = req.body.coveredOn;

    await student.save();
    return res.json(student);
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/students/:studentId/courses/:courseId/topics/:topicId', async (req, res, next) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const course = findCourse(student, req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const topic = course.topics.id(req.params.topicId);

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    topic.deleteOne();
    await student.save();
    return res.json(student);
  } catch (error) {
    return next(error);
  }
});

app.post('/api/students/:studentId/courses/:courseId/assessments', async (req, res, next) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const course = findCourse(student, req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    course.assessments.push({
      assessmentName: req.body.assessmentName,
      assessmentType: req.body.assessmentType,
      score: req.body.score,
      maxScore: req.body.maxScore,
      assessmentDate: req.body.assessmentDate,
    });

    await student.save();
    return res.status(201).json(student);
  } catch (error) {
    return next(error);
  }
});

app.put(
  '/api/students/:studentId/courses/:courseId/assessments/:assessmentId',
  async (req, res, next) => {
    try {
      const student = await findStudent(req.params.studentId);

      if (!student) {
        return res.status(404).json({ message: 'Student not found.' });
      }

      const course = findCourse(student, req.params.courseId);

      if (!course) {
        return res.status(404).json({ message: 'Course not found.' });
      }

      const assessment = course.assessments.id(req.params.assessmentId);

      if (!assessment) {
        return res.status(404).json({ message: 'Assessment not found.' });
      }

      assessment.assessmentName = req.body.assessmentName;
      assessment.assessmentType = req.body.assessmentType;
      assessment.score = req.body.score;
      assessment.maxScore = req.body.maxScore;
      assessment.assessmentDate = req.body.assessmentDate;

      await student.save();
      return res.json(student);
    } catch (error) {
      return next(error);
    }
  },
);

app.delete(
  '/api/students/:studentId/courses/:courseId/assessments/:assessmentId',
  async (req, res, next) => {
    try {
      const student = await findStudent(req.params.studentId);

      if (!student) {
        return res.status(404).json({ message: 'Student not found.' });
      }

      const course = findCourse(student, req.params.courseId);

      if (!course) {
        return res.status(404).json({ message: 'Course not found.' });
      }

      const assessment = course.assessments.id(req.params.assessmentId);

      if (!assessment) {
        return res.status(404).json({ message: 'Assessment not found.' });
      }

      assessment.deleteOne();
      await student.save();
      return res.json(student);
    } catch (error) {
      return next(error);
    }
  },
);

app.get('/api/reports/average-score-per-student', async (_req, res, next) => {
  try {
    const students = await Student.find().sort({ studentName: 1 });
    const report = students.map((student) => ({
      studentId: student._id,
      studentName: student.studentName,
      studentNumber: student.studentNumber,
      programme: student.programme,
      ...calculateStudentAverage(student),
    }));

    return res.json(report);
  } catch (error) {
    return next(error);
  }
});

app.get('/api/reports/students-per-programme', async (_req, res, next) => {
  try {
    const report = await Student.aggregate([
      {
        $group: {
          _id: '$programme',
          totalStudents: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          programme: '$_id',
          totalStudents: 1,
        },
      },
      {
        $sort: {
          programme: 1,
        },
      },
    ]);

    return res.json(report);
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'Student number or email already exists.' });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }

  console.error(error);
  return res.status(500).json({ message: 'Internal server error.' });
});

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not set. Add it to backend/.env before starting the server.');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
