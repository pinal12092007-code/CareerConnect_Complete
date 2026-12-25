/* =========================================================
   CareerConnect — Complete Persistent Store (localStorage)
   Student: Pinal Patel · Admin: Dr. Meera Kulkarni
   Includes Auth Accounts, Posts Feed, Messages, Notifications,
   LinkedIn-Style Profile & Full Admin Console Data
   ========================================================= */

const CC_STORAGE_KEY = 'careerconnect_complete_v3';

const ROLE_REQUIREMENTS = {
  'Data Analyst': ['Python', 'SQL', 'Pandas', 'Excel', 'Statistics', 'Data Visualisation', 'Git', 'Power BI', 'Tableau', 'A/B Testing'],
  'Full Stack Developer': ['HTML/CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'SQL', 'Git', 'REST APIs', 'Bootstrap', 'MongoDB'],
  'ML Engineer': ['Python', 'SQL', 'Pandas', 'Scikit-Learn', 'Statistics', 'Git', 'NLP', 'PyTorch', 'Docker', 'MLOps']
};

const DEFAULT_STATE = {
  accounts: [
    {
      email: 'pinal.patel@college.edu',
      password: 'password123',
      name: 'Pinal Patel',
      role: 'student',
      department: 'B.Sc. Data Science',
      year: '2nd Year',
      target_role: 'Data Analyst',
      email_verified: false
    },
    {
      email: 'meera.kulkarni@college.edu',
      password: 'admin123',
      name: 'Dr. Meera Kulkarni',
      role: 'admin',
      designation: 'Placement Coordinator',
      department: 'IT & Data Science',
      email_verified: false
    }
  ],
  currentUser: {
    user_id: 3,
    name: 'Pinal Patel',
    first_name: 'Pinal',
    slug: 'pinal-patel',
    email: 'pinal.patel@college.edu',
    email_verified: true,
    role: 'student',
    department: 'B.Sc. Data Science',
    year: '2nd Year',
    target_role: 'Data Analyst',
    headline: 'B.Sc. Data Science Student · Aspiring Data Analyst · Python, SQL & ML',
    location: 'Mumbai, Maharashtra, India',
    bio: 'Passionate about turning raw data into actionable insights through statistical modeling, machine learning, and clean SQL queries.',
    open_to_work: true,
    banner_gradient: 'linear-gradient(120deg, #312E81 0%, #4F46E5 50%, #149A80 100%)',
    custom_avatar: '',
    custom_banner: '',
    github_connected: true,
    github_handle: 'pinal-patel',
    linkedin_connected: true,
    linkedin_handle: 'in/pinal-patel',
    avatarKey: 'pinal',
    courses_enrolled: 12,
    courses_completed: 3,
    skills_verified_count: 18,
    projects_active: 4,
    projects_completed: 2,
    internships_applied_count: 8,
    skills: ['Python', 'SQL', 'Pandas', 'Excel', 'Statistics', 'Data Visualisation', 'Git'],
    endorsements: { Python: 14, SQL: 11, Pandas: 8, Statistics: 6, 'Data Visualisation': 7, Git: 5, Excel: 9 },
    skill_profile: [
      { name: 'Python', level: 'Advanced', pct: 88, status: 'Verified' },
      { name: 'SQL', level: 'Intermediate', pct: 75, status: 'Verified' },
      { name: 'Pandas & NumPy', level: 'Intermediate', pct: 70, status: 'Verified' },
      { name: 'Power BI', level: 'Beginner', pct: 35, status: 'In Progress' }
    ],
    education: [
      { school: "KES' B.K. Shroff College of Arts & M.H. Shroff College of Commerce", degree: 'B.Sc. in Data Science', period: '2025 – 2027 (Expected)', grade: '7.9 CGPA (FY)' }
    ],
    experience: [
      { title: 'Frontend & UI/UX Lead', org: 'CareerConnect Academic Platform', period: 'Dec 2026 – Present', desc: 'Built 21+ responsive screens with HTML5, CSS3, Bootstrap 5 & Vanilla JavaScript.' },
      { title: 'Web Development Intern', org: 'CodeAlpha Virtual Internship', period: 'Oct 2026', desc: 'Developed and deployed interactive frontend applications on GitHub & Vercel.' }
    ],
    notifications_pref: {
      project_matches: true,
      team_invites: true,
      internship_deadlines: true,
      weekly_digest: false,
      post_interactions: true,
      direct_messages: true
    },
    privacy: {
      public_recruiter_link: true,
      open_to_teams: true,
      who_can_message: 'Everyone',
      searchable_profile: true,
      show_active_status: true,
      require_login_otp: true
    }
  },
  adminProfile: {
    user_id: 1,
    name: 'Dr. Meera Kulkarni',
    email: 'meera.kulkarni@college.edu',
    role: 'admin',
    designation: 'Placement Coordinator',
    department: 'IT & Data Science',
    institution: 'Institute of Science & Commerce',
    bio: 'Guiding undergraduates through real-world projects, verified internship opportunities, and career readiness pathways.',
    office_hours: 'Mon – Fri · 10:00 AM – 4:00 PM',
    office_location: 'Room 304 · Placement Cell',
    invite_code: 'CC-ADMIN-2026',
    two_fa: true,
    session_timeout: '30 Minutes',
    weights: { M: 70, I: 20, D: 10 },
    policies: {
      approve_internships: true,
      zero_fee: true,
      verify_licenses: true,
      allow_signups: true
    },
    alerts: {
      pending_emails: true,
      csv_reports: true
    }
  },
  notifications: {
    student: [
      { id: 1, title: 'New message from Sneha Rao', text: 'Hey Pinal! Loved your dashboard layout — ready to sync?', time: '5m ago', icon: 'bi-chat-dots', href: 'messages.html?to=sneha-rao', unread: true },
      { id: 2, title: '85% Project Match Found', text: 'Student Performance Analysis matches 7 of your skills.', time: '1h ago', icon: 'bi-code-square', href: 'projects.html', unread: true },
      { id: 3, title: 'Collaboration Request', text: 'Priya Mehta wants to join Student Performance Analysis.', time: '3h ago', icon: 'bi-people', href: 'collaborate.html', unread: true },
      { id: 4, title: 'Verified Internship Posted', text: 'Flipkart Data Analyst Intern (90% Match) is now live.', time: '1d ago', icon: 'bi-briefcase', href: 'internships.html', unread: false }
    ],
    admin: [
      { id: 101, title: '4 Internships Awaiting Approval', text: 'Razorpay, Zomato, Flipkart & TechNova Labs need review.', time: '12m ago', icon: 'bi-briefcase', href: 'admin-internships.html', unread: true },
      { id: 102, title: '2 Datasets Pending License Check', text: 'Customer Churn Telco awaits CC0 verification.', time: '2h ago', icon: 'bi-database', href: 'admin-datasets.html', unread: true },
      { id: 103, title: 'New Message from Pinal Patel', text: 'Requested official internship link verification.', time: '4h ago', icon: 'bi-chat-dots', href: 'messages.html?to=pinal-patel', unread: true }
    ]
  },
  posts: [
    {
      post_id: 1,
      author: 'Pinal Patel',
      author_slug: 'pinal-patel',
      avatarKey: 'pinal',
      headline: 'B.Sc. Data Science · Aspiring Data Analyst',
      time: '2h ago',
      category: 'Project Update',
      content: 'Just finished building the Student Performance Analysis model using Python, Pandas & SQL! Achieved 85% match readiness and clean cohort visualizations. Looking for a teammate with Power BI skills to build the final dashboard!',
      tags: ['Python', 'SQL', 'DataScience', 'OpenToCollaborate'],
      link: 'https://github.com',
      image: '',
      likes: 24,
      liked: true,
      comments: [
        { author: 'Sneha Rao', time: '1h ago', text: 'Super clean work Pinal! Let me know if you need UI help for the dashboard.' },
        { author: 'Meera Nair', time: '42m ago', text: 'I can help with Power BI DAX measures! Sent you a message.' }
      ]
    },
    {
      post_id: 2,
      author: 'Dr. Meera Kulkarni',
      author_slug: 'meera-kulkarni',
      avatarKey: 'meera_admin',
      headline: 'Placement Coordinator · Verified Faculty Admin',
      time: '5h ago',
      category: 'Announcement',
      content: 'Heads up students! We have verified 4 new zero-fee summer internships (Flipkart, Razorpay, Zomato & Fractal Analytics) in the Internship Hub. Make sure your Portfolio Hub and GitHub links are updated before applying.',
      tags: ['Internships', 'ZeroFeeVerified', 'Placements'],
      link: 'internships.html',
      image: '',
      likes: 58,
      liked: false,
      comments: [
        { author: 'Rohan Das', time: '4h ago', text: 'Thank you ma’am! Applied to the Flipkart & Razorpay openings.' }
      ]
    },
    {
      post_id: 3,
      author: 'Sneha Rao',
      author_slug: 'sneha-rao',
      avatarKey: 'sneha',
      headline: 'Year 3 · B.Sc. IT · Full Stack Developer',
      time: '1d ago',
      category: 'Achievement',
      content: 'Earned my UI/UX Design Essentials verified certificate and crossed 4.9★ peer review rating on Smart Campus Event Portal! Happy to review Figma wireframes for anyone preparing for hackathons.',
      tags: ['UIUX', 'React', 'Frontend', 'Milestone'],
      link: '',
      image: '',
      likes: 31,
      liked: false,
      comments: []
    }
  ],
  conversations: {
    'sneha-rao': {
      slug: 'sneha-rao',
      name: 'Sneha Rao',
      role: 'Year 3 · UI/UX & Frontend',
      avatarKey: 'sneha',
      online: true,
      unread: 1,
      messages: [
        { sender: 'them', text: 'Hi Pinal! Saw your Student Performance Analysis project on the feed.', time: '10:15 AM' },
        { sender: 'me', text: 'Hey Sneha! Thanks a lot — I am adding interactive charts to it today.', time: '10:18 AM' },
        { sender: 'them', text: 'Awesome! Want to team up for the Bike Rental Demand Prediction UI too?', time: '10:21 AM' }
      ]
    },
    'rohan-das': {
      slug: 'rohan-das',
      name: 'Rohan Das',
      role: 'Year 4 · Full Stack & Node.js',
      avatarKey: 'rohan',
      online: true,
      unread: 0,
      messages: [
        { sender: 'them', text: 'Hey Pinal, the Express REST endpoints are ready on localhost:3000/api.', time: 'Yesterday' },
        { sender: 'me', text: 'Perfect! I already wired api.js with a single USE_MOCK switch.', time: 'Yesterday' }
      ]
    },
    'meera-nair': {
      slug: 'meera-nair',
      name: 'Meera Nair',
      role: 'Year 2 · Data Science & Power BI',
      avatarKey: 'meera_nair',
      online: false,
      unread: 1,
      messages: [
        { sender: 'them', text: 'Hi Pinal! I saw you needed Power BI support for your project. Would love to join!', time: '11:05 AM' }
      ]
    },
    'meera-kulkarni': {
      slug: 'meera-kulkarni',
      name: 'Dr. Meera Kulkarni',
      role: 'Placement Coordinator · Faculty Admin',
      avatarKey: 'meera_admin',
      online: true,
      unread: 0,
      messages: [
        { sender: 'them', text: 'Welcome to CareerConnect, Pinal! Feel free to message here for internship verification queries.', time: '2d ago' }
      ]
    },
    'kabir-verma': {
      slug: 'kabir-verma',
      name: 'Kabir Verma',
      role: 'Year 3 · AI & ML',
      avatarKey: 'kabir',
      online: false,
      unread: 0,
      messages: [
        { sender: 'me', text: 'Hey Kabir, sent you a team invite for the ML pipeline!', time: '2d ago' }
      ]
    }
  },
  users: [
    { user_id: 1, name: 'Dr. Meera Kulkarni', email: 'meera.kulkarni@college.edu', role: 'Super Admin', department: 'IT & Data Science', status: 'Active', slug: 'meera-kulkarni' },
    { user_id: 2, name: 'Prof. Rajesh Nair', email: 'rajesh.nair@college.edu', role: 'Admin', department: 'Placement Cell', status: 'Active', slug: 'rajesh-nair' },
    { user_id: 3, name: 'Pinal Patel', email: 'pinal.patel@college.edu', role: 'Student', department: 'B.Sc. Data Science', status: 'Active', slug: 'pinal-patel' },
    { user_id: 4, name: 'Sneha Rao', email: 'sneha.rao@college.edu', role: 'Student', department: 'B.Sc. IT', status: 'Active', slug: 'sneha-rao' },
    { user_id: 5, name: 'Vikram Joshi', email: 'vikram.joshi@college.edu', role: 'Student', department: 'Computer Science', status: 'Suspended', slug: 'vikram-joshi' }
  ],
  projects: [
    {
      project_id: 1,
      title: 'Student Performance Analysis',
      domain: 'Data Science',
      difficulty: 'Beginner',
      match_override: 85,
      match_label: 'High Match',
      duration: '2 Weeks',
      team_size: '1-2',
      description: 'Analyze student academic records and demographics to predict performance outcomes using regression and classification.',
      skills: [
        { name: 'Python', type: 'matched' },
        { name: 'SQL', type: 'matched' },
        { name: 'Pandas', type: 'neutral' },
        { name: 'Data Visualisation', type: 'neutral' }
      ],
      dataset_source: 'Kaggle',
      dataset_btn: 'Kaggle Dataset',
      dataset_primary: true,
      dataset_url: 'https://www.kaggle.com/datasets',
      upvotes: 42,
      upvoted: false,
      status: 'Published'
    },
    {
      project_id: 2,
      title: 'Bike Rental Demand Prediction',
      domain: 'Data Science',
      difficulty: 'Intermediate',
      match_override: 67,
      match_label: 'Medium Match',
      duration: '3 Weeks',
      team_size: '2-3',
      description: 'Build a machine learning pipeline to forecast daily bike sharing demand using weather and seasonal datasets.',
      skills: [
        { name: 'Python', type: 'matched' },
        { name: 'SQL', type: 'matched' },
        { name: 'Scikit-Learn', type: 'matched' },
        { name: 'Missing: Power BI', type: 'missing' }
      ],
      dataset_source: 'UCI',
      dataset_btn: 'UCI Repository Dataset',
      dataset_btn_short: 'UCI Dataset',
      dataset_primary: false,
      dataset_url: 'https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset',
      upvotes: 38,
      upvoted: false,
      status: 'Published'
    },
    {
      project_id: 3,
      title: 'Fake News Classification NLP',
      domain: 'AI & ML',
      difficulty: 'Advanced',
      match_override: 58,
      match_label: 'Medium Match',
      duration: '4 Weeks',
      team_size: '1-3',
      description: 'Develop an NLP model to classify text articles as real or fake using TF-IDF and supervised learning algorithms.',
      skills: [
        { name: 'Python', type: 'matched' },
        { name: 'Scikit-Learn', type: 'matched' },
        { name: 'NLP', type: 'matched' }
      ],
      dataset_source: 'Hugging Face',
      dataset_btn: 'Hugging Face',
      dataset_primary: false,
      dataset_url: 'https://huggingface.co/datasets',
      upvotes: 29,
      upvoted: false,
      status: 'Published'
    },
    {
      project_id: 4,
      title: 'E-Commerce Sales Dashboard',
      domain: 'Data Science',
      difficulty: 'Beginner',
      match_override: 74,
      match_label: 'Medium Match',
      duration: '2 Weeks',
      team_size: '1-2',
      description: 'Create an interactive sales & retention BI dashboard tracking revenue, cohorts, and margins.',
      skills: [
        { name: 'SQL', type: 'matched' },
        { name: 'Missing: Power BI', type: 'missing' }
      ],
      dataset_source: 'Kaggle',
      dataset_btn: 'Kaggle Dataset',
      dataset_primary: true,
      dataset_url: 'https://www.kaggle.com/datasets',
      upvotes: 21,
      upvoted: false,
      status: 'Draft'
    },
    {
      project_id: 5,
      title: 'Student Portfolio Web App',
      domain: 'Web Dev',
      difficulty: 'Intermediate',
      match_override: 72,
      match_label: 'Medium Match',
      duration: '3 Weeks',
      team_size: '2-3',
      description: 'Build a responsive portfolio web platform with Node.js REST APIs and MySQL database persistence.',
      skills: [
        { name: 'Node.js', type: 'matched' },
        { name: 'MySQL', type: 'matched' }
      ],
      dataset_source: 'None',
      dataset_btn: 'GitHub Starter',
      dataset_primary: false,
      dataset_url: 'https://github.com',
      upvotes: 26,
      upvoted: false,
      status: 'Published'
    }
  ],
  continueCourse: {
    title: 'Power BI Essentials for Data Analysts',
    progress: 65,
    next_up: 'Advanced DAX & Calculations · 2 hrs remaining'
  },
  courses: [
    { course_id: 1, title: 'Power BI Essentials for Data Analysts', domain: 'Data Science', level: 'Beginner', target_skill: 'Power BI', duration: '10 hrs', format: 'Certificate', description: 'Build executive dashboards, DAX measures, and clean data models.', progress: 65, status: 'Published' },
    { course_id: 2, title: 'Mastering Python Basics', domain: 'Data Science', level: 'Beginner', target_skill: 'Python', duration: '12 hrs', format: 'Certificate', description: 'Learn core Python syntax, variables, data structures, and functions from scratch.', progress: 100, status: 'Published' },
    { course_id: 3, title: 'SQL & Relational Databases', domain: 'Data Science', level: 'Intermediate', target_skill: 'SQL', duration: '8 hrs', format: 'Certificate', description: 'Master relational database design, complex queries, joins, and indexing.', progress: 45, status: 'Published' },
    { course_id: 4, title: 'Node.js & Express APIs', domain: 'Web Development', level: 'Intermediate', target_skill: 'REST APIs', duration: '14 hrs', format: 'Tutorial', description: 'Build scalable RESTful backend services, routing, and database integrations.', progress: 0, status: 'Published' },
    { course_id: 5, title: 'Machine Learning Foundations', domain: 'AI & ML', level: 'Advanced', target_skill: 'Scikit-Learn', duration: '16 hrs', format: 'Certificate', description: 'Introduction to supervised and unsupervised learning algorithms, regression, and classification.', progress: 0, status: 'Draft' }
  ],
  learningPaths: [
    { name: 'Data Analyst Path', count: 6 },
    { name: 'Web Developer Path', count: 5 }
  ],
  certifications: [
    { title: 'Python Basics', date: 'Nov 2026', verified: true },
    { title: 'SQL Fundamentals', date: 'Dec 2026', verified: true },
    { title: 'Data Analysis with Pandas', date: 'Dec 2026', verified: true }
  ],
  teammates: [
    { slug: 'sneha-rao', name: 'Sneha Rao', avatarKey: 'sneha', year: 'Year 3', roleLine: 'Year 3 · UI/UX, Frontend', subLine: 'Year 3 · Web & Design', match: 92, complementary: 'Complementary: UI/UX & Frontend', skills: ['Figma', 'React', 'UI/UX', 'CSS'], invited: false, connected: false },
    { slug: 'rohan-das', name: 'Rohan Das', avatarKey: 'rohan', year: 'Year 4', roleLine: 'Year 4 · React, Node.js', subLine: 'Year 4 · Full Stack', match: 88, complementary: 'Complementary: Backend API', skills: ['Node.js', 'Express', 'MySQL', 'React'], invited: false, connected: false },
    { slug: 'meera-nair', name: 'Meera Nair', avatarKey: 'meera_nair', year: 'Year 2', roleLine: 'Year 2 · Data Science', subLine: 'Year 2 · Data Science', match: 84, complementary: 'Complementary: Power BI', skills: ['Power BI', 'Tableau', 'SQL', 'Excel'], invited: false, connected: false },
    { slug: 'kabir-verma', name: 'Kabir Verma', avatarKey: 'kabir', year: 'Year 3', roleLine: 'Year 3 · AI & ML', subLine: 'Year 3 · AI & ML', match: 79, complementary: '', skills: ['Python', 'Scikit-Learn', 'Flask', 'Git'], invited: true, connected: false }
  ],
  activeTeams: [
    { team_id: 1, name: 'Bike Demand Forecasters', membersCount: '2/4 Members', coverage: 78, avatars: ['pinal', 'rohan'], ready: false },
    { team_id: 2, name: 'Student Analytics Squad', membersCount: '3/3 Members', coverage: 100, avatars: ['pinal', 'sneha', 'meera_nair'], ready: true }
  ],
  collabRequests: [
    { req_id: 1, name: 'Priya Mehta', avatarKey: 'priya', text: 'Wants to join Student Performance Analysis', skill: 'Pandas', status: 'Pending' },
    { req_id: 2, name: 'Dev Patel', avatarKey: 'dev', text: 'Invited you to FinTech Dashboard', skill: 'SQL', status: 'Pending' }
  ],
  internships: [
    {
      internship_id: 1, title: 'Data Analyst Intern', company: 'Flipkart', company_badge: '#F59E0B', company_icon: 'F',
      domain: 'Data Science', mode: 'Remote', location: 'Remote', stipend: '₹25,000/mo', paid: true, duration: '3 Months',
      eligibility: '2nd/3rd Year', match: 90,
      skills: [{ name: 'Python', type: 'matched' }, { name: 'SQL', type: 'matched' }, { name: 'Pandas', type: 'matched' }, { name: 'Excel', type: 'matched' }],
      saved: false, applied: false, status: 'Approved', deadline: 'Due 18 Jan', apply_url: 'https://www.flipkartcareers.com'
    },
    {
      internship_id: 2, title: 'Data Science Intern', company: 'Razorpay', company_badge: '#2563EB', company_icon: 'R',
      domain: 'Data Science', mode: 'Hybrid', location: 'Hybrid (Mumbai)', stipend: '₹30,000/mo', paid: true, duration: '6 Months',
      eligibility: 'Undergrad', match: 76,
      skills: [{ name: 'Python', type: 'matched' }, { name: 'SQL', type: 'matched' }, { name: 'Scikit-Learn', type: 'matched' }, { name: 'Missing: Power BI', type: 'missing' }],
      saved: false, applied: false, status: 'Approved', deadline: 'Due 25 Jan', apply_url: 'https://razorpay.com/jobs'
    },
    {
      internship_id: 3, title: 'Frontend Developer Intern', company: 'Zomato', company_badge: '#EF4444', company_icon: 'Z',
      domain: 'Web Development', mode: 'Remote', location: 'Remote', stipend: '₹20,000/mo', paid: true, duration: '3 Months',
      eligibility: 'All Years', match: 68,
      skills: [{ name: 'HTML/CSS', type: 'matched' }, { name: 'JavaScript', type: 'matched' }, { name: 'Bootstrap', type: 'matched' }, { name: 'REST APIs', type: 'matched' }],
      saved: true, applied: false, status: 'Approved', deadline: 'Due 15 Jan', apply_url: 'https://www.zomato.com/careers'
    }
  ],
  adminInternQueue: [
    { id: 1, role: 'Data Analyst Intern', company: 'Razorpay', mode: 'Hybrid', stipend: '₹30,000/mo', checks: ['Official Portal', 'Zero Fee'], status: 'Pending' },
    { id: 2, role: 'Frontend Developer Intern', company: 'Zomato', mode: 'Remote', stipend: '₹20,000/mo', checks: ['Official Portal', 'Zero Fee'], status: 'Pending' },
    { id: 3, role: 'SQL Analytics Intern', company: 'Flipkart', mode: 'Remote', stipend: '₹25,000/mo', checks: ['Official Portal', 'Zero Fee'], status: 'Pending' },
    { id: 4, role: 'ML Research Intern', company: 'TechNova Labs', mode: 'On-site', stipend: 'Unpaid', checks: ['Needs Link Check'], status: 'Pending' }
  ],
  applicationTracker: [
    { role: 'Data Analyst Intern', company: 'TechCorp', status: 'Interview', pill: 'pill-indigo' },
    { role: 'SQL Analytics Intern', company: 'FinEdge', status: 'Under Review', pill: 'pill-amber' },
    { role: 'Python Intern', company: 'CloudLabs', status: 'Applied', pill: 'pill-teal' }
  ],
  pendingApprovals: [
    { id: 1, name: 'Data Analyst Intern · Razorpay', type: 'Internship', statusText: 'Official Link Checked', state: 'Pending' },
    { id: 2, name: 'Customer Churn Dataset · Kaggle', type: 'Dataset', statusText: 'License Verified', state: 'Pending' },
    { id: 3, name: 'Frontend Developer Intern · Zomato', type: 'Internship', statusText: 'Official Link Checked', state: 'Pending' },
    { id: 4, name: 'SQL Analytics Intern · Flipkart', type: 'Internship', statusText: 'Official Link Checked', state: 'Pending' },
    { id: 5, name: 'ML Research Intern · TechNova Labs', type: 'Internship', statusText: 'Needs Link Check', state: 'Pending' },
    { id: 6, name: 'Bike Sharing Weather CSV · UCI', type: 'Dataset', statusText: 'License Verified', state: 'Pending' }
  ],
  datasets: [
    { dataset_id: 1, name: 'Student Performance Records', source: 'Kaggle', format: 'CSV', license: 'CC0 Public', status: 'Verified', url: 'https://www.kaggle.com/datasets' },
    { dataset_id: 2, name: 'Bike Sharing Demand Data', source: 'UCI', format: 'CSV', license: 'CC BY 4.0', status: 'Verified', url: 'https://archive.ics.uci.edu' },
    { dataset_id: 3, name: 'Fake News Corpus (NLP)', source: 'Hugging Face', format: 'JSON', license: 'MIT', status: 'Verified', url: 'https://huggingface.co/datasets' },
    { dataset_id: 4, name: 'Customer Churn Telco', source: 'Kaggle', format: 'CSV', license: 'CC0 Public', status: 'Pending', url: 'https://www.kaggle.com/datasets' },
    { dataset_id: 5, name: 'Credit Card Fraud Data', source: 'Kaggle', format: 'CSV', license: 'DbCL 1.0', status: 'Verified', url: 'https://www.kaggle.com/datasets' }
  ],
  readinessDirectory: [
    { name: 'Pinal Patel', year: 'Yr 2', role: 'Data Analyst', readiness: 78, projects: '2 Done', gap: 'Power BI', gapPill: 'pill-red', status: 'On Track', statusPill: 'pill-teal' },
    { name: 'Sneha Rao', year: 'Yr 3', role: 'Full Stack', readiness: 86, projects: '4 Done', gap: 'Docker', gapPill: 'pill-amber', status: 'Ready', statusPill: 'pill-green' },
    { name: 'Rohan Das', year: 'Yr 4', role: 'Backend Dev', readiness: 82, projects: '3 Done', gap: 'AWS', gapPill: 'pill-amber', status: 'Ready', statusPill: 'pill-green' },
    { name: 'Kabir Verma', year: 'Yr 3', role: 'AI & ML', readiness: 54, projects: '1 Done', gap: 'SQL', gapPill: 'pill-red', status: 'Needs Support', statusPill: 'pill-amber' }
  ],
  auditLog: [
    { text: 'Approved 3 verified internships · 1h ago' },
    { text: 'Imported 15 project records via CSV · Yesterday' },
    { text: 'Updated Data Analyst role skills · 2d ago' }
  ],
  portfolioProjects: [
    {
      title: 'Student Performance Analysis',
      contribution: 'Contribution: Data & ML Lead',
      description: 'Analyzed student academic records and demographics to predict performance outcomes using statistical analysis.',
      skills: ['Python', 'SQL', 'Pandas'],
      rating: '4.9',
      reviews: 6,
      github_url: 'https://github.com'
    },
    {
      title: 'Customer Churn EDA',
      contribution: 'Contribution: Solo Project',
      description: 'Exploratory data analysis on 10k+ customer records to identify churn risk factors and retention triggers.',
      skills: ['Python', 'SQL', 'Data Viz'],
      rating: '4.8',
      reviews: 4,
      github_url: 'https://github.com'
    }
  ],
  publicProfiles: {
    'pinal-patel': {
      name: 'Pinal Patel',
      avatarKey: 'pinal',
      subtitle: 'Year 2 · B.Sc. Data Science · Aspiring Data Analyst',
      location: 'Mumbai, Maharashtra, India',
      bio: 'Passionate about turning raw data into actionable insights through statistical modeling, machine learning, and clean SQL queries.',
      url_slug: 'careerconnect.app/u/pinal-patel',
      skills: ['Python', 'SQL', 'Pandas', 'Statistics', 'Data Visualisation', 'Git', 'Excel'],
      projects: [
        { title: 'Student Performance Analysis', role: 'Data & ML Lead', description: 'Analyzed student academic records and demographics to predict performance outcomes using statistical analysis.', skills: ['Python', 'SQL', 'Pandas'], rating: '4.9' },
        { title: 'Customer Churn EDA', role: 'Solo Project', description: 'Exploratory data analysis on 10k+ customer records to identify churn risk factors and retention triggers.', skills: ['Python', 'SQL', 'Data Viz'], rating: '4.8' }
      ],
      certifications: [
        { title: 'Python Basics', date: 'Nov 2026' },
        { title: 'SQL Fundamentals', date: 'Dec 2026' },
        { title: 'Data Analysis with Pandas', date: 'Dec 2026' }
      ],
      milestones: [
        '2 Completed Projects · 1 Team Lead Role',
        '4.85 Avg Peer Review Rating',
        'Top 10% SQL Assessment Scorer'
      ]
    },
    'sneha-rao': {
      name: 'Sneha Rao',
      avatarKey: 'sneha',
      subtitle: 'Year 3 · B.Sc. IT · Aspiring Full Stack Developer',
      location: 'Mumbai, India',
      bio: 'Designing clean responsive interfaces and building full-stack web apps with React & Node.js.',
      url_slug: 'careerconnect.app/u/sneha-rao',
      skills: ['React', 'Figma', 'UI/UX', 'JavaScript', 'HTML/CSS', 'Bootstrap', 'Git'],
      projects: [
        { title: 'Smart Campus Event Portal', role: 'UI/UX & Frontend Lead', description: 'A dynamic campus event discovery and registration platform with real-time RSVPs.', skills: ['React', 'Figma', 'CSS'], rating: '4.9' },
        { title: 'E-Commerce Analytics UI', role: 'Solo Project', description: 'Interactive dashboard interface tracking vendor sales, orders, and user engagement.', skills: ['HTML/CSS', 'JavaScript', 'Bootstrap'], rating: '4.7' }
      ],
      certifications: [
        { title: 'Frontend Web Development', date: 'Oct 2026' },
        { title: 'UI/UX Design Essentials', date: 'Nov 2026' }
      ],
      milestones: [
        '3 Completed Projects · 2 Team Roles',
        '4.8 Avg Peer Review Rating',
        'Top 15% Frontend Quiz'
      ]
    },
    'rohan-das': {
      name: 'Rohan Das',
      avatarKey: 'rohan',
      subtitle: 'Year 4 · Computer Science · Full Stack Developer',
      location: 'Mumbai, India',
      bio: 'Building scalable REST APIs with Node.js, Express, and MySQL along with modern React dashboards.',
      url_slug: 'careerconnect.app/u/rohan-das',
      skills: ['Node.js', 'Express', 'MySQL', 'React', 'JavaScript', 'Git'],
      projects: [
        { title: 'Placement Tracker API', role: 'Backend Lead', description: 'JWT-authenticated placement cell portal with automated internship verification workflows.', skills: ['Node.js', 'Express', 'MySQL'], rating: '4.9' }
      ],
      certifications: [{ title: 'Node.js Backend Architecture', date: 'Nov 2026' }],
      milestones: ['4 Completed Projects', '4.9 Avg Peer Review Rating']
    },
    'meera-nair': {
      name: 'Meera Nair',
      avatarKey: 'meera_nair',
      subtitle: 'Year 2 · Data Science · BI & Analytics Enthusiast',
      location: 'Mumbai, India',
      bio: 'Turning business datasets into executive Power BI and Tableau dashboards.',
      url_slug: 'careerconnect.app/u/meera-nair',
      skills: ['Power BI', 'Tableau', 'SQL', 'Excel', 'Python'],
      projects: [
        { title: 'Retail KPI BI Suite', role: 'BI Lead', description: 'Interactive DAX-powered sales and margin forecast dashboard.', skills: ['Power BI', 'SQL', 'Excel'], rating: '4.8' }
      ],
      certifications: [{ title: 'Power BI Data Analyst', date: 'Dec 2026' }],
      milestones: ['2 Completed Projects', '4.8 Avg Peer Review Rating']
    },
    'kabir-verma': {
      name: 'Kabir Verma',
      avatarKey: 'kabir',
      subtitle: 'Year 3 · AI & ML · Machine Learning Developer',
      location: 'Mumbai, India',
      bio: 'Building predictive pipelines and NLP models with Python, Scikit-Learn, and Flask.',
      url_slug: 'careerconnect.app/u/kabir-verma',
      skills: ['Python', 'Scikit-Learn', 'Flask', 'Git', 'SQL'],
      projects: [
        { title: 'Fake News NLP API', role: 'ML Lead', description: 'TF-IDF and logistic regression model served via Flask API.', skills: ['Python', 'Scikit-Learn', 'Flask'], rating: '4.7' }
      ],
      certifications: [{ title: 'Applied Machine Learning', date: 'Oct 2026' }],
      milestones: ['3 Completed Projects', '4.7 Avg Peer Review Rating']
    }
  }
};

function getCCState() {
  try {
    const raw = localStorage.getItem(CC_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CC_STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
      return structuredClone(DEFAULT_STATE);
    }
    return JSON.parse(raw);
  } catch (e) {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveCCState(state) {
  localStorage.setItem(CC_STORAGE_KEY, JSON.stringify(state));
}

function getAvatarUrl(key) {
  const s = getCCState();
  if (key === 'pinal' && s.currentUser.custom_avatar) return s.currentUser.custom_avatar;
  return (window.CC_AVATARS && CC_AVATARS[key]) || CC_AVATARS.pinal;
}
