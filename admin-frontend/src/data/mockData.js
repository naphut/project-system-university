// Comprehensive mock dataset for University Management System Admin Frontend

export const initialUniversityData = {
  university: {
    name: "Apex Metropolitan University",
    code: "AMU-GLOBAL",
    motto: "Excellence in Knowledge, Innovation & Leadership",
    establishedYear: "1984",
    type: "Public Research University",
    accreditation: "ABET, AACSB, WASC Senior College and University Commission",
    chancellor: "Prof. Arthur Pendelton, Ph.D.",
    viceChancellor: "Dr. Evelyn Vance, Sc.D.",
    email: "contact@apex.edu",
    phone: "+1 (800) 555-0199",
    website: "https://www.apex.edu",
    address: "1000 University Boulevard, Tech District, Metropolis, NY 10001",
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=120&auto=format&fit=crop&q=80",
    campusCount: 3,
    totalArea: "240 Acres"
  },

  campuses: [
    { id: "CMP-01", name: "Central Tech Campus", code: "CTC", location: "Downtown Metropolis", type: "Main Campus", status: "Active", studentCount: 14500, buildings: 12 },
    { id: "CMP-02", name: "Health Sciences & Medical Park", code: "HMP", location: "Westside Valley", type: "Medical / Research", status: "Active", studentCount: 5200, buildings: 8 },
    { id: "CMP-03", name: "Innovation & Business Park", code: "IBP", location: "Eastside Bay", type: "Satellite Campus", status: "Active", studentCount: 3800, buildings: 6 }
  ],

  buildings: [
    { id: "BLD-01", campusId: "CMP-01", name: "Alan Turing Science & Computing Tower", code: "TURING-HALL", floors: 8, totalRooms: 45, status: "Active" },
    { id: "BLD-02", campusId: "CMP-01", name: "Nikola Tesla Engineering Complex", code: "TESLA-COMPLEX", floors: 6, totalRooms: 38, status: "Active" },
    { id: "BLD-03", campusId: "CMP-01", name: "Adam Smith Business & Economics Hall", code: "SMITH-HALL", floors: 5, totalRooms: 28, status: "Active" },
    { id: "BLD-04", campusId: "CMP-02", name: "Hippocrates Medical Sciences Building", code: "MED-WING-A", floors: 9, totalRooms: 54, status: "Active" },
    { id: "BLD-05", campusId: "CMP-01", name: "Central Library & Media Center", code: "LIB-CENTRAL", floors: 4, totalRooms: 20, status: "Active" }
  ],

  rooms: [
    { id: "RM-101", buildingId: "BLD-01", name: "Auditorium Turing A", type: "Lecture Hall", capacity: 250, floor: 1, equipment: ["Dual 4K Projectors", "Surround Audio", "Lecture Capture"], status: "Available" },
    { id: "RM-102", buildingId: "BLD-01", name: "AI & Robotics Lab 2", type: "Laboratory", capacity: 45, floor: 2, equipment: ["30x RTX 4090 Workstations", "Smart Board", "Fiber LAN"], status: "Available" },
    { id: "RM-103", buildingId: "BLD-02", name: "Seminar Room 301", type: "Seminar Room", capacity: 35, floor: 3, equipment: ["Video Conference Bar", "Whiteboards"], status: "In Use" },
    { id: "RM-104", buildingId: "BLD-03", name: "Lecture Hall Smith 104", type: "Lecture Hall", capacity: 180, floor: 1, equipment: ["Laser Projector", "Mic System"], status: "Available" },
    { id: "RM-105", buildingId: "BLD-05", name: "Digital Research Lab", type: "Computer Lab", capacity: 60, floor: 2, equipment: ["50x iMac Pro", "Printing Station"], status: "Maintenance" }
  ],

  faculties: [
    { id: "FAC-01", name: "Faculty of Computer Science & Engineering", code: "FCSE", dean: "Dr. Sarah Jenkins", email: "fcse.dean@apex.edu", departmentsCount: 4, programsCount: 6, studentCount: 4850 },
    { id: "FAC-02", name: "Faculty of Business & Management", code: "FBM", dean: "Prof. Marcus Thorne", email: "fbm.dean@apex.edu", departmentsCount: 3, programsCount: 5, studentCount: 3200 },
    { id: "FAC-03", name: "Faculty of Medicine & Health Sciences", code: "FMHS", dean: "Dr. Rachel Chen, MD", email: "fmhs.dean@apex.edu", departmentsCount: 5, programsCount: 4, studentCount: 2900 },
    { id: "FAC-04", name: "Faculty of Science & Humanities", code: "FSH", dean: "Prof. David K. Miller", email: "fsh.dean@apex.edu", departmentsCount: 4, programsCount: 5, studentCount: 2450 }
  ],

  departments: [
    { id: "DEP-01", facultyId: "FAC-01", name: "Department of Computer Science", code: "CS", head: "Dr. Alan Grant", email: "cs@apex.edu", coursesCount: 32, facultyMembers: 28 },
    { id: "DEP-02", facultyId: "FAC-01", name: "Department of Software Engineering", code: "SE", head: "Dr. Elena Rostova", email: "se@apex.edu", coursesCount: 26, facultyMembers: 22 },
    { id: "DEP-03", facultyId: "FAC-02", name: "Department of Finance & Banking", code: "FIN", head: "Prof. Robert Sterling", email: "fin@apex.edu", coursesCount: 24, facultyMembers: 19 },
    { id: "DEP-04", facultyId: "FAC-02", name: "Department of Business Analytics", code: "BA", head: "Dr. Maya Lin", email: "ba@apex.edu", coursesCount: 20, facultyMembers: 16 },
    { id: "DEP-05", facultyId: "FAC-03", name: "Department of Biomedical Informatics", code: "BMI", head: "Dr. Samuel O'Connor", email: "bmi@apex.edu", coursesCount: 22, facultyMembers: 18 }
  ],

  programs: [
    { id: "PRG-01", departmentId: "DEP-01", name: "B.Sc. in Computer Science", code: "BSCS", degreeLevel: "Undergraduate", totalCredits: 130, durationYears: 4, status: "Active" },
    { id: "PRG-02", departmentId: "DEP-02", name: "B.Sc. in Software Engineering", code: "BSSE", degreeLevel: "Undergraduate", totalCredits: 134, durationYears: 4, status: "Active" },
    { id: "PRG-03", departmentId: "DEP-01", name: "M.Sc. in Artificial Intelligence & Robotics", code: "MSAI", degreeLevel: "Postgraduate", totalCredits: 36, durationYears: 2, status: "Active" },
    { id: "PRG-04", departmentId: "DEP-03", name: "Bachelor of Business Administration (BBA)", code: "BBA", degreeLevel: "Undergraduate", totalCredits: 128, durationYears: 4, status: "Active" },
    { id: "PRG-05", departmentId: "DEP-05", name: "M.Sc. in Biomedical Health Informatics", code: "MSBHI", degreeLevel: "Postgraduate", totalCredits: 38, durationYears: 2, status: "Active" }
  ]
};

export const initialAcademicData = {
  academicYears: [
    { id: "AY-2025-2026", name: "Academic Year 2025-2026", startDate: "2025-09-01", endDate: "2026-08-31", isCurrent: true, status: "Active" },
    { id: "AY-2024-2025", name: "Academic Year 2024-2025", startDate: "2024-09-01", endDate: "2025-08-31", isCurrent: false, status: "Archived" },
    { id: "AY-2026-2027", name: "Academic Year 2026-2027", startDate: "2026-09-01", endDate: "2027-08-31", isCurrent: false, status: "Planning" }
  ],

  semesters: [
    { id: "SEM-2025-F", academicYearId: "AY-2025-2026", name: "Fall Semester 2025", code: "FA25", startDate: "2025-09-08", endDate: "2026-01-20", isCurrent: false, status: "Completed" },
    { id: "SEM-2026-S", academicYearId: "AY-2025-2026", name: "Spring Semester 2026", code: "SP26", startDate: "2026-02-02", endDate: "2026-06-25", isCurrent: true, status: "In Progress" },
    { id: "SEM-2026-U", academicYearId: "AY-2025-2026", name: "Summer Term 2026", code: "SU26", startDate: "2026-07-06", endDate: "2026-08-28", isCurrent: false, status: "Upcoming" }
  ],

  courseCategories: [
    { id: "CAT-CORE", name: "Major Core", code: "CORE", description: "Mandatory foundation & disciplinary courses", minCredits: 72 },
    { id: "CAT-ELEC", name: "Major Elective", code: "ELEC", description: "Specialized domain tracks", minCredits: 18 },
    { id: "CAT-GEN", name: "General Education", code: "GENED", description: "University wide breadth requirements", minCredits: 24 },
    { id: "CAT-CAP", name: "Capstone & Thesis", code: "THESIS", description: "Senior design and research projects", minCredits: 6 }
  ],

  courses: [
    { id: "CRS-101", code: "CS101", title: "Introduction to Computer Science & Python", departmentId: "DEP-01", credits: 3, lectureHours: 3, labHours: 2, category: "CORE", prerequisite: "None", status: "Active" },
    { id: "CRS-102", code: "CS201", title: "Data Structures & Algorithm Design", departmentId: "DEP-01", credits: 4, lectureHours: 3, labHours: 3, category: "CORE", prerequisite: "CS101", status: "Active" },
    { id: "CRS-103", code: "SE301", title: "Full Stack Software Engineering & Architecture", departmentId: "DEP-02", credits: 4, lectureHours: 3, labHours: 3, category: "CORE", prerequisite: "CS201", status: "Active" },
    { id: "CRS-104", code: "CS405", title: "Deep Learning & Neural Networks", departmentId: "DEP-01", credits: 3, lectureHours: 3, labHours: 2, category: "ELEC", prerequisite: "CS201, MATH204", status: "Active" },
    { id: "CRS-105", code: "FIN201", title: "Corporate Financial Analysis & Modeling", departmentId: "DEP-03", credits: 3, lectureHours: 3, labHours: 0, category: "CORE", prerequisite: "None", status: "Active" },
    { id: "CRS-106", code: "SE499", title: "Senior Capstone Project & Defense", departmentId: "DEP-02", credits: 6, lectureHours: 1, labHours: 8, category: "CAP", prerequisite: "SE301", status: "Active" }
  ],

  classes: [
    { id: "CLS-01", courseId: "CRS-101", courseCode: "CS101", courseTitle: "Introduction to Computer Science", section: "SEC-A", semesterId: "SEM-2026-S", teacherId: "TCH-01", teacherName: "Dr. Gregory Vance", roomId: "RM-101", roomName: "Auditorium Turing A", schedule: "Mon/Wed 09:00 - 10:30", maxCapacity: 60, enrolledCount: 58, status: "Active" },
    { id: "CLS-02", courseId: "CRS-101", courseCode: "CS101", courseTitle: "Introduction to Computer Science", section: "SEC-B", semesterId: "SEM-2026-S", teacherId: "TCH-04", teacherName: "Dr. Nadia Petrova", roomId: "RM-102", roomName: "AI & Robotics Lab 2", schedule: "Tue/Thu 11:00 - 12:30", maxCapacity: 45, enrolledCount: 44, status: "Active" },
    { id: "CLS-03", courseId: "CRS-102", courseCode: "CS201", courseTitle: "Data Structures & Algorithms", section: "SEC-A", semesterId: "SEM-2026-S", teacherId: "TCH-02", teacherName: "Dr. Amara Sterling", roomId: "RM-101", roomName: "Auditorium Turing A", schedule: "Mon/Wed 11:00 - 12:30", maxCapacity: 50, enrolledCount: 48, status: "Active" },
    { id: "CLS-04", courseId: "CRS-103", courseCode: "SE301", courseTitle: "Full Stack Software Engineering", section: "SEC-A", semesterId: "SEM-2026-S", teacherId: "TCH-01", teacherName: "Dr. Gregory Vance", roomId: "RM-102", roomName: "AI & Robotics Lab 2", schedule: "Tue/Thu 14:00 - 15:30", maxCapacity: 45, enrolledCount: 42, status: "Active" },
    { id: "CLS-05", courseId: "CRS-105", courseCode: "FIN201", courseTitle: "Corporate Financial Analysis", section: "SEC-A", semesterId: "SEM-2026-S", teacherId: "TCH-03", teacherName: "Prof. Kenneth Sterling", roomId: "RM-104", roomName: "Lecture Hall Smith 104", schedule: "Fri 09:00 - 12:00", maxCapacity: 75, enrolledCount: 71, status: "Active" }
  ]
};

export const initialStudentsData = [
  {
    id: "STU-2022-001",
    studentId: "AMU220194",
    firstName: "Alexander",
    lastName: "Hayes",
    name: "Alexander Hayes",
    email: "alexander.hayes@student.apex.edu",
    phone: "+1 (555) 234-8901",
    gender: "Male",
    dateOfBirth: "2003-04-14",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    facultyId: "FAC-01",
    facultyName: "Computer Science & Engineering",
    departmentId: "DEP-01",
    departmentName: "Computer Science",
    programId: "PRG-01",
    programName: "B.Sc. in Computer Science",
    batch: "2022-2026",
    currentSemester: "Semester 6 (Spring 2026)",
    enrollmentDate: "2022-09-01",
    academicStatus: "Active", // Active, Probation, Suspended, Graduated, Withdrawn
    advisorId: "TCH-01",
    advisorName: "Dr. Gregory Vance",
    academicAdvisor: "Dr. Gregory Vance",
    cgpa: 3.86,
    creditsCompleted: 98,
    requiredCredits: 130,
    attendanceRate: 94.2,
    financialStatus: "Good Standing",
    outstandingBalance: 0,
    address: { street: "454 Riverside Drive", city: "Metropolis", state: "NY", zip: "10025", country: "USA" },
    guardian: { name: "Jonathan Hayes", relationship: "Father", phone: "+1 (555) 887-1234", email: "j.hayes@gmail.com", occupation: "Senior Software Architect" },
    documents: [
      { id: "DOC-1", title: "High School Diploma & Transcript", type: "PDF", verified: true, date: "2022-08-15" },
      { id: "DOC-2", title: "National ID / Passport Scan", type: "PDF", verified: true, date: "2022-08-15" },
      { id: "DOC-3", title: "Medical Health Clearance Certificate", type: "PDF", verified: true, date: "2022-08-16" }
    ],
    history: [
      { term: "Fall 2022", gpa: 3.80, credits: 16, status: "Dean's List" },
      { term: "Spring 2023", gpa: 3.90, credits: 17, status: "Dean's List" },
      { term: "Fall 2023", gpa: 3.75, credits: 16, status: "Good Standing" },
      { term: "Spring 2024", gpa: 3.85, credits: 17, status: "Dean's List" },
      { term: "Fall 2024", gpa: 3.92, credits: 16, status: "President's Honors" },
      { term: "Spring 2025", gpa: 3.88, credits: 16, status: "Dean's List" }
    ]
  },
  {
    id: "STU-2022-002",
    studentId: "AMU220208",
    firstName: "Sophia",
    lastName: "Zhang",
    name: "Sophia Zhang",
    email: "sophia.zhang@student.apex.edu",
    phone: "+1 (555) 345-6789",
    gender: "Female",
    dateOfBirth: "2003-09-22",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    facultyId: "FAC-01",
    facultyName: "Computer Science & Engineering",
    departmentId: "DEP-02",
    departmentName: "Software Engineering",
    programId: "PRG-02",
    programName: "B.Sc. in Software Engineering",
    batch: "2022-2026",
    currentSemester: "Semester 6 (Spring 2026)",
    enrollmentDate: "2022-09-01",
    academicStatus: "Active",
    advisorId: "TCH-02",
    advisorName: "Dr. Amara Sterling",
    academicAdvisor: "Dr. Amara Sterling",
    cgpa: 3.94,
    creditsCompleted: 102,
    requiredCredits: 134,
    attendanceRate: 98.0,
    financialStatus: "Good Standing",
    outstandingBalance: 0,
    address: { street: "820 Fifth Avenue", city: "Metropolis", state: "NY", zip: "10021", country: "USA" },
    guardian: { name: "Dr. Wei Zhang", relationship: "Father", phone: "+1 (555) 998-3344", email: "wzhang@med.org", occupation: "Chief Surgeon" },
    documents: [
      { id: "DOC-4", title: "High School IB Transcript", type: "PDF", verified: true, date: "2022-08-10" },
      { id: "DOC-5", title: "Passport & Visa Document", type: "PDF", verified: true, date: "2022-08-11" }
    ],
    history: [
      { term: "Fall 2022", gpa: 3.95, credits: 17, status: "President's Honors" },
      { term: "Spring 2023", gpa: 4.00, credits: 18, status: "President's Honors" },
      { term: "Fall 2023", gpa: 3.90, credits: 16, status: "Dean's List" }
    ]
  },
  {
    id: "STU-2023-015",
    studentId: "AMU230412",
    firstName: "Marcus",
    lastName: "Vance",
    name: "Marcus Vance",
    email: "marcus.vance@student.apex.edu",
    phone: "+1 (555) 456-7890",
    gender: "Male",
    dateOfBirth: "2004-02-18",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    facultyId: "FAC-02",
    facultyName: "Business & Management",
    departmentId: "DEP-03",
    departmentName: "Finance & Banking",
    programId: "PRG-04",
    programName: "Bachelor of Business Administration (BBA)",
    batch: "2023-2027",
    currentSemester: "Semester 4 (Spring 2026)",
    enrollmentDate: "2023-09-01",
    academicStatus: "Active",
    advisorId: "TCH-03",
    advisorName: "Prof. Kenneth Sterling",
    academicAdvisor: "Prof. Kenneth Sterling",
    cgpa: 3.42,
    creditsCompleted: 62,
    requiredCredits: 128,
    attendanceRate: 88.5,
    financialStatus: "Pending Dues",
    outstandingBalance: 1250,
    address: { street: "110 Hudson Yards", city: "Metropolis", state: "NY", zip: "10001", country: "USA" },
    guardian: { name: "Catherine Vance", relationship: "Mother", phone: "+1 (555) 776-5544", email: "cvance@vancegroup.com", occupation: "Managing Partner" },
    documents: [
      { id: "DOC-6", title: "High School Diploma", type: "PDF", verified: true, date: "2023-08-14" }
    ],
    history: [
      { term: "Fall 2023", gpa: 3.35, credits: 16, status: "Good Standing" },
      { term: "Spring 2024", gpa: 3.50, credits: 15, status: "Good Standing" }
    ]
  },
  {
    id: "STU-2023-089",
    studentId: "AMU230891",
    firstName: "Elena",
    lastName: "Rodriguez",
    name: "Elena Rodriguez",
    email: "elena.rodriguez@student.apex.edu",
    phone: "+1 (555) 567-8901",
    gender: "Female",
    dateOfBirth: "2004-11-05",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    facultyId: "FAC-01",
    facultyName: "Computer Science & Engineering",
    departmentId: "DEP-01",
    departmentName: "Computer Science",
    programId: "PRG-01",
    programName: "B.Sc. in Computer Science",
    batch: "2023-2027",
    currentSemester: "Semester 4 (Spring 2026)",
    enrollmentDate: "2023-09-01",
    academicStatus: "Probation",
    cgpa: 1.94,
    creditsCompleted: 48,
    requiredCredits: 130,
    attendanceRate: 74.0,
    financialStatus: "Good Standing",
    outstandingBalance: 0,
    address: { street: "712 Broadway Blvd", city: "Metropolis", state: "NY", zip: "10003", country: "USA" },
    guardian: { name: "Mateo Rodriguez", relationship: "Father", phone: "+1 (555) 321-7654", email: "mrodriguez@gmail.com", occupation: "Civil Engineer" },
    documents: [
      { id: "DOC-7", title: "High School Diploma", type: "PDF", verified: true, date: "2023-08-12" }
    ],
    history: [
      { term: "Fall 2023", gpa: 2.10, credits: 15, status: "Academic Warning" },
      { term: "Spring 2024", gpa: 1.85, credits: 15, status: "On Academic Probation" }
    ]
  },
  {
    id: "STU-2021-004",
    studentId: "AMU210042",
    firstName: "Devon",
    lastName: "Kowalski",
    name: "Devon Kowalski",
    email: "devon.k@student.apex.edu",
    phone: "+1 (555) 678-9012",
    gender: "Male",
    dateOfBirth: "2002-07-30",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    facultyId: "FAC-01",
    facultyName: "Computer Science & Engineering",
    departmentId: "DEP-02",
    departmentName: "Software Engineering",
    programId: "PRG-02",
    programName: "B.Sc. in Software Engineering",
    batch: "2021-2025",
    currentSemester: "Graduated (Class of 2025)",
    enrollmentDate: "2021-09-01",
    academicStatus: "Graduated",
    cgpa: 3.78,
    creditsCompleted: 134,
    requiredCredits: 134,
    attendanceRate: 92.5,
    financialStatus: "Cleared",
    outstandingBalance: 0,
    address: { street: "22 Queens Blvd", city: "Metropolis", state: "NY", zip: "11101", country: "USA" },
    guardian: { name: "Anna Kowalski", relationship: "Mother", phone: "+1 (555) 432-1098", email: "akowalski@gmail.com", occupation: "Accountant" },
    documents: [
      { id: "DOC-8", title: "Graduation Clearance Form", type: "PDF", verified: true, date: "2025-06-20" }
    ],
    history: [
      { term: "Final Term", gpa: 3.82, credits: 16, status: "Graduated with Magna Cum Laude" }
    ]
  }
];

export const initialTeachersData = [
  {
    id: "TCH-01",
    facultyId: "FAC-01",
    facultyName: "Computer Science & Engineering",
    departmentId: "DEP-01",
    departmentName: "Computer Science",
    teacherId: "PROF-1092",
    name: "Dr. Gregory Vance",
    designation: "Tenured Full Professor",
    email: "gregory.vance@apex.edu",
    phone: "+1 (555) 412-8877",
    gender: "Male",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    qualifications: [
      { degree: "Ph.D. in Computer Science", institution: "MIT", year: "2008" },
      { degree: "M.S. in Software Systems", institution: "Carnegie Mellon", year: "2004" },
      { degree: "B.S. in Computer Engineering", institution: "UC Berkeley", year: "2002" }
    ],
    specialization: "Distributed Systems, Cloud Architecture, Operating Systems",
    assignedCourses: ["CS101", "SE301"],
    assignedClasses: ["CLS-01", "CLS-04"],
    advisedStudentsCount: 6,
    employmentType: "Full-Time Permanent",
    joiningDate: "2012-08-15",
    status: "Active",
    officeLocation: "Turing Hall, Room 418",
    officeHours: "Tue/Thu 15:30 - 17:30"
  },
  {
    id: "TCH-02",
    facultyId: "FAC-01",
    facultyName: "Computer Science & Engineering",
    departmentId: "DEP-01",
    departmentName: "Computer Science",
    teacherId: "PROF-2041",
    name: "Dr. Amara Sterling",
    designation: "Associate Professor",
    email: "amara.sterling@apex.edu",
    phone: "+1 (555) 412-8878",
    gender: "Female",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    qualifications: [
      { degree: "Ph.D. in Algorithmic Theory", institution: "Stanford University", year: "2014" },
      { degree: "B.S. in Mathematics & CS", institution: "Harvard University", year: "2009" }
    ],
    specialization: "Advanced Algorithms, Combinatorial Optimization, Graph Theory",
    assignedCourses: ["CS201"],
    assignedClasses: ["CLS-03"],
    advisedStudentsCount: 5,
    employmentType: "Full-Time Permanent",
    joiningDate: "2016-01-10",
    status: "Active",
    officeLocation: "Turing Hall, Room 320",
    officeHours: "Mon/Wed 14:00 - 16:00"
  },
  {
    id: "TCH-03",
    facultyId: "FAC-02",
    facultyName: "Business & Management",
    departmentId: "DEP-03",
    departmentName: "Finance & Banking",
    teacherId: "PROF-3199",
    name: "Prof. Kenneth Sterling",
    designation: "Chair Professor of Finance",
    email: "k.sterling@apex.edu",
    phone: "+1 (555) 412-8879",
    gender: "Male",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    qualifications: [
      { degree: "Ph.D. in Financial Economics", institution: "Columbia University", year: "2005" },
      { degree: "MBA in Asset Management", institution: "Wharton School, UPenn", year: "1999" }
    ],
    specialization: "Corporate Valuations, Derivatives & Risk Hedging, Sovereign Debt",
    assignedCourses: ["FIN201"],
    assignedClasses: ["CLS-05"],
    advisedStudentsCount: 7,
    employmentType: "Full-Time Permanent",
    joiningDate: "2010-09-01",
    status: "Active",
    officeLocation: "Smith Hall, Room 502",
    officeHours: "Fri 13:00 - 15:00"
  },
  {
    id: "TCH-04",
    facultyId: "FAC-01",
    facultyName: "Computer Science & Engineering",
    departmentId: "DEP-01",
    departmentName: "Computer Science",
    teacherId: "LECT-4011",
    name: "Dr. Nadia Petrova",
    designation: "Assistant Professor & AI Fellow",
    email: "nadia.petrova@apex.edu",
    phone: "+1 (555) 412-8880",
    gender: "Female",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    qualifications: [
      { degree: "Ph.D. in Computer Vision", institution: "ETH Zurich", year: "2020" },
      { degree: "M.S. in Machine Learning", institution: "Oxford University", year: "2016" }
    ],
    specialization: "Generative Models, Computer Vision, Foundation AI",
    assignedCourses: ["CS101", "CS405"],
    assignedClasses: ["CLS-02"],
    advisedStudentsCount: 6,
    employmentType: "Full-Time",
    joiningDate: "2021-08-01",
    status: "Active",
    officeLocation: "Turing Hall, Room 210",
    officeHours: "Tue/Thu 13:00 - 14:30"
  }
];

export const initialAdmissionsData = [
  {
    id: "ADM-2026-001",
    applicationNumber: "APP2026-8941",
    applicantName: "Julian Montgomery",
    email: "julian.m@gmail.com",
    phone: "+1 (555) 912-3401",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=250&auto=format&fit=crop&q=80",
    gender: "Male",
    highSchoolName: "National Science Academy",
    scholarship: "None",
    programId: "PRG-01",
    programName: "B.Sc. in Computer Science",
    highSchoolGPA: 3.95,
    satScore: 1490,
    appliedDate: "2026-01-14",
    status: "Enrolled",
    examScore: 88,
    interviewScore: 92,
    decisionNotes: "Strong background in mathematics and competitive programming.",
    letterSent: true
  },
  {
    id: "ADM-2026-002",
    applicationNumber: "APP2026-8942",
    applicantName: "Chloe Beatrice Adams",
    email: "chloe.adams@outlook.com",
    phone: "+1 (555) 912-3402",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80",
    gender: "Female",
    highSchoolName: "St. Jude International Academy",
    scholarship: "50% Half Scholarship",
    programId: "PRG-02",
    programName: "B.Sc. in Software Engineering",
    highSchoolGPA: 3.88,
    satScore: 1420,
    appliedDate: "2026-01-18",
    status: "Approved",
    examScore: 94,
    interviewScore: 95,
    decisionNotes: "Awarded Merit Scholarship Tier 1. Recommended for fast-track enrollment.",
    letterSent: true
  },
  {
    id: "ADM-2026-003",
    applicationNumber: "APP2026-8943",
    applicantName: "Tariq Al-Mansoor",
    email: "tariq.mansoor@gmail.com",
    phone: "+1 (555) 912-3403",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=250&auto=format&fit=crop&q=80",
    gender: "Male",
    highSchoolName: "Al-Noor Leadership College",
    scholarship: "None",
    programId: "PRG-04",
    programName: "Bachelor of Business Administration (BBA)",
    highSchoolGPA: 3.72,
    satScore: 1360,
    appliedDate: "2026-01-22",
    status: "Interview Scheduled",
    examScore: 82,
    interviewScore: null,
    decisionNotes: "Interview scheduled on Zoom for March 15.",
    letterSent: false
  },
  {
    id: "ADM-2026-004",
    applicationNumber: "APP2026-8944",
    applicantName: "Hannah Nicole Schmidt",
    email: "hannah.s@gmail.com",
    phone: "+1 (555) 912-3404",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=250&auto=format&fit=crop&q=80",
    gender: "Female",
    highSchoolName: "Berlin International Gymnasium",
    scholarship: "None",
    programId: "PRG-01",
    programName: "B.Sc. in Computer Science",
    highSchoolGPA: 3.10,
    satScore: 1110,
    appliedDate: "2026-01-25",
    status: "Rejected",
    examScore: 54,
    interviewScore: 58,
    decisionNotes: "Does not meet minimum math SAT threshold for the faculty.",
    letterSent: true
  },
  {
    id: "ADM-2026-005",
    applicationNumber: "APP2026-8945",
    applicantName: "Sreymom Vannak",
    email: "sreymom.vannak@gmail.com",
    phone: "+855 12 345 678",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=250&auto=format&fit=crop&q=80",
    gender: "Female",
    highSchoolName: "Preah Sisowath High School",
    scholarship: "50% Half Scholarship",
    programId: "PRG-01",
    programName: "B.Sc. in Computer Science",
    highSchoolGPA: 3.92,
    satScore: 1440,
    appliedDate: "2026-02-01",
    status: "Under Review",
    examScore: 89,
    interviewScore: null,
    decisionNotes: "Honor student with exceptional background in mathematics and algorithmic problem solving.",
    letterSent: false
  },
  {
    id: "ADM-2026-006",
    applicationNumber: "APP2026-8946",
    applicantName: "Sovanmony Keo",
    email: "sovanmony.keo@gmail.com",
    phone: "+855 98 765 432",
    avatar: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=250&auto=format&fit=crop&q=80",
    gender: "Male",
    highSchoolName: "Bak Touk High School",
    scholarship: "None",
    programId: "PRG-02",
    programName: "B.Sc. in Software Engineering",
    highSchoolGPA: 3.86,
    satScore: 1390,
    appliedDate: "2026-02-05",
    status: "Exam Scheduled",
    examScore: 92,
    interviewScore: null,
    decisionNotes: "Entrance exam scheduled for Lab 2 at 9:00 AM.",
    letterSent: false
  },
  {
    id: "ADM-2026-007",
    applicationNumber: "APP2026-8947",
    applicantName: "Liam O'Connor",
    email: "liam.oconnor@gmail.com",
    phone: "+855 77 889 900",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=250&auto=format&fit=crop&q=80",
    gender: "Male",
    highSchoolName: "International School of Phnom Penh",
    scholarship: "100% Full Scholarship",
    programId: "PRG-01",
    programName: "B.Sc. in Computer Science",
    highSchoolGPA: 3.98,
    satScore: 1520,
    appliedDate: "2026-02-10",
    status: "Approved",
    examScore: 96,
    interviewScore: 98,
    decisionNotes: "Outstanding performance in entrance examination. Presidential full scholarship recommended.",
    letterSent: true
  },
  {
    id: "ADM-2026-008",
    applicationNumber: "APP2026-8948",
    applicantName: "Socheata Pich",
    email: "socheata.pich@gmail.com",
    phone: "+855 89 223 344",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=250&auto=format&fit=crop&q=80",
    gender: "Female",
    highSchoolName: "Tuol Tompoung High School",
    scholarship: "25% Merit Aid",
    programId: "PRG-04",
    programName: "Bachelor of Business Administration (BBA)",
    highSchoolGPA: 3.75,
    satScore: 1310,
    appliedDate: "2026-02-12",
    status: "Under Review",
    examScore: 84,
    interviewScore: null,
    decisionNotes: "Strong leadership experience in high school student council.",
    letterSent: false
  }
];

export const initialEnrollmentsData = [
  {
    id: "ENR-2026-001",
    studentId: "AMU220194",
    studentName: "Alexander Hayes",
    studentAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    programName: "B.Sc. in Computer Science",
    departmentName: "Computer Science",
    courseCode: "CS102",
    courseName: "Data Structures & Algorithm Design",
    semester: "Spring 2026",
    credits: 4,
    section: "SEC-A",
    status: "Approved",
    billingStatus: "Cleared",
    prerequisitesMet: true,
    advisorApproval: "Approved",
    registrationDate: "2026-01-28"
  },
  {
    id: "ENR-2026-002",
    studentId: "AMU220194",
    studentName: "Alexander Hayes",
    studentAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    programName: "B.Sc. in Computer Science",
    departmentName: "Computer Science",
    courseCode: "SE301",
    courseName: "Full Stack Software Engineering",
    semester: "Spring 2026",
    credits: 4,
    section: "SEC-A",
    status: "Approved",
    billingStatus: "Cleared",
    prerequisitesMet: true,
    advisorApproval: "Approved",
    registrationDate: "2026-01-28"
  },
  {
    id: "ENR-2026-003",
    studentId: "AMU220205",
    studentName: "Sophia Zhang",
    studentAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    programName: "B.Sc. in Computer Science",
    departmentName: "Computer Science",
    courseCode: "CS102",
    courseName: "Data Structures & Algorithm Design",
    semester: "Spring 2026",
    credits: 4,
    section: "SEC-A",
    status: "Approved",
    billingStatus: "Cleared",
    prerequisitesMet: true,
    advisorApproval: "Approved",
    registrationDate: "2026-01-27"
  },
  {
    id: "ENR-2026-004",
    studentId: "AMU230412",
    studentName: "Marcus Vance",
    studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    programName: "Bachelor of Business Administration (BBA)",
    departmentName: "Finance & Banking",
    courseCode: "FIN201",
    courseName: "Corporate Financial Analysis & Modeling",
    semester: "Spring 2026",
    credits: 3,
    section: "SEC-A",
    status: "Approved",
    billingStatus: "Pending",
    prerequisitesMet: true,
    advisorApproval: "Approved",
    registrationDate: "2026-01-30"
  },
  {
    id: "ENR-2026-005",
    studentId: "AMU230891",
    studentName: "Elena Rodriguez",
    studentAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
    programName: "B.Sc. in Computer Science",
    departmentName: "Computer Science",
    courseCode: "CS101",
    courseName: "Introduction to Computer Science & Python (Retake)",
    semester: "Spring 2026",
    credits: 3,
    section: "SEC-B",
    status: "Pending Approval",
    billingStatus: "Cleared",
    prerequisitesMet: true,
    advisorApproval: "Pending",
    registrationDate: "2026-02-03"
  },
  {
    id: "ENR-2026-006",
    studentId: "AMU240015",
    studentName: "Liam Johnson",
    studentAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    programName: "B.Sc. in Software Engineering",
    departmentName: "Software Engineering",
    courseCode: "CS101",
    courseName: "Introduction to Computer Science & Python",
    semester: "Spring 2026",
    credits: 3,
    section: "SEC-A",
    status: "Waitlisted",
    billingStatus: "Pending",
    prerequisitesMet: true,
    advisorApproval: "Approved",
    registrationDate: "2026-02-05"
  },
  {
    id: "ENR-2026-007",
    studentId: "AMU220194",
    studentName: "Alexander Hayes",
    studentAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    programName: "B.Sc. in Computer Science",
    departmentName: "Computer Science",
    courseCode: "CS405",
    courseName: "Deep Learning & Neural Networks",
    semester: "Spring 2026",
    credits: 3,
    section: "SEC-A",
    status: "Approved",
    billingStatus: "Cleared",
    prerequisitesMet: true,
    advisorApproval: "Approved",
    registrationDate: "2026-01-29"
  },
  {
    id: "ENR-2026-008",
    studentId: "AMU220205",
    studentName: "Sophia Zhang",
    studentAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    programName: "B.Sc. in Computer Science",
    departmentName: "Computer Science",
    courseCode: "SE301",
    courseName: "Full Stack Software Engineering",
    semester: "Spring 2026",
    credits: 4,
    section: "SEC-A",
    status: "Approved",
    billingStatus: "Cleared",
    prerequisitesMet: true,
    advisorApproval: "Approved",
    registrationDate: "2026-01-27"
  },
  {
    id: "ENR-2026-009",
    studentId: "AMU230412",
    studentName: "Marcus Vance",
    studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    programName: "Bachelor of Business Administration (BBA)",
    departmentName: "Finance & Banking",
    courseCode: "CS101",
    courseName: "Introduction to Computer Science & Python",
    semester: "Spring 2026",
    credits: 3,
    section: "SEC-A",
    status: "Dropped",
    billingStatus: "Refunded",
    prerequisitesMet: true,
    advisorApproval: "Approved",
    registrationDate: "2026-01-26"
  }
];

export const initialPetitionsData = [
  {
    id: "PET-2026-001",
    studentId: "AMU220194",
    studentName: "Alexander Hayes",
    studentAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    program: "B.Sc. in Computer Science",
    term: "Spring 2026",
    petitionType: "Course Swap",
    dropCourseCode: "SE301",
    dropCourseName: "Full Stack SWE",
    dropCredits: 4,
    addCourseCode: "CS102",
    addCourseName: "Data Structures",
    addCredits: 4,
    reason: "Schedule clash with Senior Capstone research laboratory session",
    advisor: "Dr. Alan Turing",
    advisorStatus: "Endorsed",
    status: "Pending",
    submissionDate: "2026-03-08"
  },
  {
    id: "PET-2026-002",
    studentId: "AMU230412",
    studentName: "Marcus Vance",
    studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    program: "Bachelor of Business Administration (BBA)",
    term: "Spring 2026",
    petitionType: "Add Course",
    dropCourseCode: null,
    dropCourseName: null,
    dropCredits: 0,
    addCourseCode: "FIN201",
    addCourseName: "Corporate Financial Analysis",
    addCredits: 3,
    reason: "Accelerating degree pathway to qualify for off-campus summer banking internship",
    advisor: "Prof. Kenneth Sterling",
    advisorStatus: "Endorsed",
    status: "Pending",
    submissionDate: "2026-03-09"
  },
  {
    id: "PET-2026-003",
    studentId: "AMU230891",
    studentName: "Elena Rodriguez",
    studentAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
    program: "B.Sc. in Computer Science",
    term: "Spring 2026",
    petitionType: "Credit Overload",
    dropCourseCode: null,
    dropCourseName: null,
    dropCredits: 0,
    addCourseCode: "CS405",
    addCourseName: "Deep Learning & Neural Networks",
    addCredits: 3,
    reason: "Requesting 22 credit study load with cumulative GPA 3.75 recommendation",
    advisor: "Dr. Nadia Petrova",
    advisorStatus: "Endorsed",
    status: "Approved",
    submissionDate: "2026-03-05"
  },
  {
    id: "PET-2026-004",
    studentId: "AMU220205",
    studentName: "Sophia Zhang",
    studentAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    program: "B.Sc. in Computer Science",
    term: "Spring 2026",
    petitionType: "Drop Course",
    dropCourseCode: "CS101",
    dropCourseName: "Intro to CS",
    dropCredits: 3,
    addCourseCode: null,
    addCourseName: null,
    addCredits: 0,
    reason: "Medical recovery recommendation reducing course load to 15 credits",
    advisor: "Dr. Gregory Vance",
    advisorStatus: "Endorsed",
    status: "Approved",
    submissionDate: "2026-03-04"
  }
];

export const initialSchedulesData = [
  { id: "SCH-01", day: "Monday", timeSlot: "09:00 - 10:30", courseCode: "CS101", courseName: "Intro to CS", classId: "CLS-01", teacher: "Dr. Gregory Vance", room: "Auditorium Turing A", roomId: "RM-101", section: "SEC-A" },
  { id: "SCH-02", day: "Monday", timeSlot: "11:00 - 12:30", courseCode: "CS102", courseName: "Data Structures", classId: "CLS-03", teacher: "Dr. Amara Sterling", room: "Auditorium Turing A", roomId: "RM-101", section: "SEC-A" },
  { id: "SCH-03", day: "Tuesday", timeSlot: "11:00 - 12:30", courseCode: "CS101", courseName: "Intro to CS", classId: "CLS-02", teacher: "Dr. Nadia Petrova", room: "AI & Robotics Lab 2", roomId: "RM-102", section: "SEC-B" },
  { id: "SCH-04", day: "Tuesday", timeSlot: "14:00 - 15:30", courseCode: "SE301", courseName: "Full Stack SWE", classId: "CLS-04", teacher: "Dr. Gregory Vance", room: "AI & Robotics Lab 2", roomId: "RM-102", section: "SEC-A" },
  { id: "SCH-05", day: "Wednesday", timeSlot: "09:00 - 10:30", courseCode: "CS101", courseName: "Intro to CS", classId: "CLS-01", teacher: "Dr. Gregory Vance", room: "Auditorium Turing A", roomId: "RM-101", section: "SEC-A" },
  { id: "SCH-06", day: "Wednesday", timeSlot: "11:00 - 12:30", courseCode: "CS102", courseName: "Data Structures", classId: "CLS-03", teacher: "Dr. Amara Sterling", room: "Auditorium Turing A", roomId: "RM-101", section: "SEC-A" },
  { id: "SCH-07", day: "Thursday", timeSlot: "11:00 - 12:30", courseCode: "CS101", courseName: "Intro to CS", classId: "CLS-02", teacher: "Dr. Nadia Petrova", room: "AI & Robotics Lab 2", roomId: "RM-102", section: "SEC-B" },
  { id: "SCH-08", day: "Thursday", timeSlot: "14:00 - 15:30", courseCode: "SE301", courseName: "Full Stack SWE", classId: "CLS-04", teacher: "Dr. Gregory Vance", room: "AI & Robotics Lab 2", roomId: "RM-102", section: "SEC-A" },
  { id: "SCH-09", day: "Friday", timeSlot: "09:00 - 12:00", courseCode: "FIN201", courseName: "Corporate Finance", classId: "CLS-05", teacher: "Prof. Kenneth Sterling", room: "Lecture Hall Smith 104", roomId: "RM-104", section: "SEC-A" }
];

export const initialAttendanceData = [
  { id: "ATT-01", date: "2026-03-02", classId: "CLS-01", courseCode: "CS101", studentId: "STU-2022-001", studentName: "Alexander Hayes", status: "Present", remark: "On time" },
  { id: "ATT-02", date: "2026-03-02", classId: "CLS-01", courseCode: "CS101", studentId: "STU-2022-002", studentName: "Sophia Zhang", status: "Present", remark: "On time" },
  { id: "ATT-03", date: "2026-03-02", classId: "CLS-01", courseCode: "CS101", studentId: "STU-2023-089", studentName: "Elena Rodriguez", status: "Late", remark: "Arrived 15 mins late" },
  { id: "ATT-04", date: "2026-03-04", classId: "CLS-01", courseCode: "CS101", studentId: "STU-2023-089", studentName: "Elena Rodriguez", status: "Absent", remark: "Unexcused" },
  { id: "ATT-05", date: "2026-03-04", classId: "CLS-03", courseCode: "CS102", studentId: "STU-2022-001", studentName: "Alexander Hayes", status: "Present", remark: "Active participant" }
];

export const initialExamsData = [
  { id: "EXM-01", title: "Midterm Examination - Data Structures", courseCode: "CS102", type: "Midterm", date: "2026-04-10", startTime: "10:00", endTime: "12:00", room: "Auditorium Turing A", invigilator: "Dr. Gregory Vance", maxMarks: 100, status: "Scheduled" },
  { id: "EXM-02", title: "Final Examination - Intro to CS", courseCode: "CS101", type: "Final", date: "2026-06-15", startTime: "09:00", endTime: "12:00", room: "Lecture Hall Smith 104", invigilator: "Dr. Nadia Petrova", maxMarks: 100, status: "Upcoming" },
  { id: "EXM-03", title: "Quiz 2 - Software Architecture", courseCode: "SE301", type: "Quiz", date: "2026-03-24", startTime: "14:00", endTime: "14:45", room: "AI & Robotics Lab 2", invigilator: "Dr. Amara Sterling", maxMarks: 20, status: "Scheduled" },
  { id: "EXM-04", title: "Corporate Finance Midterm Assessment", courseCode: "FIN201", type: "Midterm", date: "2026-04-14", startTime: "09:00", endTime: "11:30", room: "Lecture Hall Smith 104", invigilator: "Prof. Kenneth Sterling", maxMarks: 100, status: "Scheduled" }
];

export const initialGradesData = [
  { id: "GRD-01", studentId: "STU-2022-001", studentName: "Alexander Hayes", courseCode: "CS102", courseName: "Data Structures", assignmentScore: 92, quizScore: 95, midtermScore: 89, finalScore: 94, totalScore: 92.5, gradeLetter: "A", gradePoint: 4.0, semester: "Fall 2025" },
  { id: "GRD-02", studentId: "STU-2022-001", studentName: "Alexander Hayes", courseCode: "SE301", courseName: "Software Engineering", assignmentScore: 95, quizScore: 90, midtermScore: 92, finalScore: 91, totalScore: 91.8, gradeLetter: "A", gradePoint: 4.0, semester: "Fall 2025" },
  { id: "GRD-03", studentId: "STU-2022-002", studentName: "Sophia Zhang", courseCode: "CS102", courseName: "Data Structures", assignmentScore: 98, quizScore: 96, midtermScore: 97, finalScore: 99, totalScore: 97.8, gradeLetter: "A+", gradePoint: 4.0, semester: "Fall 2025" },
  { id: "GRD-04", studentId: "STU-2023-015", studentName: "Marcus Vance", courseCode: "FIN201", courseName: "Corporate Finance", assignmentScore: 84, quizScore: 80, midtermScore: 85, finalScore: 83, totalScore: 83.4, gradeLetter: "B", gradePoint: 3.0, semester: "Fall 2025" },
  { id: "GRD-05", studentId: "STU-2023-089", studentName: "Elena Rodriguez", courseCode: "CS101", courseName: "Intro to CS", assignmentScore: 62, quizScore: 55, midtermScore: 58, finalScore: 61, totalScore: 59.5, gradeLetter: "D", gradePoint: 1.0, semester: "Fall 2025" }
];

export const initialFinanceData = {
  feeStructures: [
    { id: "FEE-01", programName: "B.Sc. in Computer Science", creditHourFee: 450, labFeePerTerm: 350, libraryFee: 150, activitiesFee: 120, totalPerTerm: 7220 },
    { id: "FEE-02", programName: "B.Sc. in Software Engineering", creditHourFee: 460, labFeePerTerm: 380, libraryFee: 150, activitiesFee: 120, totalPerTerm: 7450 },
    { id: "FEE-03", programName: "Bachelor of Business Administration", creditHourFee: 410, labFeePerTerm: 150, libraryFee: 150, activitiesFee: 120, totalPerTerm: 6570 },
    { id: "FEE-04", programName: "M.Sc. in Artificial Intelligence", creditHourFee: 650, labFeePerTerm: 500, libraryFee: 200, activitiesFee: 150, totalPerTerm: 8650 }
  ],

  invoices: [
    { id: "INV-2026-0811", studentId: "STU-2022-001", studentName: "Alexander Hayes", term: "Spring 2026", issueDate: "2026-01-10", dueDate: "2026-02-15", totalAmount: 7220, paidAmount: 7220, balance: 0, status: "Paid", paymentMethod: "Direct Bank Wire" },
    { id: "INV-2026-0812", studentId: "STU-2022-002", studentName: "Sophia Zhang", term: "Spring 2026", issueDate: "2026-01-10", dueDate: "2026-02-15", totalAmount: 7450, paidAmount: 7450, balance: 0, status: "Paid", paymentMethod: "Merit Scholarship (100%)" },
    { id: "INV-2026-0813", studentId: "STU-2023-015", studentName: "Marcus Vance", term: "Spring 2026", issueDate: "2026-01-10", dueDate: "2026-02-15", totalAmount: 6570, paidAmount: 5320, balance: 1250, status: "Partial", paymentMethod: "Credit Card (Stripe)" },
    { id: "INV-2026-0814", studentId: "STU-2023-089", studentName: "Elena Rodriguez", term: "Spring 2026", issueDate: "2026-01-10", dueDate: "2026-02-15", totalAmount: 7220, paidAmount: 7220, balance: 0, status: "Paid", paymentMethod: "Installment Plan" }
  ],

  scholarships: [
    { id: "SCH-01", name: "Presidential Merit Excellence Fellowship", coverage: "100% Tuition Waiver", criteria: "CGPA >= 3.90 & Top 1% SAT", recipientsCount: 42, annualBudget: 450000 },
    { id: "SCH-02", name: "Women in STEM Leadership Grant", coverage: "50% Tuition Waiver", criteria: "Female undergraduates in CS/Engineering with CGPA >= 3.50", recipientsCount: 65, annualBudget: 320000 },
    { id: "SCH-03", name: "First-Generation College Opportunity Award", coverage: "75% Tuition + Living Stipend", criteria: "First generation student with demonstrated financial need", recipientsCount: 88, annualBudget: 680000 }
  ]
};

export const initialLibraryData = [
  { id: "LIB-001", isbn: "978-0134685991", title: "Effective Java (3rd Edition)", author: "Joshua Bloch", category: "Computer Science", edition: "3rd Edition", totalCopies: 15, availableCopies: 9, rackLocation: "A-4-12", status: "Available" },
  { id: "LIB-002", isbn: "978-0262033848", title: "Introduction to Algorithms (CLRS)", author: "Cormen, Leiserson, Rivest, Stein", category: "Computer Science", edition: "4th Edition", totalCopies: 25, availableCopies: 4, rackLocation: "A-2-05", status: "Low Stock" },
  { id: "LIB-003", isbn: "978-1119574378", title: "Corporate Finance: Theory & Practice", author: "Aswath Damodaran", category: "Business & Finance", edition: "2nd Edition", totalCopies: 12, availableCopies: 8, rackLocation: "B-1-18", status: "Available" },
  { id: "LIB-004", isbn: "978-0262035613", title: "Deep Learning (Adaptive Computation)", author: "Ian Goodfellow, Yoshua Bengio", category: "Artificial Intelligence", edition: "1st Edition", totalCopies: 18, availableCopies: 11, rackLocation: "A-5-09", status: "Available" },
  { id: "LIB-005", isbn: "978-0132350884", title: "Clean Code: A Handbook of Agile Craftsmanship", author: "Robert C. Martin", category: "Software Engineering", edition: "1st Edition", totalCopies: 20, availableCopies: 2, rackLocation: "A-3-14", status: "Reserved" }
];

export const initialBorrowData = [
  { id: "BOR-101", bookId: "LIB-002", bookTitle: "Introduction to Algorithms (CLRS)", borrowerId: "STU-2022-001", borrowerName: "Alexander Hayes", borrowDate: "2026-02-10", dueDate: "2026-03-10", returnDate: null, fineAmount: 0, status: "Borrowed" },
  { id: "BOR-102", bookId: "LIB-005", bookTitle: "Clean Code", borrowerId: "STU-2022-002", borrowerName: "Sophia Zhang", borrowDate: "2026-01-15", dueDate: "2026-02-15", returnDate: "2026-02-14", fineAmount: 0, status: "Returned" },
  { id: "BOR-103", bookId: "LIB-001", bookTitle: "Effective Java", borrowerId: "STU-2023-089", borrowerName: "Elena Rodriguez", borrowDate: "2026-02-01", dueDate: "2026-03-01", returnDate: null, fineAmount: 14.0, status: "Overdue" }
];

export const initialHRData = {
  employees: [
    { id: "EMP-101", employeeCode: "APX-EMP-001", name: "Dr. Arthur Pendelton", department: "University Executive Office", position: "Chancellor & President", type: "Executive", salary: 280000, joinDate: "2008-01-15", status: "Active", email: "president@apex.edu" },
    { id: "EMP-102", employeeCode: "APX-EMP-045", name: "Eleanor Whitmore", department: "Office of the University Registrar", position: "Head University Registrar", type: "Administrative", salary: 115000, joinDate: "2014-06-01", status: "Active", email: "registrar@apex.edu" },
    { id: "EMP-103", employeeCode: "APX-EMP-088", name: "David Vance-Cooper", department: "Finance & Bursar Office", position: "Chief Bursar & Comptroller", type: "Finance", salary: 125000, joinDate: "2015-09-01", status: "Active", email: "bursar@apex.edu" },
    { id: "EMP-104", employeeCode: "APX-EMP-112", name: "Dr. Gregory Vance", department: "Department of Computer Science", position: "Tenured Full Professor", type: "Faculty", salary: 155000, joinDate: "2012-08-15", status: "Active", email: "gregory.vance@apex.edu" },
    { id: "EMP-105", employeeCode: "APX-EMP-190", name: "Sarah Al-Rashid", department: "Human Resources Directorate", position: "HR Senior Officer", type: "HR", salary: 85000, joinDate: "2019-03-11", status: "Active", email: "hr.sarah@apex.edu" }
  ],

  leaves: [
    { id: "LVE-01", employeeName: "Dr. Amara Sterling", department: "Computer Science", type: "Sabbatical Research", startDate: "2026-04-01", endDate: "2026-04-20", days: 20, status: "Approved" },
    { id: "LVE-02", employeeName: "Sarah Al-Rashid", department: "Human Resources", type: "Annual Leave", startDate: "2026-03-16", endDate: "2026-03-20", days: 5, status: "Pending" }
  ],

  payrolls: [
    { id: "PAY-2026-02", month: "February 2026", totalEmployees: 480, totalDisbursed: 2840000, status: "Disbursed", disbursementDate: "2026-02-28" },
    { id: "PAY-2026-01", month: "January 2026", totalEmployees: 478, totalDisbursed: 2815000, status: "Disbursed", disbursementDate: "2026-01-31" }
  ]
};

export const initialGraduationData = [
  {
    id: "GRAD-2026-01",
    studentId: "STU-2022-001",
    studentName: "Alexander Hayes",
    program: "B.Sc. in Computer Science",
    expectedTerm: "Spring 2026",
    submissionDate: "2026-01-15",
    creditCheck: { required: 130, completed: 130, satisfied: true },
    gpaCheck: { minimum: 2.00, actual: 3.86, satisfied: true },
    feeClearance: { outstanding: 0, satisfied: true },
    libraryClearance: { unreturnedBooks: 0, fines: 0, satisfied: true },
    departmentApproval: true,
    registrarApproval: true,
    overallStatus: "Approved for Graduation",
    honors: "Summa Cum Laude"
  },
  {
    id: "GRAD-2026-02",
    studentId: "STU-2023-015",
    studentName: "Marcus Vance",
    program: "Bachelor of Business Administration",
    expectedTerm: "Spring 2026",
    submissionDate: "2026-01-20",
    creditCheck: { required: 128, completed: 118, satisfied: false },
    gpaCheck: { minimum: 2.00, actual: 3.42, satisfied: true },
    feeClearance: { outstanding: 1250, satisfied: false },
    libraryClearance: { unreturnedBooks: 0, fines: 0, satisfied: true },
    departmentApproval: false,
    registrarApproval: false,
    overallStatus: "Pending Requirements",
    honors: "None"
  }
];

export const initialCommunicationData = {
  announcements: [
    { id: "ANN-01", title: "Spring 2026 Midterm Exam Schedule Released", targetAudience: "All Students & Faculty", author: "Academic Affairs Office", date: "2026-03-01", priority: "High", content: "The finalized Midterm Exam Schedule has been published. All examinations will commence as planned from April 8 to April 22." },
    { id: "ANN-02", title: "Annual Innovation & Tech Symposium Call for Papers", targetAudience: "Faculty & Researchers", author: "Research Council", date: "2026-02-24", priority: "Medium", content: "Submit your original extended abstracts for the 18th Annual Apex Tech Summit by March 31, 2026." },
    { id: "ANN-03", title: "Campus Network Upgrade & Brief Maintenance Window", targetAudience: "All Campus", author: "IT Infrastructure Services", date: "2026-02-20", priority: "Low", content: "Core fiber switches in Turing Hall will undergo maintenance this Sunday between 02:00 AM and 05:00 AM." }
  ],

  notifications: [
    { id: "NTF-01", title: "Grade Entry Deadline Approaching", message: "Midterm grades for Spring 2026 must be locked by April 28.", time: "10 mins ago", read: false, type: "warning" },
    { id: "NTF-02", title: "5 New Admission Applications", message: "5 undergraduate admission applications await registrar review.", time: "1 hour ago", read: false, type: "info" },
    { id: "NTF-03", title: "Bursar Payment Reconciled", message: "Daily tuition settlement batch of $142,500 successfully posted.", time: "3 hours ago", read: true, type: "success" }
  ],

  events: [
    { id: "EVT-01", title: "Spring 2026 Career & Internship Expo", date: "2026-03-25", time: "10:00 - 17:00", location: "Central Campus Pavilion", attendeesCount: 850 },
    { id: "EVT-02", title: "42nd Commencement & Graduation Ceremony", date: "2026-06-28", time: "09:00 - 13:00", location: "Metropolis Arena", attendeesCount: 4500 }
  ]
};

export const initialUsersData = [
  { id: "USR-01", name: "Arthur Pendelton (Super Admin)", username: "admin", email: "admin@apex.edu", role: "Super Administrator", department: "Executive Administration", status: "Active", lastLogin: "2026-03-07 09:22 AM" },
  { id: "USR-02", name: "Eleanor Whitmore", username: "registrar", email: "registrar@apex.edu", role: "Academic Registrar", department: "Office of the Registrar", status: "Active", lastLogin: "2026-03-07 08:45 AM" },
  { id: "USR-03", name: "David Vance-Cooper", username: "bursar", email: "finance@apex.edu", role: "Finance Officer", department: "Bursar Office", status: "Active", lastLogin: "2026-03-06 04:12 PM" },
  { id: "USR-04", name: "Dr. Gregory Vance", username: "gvance", email: "gregory.vance@apex.edu", role: "Faculty / Teacher", department: "Computer Science", status: "Active", lastLogin: "2026-03-07 10:14 AM" },
  { id: "USR-05", name: "Dr. Amara Sterling", username: "asterling", email: "amara.sterling@apex.edu", role: "Faculty / Teacher", department: "Computer Science", status: "Active", lastLogin: "2026-03-07 11:30 AM" },
  { id: "USR-06", name: "Prof. Kenneth Sterling", username: "ksterling", email: "k.sterling@apex.edu", role: "Faculty / Teacher", department: "Finance & Banking", status: "Active", lastLogin: "2026-03-07 09:05 AM" },
  { id: "USR-07", name: "Dr. Nadia Petrova", username: "npetrova", email: "nadia.petrova@apex.edu", role: "Faculty / Teacher", department: "Computer Science", status: "Active", lastLogin: "2026-03-07 14:20 PM" }
];

export const initialRolesData = [
  { id: "ROL-01", name: "Super Administrator", description: "Unrestricted access across all university administrative modules and settings", usersCount: 2, permissions: ["*"] },
  { id: "ROL-02", name: "Academic Registrar", description: "Full control over student records, academic catalogs, admissions, and graduation", usersCount: 8, permissions: ["students.*", "academic.*", "admissions.*", "graduation.*", "enrollment.*"] },
  { id: "ROL-03", name: "Finance Officer", description: "Access to fee structures, invoices, payment receipts, student balances, and finance audits", usersCount: 5, permissions: ["finance.*", "reports.finance"] },
  { id: "ROL-04", name: "Librarian", description: "Cataloging, book circulation, reservation queues, and overdue fines management", usersCount: 4, permissions: ["library.*"] },
  { id: "ROL-05", name: "HR Manager", description: "Employee records, attendance, faculty recruitment, leave management, and payroll", usersCount: 3, permissions: ["hr.*"] },
  { id: "ROL-06", name: "Faculty / Teacher", description: "Teacher portal access, attendance tracking, syllabus updates, exam grading, and student advisee mentorship", usersCount: 6, permissions: ["attendance.*", "grades.*", "classes.view", "schedules.view"] },
  { id: "ROL-07", name: "Student", description: "Enrolled student account with access to student portal, grades, course registration, and attendance", usersCount: 61, permissions: ["students.portal", "attendance.view", "grades.view", "enrollment.submit"] },
  { id: "ROL-08", name: "Parent / Guardian", description: "Parent and guardian account with view access to child academic progression, invoices, and attendance", usersCount: 24, permissions: ["parent.portal", "grades.view", "invoices.view"] }
];

export const initialAuditLogs = [
  { id: "LOG-1001", action: "UPDATE_STUDENT_STATUS", user: "registrar", target: "STU-2023-089 (Elena Rodriguez)", details: "Status updated from Active to Probation", ip: "192.168.1.45", timestamp: "2026-03-07 09:12:04" },
  { id: "LOG-1002", action: "APPROVE_ADMISSION", user: "admin", target: "APP2026-8942 (Chloe Adams)", details: "Admission application approved with Tier 1 Merit Scholarship", ip: "192.168.1.10", timestamp: "2026-03-07 08:30:19" },
  { id: "LOG-1003", action: "RECORD_PAYMENT", user: "bursar", target: "INV-2026-0813 (Marcus Vance)", details: "Partial installment payment of $5,320.00 processed", ip: "192.168.1.88", timestamp: "2026-03-06 16:45:11" },
  { id: "LOG-1004", action: "CREATE_COURSE_SECTION", user: "registrar", target: "CLS-05 (FIN201 Sec A)", details: "Created new lecture section in Smith Hall 104", ip: "192.168.1.45", timestamp: "2026-03-05 11:20:00" }
];

export const initialSettings = {
  general: {
    universityName: "Apex Metropolitan University",
    shortCode: "AMU",
    academicCalendarType: "Semester (Fall / Spring / Summer)",
    primaryLanguage: "English (US)",
    timezone: "America/New_York (EST)",
    currency: "USD ($)",
    fiscalYearStart: "July 1"
  },
  academic: {
    minimumCreditLoadPerTerm: 12,
    maximumCreditLoadPerTerm: 18,
    passFailThresholdScore: 60,
    attendanceMandatoryThreshold: 80, // 80% attendance to sit for final exam
    gradeScale: "4.0 Scale with Plus/Minus"
  },
  gradingCutoffs: [
    { grade: "A+", min: 95, max: 100, gpa: 4.0 },
    { grade: "A", min: 90, max: 94.9, gpa: 4.0 },
    { grade: "B+", min: 85, max: 89.9, gpa: 3.5 },
    { grade: "B", min: 80, max: 84.9, gpa: 3.0 },
    { grade: "C+", min: 75, max: 79.9, gpa: 2.5 },
    { grade: "C", min: 70, max: 74.9, gpa: 2.0 },
    { grade: "D", min: 60, max: 69.9, gpa: 1.0 },
    { grade: "F", min: 0, max: 59.9, gpa: 0.0 }
  ],
  notifications: {
    emailNotifications: true,
    smsAlerts: false,
    examScheduleAlerts: true,
    overdueFineReminders: true,
    admissionDecisionLetters: true
  },
  security: {
    require2FA: true,
    sessionTimeoutMinutes: 60,
    passwordExpirationDays: 90,
    allowGuestBrowsing: false
  }
};
