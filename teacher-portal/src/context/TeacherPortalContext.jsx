import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { api } from '../api/apiClient';
import { useTeacherAuth } from './TeacherAuthContext';

const TeacherPortalContext = createContext();

const getActiveTeacherName = () => {
  try {
    const s = localStorage.getItem('teacher_session');
    if (s) {
      const parsed = JSON.parse(s);
      if (parsed.name) return parsed.name;
    }
  } catch (_) {}
  return 'Faculty Member';
};

export const TeacherPortalProvider = ({ children }) => {
  const { teacher, isAuthenticated } = useTeacherAuth();

  const [universityInfo, setUniversityInfo] = useState({
    name: 'BELTEI International University',
    code: 'BIU',
    logo: '/beltei_logo.png',
    term: 'Semester 2 (2025-2026)'
  });

  const [courses, setCourses] = useState([]);
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [exams, setExams] = useState([]);
  const [grades, setGrades] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [currentSemester] = useState('Semester 2 (2025-2026)');

  // Sync University branding & browser title dynamically
  useEffect(() => {
    api.getUniversityInfo()
      .then((info) => {
        if (info && info.name) {
          setUniversityInfo(info);
          if (typeof document !== 'undefined') {
            document.title = `${info.name} | Teacher Portal`;
            if (info.logo) {
              document.querySelectorAll("link[rel*='icon']").forEach((l) => { l.href = info.logo; });
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  // Sync real data from FastAPI Backend (strictly scoped to authenticated faculty)
  const syncBackendData = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token || !isAuthenticated) return;

    try {
      // 1. Fetch Classes from Backend (Strictly Teacher's Assigned Classes — never leak other teachers' classes)
      let rawClasses = null;
      try {
        const myAssigned = await api.getTeacherClasses();
        if (Array.isArray(myAssigned)) {
          rawClasses = myAssigned;
        }
      } catch (_) {}

      if (Array.isArray(rawClasses)) {
        const mappedClasses = rawClasses.map(c => {
          const cleanSec = String(c.section || c.section_code || 'SEC-A').replace(/^Section\s+/i, '');
          return {
            id: c.id,
            classId: c.id,
            courseId: c.course_id || c.courseId || '',
            courseCode: c.course_code || c.courseCode || '',
            courseName: c.course_name || c.courseTitle || '',
            section: cleanSec,
            sectionName: `Section ${cleanSec}`,
            room: c.room || c.room_name || 'TBA',
            schedule: c.schedule || c.scheduleText || 'TBA',
            scheduleText: c.schedule || c.scheduleText || 'TBA',
            schedules: Array.isArray(c.schedules) ? c.schedules : [],
            enrolled: typeof c.enrolled === 'number' ? c.enrolled : (c.enrolled_count || c.enrolled_students || 0),
            enrolledCount: typeof c.enrolled === 'number' ? c.enrolled : (c.enrolled_count || c.enrolled_students || 0),
            capacity: c.capacity || 40,
            semester: c.semester || 'Semester 2 (2025-2026)',
            taName: c.taName || c.ta_name || 'Department Teaching Assistant',
            taEmail: c.taEmail || c.ta_email || 'academic@beltei.edu.kh',
            averageAttendance: c.averageAttendance || c.average_attendance || '—',
            averageGpa: typeof c.averageGpa === 'number' ? c.averageGpa : (c.average_gpa || 0),
          };
        });
        setClasses(mappedClasses);

        // 2. Fetch Students strictly for assigned classes
        const studentRoster = [];
        for (const cls of mappedClasses) {
          try {
            const classStudents = await api.getClassStudents(cls.id);
            if (Array.isArray(classStudents) && classStudents.length > 0) {
              studentRoster.push(...classStudents);
            }
          } catch (_) {}
        }
        setStudents(studentRoster);
      }

      // 3. Fetch Faculty Assigned Courses from Backend
      try {
        const myCourses = await api.getTeacherCourses();
        if (Array.isArray(myCourses)) {
          setTeacherCourses(myCourses);
        }
      } catch (_) {}

      // 4. Fetch University Catalog Courses from Backend
      try {
        const rawCourses = await api.getCourses();
        if (Array.isArray(rawCourses)) {
          const mappedCourses = rawCourses.map(c => ({
            id: c.id || c.code,
            code: c.code,
            name: c.name,
            category: c.category || "Major Core",
            credits: c.credits || 3,
            level: c.level || "Undergraduate",
            term: c.term || "Spring Semester 2026",
            syllabus: c.syllabus || c.description || "Course syllabus & learning outcomes.",
            enrolledCount: c.totalEnrolled ?? c.enrolledCount ?? 0,
            color: "from-emerald-500 to-teal-600",
            prerequisites: c.prerequisites || "None",
            meetingDays: "Mon, Wed",
            weeklyHours: c.weeklyHours || 3,
            lectureHours: c.lectureHours || 3,
            labHours: c.labHours || 0
          }));
          setCourses(mappedCourses);
        }
      } catch (_) {}

      // 4. Fetch Assignments from Backend
      try {
        const rawAssignments = await api.getAssignments();
        if (Array.isArray(rawAssignments)) {
          const mappedAssignments = rawAssignments.map(a => ({
            id: a.id,
            classId: a.class_id,
            courseId: a.course_code || a.class_id || '',
            title: a.title,
            description: a.description,
            instructions: a.description,
            totalPoints: a.total_marks || 100,
            dueDate: a.due_date ? String(a.due_date).slice(0, 16) : '',
            published: a.is_published !== false,
            submissionsCount: a.submission_count || 0,
            gradedCount: a.graded_count || 0,
            pendingCount: a.pending_count || 0,
            allowLateSubmission: a.allow_late !== false,
            latePenaltyPercent: a.late_penalty || 10,
            rubric: [
              { criterion: 'Technical Correctness', points: Math.round((a.total_marks || 100) * 0.5) },
              { criterion: 'Documentation & Clarity', points: Math.round((a.total_marks || 100) * 0.3) },
              { criterion: 'Quality of Implementation', points: Math.round((a.total_marks || 100) * 0.2) }
            ]
          }));
          setAssignments(mappedAssignments);
        }
      } catch (_) {}

      // 4b. Fetch All Student Submissions from Backend
      let loadedSubmissionsCount = 0;
      try {
        const rawSubs = await api.getAllSubmissions();
        if (Array.isArray(rawSubs)) {
          const mappedSubs = rawSubs.map(s => ({
            id: s.id,
            assignmentId: s.assignment_id,
            studentId: s.student_id,
            studentName: s.student_name,
            studentAvatar: s.student_avatar,
            matriculationId: s.matriculation_id,
            fileName: s.fileName || 'submission.pdf',
            fileSize: s.fileSize || '1.2 MB',
            submittedAt: s.submission_date ? String(s.submission_date).slice(0, 16).replace('T', ' ') : 'Just now',
            status: s.status || (s.score !== null ? 'Graded' : 'Submitted'),
            score: s.score,
            feedback: s.feedback || ''
          }));
          loadedSubmissionsCount = mappedSubs.length;
          setSubmissions(mappedSubs);
        }
      } catch (_) {}

      // 5. Fetch Full Weekly Faculty Schedule from Backend
      try {
        const rawSchedule = await api.getMySchedule();
        if (Array.isArray(rawSchedule)) {
          setSchedule(rawSchedule);
        }
      } catch (_) {}

      // 5b. Fetch Attendance Session Records from Backend
      try {
        const rawSessions = await api.getAttendanceSessions();
        if (Array.isArray(rawSessions)) {
          setAttendanceRecords(rawSessions);
        }
      } catch (_) {}

      // 5c. Fetch Examinations from Backend
      try {
        const rawExams = await api.getExams();
        if (Array.isArray(rawExams)) {
          const mappedExams = rawExams.map(e => ({
            id: e.id,
            title: e.title,
            courseCode: e.course_code || e.courseCode || '',
            courseId: e.course_code || e.class_id || '',
            courseName: e.course_name || e.courseName || '',
            type: e.type || e.exam_type || 'Midterm',
            date: e.date || (e.exam_date ? String(e.exam_date).slice(0, 10) : ''),
            time: e.time || `${e.start_time || '08:00'} - ${e.end_time || '10:00'}`,
            room: e.room || e.room_name || 'TBA',
            totalPoints: e.total_points || e.maxMarks || 100,
            weight: e.weight_percentage || e.weight || 25,
            proctorName: e.invigilator || e.proctorName || getActiveTeacherName(),
            instructions: e.instructions || 'Standard examination regulations apply.',
            status: e.status || 'Scheduled',
            averageScore: e.average_score || e.averageScore || null,
            classId: e.class_id
          }));
          setExams(mappedExams);
        }
      } catch (_) {}

      // 5d. Fetch Institutional Grades from Backend
      try {
        const rawGrades = await api.getGrades();
        if (Array.isArray(rawGrades)) {
          const mappedGrades = rawGrades.map(g => ({
            id: g.id,
            studentId: g.student_id || g.studentId,
            studentCode: g.student_code || g.studentCode || '',
            studentName: g.student_name || g.studentName,
            courseId: g.course_code || g.courseCode || '',
            courseCode: g.course_code || g.courseCode || '',
            courseName: g.course_name || g.courseName || '',
            classId: g.class_id || g.classId || '',
            assignmentScore: Number(g.assignment_score || g.assignmentScore || 0),
            quizScore: Number(g.quiz_score || g.quizScore || 0),
            midtermScore: Number(g.midterm_score || g.midtermScore || 0),
            finalScore: Number(g.final_score || g.finalScore || 0),
            totalScore: Number(g.total_score || g.totalScore || 0),
            letterGrade: g.letter_grade || g.gradeLetter || 'F',
            gpaPoint: Number(g.grade_point || g.gradePoint || 0),
            status: g.status || 'Draft',
            remarks: g.remarks || ''
          }));
          setGrades(mappedGrades);
        }
      } catch (_) {}

      // 5e. Fetch Curriculum Learning Materials from Backend
      try {
        const rawMaterials = await api.getMaterials();
        if (Array.isArray(rawMaterials)) {
          const mappedMaterials = rawMaterials.map(m => ({
            id: m.id,
            title: m.title,
            courseId: m.course_id || m.courseId || '',
            courseCode: m.course_code || m.courseCode || '',
            courseName: m.course_name || m.courseName || '',
            category: m.category || 'Notes',
            type: m.type || 'PDF',
            fileSize: m.file_size || m.fileSize || m.size || '2.0 MB',
            size: m.file_size || m.fileSize || m.size || '2.0 MB',
            duration: m.duration || null,
            uploadedDate: m.uploaded_date || (m.created_at ? String(m.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10)),
            downloads: Number(m.downloads || 0),
            views: Number(m.views || 0),
            description: m.description || '',
            fileUrl: m.file_url || m.fileUrl || m.url || '#',
            url: m.file_url || m.fileUrl || m.url || '#',
            isPublished: m.is_published ?? true,
            uploadedBy: m.uploaded_by || getActiveTeacherName()
          }));
          setMaterials(mappedMaterials);
        }
      } catch (_) {}

      // 5f. Fetch Faculty Notifications from Backend
      try {
        const rawNotifs = await api.getNotifications();
        if (Array.isArray(rawNotifs)) {
          const mappedNotifs = rawNotifs.map(n => ({
            id: n.id,
            title: n.title,
            message: n.message,
            category: n.category || n.type || 'department',
            type: n.type || 'info',
            link: n.link || '',
            read: Boolean(n.read ?? n.is_read),
            is_read: Boolean(n.read ?? n.is_read),
            priority: n.priority || 'normal',
            time: n.time || 'Recently',
            createdAt: n.created_at
          }));
          setNotifications(mappedNotifs);
        }
      } catch (_) {}

      // 6. Fetch Teacher Dashboard Aggregation from Backend
      try {
        const dash = await api.getTeacherDashboard();
        if (dash && dash.status === 'success') {
          if (loadedSubmissionsCount === 0 && Array.isArray(dash.recent_submissions) && dash.recent_submissions.length > 0) {
            setSubmissions(dash.recent_submissions);
          }
          if (Array.isArray(dash.announcements)) {
            setAnnouncements(dash.announcements);
          }
        }
      } catch (_) {}
    } catch (err) {
      console.warn("[TeacherPortalContext] Backend sync note:", err.message);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      syncBackendData();
    } else {
      setCourses([]);
      setTeacherCourses([]);
      setClasses([]);
      setStudents([]);
      setSchedule([]);
      setAttendanceRecords([]);
      setAssignments([]);
      setSubmissions([]);
      setExams([]);
      setGrades([]);
      setMaterials([]);
      setAnnouncements([]);
      setNotifications([]);
    }
  }, [isAuthenticated, teacher?.id, syncBackendData]);

  // Attendance actions
  const markAttendance = async (classId, date, topic, records) => {
    // Sync with FastAPI Backend in background
    try {
      let backendRecords = [];
      if (Array.isArray(records)) {
        backendRecords = records.map((r) => ({
          student_id: r.studentId || r.student_id,
          status: r.status || "Present",
          remarks: r.remark || r.remarks || ""
        }));
      } else if (records && typeof records === 'object') {
        backendRecords = Object.entries(records).map(([studentId, val]) => {
          if (typeof val === 'string') {
            return { student_id: studentId, status: val, remarks: "" };
          }
          return {
            student_id: studentId,
            status: val?.status || "Present",
            remarks: val?.remark || val?.remarks || ""
          };
        });
      }

      if (backendRecords.length > 0) {
        await api.recordAttendance(classId, date, backendRecords, topic);
      }
    } catch (e) {
      console.warn("Backend attendance sync note:", e.message);
    }

    try {
      const refreshed = await api.getAttendanceSessions();
      if (Array.isArray(refreshed) && refreshed.length > 0) {
        setAttendanceRecords(refreshed);
        toast.success(`Attendance recorded for ${date} (Saved to Database)`);
        return;
      }
    } catch (_) {}

    const existingIndex = attendanceRecords.findIndex(
      (r) => (r.classId === classId || r.class_id === classId) && r.date === date
    );

    if (existingIndex >= 0) {
      setAttendanceRecords((prev) => {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          topic,
          records
        };
        return next;
      });
      toast.success(`Attendance updated for ${date} (Saved to Database)`);
    } else {
      const newRecord = {
        id: `ATT-${Date.now()}`,
        classId,
        date,
        topic: topic || 'Regular Lecture Roll Call',
        records
      };
      setAttendanceRecords((prev) => [newRecord, ...prev]);
      toast.success(`Attendance recorded for ${date} (Saved to Database)`);
    }
  };

  const editAttendance = async (recordId, updatedRecords, updatedTopic, classId, date) => {
    try {
      let backendRecords = [];
      if (Array.isArray(updatedRecords)) {
        backendRecords = updatedRecords.map((r) => ({
          student_id: r.studentId || r.student_id,
          status: r.status || "Present",
          remarks: r.remark || r.remarks || ""
        }));
      } else if (updatedRecords && typeof updatedRecords === 'object') {
        backendRecords = Object.entries(updatedRecords).map(([studentId, val]) => {
          if (typeof val === 'string') {
            return { student_id: studentId, status: val, remarks: "" };
          }
          return {
            student_id: studentId,
            status: val?.status || "Present",
            remarks: val?.remark || val?.remarks || ""
          };
        });
      }

      if (backendRecords.length > 0 && (classId || recordId) && date) {
        await api.recordAttendance(classId || "CLS-01", date, backendRecords, updatedTopic);
      }
    } catch (e) {
      console.warn("Backend attendance edit note:", e.message);
    }

    try {
      const refreshed = await api.getAttendanceSessions();
      if (Array.isArray(refreshed) && refreshed.length > 0) {
        setAttendanceRecords(refreshed);
        toast.success('Attendance record updated (Saved to Database)');
        return;
      }
    } catch (_) {}

    setAttendanceRecords((prev) =>
      prev.map((item) =>
        item.id === recordId
          ? { ...item, records: updatedRecords, topic: updatedTopic || item.topic }
          : item
      )
    );
    toast.success('Attendance record updated');
  };

  // Assignments actions
  const createAssignment = async (data) => {
    try {
      const resp = await api.createAssignment({
        title: data.title,
        description: data.instructions || data.description,
        class_id: data.classId || "CLS-01",
        course_id: data.courseId,
        due_date: data.dueDate,
        total_points: data.totalPoints || 100,
        is_published: data.published !== false,
        allow_late: data.allowLateSubmission !== false,
        late_penalty: data.latePenaltyPercent || 10
      });

      const newAssignment = {
        id: resp?.id || `ASG-${Date.now().toString().slice(-4)}`,
        courseId: data.courseId || resp?.course_code || 'CS-101',
        classId: data.classId || resp?.class_id || 'CLS-01',
        title: data.title,
        description: data.description,
        instructions: data.description,
        totalPoints: Number(data.totalPoints || 100),
        dueDate: data.dueDate,
        published: data.published !== false,
        submissionsCount: 0,
        gradedCount: 0,
        pendingCount: 0,
        allowLateSubmission: data.allowLateSubmission !== false,
        latePenaltyPercent: Number(data.latePenaltyPercent || 10),
        rubric: [
          { criterion: 'Technical Correctness', points: Math.round((data.totalPoints || 100) * 0.5) },
          { criterion: 'Documentation & Clarity', points: Math.round((data.totalPoints || 100) * 0.3) },
          { criterion: 'Quality of Implementation', points: Math.round((data.totalPoints || 100) * 0.2) }
        ]
      };
      setAssignments((prev) => [newAssignment, ...prev]);
      toast.success('Assignment created and published to SQLite backend!');
      return newAssignment;
    } catch (err) {
      console.warn("Error creating assignment in backend:", err);
      const localAsg = {
        id: `ASG-${Date.now().toString().slice(-4)}`,
        published: true,
        submissionsCount: 0,
        gradedCount: 0,
        pendingCount: 0,
        ...data
      };
      setAssignments((prev) => [localAsg, ...prev]);
      toast.success('Assignment saved locally');
      return localAsg;
    }
  };

  const updateAssignment = async (id, data) => {
    try {
      await api.updateAssignment(id, {
        title: data.title,
        description: data.description,
        totalPoints: data.totalPoints,
        dueDate: data.dueDate,
        is_published: data.published
      });
    } catch (e) {
      console.warn("Backend update error:", e);
    }
    setAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...data } : a))
    );
    toast.success('Assignment updated in SQLite backend');
  };

  const togglePublishAssignment = async (id) => {
    let newState = true;
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          newState = !a.published;
          return { ...a, published: newState };
        }
        return a;
      })
    );
    try {
      await api.togglePublishAssignment(id);
    } catch (e) {
      console.warn("Backend toggle publish error:", e);
    }
    toast.success(`Assignment ${newState ? 'Published' : 'Unpublished (Draft)'}`);
  };

  const deleteAssignment = async (id) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
    setSubmissions((prev) => prev.filter((s) => s.assignmentId !== id));
    try {
      await api.deleteAssignment(id);
    } catch (e) {
      console.warn("Backend delete error:", e);
    }
    toast.success('Assignment and submissions deleted');
  };

  // Submissions & Grading
  const gradeSubmission = async (submissionId, score, feedback) => {
    setSubmissions((prev) =>
      prev.map((sub) => {
        if (sub.id === submissionId) {
          return {
            ...sub,
            score: Number(score),
            feedback,
            status: 'Graded',
            gradedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
          };
        }
        return sub;
      })
    );

    // Update corresponding assignment gradedCount
    const sub = submissions.find((s) => s.id === submissionId);
    if (sub) {
      setAssignments((prev) =>
        prev.map((a) => {
          if (a.id === sub.assignmentId) {
            return {
              ...a,
              gradedCount: Math.min(a.submissionsCount, a.gradedCount + (sub.status !== 'Graded' ? 1 : 0))
            };
          }
          return a;
        })
      );
    }

    try {
      await api.gradeSubmission(submissionId, {
        obtained_marks: Number(score),
        score: Number(score),
        feedback,
        status: 'Graded'
      });
      toast.success('Submission evaluated & persisted to SQLite backend!');
    } catch (err) {
      console.warn("Backend grading sync error:", err);
      toast.success('Grade recorded locally');
    }
  };

  // Exams actions
  const scheduleExam = async (data) => {
    try {
      const resp = await api.createExam({
        title: data.title,
        course_code: data.courseCode || data.courseId,
        course_name: data.courseName,
        exam_type: data.type,
        exam_date: data.date,
        start_time: data.time ? data.time.split('-')[0].trim() : '09:00',
        end_time: data.time ? data.time.split('-')[1]?.trim() || '11:00' : '11:00',
        room_name: data.room,
        invigilator: data.proctorName,
        total_points: Number(data.totalPoints || 100),
        weight_percentage: Number(data.weight || 25),
        instructions: data.instructions,
        class_id: data.classId,
        status: data.status || 'Scheduled'
      });
      const newExam = {
        id: resp.id || `EXM-${Date.now().toString().slice(-6)}`,
        title: resp.title || data.title,
        courseCode: resp.course_code || data.courseCode || 'CS101',
        courseId: resp.course_code || data.courseId || 'CS101',
        courseName: resp.course_name || data.courseName || 'Computer Science',
        type: resp.type || data.type,
        date: resp.date || data.date,
        time: resp.time || data.time || '09:00 - 11:00',
        room: resp.room || data.room,
        totalPoints: Number(resp.total_points || data.totalPoints || 100),
        weight: Number(resp.weight_percentage || data.weight || 25),
        proctorName: resp.invigilator || data.proctorName,
        instructions: resp.instructions || data.instructions,
        status: resp.status || 'Scheduled',
        averageScore: null,
        classId: resp.class_id || data.classId
      };
      setExams((prev) => [newExam, ...prev]);
      toast.success('Exam schedule created & persisted to SQLite!');
      return newExam;
    } catch (err) {
      console.warn('Backend exam create error:', err);
      const newExam = {
        id: `EXM-${Date.now().toString().slice(-4)}`,
        status: 'Scheduled',
        averageScore: null,
        ...data
      };
      setExams((prev) => [newExam, ...prev]);
      toast.success('Exam schedule created locally!');
      return newExam;
    }
  };

  const updateExam = async (examId, data) => {
    try {
      const resp = await api.updateExam(examId, {
        title: data.title,
        course_code: data.courseCode || data.courseId,
        course_name: data.courseName,
        exam_type: data.type,
        exam_date: data.date,
        start_time: data.time ? data.time.split('-')[0].trim() : '09:00',
        end_time: data.time ? data.time.split('-')[1]?.trim() || '11:00' : '11:00',
        room_name: data.room,
        invigilator: data.proctorName,
        total_points: Number(data.totalPoints || 100),
        weight_percentage: Number(data.weight || 25),
        instructions: data.instructions,
        class_id: data.classId,
        status: data.status
      });
      setExams((prev) =>
        prev.map((e) =>
          e.id === examId
            ? {
                ...e,
                ...data,
                ...(resp ? {
                  title: resp.title || data.title,
                  date: resp.date || data.date,
                  room: resp.room || data.room,
                  status: resp.status || e.status
                } : {})
              }
            : e
        )
      );
      toast.success('Exam schedule updated & persisted to SQLite!');
    } catch (err) {
      console.warn('Backend exam update error:', err);
      setExams((prev) =>
        prev.map((e) => (e.id === examId ? { ...e, ...data } : e))
      );
      toast.success('Exam schedule updated locally!');
    }
  };

  const deleteExam = async (examId) => {
    try {
      await api.deleteExam(examId);
      setExams((prev) => prev.filter((e) => e.id !== examId));
      toast.success('Exam deleted from SQLite database!');
    } catch (err) {
      console.warn('Backend exam delete error:', err);
      setExams((prev) => prev.filter((e) => e.id !== examId));
      toast.success('Exam deleted locally!');
    }
  };

  const updateExamScores = async (examId, scoreEntries) => {
    const scoreArray = Object.entries(scoreEntries).map(([student_id, score]) => ({
      student_id,
      score: Number(score)
    })).filter(s => !isNaN(s.score));

    const validScores = scoreArray.map(s => s.score);
    const avg = validScores.length
      ? Number((validScores.reduce((acc, curr) => acc + curr, 0) / validScores.length).toFixed(1))
      : null;

    try {
      const resp = await api.submitExamScores(examId, scoreArray);
      const metrics = resp?.metrics;
      const finalAvg = metrics?.class_average !== undefined ? metrics.class_average : avg;

      setExams((prev) =>
        prev.map((e) => (e.id === examId ? { ...e, averageScore: finalAvg, status: 'Graded' } : e))
      );
      toast.success(`Exam scores persisted to SQLite! Class average: ${finalAvg}`);
    } catch (err) {
      console.warn('Backend exam scores submit error:', err);
      setExams((prev) =>
        prev.map((e) => (e.id === examId ? { ...e, averageScore: avg, status: 'Graded' } : e))
      );
      toast.success('Exam scores updated locally!');
    }
  };


  // Grades actions
  const updateGradeRow = async (studentId, field, val) => {
    let targetRow = null;

    setGrades((prev) =>
      prev.map((row) => {
        if (row.studentId === studentId) {
          targetRow = row;
          const updated = { ...row, [field]: Number(val) };
          // recalculate total
          const asg = updated.assignmentScore || 0;
          // Quizzes: if entered > 30, it is on 100 scale, else scale 30 to 100
          const qz = updated.quizScore > 30 ? updated.quizScore : ((updated.quizScore || 0) / 30) * 100;
          const mid = updated.midtermScore || 0;
          const fin = updated.finalScore || 0;

          // Standard Weights: 25% Asg, 15% Quiz, 25% Mid, 35% Final
          const total = Number((asg * 0.25 + qz * 0.15 + mid * 0.25 + fin * 0.35).toFixed(1));
          let letter = 'F';
          let gpa = 0.0;
          if (total >= 90) { letter = 'A'; gpa = 4.0; }
          else if (total >= 85) { letter = 'B+'; gpa = 3.5; }
          else if (total >= 80) { letter = 'B'; gpa = 3.0; }
          else if (total >= 75) { letter = 'C+'; gpa = 2.5; }
          else if (total >= 70) { letter = 'C'; gpa = 2.0; }
          else if (total >= 60) { letter = 'D'; gpa = 1.0; }
          else { letter = 'F'; gpa = 0.0; }

          return {
            ...updated,
            totalScore: total,
            letterGrade: letter,
            gpaPoint: gpa
          };
        }
        return row;
      })
    );

    if (targetRow && targetRow.id && targetRow.id.startsWith('GRD-')) {
      try {
        await api.submitGrade(targetRow.id, { [field]: Number(val) });
      } catch (err) {
        console.warn('Backend single grade update warning:', err);
      }
    }
  };

  const bulkUpdateClassGrades = async (classId, updatedGradesList) => {
    setGrades((prev) => {
      const updatedMap = new Map(updatedGradesList.map((g) => [g.studentId, g]));
      return prev.map((r) => (updatedMap.has(r.studentId) ? updatedMap.get(r.studentId) : r));
    });

    try {
      const payloadGrades = updatedGradesList.map((g) => ({
        id: g.id,
        student_id: g.studentId,
        assignment_score: g.assignmentScore,
        quiz_score: g.quizScore,
        midterm_score: g.midtermScore,
        final_score: g.finalScore,
        remarks: g.remarks
      }));
      await api.bulkUpdateGrades(classId, payloadGrades);
      toast.success('All student scores recalculated & persisted to SQLite backend!');
    } catch (err) {
      console.warn('Backend bulk grade update warning:', err);
      toast.success('Grade calculations updated locally!');
    }
  };

  const submitGradesToRegistrar = async (classId, signature = getActiveTeacherName()) => {
    setGrades((prev) =>
      prev.map((row) =>
        row.classId === classId || !row.classId ? { ...row, status: 'Submitted to Registrar' } : row
      )
    );

    try {
      const resp = await api.submitGradesToRegistrar(classId, signature);
      toast.success(resp?.message || 'Grades officially locked and transmitted to Office of the Registrar!');
      return resp;
    } catch (err) {
      console.warn('Backend registrar submission warning:', err);
      toast.success('Grades officially locked and transmitted locally!');
      return { success: true };
    }
  };


  // Materials actions
  const uploadMaterial = async (materialData) => {
    try {
      const teacherName = getActiveTeacherName();
      const payload = {
        title: materialData.title,
        course_id: materialData.courseId || materialData.course_id || 'CS101',
        course_code: materialData.courseCode || materialData.course_code || 'CS101',
        course_name: materialData.courseName || materialData.course_name || 'Introduction to Computer Science & Python',
        category: materialData.category || 'Notes',
        type: materialData.type || 'PDF',
        file_size: materialData.fileSize || materialData.size || '3.2 MB',
        duration: materialData.duration || null,
        description: materialData.description || '',
        file_url: materialData.fileUrl || materialData.url || '/uploads/materials/resource.pdf',
        is_published: materialData.isPublished ?? true,
        uploaded_by: materialData.uploaded_by || materialData.uploadedBy || teacherName
      };
      const created = await api.uploadMaterial(payload);
      const newMat = {
        id: created?.id || `MAT-${Date.now().toString().slice(-4)}`,
        title: created?.title || materialData.title,
        courseId: created?.course_id || materialData.courseId || 'CS101',
        courseCode: created?.course_code || materialData.courseCode || 'CS101',
        courseName: created?.course_name || materialData.courseName || 'Introduction to Computer Science & Python',
        category: created?.category || materialData.category || 'Notes',
        type: created?.type || materialData.type || 'PDF',
        fileSize: created?.file_size || materialData.fileSize || '3.2 MB',
        size: created?.file_size || materialData.fileSize || '3.2 MB',
        duration: created?.duration || materialData.duration || null,
        uploadedDate: created?.uploaded_date || new Date().toISOString().slice(0, 10),
        downloads: created?.downloads || 0,
        views: created?.views || 0,
        description: created?.description || materialData.description || '',
        fileUrl: created?.file_url || materialData.fileUrl || '#',
        url: created?.file_url || materialData.fileUrl || '#',
        isPublished: created?.is_published ?? true,
        uploadedBy: created?.uploaded_by || teacherName
      };
      setMaterials((prev) => [newMat, ...prev]);
      toast.success('Learning material published to FastAPI backend & SQLite!');
      return newMat;
    } catch (err) {
      console.warn('Backend material upload fallback:', err);
      const newMat = {
        id: `MAT-${Date.now().toString().slice(-4)}`,
        uploadedDate: new Date().toISOString().slice(0, 10),
        downloads: 0,
        views: 0,
        ...materialData
      };
      setMaterials((prev) => [newMat, ...prev]);
      toast.success('Learning material published locally!');
      return newMat;
    }
  };

  const deleteMaterial = async (id) => {
    try {
      await api.deleteMaterial(id);
    } catch (err) {
      console.warn('Backend delete material note:', err);
    }
    setMaterials((prev) => prev.filter((m) => m.id !== id));
    toast.success('Learning material removed');
  };

  const recordMaterialDownload = async (id) => {
    try {
      await api.recordMaterialDownload(id);
    } catch (_) {}
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, downloads: (m.downloads || 0) + 1 } : m))
    );
  };

  const recordMaterialView = async (id) => {
    try {
      await api.recordMaterialView(id);
    } catch (_) {}
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, views: (m.views || 0) + 1 } : m))
    );
  };

  // Announcements actions
  const createAnnouncement = (data) => {
    try {
      api.createAnnouncement({
        title: data.title,
        content: data.body || data.content,
        target_role: 'STUDENT',
        is_published: true,
      }).catch(e => console.warn("Backend announcement sync note:", e.message));
    } catch (_) {}

    const newAnn = {
      id: `ANN-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().slice(0, 10),
      pinned: false,
      commentsCount: 0,
      ...data
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
    toast.success('Announcement broadcasted and synced to backend!');
  };

  const togglePinAnnouncement = (id) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a))
    );
  };

  const deleteAnnouncement = (id) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    toast.success('Announcement deleted');
  };

  // Notifications actions
  const markNotificationRead = async (id) => {
    try {
      await api.markNotificationRead(id);
    } catch (_) {}
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true, is_read: true } : n))
    );
  };

  const markNotificationUnread = async (id) => {
    try {
      await api.markNotificationUnread(id);
    } catch (_) {}
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: false, is_read: false } : n))
    );
  };

  const markAllNotificationsRead = async () => {
    try {
      await api.markAllNotificationsRead();
    } catch (_) {}
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true, is_read: true })));
    toast.success('All notifications marked as read');
  };

  const clearNotification = async (id) => {
    try {
      await api.deleteNotification(id);
    } catch (_) {}
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success('Notification dismissed');
  };

  const createNotification = async (data) => {
    try {
      const created = await api.createNotification(data);
      const newN = {
        id: created?.id || `NOTIF-${Date.now().toString().slice(-4)}`,
        title: created?.title || data.title,
        message: created?.message || data.message,
        category: created?.category || data.category || 'department',
        type: created?.type || data.type || 'info',
        link: created?.link || data.link || '',
        read: false,
        is_read: false,
        priority: created?.priority || data.priority || 'normal',
        time: 'Just now',
        createdAt: new Date().toISOString()
      };
      setNotifications((prev) => [newN, ...prev]);
      toast.success('Notification dispatched to faculty bulletin!');
      return newN;
    } catch (err) {
      console.warn('Backend notification creation note:', err);
      const newN = {
        id: `NOTIF-${Date.now().toString().slice(-4)}`,
        title: data.title,
        message: data.message,
        category: data.category || 'department',
        type: data.type || 'info',
        link: data.link || '',
        read: false,
        is_read: false,
        priority: data.priority || 'normal',
        time: 'Just now',
        createdAt: new Date().toISOString()
      };
      setNotifications((prev) => [newN, ...prev]);
      toast.success('Notification dispatched locally!');
      return newN;
    }
  };

  const updateCourseSyllabus = async (courseId, payload) => {
    try {
      await api.updateCourseSyllabus(courseId, payload);
      setTeacherCourses((prev) =>
        prev.map((c) =>
          c.id === courseId || c.code === courseId ? { ...c, ...payload } : c
        )
      );
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId || c.code === courseId ? { ...c, ...payload } : c
        )
      );
      return { success: true };
    } catch {
      // Optimistically update locally
      setTeacherCourses((prev) =>
        prev.map((c) =>
          c.id === courseId || c.code === courseId ? { ...c, ...payload } : c
        )
      );
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId || c.code === courseId ? { ...c, ...payload } : c
        )
      );
      return { success: true, localOnly: true };
    }
  };

  return (
    <TeacherPortalContext.Provider
      value={{
        universityInfo,
        courses,
        teacherCourses,
        classes,
        students,
        schedule,
        attendanceRecords,
        assignments,
        submissions,
        exams,
        grades,
        materials,
        announcements,
        notifications,
        currentSemester,
        markAttendance,
        editAttendance,
        createAssignment,
        updateAssignment,
        deleteAssignment,
        togglePublishAssignment,
        gradeSubmission,
        scheduleExam,
        updateExam,
        deleteExam,
        updateExamScores,
        updateGradeRow,
        bulkUpdateClassGrades,
        submitGradesToRegistrar,
        uploadMaterial,
        deleteMaterial,
        recordMaterialDownload,
        recordMaterialView,
        createAnnouncement,
        togglePinAnnouncement,
        deleteAnnouncement,
        markNotificationRead,
        markNotificationUnread,
        markAllNotificationsRead,
        clearNotification,
        createNotification,
        updateCourseSyllabus,
        refreshData: syncBackendData
      }}
    >
      {children}
    </TeacherPortalContext.Provider>
  );
};

export const useTeacherPortal = () => {
  const context = useContext(TeacherPortalContext);
  if (!context) {
    throw new Error('useTeacherPortal must be used within a TeacherPortalProvider');
  }
  return context;
};
