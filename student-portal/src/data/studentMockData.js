// Comprehensive Student Portal Mock Data
export const initialStudent = {
  id: "STD-2023-0102",
  studentId: "6501002",
  nationalId: "ID-9048-2849102",
  name: "Sophia Chen",
  firstName: "Sophia",
  lastName: "Chen",
  email: "sophia.chen@student.univ.edu",
  phone: "+1 (555) 201-9982",
  dob: "2004-06-18",
  gender: "Female",
  bloodGroup: "O+",
  faculty: "Faculty of Computer Science & Engineering",
  department: "Department of Artificial Intelligence & Data Science",
  program: "Bachelor of Science in Software Engineering (B.Sc. Hons)",
  yearLevel: "Year 3 (Junior)",
  academicStatus: "Dean's Honor List (Good Standing)",
  currentSemester: "Fall Semester 2025",
  admissionDate: "August 15, 2023",
  expectedGraduation: "June 2027",
  academicAdvisor: "Dr. Alan Turing",
  advisorEmail: "alan.turing@university.edu",
  advisorOffice: "Tech Hall 402B",
  campus: "Main Campus (Silicon Valley)",
  dormitory: "Cambridge Residential College, Suite 408",
  avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
  barcode: "*6501002-U-CS*",
  emergencyContact: {
    name: "Robert & Grace Chen",
    relationship: "Parents",
    phone: "+1 (555) 882-9901",
    email: "chen.family@example.com",
    address: "742 Evergreen Terrace, Palo Alto, CA"
  },
  academicProgress: {
    cgpa: 3.92,
    creditsEarned: 98,
    totalRequiredCredits: 136,
    completionPercentage: 72.1,
    currentTermCredits: 13,
    currentTermGpaTarget: 4.00,
    overallAttendanceRate: 98.2,
    libraryFinesBalance: 0,
    tuitionFeeBalance: 0
  }
};

export const studentProfile = {
  ...initialStudent,
  fullName: initialStudent.name
};
export const initialStudentProfile = studentProfile;

export const initialCurrentCourses = [
  {
    id: "CS-301",
    code: "CS-301",
    section: "CS301-SEC01",
    name: "Advanced Algorithms & Optimization",
    instructor: "Dr. Alan Turing",
    instructorEmail: "alan.turing@university.edu",
    credits: 3,
    room: "Tech Hall 302",
    schedule: "Tue & Thu 09:00 - 10:30",
    attendanceRate: 98,
    midtermScore: 98,
    color: "from-indigo-500 to-blue-600",
    syllabus: "Dynamic programming, maximum network flow, randomized algorithms, NP-completeness, and approximation algorithms.",
    nextClass: "Tomorrow at 09:00 AM"
  },
  {
    id: "CS-402",
    code: "CS-402",
    section: "CS402-SEC01",
    name: "Artificial Intelligence & Machine Learning",
    instructor: "Dr. Alan Turing",
    instructorEmail: "alan.turing@university.edu",
    credits: 4,
    room: "Auditorium Hall 401",
    schedule: "Mon & Wed 13:30 - 15:00",
    attendanceRate: 100,
    midtermScore: 99,
    color: "from-purple-500 to-indigo-600",
    syllabus: "Heuristic search, game tree minimax, gradient descent, deep neural networks, and transformer attention.",
    nextClass: "Wednesday at 01:30 PM"
  },
  {
    id: "SWE-305",
    code: "SWE-305",
    section: "SWE305-SEC01",
    name: "Software Architecture & Cloud Patterns",
    instructor: "Dr. Marcus Thorne",
    instructorEmail: "marcus.thorne@university.edu",
    credits: 3,
    room: "Tech Hall 204",
    schedule: "Mon & Wed 10:30 - 12:00",
    attendanceRate: 96,
    midtermScore: 94,
    color: "from-emerald-500 to-teal-600",
    syllabus: "Microservices, event-driven design, domain-driven design (DDD), Kubernetes container orchestration, and serverless architectures.",
    nextClass: "Wednesday at 10:30 AM"
  },
  {
    id: "MATH-302",
    code: "MATH-302",
    section: "MATH302-SEC02",
    name: "Numerical Linear Algebra & Graph Spectral Theory",
    instructor: "Dr. Elena Rostova",
    instructorEmail: "elena.rostova@university.edu",
    credits: 3,
    room: "Science Annex 101",
    schedule: "Friday 09:00 - 12:00",
    attendanceRate: 95,
    midtermScore: 92,
    color: "from-amber-500 to-orange-600",
    syllabus: "QR decomposition, singular value decomposition (SVD), PageRank eigenvector algorithms, and graph Laplacians.",
    nextClass: "Friday at 09:00 AM"
  }
];

export const initialCompletedSemesters = [
  {
    semester: "Fall Semester 2023",
    semesterName: "Fall Semester 2023",
    termNumber: 1,
    gpa: 3.88,
    termGpa: 3.88,
    cumulativeGpa: 3.88,
    credits: 17,
    termCredits: 17,
    cumulativeCredits: 17,
    status: "Dean's List",
    courses: [
      { code: "CS-101", name: "Introduction to Computer Science & Python", credits: 3, grade: "A", points: 4.0 },
      { code: "MATH-101", name: "Calculus I: Differential & Integral", credits: 4, grade: "A", points: 4.0 },
      { code: "ENG-101", name: "Academic English & Scientific Writing", credits: 3, grade: "A", points: 4.0 },
      { code: "PHY-101", name: "University Physics: Classical Mechanics", credits: 4, grade: "B+", points: 3.5 },
      { code: "GEN-102", name: "Critical Thinking, Logic & Epistemology", credits: 3, grade: "A", points: 4.0 }
    ]
  },
  {
    semester: "Spring Semester 2024",
    semesterName: "Spring Semester 2024",
    termNumber: 2,
    gpa: 4.00,
    termGpa: 4.00,
    cumulativeGpa: 3.94,
    credits: 17,
    termCredits: 17,
    cumulativeCredits: 34,
    status: "President's Honor Roll",
    courses: [
      { code: "CS-102", name: "Object-Oriented Programming with Modern Java", credits: 3, grade: "A", points: 4.0 },
      { code: "MATH-102", name: "Calculus II: Series & Differential Equations", credits: 4, grade: "A", points: 4.0 },
      { code: "CS-104", name: "Discrete Structures & Graph Combinatorics", credits: 3, grade: "A", points: 4.0 },
      { code: "PHY-102", name: "University Physics: Electromagnetism & Optics", credits: 4, grade: "A", points: 4.0 },
      { code: "GEN-105", name: "Global Ethics & Technology Policy", credits: 3, grade: "A", points: 4.0 }
    ]
  },
  {
    semester: "Fall Semester 2024",
    semesterName: "Fall Semester 2024",
    termNumber: 3,
    gpa: 4.00,
    termGpa: 4.00,
    cumulativeGpa: 3.96,
    credits: 16,
    termCredits: 16,
    cumulativeCredits: 50,
    status: "Dean's List",
    courses: [
      { code: "CS-205", name: "Data Structures & Modern C++", credits: 3, grade: "A", points: 4.0 },
      { code: "CS-208", name: "Computer Organization & Assembly Systems", credits: 4, grade: "A", points: 4.0 },
      { code: "MATH-203", name: "Linear Algebra & Vector Spaces", credits: 3, grade: "A", points: 4.0 },
      { code: "STAT-201", name: "Probability & Statistics for Data Scientists", credits: 3, grade: "A", points: 4.0 },
      { code: "GEN-201", name: "Technology Entrepreneurship & Venture Design", credits: 3, grade: "A", points: 4.0 }
    ]
  },
  {
    semester: "Spring Semester 2025",
    semesterName: "Spring Semester 2025",
    termNumber: 4,
    gpa: 3.94,
    termGpa: 3.94,
    cumulativeGpa: 3.92,
    credits: 16,
    termCredits: 16,
    cumulativeCredits: 66,
    status: "Dean's List",
    courses: [
      { code: "CS-210", name: "Operating Systems & Concurrency Kernels", credits: 4, grade: "A", points: 4.0 },
      { code: "CS-215", name: "Relational Databases & Distributed Storage", credits: 3, grade: "A", points: 4.0 },
      { code: "SWE-201", name: "Agile Software Engineering & CI/CD Pipelines", credits: 3, grade: "A", points: 4.0 },
      { code: "CS-220", name: "Automata Theory & Computability", credits: 3, grade: "A-", points: 3.7 },
      { code: "GEN-204", name: "Environmental Systems & Climate Informatics", credits: 3, grade: "A", points: 4.0 }
    ]
  }
];

export const initialAvailableRegistration = [
  {
    id: "CS-410",
    code: "CS-410",
    name: "Distributed Systems & Raft Consensus",
    instructor: "Dr. Victor Vance",
    credits: 3,
    category: "Major Core",
    schedule: "Tue & Thu 13:30 - 15:00",
    room: "Computing Hall 202",
    capacity: 35,
    enrolled: 24,
    prerequisites: "CS-210 Operating Systems",
    status: "Open"
  },
  {
    id: "CS-430",
    code: "CS-430",
    name: "Compilers & Programming Language Semantics",
    instructor: "Dr. Sarah Connor",
    credits: 4,
    category: "Major Core",
    schedule: "Mon & Wed 09:00 - 10:30",
    room: "Tech Hall 304",
    capacity: 30,
    enrolled: 18,
    prerequisites: "CS-220 Automata Theory",
    status: "Open"
  },
  {
    id: "SWE-401",
    code: "SWE-401",
    name: "Software Quality Assurance & Formal Verification",
    instructor: "Dr. Emily Zhang",
    credits: 3,
    category: "Major Elective",
    schedule: "Tue & Thu 15:00 - 16:30",
    room: "Lab 105",
    capacity: 30,
    enrolled: 14,
    prerequisites: "SWE-201 Agile Systems",
    status: "Open"
  },
  {
    id: "CS-509",
    code: "CS-509",
    name: "Deep Neural Architectures & Robotics",
    instructor: "Dr. Alan Turing",
    credits: 3,
    category: "Graduate / Elective",
    schedule: "Thursday 15:00 - 18:00",
    room: "AI Sandbox Lab 202",
    capacity: 20,
    enrolled: 16,
    prerequisites: "CS-402 Machine Learning",
    status: "Open"
  },
  {
    id: "CYB-301",
    code: "CYB-301",
    name: "Applied Cryptography & Zero-Knowledge Proofs",
    instructor: "Dr. Bruce Schneier",
    credits: 3,
    category: "Major Elective",
    schedule: "Friday 13:00 - 16:00",
    room: "Cyber Hall 101",
    capacity: 35,
    enrolled: 32,
    prerequisites: "CS-104 Discrete Math",
    status: "Open"
  },
  {
    id: "GEN-302",
    code: "GEN-302",
    name: "Science, Artificial Intelligence & Public Policy",
    instructor: "Prof. Arthur Pendelton",
    credits: 3,
    category: "General Education",
    schedule: "Wednesday 16:00 - 19:00",
    room: "Humanities Hall 102",
    capacity: 40,
    enrolled: 25,
    prerequisites: "None",
    status: "Open"
  }
];

export const initialSchedule = [
  {
    id: "SCH-01",
    day: "Monday",
    dayIndex: 1,
    startTime: "10:30",
    endTime: "12:00",
    courseCode: "SWE-305",
    courseName: "Software Architecture & Cloud Patterns",
    room: "Tech Hall 204",
    instructor: "Dr. Marcus Thorne",
    type: "Lecture",
    color: "bg-emerald-100 text-emerald-800 border-emerald-300"
  },
  {
    id: "SCH-02",
    day: "Monday",
    dayIndex: 1,
    startTime: "13:30",
    endTime: "15:00",
    courseCode: "CS-402",
    courseName: "Artificial Intelligence & Machine Learning",
    room: "Auditorium Hall 401",
    instructor: "Dr. Alan Turing",
    type: "Lecture",
    color: "bg-purple-100 text-purple-800 border-purple-300"
  },
  {
    id: "SCH-03",
    day: "Tuesday",
    dayIndex: 2,
    startTime: "09:00",
    endTime: "10:30",
    courseCode: "CS-301",
    courseName: "Advanced Algorithms & Optimization",
    room: "Tech Hall 302",
    instructor: "Dr. Alan Turing",
    type: "Lecture",
    color: "bg-indigo-100 text-indigo-800 border-indigo-300"
  },
  {
    id: "SCH-04",
    day: "Wednesday",
    dayIndex: 3,
    startTime: "10:30",
    endTime: "12:00",
    courseCode: "SWE-305",
    courseName: "Software Architecture & Cloud Patterns",
    room: "Tech Hall 204",
    instructor: "Dr. Marcus Thorne",
    type: "Lab Session",
    color: "bg-emerald-100 text-emerald-800 border-emerald-300"
  },
  {
    id: "SCH-05",
    day: "Wednesday",
    dayIndex: 3,
    startTime: "13:30",
    endTime: "15:00",
    courseCode: "CS-402",
    courseName: "Artificial Intelligence & Machine Learning",
    room: "Auditorium Hall 401",
    instructor: "Dr. Alan Turing",
    type: "Lecture",
    color: "bg-purple-100 text-purple-800 border-purple-300"
  },
  {
    id: "SCH-06",
    day: "Thursday",
    dayIndex: 4,
    startTime: "09:00",
    endTime: "10:30",
    courseCode: "CS-301",
    courseName: "Advanced Algorithms & Optimization",
    room: "Tech Hall 302",
    instructor: "Dr. Alan Turing",
    type: "Lecture",
    color: "bg-indigo-100 text-indigo-800 border-indigo-300"
  },
  {
    id: "SCH-07",
    day: "Friday",
    dayIndex: 5,
    startTime: "09:00",
    endTime: "12:00",
    courseCode: "MATH-302",
    courseName: "Numerical Linear Algebra & Spectral Theory",
    room: "Science Annex 101",
    instructor: "Dr. Elena Rostova",
    type: "Lecture + Lab",
    color: "bg-amber-100 text-amber-800 border-amber-300"
  }
];

export const initialAttendance = [
  { date: "2025-10-14", courseCode: "CS-301", courseName: "Advanced Algorithms", time: "09:00 - 10:30", status: "Present", room: "Tech Hall 302", topic: "Dynamic Programming Knapsack Formulation" },
  { date: "2025-10-13", courseCode: "CS-402", courseName: "Artificial Intelligence", time: "13:30 - 15:00", status: "Present", room: "Auditorium 401", topic: "Adversarial Search & Minimax" },
  { date: "2025-10-13", courseCode: "SWE-305", courseName: "Software Architecture", time: "10:30 - 12:00", status: "Present", room: "Tech Hall 204", topic: "Event-Driven Microservices with Kafka" },
  { date: "2025-10-10", courseCode: "MATH-302", courseName: "Numerical Linear Algebra", time: "09:00 - 12:00", status: "Present", room: "Science Annex 101", topic: "SVD Computation & Eigenvectors" },
  { date: "2025-10-09", courseCode: "CS-301", courseName: "Advanced Algorithms", time: "09:00 - 10:30", status: "Present", room: "Tech Hall 302", topic: "Matrix Chain Multiplication DP" },
  { date: "2025-10-08", courseCode: "CS-402", courseName: "Artificial Intelligence", time: "13:30 - 15:00", status: "Present", room: "Auditorium 401", topic: "A* Euclidean Heuristics" },
  { date: "2025-10-08", courseCode: "SWE-305", courseName: "Software Architecture", time: "10:30 - 12:00", status: "Present", room: "Tech Hall 204", topic: "Domain-Driven Design Aggregates" },
  { date: "2025-10-03", courseCode: "MATH-302", courseName: "Numerical Linear Algebra", time: "09:00 - 12:00", status: "Present", room: "Science Annex 101", topic: "Gram-Schmidt Orthogonalization" }
];

export const initialAssignments = [
  {
    id: "ASG-01",
    courseCode: "CS-301",
    courseName: "Advanced Algorithms & Optimization",
    title: "Assignment 1: Dynamic Programming & Matrix Chain Multiplication",
    dueDate: "2025-10-15T23:59",
    totalPoints: 100,
    status: "Graded",
    submittedDate: "2025-10-15 09:15",
    submittedFile: "chen_cs301_asg1.pdf",
    score: 99,
    feedback: "Exceptional submission. The mathematical proof of optimal substructure was rigorous and elegant. Cleanest code in class!",
    gradedBy: "Dr. Alan Turing"
  },
  {
    id: "ASG-02",
    courseCode: "CS-402",
    courseName: "Artificial Intelligence & Machine Learning",
    title: "Assignment 2: Minimax Alpha-Beta Pruning on Connect Four",
    dueDate: "2025-10-22T23:59",
    totalPoints: 100,
    status: "Submitted",
    submittedDate: "2025-10-21 16:30",
    submittedFile: "chen_ai_minimax.zip",
    score: null,
    feedback: "",
    gradedBy: "Dr. Alan Turing"
  },
  {
    id: "ASG-03",
    courseCode: "SWE-305",
    courseName: "Software Architecture & Cloud Patterns",
    title: "Project 1: Resilient CQRS & Event-Sourcing Microservice",
    dueDate: "2025-10-28T23:59",
    totalPoints: 100,
    status: "Pending",
    submittedDate: null,
    submittedFile: null,
    score: null,
    feedback: "",
    gradedBy: "Dr. Marcus Thorne"
  },
  {
    id: "ASG-04",
    courseCode: "MATH-302",
    courseName: "Numerical Linear Algebra",
    title: "Problem Set 3: SVD Decomposition & Image Compression Benchmark",
    dueDate: "2025-11-04T23:59",
    totalPoints: 50,
    status: "Pending",
    submittedDate: null,
    submittedFile: null,
    score: null,
    feedback: "",
    gradedBy: "Dr. Elena Rostova"
  }
];

export const initialExams = [
  {
    id: "EXAM-01",
    courseCode: "CS-301",
    courseName: "Advanced Algorithms & Optimization",
    type: "Midterm Exam",
    date: "2025-10-22",
    time: "09:00 - 11:00",
    room: "Auditorium Hall 302",
    seatNumber: "Row C, Seat 14",
    totalPoints: 100,
    status: "Upcoming",
    score: null,
    instructions: "One double-sided handwritten A4 cheat sheet permitted. Photo Student ID card required."
  },
  {
    id: "EXAM-02",
    courseCode: "CS-402",
    courseName: "Artificial Intelligence & Machine Learning",
    type: "Midterm Exam",
    date: "2025-10-24",
    time: "13:30 - 15:30",
    room: "Auditorium Hall 401",
    seatNumber: "Row B, Seat 08",
    totalPoints: 100,
    status: "Upcoming",
    score: null,
    instructions: "Calculators allowed. Formula sheet provided on exam booklet."
  },
  {
    id: "EXAM-03",
    courseCode: "CS-301",
    courseName: "Advanced Algorithms & Optimization",
    type: "Quiz 1",
    date: "2025-09-18",
    time: "09:00 - 09:45",
    room: "Tech Hall 302",
    seatNumber: "Standard Seating",
    totalPoints: 30,
    status: "Released",
    score: 30,
    instructions: "In-class paper quiz on Master Theorem."
  },
  {
    id: "EXAM-04",
    courseCode: "SWE-305",
    courseName: "Software Architecture & Cloud Patterns",
    type: "Quiz 1",
    date: "2025-09-25",
    time: "10:30 - 11:15",
    room: "Tech Hall 204",
    seatNumber: "Standard Seating",
    totalPoints: 30,
    status: "Released",
    score: 29,
    instructions: "Architecture pattern trade-offs quiz."
  }
];

export const initialFinance = {
  currentBalance: 0,
  termTuitionTotal: 4250,
  scholarshipWaiver: 1500,
  labFees: 350,
  netAmountDue: 3100,
  netAmountPaid: 3100,
  invoices: [
    {
      invoiceNo: "INV-2025-FALL-0912",
      term: "Fall Semester 2025",
      issueDate: "2025-08-20",
      dueDate: "2025-09-15",
      amount: 3100,
      status: "Paid in Full",
      description: "Undergraduate Tuition (13 Credits) + Engineering Labs - Dean's Merit Scholarship"
    },
    {
      invoiceNo: "INV-2025-SPRG-0428",
      term: "Spring Semester 2025",
      issueDate: "2025-01-15",
      dueDate: "2025-02-10",
      amount: 3450,
      status: "Paid in Full",
      description: "Undergraduate Tuition (16 Credits) - Dean's Merit Scholarship"
    },
    {
      invoiceNo: "INV-2024-FALL-0814",
      term: "Fall Semester 2024",
      issueDate: "2024-08-22",
      dueDate: "2024-09-15",
      amount: 3450,
      status: "Paid in Full",
      description: "Undergraduate Tuition (16 Credits) - Dean's Merit Scholarship"
    }
  ],
  payments: [
    {
      receiptNo: "REC-2025-88491",
      invoiceNo: "INV-2025-FALL-0912",
      date: "2025-09-02",
      method: "Bank Wire Transfer (Chase NA)",
      amount: 3100,
      status: "Cleared & Verified",
      cashier: "Central University Bursar"
    },
    {
      receiptNo: "REC-2025-44102",
      invoiceNo: "INV-2025-SPRG-0428",
      date: "2025-01-28",
      method: "Credit Card (Visa •••• 4092)",
      amount: 3450,
      status: "Cleared & Verified",
      cashier: "Central University Bursar"
    }
  ]
};

export const initialGraduation = {
  degreeName: "Bachelor of Science with Honors in Software Engineering",
  faculty: "Faculty of Computer Science & Engineering",
  degreeLevel: "Undergraduate",
  expectedTerm: "Spring Semester 2027",
  clearanceChecks: [
    { name: "Curriculum Credits Completion", required: "136 Credits", current: "98 Completed + 13 Enrolled", status: "In Progress (81.6%)", passed: false },
    { name: "Minimum CGPA Threshold", required: "CGPA ≥ 2.00", current: "CGPA: 3.92 (Dean's List)", status: "Cleared", passed: true },
    { name: "Bursar & Financial Clearance", required: "Zero Outstanding Dues", current: "$0.00 Balance", status: "Cleared", passed: true },
    { name: "University Library Clearance", required: "Zero Overdue Books / Fines", current: "No overdue items ($0 fines)", status: "Cleared", passed: true },
    { name: "Senior Capstone Thesis Requirement", required: "SWE-499 Capstone Project", current: "Scheduled for Year 4", status: "Pending Senior Year", passed: false }
  ],
  applicationSubmitted: false,
  applicationStatus: "Eligible for Application in Fall 2026"
};

export const initialLibrary = {
  borrowedBooks: [
    {
      id: "LIB-B01",
      title: "Introduction to Algorithms (CLRS 4th Edition)",
      author: "Thomas H. Cormen, Charles E. Leiserson",
      isbn: "978-0262046305",
      borrowDate: "2025-09-12",
      dueDate: "2025-10-26",
      status: "Active Borrow",
      callNumber: "QA76.6 .C662 2022"
    },
    {
      id: "LIB-B02",
      title: "Designing Data-Intensive Applications",
      author: "Martin Kleppmann",
      isbn: "978-1449373320",
      borrowDate: "2025-09-20",
      dueDate: "2025-10-30",
      status: "Active Borrow",
      callNumber: "QA76.9.D3 K55 2017"
    }
  ],
  fines: 0,
  catalogSearch: [
    { id: "CAT-01", title: "Artificial Intelligence: A Modern Approach (4th Ed)", author: "Stuart Russell, Peter Norvig", availableCopies: 4, location: "Floor 3, Shelf AI-14" },
    { id: "CAT-02", title: "Clean Code: A Handbook of Agile Software Craftsmanship", author: "Robert C. Martin", availableCopies: 2, location: "Floor 2, Shelf CS-08" },
    { id: "CAT-03", title: "Deep Learning (Adaptive Computation and Machine Learning)", author: "Ian Goodfellow, Yoshua Bengio", availableCopies: 3, location: "Floor 3, Shelf ML-02" },
    { id: "CAT-04", title: "Operating Systems: Three Easy Pieces", author: "Remzi H. Arpaci-Dusseau", availableCopies: 6, location: "Floor 2, Shelf OS-22" }
  ]
};

export const initialNotifications = [
  {
    id: "NOTIF-S01",
    title: "Assignment Graded: Dynamic Programming",
    message: "Dr. Alan Turing returned your score (99/100) with honors feedback.",
    time: "1 hour ago",
    read: false,
    category: "grade",
    link: "/assignments"
  },
  {
    id: "NOTIF-S02",
    title: "Midterm Exam Hall Allocation",
    message: "CS-301 Midterm scheduled in Auditorium Hall 302 (Seat C14) on Oct 22.",
    time: "Yesterday",
    read: false,
    category: "exam",
    link: "/exams"
  },
  {
    id: "NOTIF-S03",
    title: "Library Book Renewal Notice",
    message: "Introduction to Algorithms due date is Oct 26. You may renew online.",
    time: "2 days ago",
    read: true,
    category: "library",
    link: "/library"
  },
  {
    id: "NOTIF-S04",
    title: "Tuition Receipt Acknowledged",
    message: "Bursar receipt REC-2025-88491 generated for Fall 2025 tuition clearance.",
    time: "3 days ago",
    read: true,
    category: "finance",
    link: "/finance"
  }
];
