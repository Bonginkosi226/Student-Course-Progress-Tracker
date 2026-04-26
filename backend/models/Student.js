const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema(
  {
    assessmentName: {
      type: String,
      required: true,
      trim: true,
    },
    assessmentType: {
      type: String,
      required: true,
      trim: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    maxScore: {
      type: Number,
      required: true,
      min: 1,
    },
    assessmentDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
  },
);

const topicSchema = new mongoose.Schema(
  {
    topicName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    coveredOn: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
  },
);

const courseSchema = new mongoose.Schema(
  {
    courseName: {
      type: String,
      required: true,
      trim: true,
    },
    courseCode: {
      type: String,
      required: true,
      trim: true,
    },
    lecturer: {
      type: String,
      trim: true,
      default: '',
    },
    semester: {
      type: String,
      trim: true,
      default: '',
    },
    topics: [topicSchema],
    assessments: [assessmentSchema],
  },
  {
    _id: true,
  },
);

const studentSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    studentNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    programme: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    courses: [courseSchema],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Student', studentSchema);
