// Parent Portal Comprehensive Mock Data

export const initialParentProfile = {
  id: "GUA-2023-9901",
  guardianId: "GUA-8902-114",
  name: "Robert & Grace Chen",
  primaryContact: "Robert Chen",
  email: "robert.chen@family.univ.edu",
  phone: "+1 (555) 882-9901",
  relation: "Father & Mother (Primary Guardians)",
  address: "742 Evergreen Terrace, Palo Alto, CA 94301",
  occupation: "Principal Systems Engineer & Clinical Researcher",
  verifiedStatus: "Institutional Identity Verified (SSN/Gov ID Stamped)",
  childrenIds: ["6501002", "6701045"]
};

export const initialChildren = [
  {
    id: "6501002",
    studentId: "6501002",
    name: "Sophia Chen",
    firstName: "Sophia",
    lastName: "Chen",
    dob: "2004-06-18",
    gender: "Female",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
    yearLevel: "Year 3 (Junior)",
    faculty: "Faculty of Computer Science & Engineering",
    department: "Department of Artificial Intelligence & Data Science",
    program: "Bachelor of Science in Software Engineering (Honors)",
    currentSemester: "Fall Semester 2025",
    admissionDate: "August 15, 2023",
    expectedGraduation: "June 2027",
    academicStatus: "Dean's Honor List (Top 2% Scholastic Rank)",
    cgpa: 3.92,
    creditsEarned: 98,
    totalRequiredCredits: 136,
    completionPercentage: 72.1,
    attendanceRate: 98.2,
    tuitionBalance: 0,
    academicAdvisor: {
      name: "Dr. Alan Turing",
      title: "Associate Professor & Faculty Chair",
      email: "alan.turing@university.edu",
      office: "Tech Hall 402B",
      phone: "+1 (555) 019-2831",
      officeHours: "Tuesdays & Thursdays: 14:00 - 16:30"
    },
    dormitory: {
      residence: "Cambridge Residential College",
      room: "Suite 408",
      phone: "+1 (555) 201-9982"
    },
    currentCourses: [
      {
        id: "CS-301",
        code: "CS-301",
        name: "Advanced Algorithms & Optimization",
        instructor: "Dr. Alan Turing",
        credits: 3,
        room: "Tech Hall 302",
        schedule: "Tue & Thu 09:00 - 10:30",
        attendanceRate: 98,
        midtermScore: 96,
        status: "Active",
        syllabus: "Dynamic programming, max-flow min-cut algorithms, NP-completeness proofs, and randomized algorithms."
      },
      {
        id: "CS-402",
        code: "CS-402",
        name: "Artificial Intelligence & Machine Learning",
        instructor: "Dr. Alan Turing",
        credits: 4,
        room: "Auditorium Hall 401",
        schedule: "Mon & Wed 13:30 - 15:00",
        attendanceRate: 100,
        midtermScore: 98,
        status: "Active",
        syllabus: "Heuristic search, adversarial gameplay, neural networks, convex optimization, and reinforcement learning."
      },
      {
        id: "SWE-305",
        code: "SWE-305",
        name: "Software Architecture & Cloud Patterns",
        instructor: "Dr. Marcus Thorne",
        credits: 3,
        room: "Tech Hall 204",
        schedule: "Mon & Wed 10:30 - 12:00",
        attendanceRate: 96,
        midtermScore: 94,
        status: "Active",
        syllabus: "Microservices design, domain-driven design, event streaming with Kafka, and Kubernetes cloud resiliency."
      },
      {
        id: "MATH-302",
        code: "MATH-302",
        name: "Numerical Linear Algebra & Spectral Theory",
        instructor: "Dr. Elena Rostova",
        credits: 3,
        room: "Science Annex 101",
        schedule: "Friday 09:00 - 12:00",
        attendanceRate: 97,
        midtermScore: 92,
        status: "Active",
        syllabus: "QR decomposition, singular value decomposition (SVD), PageRank eigenvector algorithms, and graph Laplacians."
      }
    ],
    schedule: [
      { id: "SCH-01", day: "Monday", startTime: "10:30", endTime: "12:00", courseCode: "SWE-305", courseName: "Software Architecture", room: "Tech Hall 204", instructor: "Dr. Marcus Thorne", type: "Lecture" },
      { id: "SCH-02", day: "Monday", startTime: "13:30", endTime: "15:00", courseCode: "CS-402", courseName: "Artificial Intelligence", room: "Auditorium Hall 401", instructor: "Dr. Alan Turing", type: "Lecture" },
      { id: "SCH-03", day: "Tuesday", startTime: "09:00", endTime: "10:30", courseCode: "CS-301", courseName: "Advanced Algorithms", room: "Tech Hall 302", instructor: "Dr. Alan Turing", type: "Lecture" },
      { id: "SCH-04", day: "Wednesday", startTime: "10:30", endTime: "12:00", courseCode: "SWE-305", courseName: "Software Architecture", room: "Tech Hall 204", instructor: "Dr. Marcus Thorne", type: "Lab" },
      { id: "SCH-05", day: "Wednesday", startTime: "13:30", endTime: "15:00", courseCode: "CS-402", courseName: "Artificial Intelligence", room: "Auditorium Hall 401", instructor: "Dr. Alan Turing", type: "Lecture" },
      { id: "SCH-06", day: "Thursday", startTime: "09:00", endTime: "10:30", courseCode: "CS-301", courseName: "Advanced Algorithms", room: "Tech Hall 302", instructor: "Dr. Alan Turing", type: "Lecture" },
      { id: "SCH-07", day: "Friday", startTime: "09:00", endTime: "12:00", courseCode: "MATH-302", courseName: "Numerical Linear Algebra", room: "Science Annex 101", instructor: "Dr. Elena Rostova", type: "Lecture + Lab" }
    ],
    attendanceLogs: [
      { date: "2025-10-14", course: "CS-301 Advanced Algorithms", status: "Present", time: "09:00 - 10:30", topic: "Dynamic Programming Knapsack Formulation" },
      { date: "2025-10-13", course: "CS-402 Artificial Intelligence", status: "Present", time: "13:30 - 15:00", topic: "Adversarial Search & Minimax" },
      { date: "2025-10-13", course: "SWE-305 Software Architecture", status: "Present", time: "10:30 - 12:00", topic: "Event-Driven Microservices with Kafka" },
      { date: "2025-10-10", course: "MATH-302 Numerical Linear Algebra", status: "Present", time: "09:00 - 12:00", topic: "SVD Computation & Eigenvectors" },
      { date: "2025-10-09", course: "CS-301 Advanced Algorithms", status: "Present", time: "09:00 - 10:30", topic: "Matrix Chain Multiplication DP" },
      { date: "2025-10-08", course: "CS-402 Artificial Intelligence", status: "Present", time: "13:30 - 15:00", topic: "A* Euclidean Heuristics" },
      { date: "2025-10-08", course: "SWE-305 Software Architecture", status: "Present", time: "10:30 - 12:00", topic: "Domain-Driven Design Aggregates" }
    ],
    academicHistory: [
      {
        semester: "Fall Semester 2023",
        termGpa: 3.88,
        cumulativeGpa: 3.88,
        credits: 17,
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
        termGpa: 4.00,
        cumulativeGpa: 3.94,
        credits: 17,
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
        termGpa: 4.00,
        cumulativeGpa: 3.96,
        credits: 16,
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
        termGpa: 3.94,
        cumulativeGpa: 3.92,
        credits: 16,
        status: "Dean's List",
        courses: [
          { code: "CS-210", name: "Operating Systems & Concurrency Kernels", credits: 4, grade: "A", points: 4.0 },
          { code: "CS-215", name: "Relational Databases & Distributed Storage", credits: 3, grade: "A", points: 4.0 },
          { code: "SWE-201", name: "Agile Software Engineering & CI/CD Pipelines", credits: 3, grade: "A", points: 4.0 },
          { code: "CS-220", name: "Automata Theory & Computability", credits: 3, grade: "A-", points: 3.7 },
          { code: "GEN-204", name: "Environmental Systems & Climate Informatics", credits: 3, grade: "A", points: 4.0 }
        ]
      }
    ],
    finance: {
      currentBalance: 0,
      termTuitionTotal: 4250,
      scholarshipWaiver: 1500,
      labFees: 350,
      netAmountDue: 3100,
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
    }
  },
  {
    id: "6701045",
    studentId: "6701045",
    name: "Lucas Chen",
    firstName: "Lucas",
    lastName: "Chen",
    dob: "2006-03-22",
    gender: "Male",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80",
    yearLevel: "Year 1 (Freshman)",
    faculty: "Faculty of Science & Informatics",
    department: "Department of Data Science & Applied Statistics",
    program: "Bachelor of Science in Data Science & Machine Learning",
    currentSemester: "Fall Semester 2025",
    admissionDate: "August 18, 2025",
    expectedGraduation: "June 2029",
    academicStatus: "Good Standing (Freshman Honors Track)",
    cgpa: 3.78,
    creditsEarned: 16,
    totalRequiredCredits: 132,
    completionPercentage: 12.1,
    attendanceRate: 96.5,
    tuitionBalance: 0,
    academicAdvisor: {
      name: "Dr. Elena Rostova",
      title: "Associate Professor of Mathematics & Applied Statistics",
      email: "elena.rostova@university.edu",
      office: "Science Annex 210",
      phone: "+1 (555) 019-5542",
      officeHours: "Mondays & Wednesdays: 14:00 - 16:00"
    },
    dormitory: {
      residence: "Newton Freshman Quad",
      room: "Room 112",
      phone: "+1 (555) 884-2109"
    },
    currentCourses: [
      {
        id: "DS-101",
        code: "DS-101",
        name: "Introduction to Data Science & Analytics",
        instructor: "Dr. Victor Vance",
        credits: 3,
        room: "Science Annex 104",
        schedule: "Mon & Wed 09:00 - 10:30",
        attendanceRate: 98,
        midtermScore: 94,
        status: "Active",
        syllabus: "Exploratory data analysis, statistical inference, Pandas dataframes, and reproducibility."
      },
      {
        id: "CS-101",
        code: "CS-101",
        name: "Principles of Programming in Python",
        instructor: "Dr. Marcus Thorne",
        credits: 4,
        room: "Computing Hall 105",
        schedule: "Tue & Thu 10:30 - 12:00",
        attendanceRate: 96,
        midtermScore: 91,
        status: "Active",
        syllabus: "Algorithms, procedural and object-oriented syntax, unit testing, and algorithmic decomposition."
      },
      {
        id: "MATH-101",
        code: "MATH-101",
        name: "Calculus I: Functions, Limits & Integrals",
        instructor: "Dr. Elena Rostova",
        credits: 4,
        room: "Science Annex 201",
        schedule: "Mon & Wed 13:30 - 15:00",
        attendanceRate: 95,
        midtermScore: 89,
        status: "Active",
        syllabus: "Single-variable differential and integral calculus with applied physics models."
      },
      {
        id: "STAT-101",
        code: "STAT-101",
        name: "Probability & Foundations of Statistics",
        instructor: "Dr. Samuel Bennett",
        credits: 3,
        room: "Science Annex 108",
        schedule: "Friday 09:00 - 12:00",
        attendanceRate: 97,
        midtermScore: 93,
        status: "Active",
        syllabus: "Combinatorics, discrete and continuous random variables, Bayes' theorem, and Poisson processes."
      },
      {
        id: "ENG-101",
        code: "ENG-101",
        name: "Academic English & Scientific Writing",
        instructor: "Prof. Clara Higgins",
        credits: 2,
        room: "Humanities Hall 202",
        schedule: "Thursday 14:00 - 16:00",
        attendanceRate: 96,
        midtermScore: 90,
        status: "Active",
        syllabus: "Peer review, literature synthesis, and IEEE conference paper styling."
      }
    ],
    schedule: [
      { id: "SCH-L01", day: "Monday", startTime: "09:00", endTime: "10:30", courseCode: "DS-101", courseName: "Introduction to Data Science", room: "Science Annex 104", instructor: "Dr. Victor Vance", type: "Lecture" },
      { id: "SCH-L02", day: "Monday", startTime: "13:30", endTime: "15:00", courseCode: "MATH-101", courseName: "Calculus I", room: "Science Annex 201", instructor: "Dr. Elena Rostova", type: "Lecture" },
      { id: "SCH-L03", day: "Tuesday", startTime: "10:30", endTime: "12:00", courseCode: "CS-101", courseName: "Python Programming", room: "Computing Hall 105", instructor: "Dr. Marcus Thorne", type: "Lab" },
      { id: "SCH-L04", day: "Wednesday", startTime: "09:00", endTime: "10:30", courseCode: "DS-101", courseName: "Introduction to Data Science", room: "Science Annex 104", instructor: "Dr. Victor Vance", type: "Lab" },
      { id: "SCH-L05", day: "Wednesday", startTime: "13:30", endTime: "15:00", courseCode: "MATH-101", courseName: "Calculus I", room: "Science Annex 201", instructor: "Dr. Elena Rostova", type: "Lecture" },
      { id: "SCH-L06", day: "Thursday", startTime: "10:30", endTime: "12:00", courseCode: "CS-101", courseName: "Python Programming", room: "Computing Hall 105", instructor: "Dr. Marcus Thorne", type: "Lecture" },
      { id: "SCH-L07", day: "Thursday", startTime: "14:00", endTime: "16:00", courseCode: "ENG-101", courseName: "Scientific Writing", room: "Humanities Hall 202", instructor: "Prof. Clara Higgins", type: "Seminar" },
      { id: "SCH-L08", day: "Friday", startTime: "09:00", endTime: "12:00", courseCode: "STAT-101", courseName: "Probability Foundations", room: "Science Annex 108", instructor: "Dr. Samuel Bennett", type: "Lecture + Workshop" }
    ],
    attendanceLogs: [
      { date: "2025-10-14", course: "CS-101 Python Programming", status: "Present", time: "10:30 - 12:00", topic: "Object-Oriented Classes & Inheritance" },
      { date: "2025-10-13", course: "MATH-101 Calculus I", status: "Present", time: "13:30 - 15:00", topic: "Derivatives of Trigonometric Functions" },
      { date: "2025-10-13", course: "DS-101 Intro to Data Science", status: "Present", time: "09:00 - 10:30", topic: "Pandas Data Cleaning & Imputation" },
      { date: "2025-10-10", course: "STAT-101 Probability", status: "Present", time: "09:00 - 12:00", topic: "Conditional Probability & Bayes' Law" },
      { date: "2025-10-09", course: "CS-101 Python Programming", status: "Present", time: "10:30 - 12:00", topic: "Recursion & Memory Call Stacks" }
    ],
    academicHistory: [
      {
        semester: "Fall Semester 2025 (In Progress)",
        termGpa: 3.78,
        cumulativeGpa: 3.78,
        credits: 16,
        status: "Freshman Honors Track",
        courses: [
          { code: "DS-101", name: "Introduction to Data Science", credits: 3, grade: "A", points: 4.0 },
          { code: "CS-101", name: "Python Programming", credits: 4, grade: "A-", points: 3.7 },
          { code: "MATH-101", name: "Calculus I", credits: 4, grade: "B+", points: 3.5 },
          { code: "STAT-101", name: "Probability Foundations", credits: 3, grade: "A", points: 4.0 },
          { code: "ENG-101", name: "Scientific Writing", credits: 2, grade: "A", points: 4.0 }
        ]
      }
    ],
    finance: {
      currentBalance: 0,
      termTuitionTotal: 3800,
      scholarshipWaiver: 500,
      labFees: 200,
      netAmountDue: 3500,
      invoices: [
        {
          invoiceNo: "INV-2025-FALL-1102",
          term: "Fall Semester 2025",
          issueDate: "2025-08-20",
          dueDate: "2025-09-15",
          amount: 3500,
          status: "Paid in Full",
          description: "Freshman Tuition (16 Credits) + Computing Lab Fee - Alumni Legacy Grant"
        }
      ],
      payments: [
        {
          receiptNo: "REC-2025-99120",
          invoiceNo: "INV-2025-FALL-1102",
          date: "2025-09-04",
          method: "Credit Card (Mastercard •••• 9102)",
          amount: 3500,
          status: "Cleared & Verified",
          cashier: "Central University Bursar"
        }
      ]
    }
  }
];

export const initialAnnouncements = [
  {
    id: "ANN-P01",
    title: "Annual Parent-Faculty Advising Day (Fall 2025)",
    date: "October 28, 2025",
    time: "09:00 - 16:30",
    category: "Academic",
    priority: "High",
    author: "Office of the Vice Provost for Academic Affairs",
    body: "We warmly invite all university parents and legal guardians to the Fall 2025 Parent-Faculty Advising Day. You will have an opportunity to book individual 15-minute consultations with your child's academic department chair and course instructors, as well as attend the Dean's address in the Central Auditorium."
  },
  {
    id: "ANN-P02",
    title: "Fall Midterm Examination Period & Campus Quiet Hours",
    date: "October 20 – October 25, 2025",
    time: "All Day",
    category: "Examinations",
    priority: "Important",
    author: "Registrar's Office",
    body: "Midterm examinations will take place from Oct 20 to Oct 25. Residential colleges have initiated 24-hour quiet study hours. The Central University Library and dining commons will remain open 24/7 to support students."
  },
  {
    id: "ANN-P03",
    title: "Spring 2026 Tuition Fee Billing & Installment Schedules",
    date: "November 10, 2025",
    time: "10:00 AM",
    category: "Finance",
    priority: "Normal",
    author: "Office of the University Bursar",
    body: "Electronic statements for the upcoming Spring 2026 semester will be released to the Parent Portal on Nov 10, 2025. Families enrolled in the 4-part installment plan will have automatic payment drafts scheduled beginning Dec 01."
  },
  {
    id: "ANN-P04",
    title: "Winter Break Campus Shuttle & Airport Transit Service",
    date: "December 18, 2025",
    time: "06:00 - 20:00",
    category: "Campus Safety",
    priority: "Normal",
    author: "Department of Transportation & Student Life",
    body: "Complimentary express university shuttles will run between campus dormitories and San Francisco / San Jose International Airports for students traveling home for the winter recess."
  }
];

export const initialNotifications = [
  {
    id: "NOTIF-P01",
    title: "Midterm Exam Score Released (CS-301)",
    message: "Sophia Chen achieved 96/100 (Grade A) in Advanced Algorithms with Dr. Alan Turing.",
    time: "2 hours ago",
    read: false,
    childName: "Sophia Chen",
    category: "academics",
    link: "/academic-result"
  },
  {
    id: "NOTIF-P02",
    title: "Perfect Attendance Commendation",
    message: "Sophia Chen has logged 100% attendance across all enrolled courses this month.",
    time: "Yesterday",
    read: false,
    childName: "Sophia Chen",
    category: "attendance",
    link: "/attendance"
  },
  {
    id: "NOTIF-P03",
    title: "Tuition Clearing Receipt Verified",
    message: "Official Bursar receipt REC-2025-99120 confirmed for Lucas Chen ($3,500.00).",
    time: "3 days ago",
    read: true,
    childName: "Lucas Chen",
    category: "finance",
    link: "/finance"
  },
  {
    id: "NOTIF-P04",
    title: "Invitation: Parent-Faculty Advising Day",
    message: "Consultation slots with Dr. Alan Turing and Dr. Elena Rostova are now open for reservation.",
    time: "5 days ago",
    read: true,
    childName: "Both Children",
    category: "announcements",
    link: "/announcements"
  }
];
