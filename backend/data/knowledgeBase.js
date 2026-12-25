/**
 * backend/data/knowledgeBase.js
 *
 * Structured, verified knowledge base for EzyKnot Careers.
 * Built directly from inspecting https://www.ezyknotcareers.com/ so EzyBot
 * answers accurately without inventing fees, stipends, cutoffs, or policies.
 *
 * Why a factory function `createKnowledgeBase(baseUrl)`?
 * Keeping `baseUrl` configurable means if the EzyKnot domain ever changes
 * (or runs on a staging URL), you only update `EZYKNOT_BASE_URL` in `.env`
 * and every link EzyBot shares updates automatically.
 */

export function createKnowledgeBase(baseUrl = 'https://www.ezyknotcareers.com') {
  const url = (path) => `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  const links = {
    home: url('/'),
    about: url('/about'),
    courses: url('/courses'),
    categories: url('/categories'),
    colleges: url('/colleges'),
    internships: url('/internship'),
    academics: url('/academics'),
    rankPredictor: url('/rank-predictor'),
    verifyCertificate: url('/verify-certificate'),
    blog: url('/blog'),
    login: url('/login'),
    register: url('/register'),
    contact: url('/contact'),
    studentDashboard: url('/student/dashboard'),
    studentCourses: url('/student/courses'),
    studentInternships: url('/student/internships'),
    studentAcademics: url('/student/academics'),
    courseCategories: {
      data: url('/courses?category=data'),
      ai: url('/courses?category=ai'),
      business: url('/courses?category=business'),
      salesMarketing: url('/courses?category=sales-marketing'),
      it: url('/courses?category=it'),
      softwareEngineering: url('/courses?category=software-engineering'),
      health: url('/courses?category=health'),
    },
    jeeMainSyllabusPdf: url('/pdfs/jee-main-2027-syllabus.pdf'),
    googlePlayApp: 'https://play.google.com/store/apps/details?id=com.ezyknotcareers.app',
    youtube: 'https://www.youtube.com/@EzyKnot',
    telegram: 'https://t.me/ezyknot',
    instagram: 'https://www.instagram.com/ezyknot_careers',
  };

  return {
    lastVerifiedFromLiveSite: '2026-12-25',
    brand: {
      name: 'EzyKnot Careers',
      tagline: 'Connecting Skill To Opportunity',
      description:
        'An Indian career and academic platform helping students, freshers, and job seekers explore industry-ready courses, apply for verified internships, access academic resources, predict college cutoffs, and verify QR-backed certificates in one place.',
      highlights: [
        '10K+ students guided (stated on homepage)',
        '50+ programs & tracks (stated on homepage)',
        '4.8/5 student rating (stated on homepage)',
        '500+ partner companies in hiring network (stated in homepage FAQ)',
        'Mobile OTP verification powered by MSG91',
        'QR-code and unique server-ID verified certificates',
        'Official Android app available on Google Play Store',
      ],
      pillars: [
        'Academic Excellence',
        'Internship Pathways',
        'Authentic Credentials',
        'Security First',
      ],
      whoCanUse:
        'School students preparing for JEE Main / NEET UG, undergraduate/engineering students (B.Tech, BCA, MCA, B.Sc, etc.), freshers, job seekers, and employers verifying EzyKnot certificates.',
    },

    links,

    contact: {
      email: 'info@ezyknotcareers.com',
      phone: '6200453132',
      phoneDisplay: '+91 6200453132',
      locations: ['Purnia', 'Patna', 'Noida'],
      inquiryFormNote:
        'Students can also submit an inquiry directly on the Contact page with Full Name, Email, optional Phone Number, Subject, and Message.',
      contactPageUrl: links.contact,
      social: {
        youtube: links.youtube,
        telegram: links.telegram,
        instagram: links.instagram,
      },
    },

    // Tracks featured on the homepage orbit diagram
    homepageFeaturedTracks: [
      {
        name: 'Search Engine Optimization (SEO)',
        link: links.courses,
        matchingPublishedCourse: 'Digital Marketing, SEO & Meta Ads',
        note: 'Covered inside the published "Digital Marketing, SEO & Meta Ads" course.',
      },
      {
        name: 'WordPress Development',
        link: links.courses,
        matchingPublishedCourse: null,
        note: 'Highlighted as a skill track on the EzyKnot homepage. A standalone WordPress Development course listing with fee/duration is not currently visible on /courses — guide interested students to check /courses or contact support for current availability.',
      },
      {
        name: 'AI Automation',
        link: links.categories,
        matchingPublishedCourse: 'Prompt Engineering & AI Workflows',
        note: 'Closely covered by the published "Prompt Engineering & AI Workflows" course (LLM prompts, AI agents, and automated productivity workflows).',
      },
      {
        name: 'Content Writing',
        link: links.courses,
        matchingPublishedCourse: null,
        note: 'Highlighted as a skill track on the EzyKnot homepage (content strategy is also mentioned inside "Digital Marketing, SEO & Meta Ads"). A standalone Content Writing course fee/duration is not currently listed on /courses — ask students to check /courses or contact support.',
      },
      {
        name: 'Graphic Design',
        link: links.courses,
        matchingPublishedCourse: null,
        note: 'Highlighted as a skill track on the EzyKnot homepage. A standalone Graphic Design course fee/duration is not currently listed on /courses — ask students to check /courses or contact support.',
      },
      {
        name: 'Industry-Ready Technical Courses',
        link: links.courses,
        matchingPublishedCourse: 'Multiple published courses',
        note: 'Includes Data Science, Excel, SQL & Power BI, Machine Learning, Full Stack Software Engineering (Next.js), DSA, Cloud/IT Support, Business Strategy, and Healthcare Data Management.',
      },
    ],

    // All 11 courses currently published on https://www.ezyknotcareers.com/courses
    courses: [
      {
        title: 'Data Science Professional Certificate',
        category: 'Data',
        format: 'Certificate',
        level: 'Beginner',
        duration: '12 Weeks Online',
        rating: '4.6',
        price: '₹2,499',
        originalPrice: '₹4,999',
        summary: 'Master Python, statistics, data visualization, and real-world analytics projects.',
        categoryUrl: links.courseCategories.data,
        enrollUrl: links.courses,
      },
      {
        title: 'Microsoft Excel & Dashboard Mastery',
        category: 'Data',
        format: 'Certification',
        level: 'Beginner',
        duration: '6 Weeks Online',
        rating: '4.7',
        price: '₹999',
        originalPrice: '₹1,999',
        summary: 'Learn formulas, pivot tables, Power Query, and automated business reporting.',
        categoryUrl: links.courseCategories.data,
        enrollUrl: links.courses,
      },
      {
        title: 'SQL & Power BI Data Analytics',
        category: 'Data',
        format: 'Bootcamp',
        level: 'Intermediate',
        duration: '8 Weeks Live',
        rating: '4.7',
        price: '₹1,999',
        originalPrice: '₹3,999',
        summary: 'Write complex SQL queries and build interactive executive Power BI dashboards.',
        categoryUrl: links.courseCategories.data,
        enrollUrl: links.courses,
      },
      {
        title: 'Prompt Engineering & AI Workflows',
        category: 'AI',
        format: 'Certificate',
        level: 'Beginner',
        duration: '6 Weeks Online',
        rating: '4.8',
        price: '₹1,499',
        originalPrice: '₹2,999',
        summary: 'Build high-leverage LLM prompts, AI agents, and automated productivity workflows.',
        categoryUrl: links.courseCategories.ai,
        enrollUrl: links.courses,
      },
      {
        title: 'Machine Learning & Deep Learning',
        category: 'AI',
        format: 'Bootcamp',
        level: 'Intermediate',
        duration: '16 Weeks Hybrid',
        rating: '4.8',
        price: '₹4,499',
        originalPrice: '₹7,999',
        summary:
          'Train supervised, unsupervised, and neural network models with Scikit-Learn and PyTorch.',
        categoryUrl: links.courseCategories.ai,
        enrollUrl: links.courses,
      },
      {
        title: 'Business Strategy & Financial Modeling',
        category: 'Business',
        format: 'Certificate',
        level: 'Beginner',
        duration: '8 Weeks Online',
        rating: '4.7',
        price: '₹1,799',
        originalPrice: '₹3,499',
        summary: 'Learn valuation, unit economics, pitch decks, and corporate financial planning.',
        categoryUrl: links.courseCategories.business,
        enrollUrl: links.courses,
      },
      {
        title: 'Digital Marketing, SEO & Meta Ads',
        category: 'Sales & Marketing',
        format: 'Certificate',
        level: 'Beginner',
        duration: '10 Weeks Online',
        rating: '4.6',
        price: '₹1,999',
        originalPrice: '₹3,999',
        summary: 'Master SEO, Google Ads, Meta Ads, content strategy, and conversion analytics.',
        categoryUrl: links.courseCategories.salesMarketing,
        enrollUrl: links.courses,
      },
      {
        title: 'IT Support & Cloud Administration',
        category: 'IT',
        format: 'Certification',
        level: 'Beginner',
        duration: '10 Weeks Online',
        rating: '4.8',
        price: '₹2,199',
        originalPrice: '₹4,499',
        summary: 'Linux fundamentals, networking, AWS cloud basics, and enterprise IT troubleshooting.',
        categoryUrl: links.courseCategories.it,
        enrollUrl: links.courses,
      },
      {
        title: 'Full Stack Software Engineering (Next.js)',
        category: 'Software Engineering',
        format: 'Bootcamp',
        level: 'Beginner',
        duration: '16 Weeks Live',
        rating: '4.9',
        price: '₹4,999',
        originalPrice: '₹8,999',
        summary:
          'Build full-stack web apps with React, Next.js, Node.js, databases, and cloud deployment.',
        categoryUrl: links.courseCategories.softwareEngineering,
        enrollUrl: links.courses,
      },
      {
        title: 'DSA & Engineering Placement Prep',
        category: 'Software Engineering',
        format: 'Bootcamp',
        level: 'Intermediate',
        duration: '12 Weeks Online',
        rating: '4.8',
        price: '₹2,499',
        originalPrice: '₹4,999',
        summary:
          'Master arrays, trees, graphs, dynamic programming, and system design for tech interviews.',
        categoryUrl: links.courseCategories.softwareEngineering,
        enrollUrl: links.courses,
      },
      {
        title: 'Healthcare & Clinical Data Management',
        category: 'Health',
        format: 'Certificate',
        level: 'Beginner',
        duration: '8 Weeks Online',
        rating: '4.7',
        price: '₹1,499',
        originalPrice: '₹2,999',
        summary:
          'Understand clinical data standards, hospital analytics, and healthcare operations.',
        categoryUrl: links.courseCategories.health,
        enrollUrl: links.courses,
      },
    ],
    courseNotes: [
      'Detailed module-by-module syllabi and enrollment require signing in at /student/courses (which redirects to /login).',
      'Students can also browse and enroll using the official EzyKnot Android app on Google Play.',
      'Prices shown are the discounted & original prices published on /courses at verification time and may change — advise students to confirm the latest fee on the official Courses page.',
      'Never guarantee placements or salaries for any course.',
    ],

    // All 9 internships currently published on https://www.ezyknotcareers.com/internship
    internships: [
      {
        title: 'Software Engineering Intern (Full Stack)',
        organization: 'EzyKnot Tech Labs',
        mode: 'Remote',
        location: 'Bengaluru / Remote',
        domain: 'Computer Science & IT',
        duration: '3 Months',
        stipend: '₹15,000/mo',
        openings: 12,
        deadline: '31 Jan 2027',
        eligibility:
          'B.Tech / BCA / MCA / B.Sc CS students (2nd year and above) with foundational web dev knowledge.',
        skills: ['Next.js', 'React', 'Node.js', 'REST APIs', 'Git'],
        url: url('/internship/swe-fullstack-intern'),
      },
      {
        title: 'AI & Machine Learning Engineering Intern',
        organization: 'EzyKnot AI Studio',
        mode: 'Remote',
        location: 'Hyderabad / Remote',
        domain: 'AI & Data Science',
        duration: '6 Months',
        stipend: '₹18,000/mo',
        openings: 6,
        deadline: '15 Feb 2027',
        url: url('/internship/ai-ml-engineering-intern'),
      },
      {
        title: 'Embedded Systems & IoT Engineering Intern',
        organization: 'VoltEdge Systems',
        mode: 'Hybrid',
        location: 'Pune, Maharashtra',
        domain: 'Electronics & ECE',
        duration: '6 Months',
        stipend: '₹12,000/mo',
        openings: 8,
        deadline: '10 Feb 2027',
        url: url('/internship/embedded-ece-intern'),
      },
      {
        title: 'CAD & Mechanical Design Engineering Intern',
        organization: 'Apex Precision Works',
        mode: 'On-site',
        location: 'Chennai, Tamil Nadu',
        domain: 'Mechanical Engineering',
        duration: '4 Months',
        stipend: '₹10,000/mo',
        openings: 5,
        deadline: '25 Jan 2027',
        url: url('/internship/mechanical-cad-intern'),
      },
      {
        title: 'Structural & Civil Site Engineering Intern',
        organization: 'BuildCore Infra',
        mode: 'On-site',
        location: 'Delhi NCR',
        domain: 'Civil Engineering',
        duration: '3 Months',
        stipend: '₹12,000/mo',
        openings: 10,
        deadline: '05 Feb 2027',
        url: url('/internship/civil-structural-intern'),
      },
      {
        title: 'Cloud & DevOps Engineering Intern',
        organization: 'SkyScale Cloud',
        mode: 'Hybrid',
        location: 'Noida / Hybrid',
        domain: 'Cloud & Infrastructure',
        duration: '3 Months',
        stipend: '₹16,000/mo',
        openings: 4,
        deadline: '20 Feb 2027',
        url: url('/internship/cloud-devops-intern'),
      },
      {
        title: 'Data Engineering & SQL Pipeline Intern',
        organization: 'DataPulse Labs',
        mode: 'Remote',
        location: 'Bengaluru / Remote',
        domain: 'Data Engineering',
        duration: '4 Months',
        stipend: '₹14,000/mo',
        openings: 7,
        deadline: '25 Feb 2027',
        url: links.internships,
      },
      {
        title: 'Electrical & Power Systems Engineering Intern',
        organization: 'GridSmart Energy',
        mode: 'On-site',
        location: 'Ahmedabad, Gujarat',
        domain: 'Electrical Engineering',
        duration: '6 Months',
        stipend: '₹11,000/mo',
        openings: 5,
        deadline: '28 Feb 2027',
        url: links.internships,
      },
      {
        title: 'Robotics & Mechatronics Engineering Intern',
        organization: 'RoboForge Dynamics',
        mode: 'Hybrid',
        location: 'Hyderabad, Telangana',
        domain: 'Robotics & Automation',
        duration: '6 Months',
        stipend: '₹15,000/mo',
        openings: 4,
        deadline: '05 Mar 2027',
        url: links.internships,
      },
    ],
    internshipProcess: {
      filters: ['All Work Modes', 'Remote', 'On-site', 'Hybrid'],
      howToApply:
        'Visit the Internships page, open a listing to review eligibility and required skills, then click "Sign In / Register to Apply". Signing in lets you auto-fill your academic profile, upload your resume, and track your application status live under "My Applications" (/student/internships).',
      certificateNote:
        'Internship-specific certificate terms are not explicitly detailed on individual listing cards. EzyKnot broadly issues unique server-ID and QR-verified certificates for its completed programs — ask students to confirm internship certificate details on the listing or with support.',
      nonTechnicalNote:
        'The 9 currently published internships on /internship are technical/engineering roles. For non-technical opportunities, advise students to check /internship regularly or contact the EzyKnot support team.',
    },

    academicResources: {
      pageUrl: links.academics,
      categoriesAvailableOnPage: [
        'All Resources',
        'Academic Notifications',
        'Examination Information',
        'Results',
        'Syllabus',
        'Academic Calendar',
        'Previous Year Question Papers (PYQs)',
        'Study Materials',
        'University Notices',
      ],
      currentlyPublishedItems: [
        {
          title: 'JEE Main 2027 Official Syllabus (Physics, Chemistry & Maths)',
          category: 'Syllabus',
          exam: 'JEE Main 2027',
          date: '22 Dec 2026',
          downloadUrl: links.jeeMainSyllabusPdf,
        },
      ],
      unavailableNote:
        'At the time of inspection, only the JEE Main 2027 Official Syllabus PDF was publicly listed on /academics. Separate NEET UG PDFs, engineering semester syllabi, PYQs, or exam date notifications are not yet published there (NEET UG 2027 is referenced in the homepage alert ticker linking to /rank-predictor). Never invent exam dates, notifications, cutoffs, or download links.',
    },

    rankPredictor: {
      pageUrl: links.rankPredictor,
      collegesPageUrl: links.colleges,
      howItWorks:
        'The EzyKnot Rank Predictor is designed to help students estimate suitable colleges and branches by evaluating examination rank, category selection, gender selection, state quota, and optional college filtering against admin-managed historical cutoff records — classifying chances as high, moderate, or low.',
      currentLiveStatus:
        'On our latest inspection, /rank-predictor showed "No examinations configured — Admins must publish at least one examination and its historical cutoff records in the Admin Panel", with only an optional College Filter input visible. Advise students to check /rank-predictor for the latest active exams or browse /colleges, or contact support if they do not see their exam.',
      collegesDirectoryNote:
        'The /colleges page currently showcases 7 featured institutes (3 IITs, 2 NITs, 1 IIIT, and 1 GFTI) with info such as NIRF rank, fees/year, average package, seats, and closing rank.',
      disclaimer:
        'Rank Predictor results are based strictly on historical cutoff data and are estimates only — never guaranteed admissions. Do NOT invent fake cutoff numbers.',
    },

    certificateVerification: {
      pageUrl: links.verifyCertificate,
      serialFormat: 'EK/YY/### (e.g., unique server-side serial ID printed on each EzyKnot certificate)',
      howItWorks: [
        'Visit the official Certificate Verification page at /verify-certificate.',
        'Either scan the QR code printed on the certificate (which opens the verification page) OR manually enter the Certificate Serial Number (format EK/YY/###) into the verification input box.',
        'Click "Verify" to check authenticity against EzyKnot’s official server records.',
        'Employers and recruiters can use the exact same public page or QR code to independently verify any candidate’s certificate — no login is required.',
      ],
      securityRule:
        'EzyBot CANNOT verify certificate authenticity inside chat. Never claim a certificate serial number is valid or invalid unless the official verification page confirms it.',
    },

    registrationAndDashboard: {
      registerUrl: links.register,
      loginUrl: links.login,
      dashboardUrl: links.studentDashboard,
      registrationSteps: [
        'Go to the Registration page (/register).',
        'Fill in Full Name (required), Mobile Number (+91, required), Email Address (required), and an optional Password + Confirm Password.',
        'Accept the Ezyknot Terms and Conditions and Privacy Policy checkbox.',
        'Click "Send Verification OTP" to complete mobile OTP verification (powered by MSG91).',
      ],
      loginMethods: [
        'Mobile OTP tab: enter your registered +91 10-digit mobile number and click "Send OTP".',
        'Email & Password tab: sign in with your registered email address and password (includes a "Forgot password?" option).',
      ],
      dashboardInfo:
        'Once signed in, students can access /student/dashboard to manage their learning journey, /student/courses for enrolled programs, /student/internships ("My Applications") to track internship applications, and /student/academics for student academic resources.',
      privacyRule:
        'EzyBot NEVER asks for OTPs, passwords, mobile numbers for login, or payment details, and cannot access private student accounts, application records, or payment histories.',
    },

    blog: {
      pageUrl: links.blog,
      note: 'Features 3 recent articles (Nov–Dec 2026) covering JoSAA counselling, JEE Main percentile vs. rank, and internship skills.',
    },

    legalAndFaqNote:
      'There are no standalone /faq, /privacy, or /terms pages (those URLs returned 404 during inspection). The 8 FAQs live on the homepage accordion, and policy links in the menu currently point to /about. For formal policy or legal questions, direct students to official support.',
  };
}
