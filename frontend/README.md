# Student Course Progress Tracker

A comprehensive full-stack web application for managing student academic records, including course enrollment, topic coverage tracking, assessment scoring, and performance analytics.

## 📋 Project Overview

The **Student Course Progress Tracker** is designed to help educational institutions manage and monitor student academic progress. It allows administrators to maintain detailed records of students, their enrolled courses, covered topics, and assessment scores, with built-in analytics for performance analysis and programme distribution.

## 🏗️ System Architecture

```
Frontend (React + Vite)  ←→  Backend (Express.js)  ←→  MongoDB
Port 5173                      Port 5000              Local/Atlas
```

### Tech Stack

- **Frontend**: React 19, Vite, React Router 7.14, Axios
- **Backend**: Express.js 5.2, Mongoose 9.5, Node.js
- **Database**: MongoDB 7
- **Deployment**: Docker Compose

## 📊 Database Schema

### Student Document Structure

```
Student {
  _id: ObjectId
  studentName: String (required)
  studentNumber: String (required, unique)
  programme: String (required)
  email: String (required, unique, lowercase)
  phoneNumber: String (required)
  courses: [
    {
      _id: ObjectId
      courseName: String
      courseCode: String
      lecturer: String
      semester: String
      topics: [
        {
          _id: ObjectId
          topicName: String
          description: String
          coveredOn: Date
        }
      ]
      assessments: [
        {
          _id: ObjectId
          assessmentName: String
          assessmentType: String (Quiz|Test|Assignment|Exam)
          score: Number (0+)
          maxScore: Number (1+)
          assessmentDate: Date
        }
      ]
    }
  ]
  timestamps: createdAt, updatedAt
}
```

## 🛣️ API Endpoints

### Students
- `GET /api/students` - List all students (filters: programme, studentNumber)
- `GET /api/students/:studentId` - Get single student with courses
- `POST /api/students` - Create new student
- `PUT /api/students/:studentId` - Update student info
- `DELETE /api/students/:studentId` - Delete student

### Courses
- `POST /api/students/:studentId/courses` - Add course to student
- `PUT /api/students/:studentId/courses/:courseId` - Update course
- `DELETE /api/students/:studentId/courses/:courseId` - Remove course

### Topics
- `POST /api/students/:studentId/courses/:courseId/topics` - Add topic
- `PUT /api/students/:studentId/courses/:courseId/topics/:topicId` - Update topic
- `DELETE /api/students/:studentId/courses/:courseId/topics/:topicId` - Delete topic

### Assessments
- `POST /api/students/:studentId/courses/:courseId/assessments` - Record score
- `PUT /api/students/:studentId/courses/:courseId/assessments/:assessmentId` - Update score
- `DELETE /api/students/:studentId/courses/:courseId/assessments/:assessmentId` - Delete score

### Reports
- `GET /api/reports/average-score-per-student` - Average scores for all students
- `GET /api/reports/students-per-programme` - Student count by programme
- `GET /api/health` - Server health check

## 🎯 Core Features

### 1. Student Management
- Create, read, update, delete student records
- Store: name, student number, programme, email, phone
- Unique constraints on student number and email
- Full CRUD operations with validation

### 2. Course Management
- Add multiple courses per student
- Track: course name, code, lecturer, semester
- Nested documents for tight data coupling
- Easy course removal and updates

### 3. Topic Tracking
- Document topics covered in each course
- Store: topic name, description, date covered
- Multiple topics per course with timestamps

### 4. Assessment Scoring
- Log assessment scores (Quiz, Test, Assignment, Exam)
- Track: score obtained, max score, assessment date
- Multiple assessments per course
- Flexible scoring system

### 5. Analytics Dashboard
- **Average Scores Report**: Calculates overall percentage across all assessments
  - Formula: `(totalScore / totalMaxScore) * 100`
- **Programme Distribution Report**: Shows student count by academic programme
- Real-time data aggregation from MongoDB

### 6. Search & Filtering
- Filter students by programme (case-insensitive regex)
- Filter by student number
- Real-time filtering with instant results

## 📱 Frontend Components

| Component | Purpose |
|-----------|---------|
| **Navbar** | Header with navigation & action buttons |
| **StudentForm** | Create/edit student information |
| **StudentList** | Display students with select/edit/delete |
| **StudentDetails** | Student profile + course/topic/assessment management |
| **FilterBar** | Search and filter student records |
| **Reports** | Analytics dashboard with two main reports |

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local development)
- MongoDB 7+ (handled by Docker)

### Run with Docker (Recommended)

```bash
cd /workspaces/Student-Course-Progress-Tracker
docker-compose up
```

Access the application:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- MongoDB: mongodb://localhost:27017

**Credentials:**
- MongoDB User: `admin`
- MongoDB Password: `password`
- Database: `studentProgressDB`

### Local Development

**Backend:**
```bash
cd backend
npm install
# Create .env file with MONGODB_URI and PORT=5000
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 🔄 Error Handling

- **Validation**: Required fields enforced at schema level
- **Unique Constraints**: Returns 409 for duplicate student numbers/emails
- **Not Found**: Returns 404 if resource not found
- **Business Logic**: 
  - Valid MongoDB ObjectId validation
  - Score validation (score ≤ maxScore)
  - Cascading deletes for data integrity

## 📝 Data Flow Example

1. **Create Student** → StudentForm → `POST /api/students` → MongoDB
2. **Add Course** → StudentDetails → `POST /api/students/:id/courses` → Update document
3. **Log Assessment** → Assessment form → `POST /api/students/:id/courses/:id/assessments`
4. **View Reports** → Reports page → Aggregation pipeline → Analytics tables

## 🛠️ Project Structure

```
project-root/
├── backend/
│   ├── models/
│   │   └── Student.js          # Mongoose schema with nested docs
│   ├── server.js               # Express app & route handlers
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── App.jsx             # Main app logic
│   │   ├── api.js              # Axios configuration
│   │   └── App.css
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
├── docker-compose.yml          # Multi-container setup
└── README.md
```

## 🔐 Security Features

- Email and student number uniqueness prevents data conflicts
- Input trimming and validation
- Regex escaping for safe search queries
- Mongoose schema validation
- Error handling with meaningful messages

## 📈 Use Cases

- **Educational Institution**: Track student progress across multiple courses
- **Performance Monitoring**: Identify struggling students via average scores
- **Curriculum Planning**: Analyze enrollment patterns by programme
- **Assessment Management**: Maintain comprehensive assessment history
- **Administrative Reporting**: Generate programme distribution reports

## 🚦 Current Status

✅ All services running in Docker
- MongoDB: Connected and initialized
- Backend: Running on port 5000
- Frontend: Running on port 5173
- Health check: Passing

## 📖 Future Enhancements

- Student attendance tracking
- Gradebook integration
- GPA calculation
- Notification system
- Advanced analytics dashboard
- Export reports to PDF/Excel
- Role-based access control (Admin/Lecturer/Student)

## 📄 License

ISC
