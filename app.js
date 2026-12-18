// ============================================
// EDUCORE - Premium Application Logic
// ============================================

let allData = {};
let activeCategory = null;
let bookmarks = new Set();
function readAppSetting(key, legacyKey = key) {
    try {
        const current = localStorage.getItem(`educore_v1_${key}`);
        if (current !== null) return current;
        const legacy = localStorage.getItem(legacyKey);
        if (legacy !== null) localStorage.setItem(`educore_v1_${key}`, legacy);
        return legacy;
    } catch { return null; }
}
function writeAppSetting(key, value) {
    try { localStorage.setItem(`educore_v1_${key}`, value); } catch {}
}
let currentTheme = readAppSetting('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let languageMode = readAppSetting('ui-language') || 'english';
let isFirstLoad = true;
let showAllTracks = false;
let searchDebounceTimer = null;
let modalPreviousFocus = null;
const searchResultsMap = new Map();
const activeFilters = {
    language: 'all',
    type: 'all',
    level: 'all'
};

const curatedAdditions = {
    school: [
        {
            subjectName: 'Computer Skills and Digital Basics',
            topics: [
                { title: 'Typing and Digital Skills for Students', type: 'Practice', language: 'English', url: 'https://edu.gcfglobal.org/en/typing/', badge: '🧠 GCFGlobal' },
                { title: 'Internet Safety Basics', type: 'Read', language: 'English', url: 'https://edu.gcfglobal.org/en/internetsafety/', badge: '🛡️ Safety' },
                { title: 'Code.org CS Fundamentals', type: 'Video', language: 'English', url: 'https://code.org/students', badge: '💻 Code.org' }
            ]
        },
        {
            subjectName: 'General Science and Space Basics',
            topics: [
                { title: 'NASA Climate Kids Learning Hub', type: 'Read', language: 'English', url: 'https://climatekids.nasa.gov/', badge: '🚀 NASA' },
                { title: 'Crash Course Kids Science Playlists', type: 'Video', language: 'English', url: 'https://www.youtube.com/@crashcoursekids', badge: '🎥 CrashCourse' },
                { title: 'PhET Basics Simulations', type: 'Practice', language: 'English', url: 'https://phet.colorado.edu/', badge: '🔬 PhET' }
            ]
        },
        {
            subjectName: 'Matric Physics Quick Revision',
            topics: [
                { title: 'Class 9 Physics Urdu Lectures', type: 'Video', language: 'Urdu', url: 'https://sabaq.pk/video-tutorials/pakistan-9th-physics', badge: '🎥 Sabaq.pk' },
                { title: 'Class 10 Physics Urdu Lectures', type: 'Video', language: 'Urdu', url: 'https://sabaq.pk/video-tutorials/pakistan-10th-physics', badge: '🎥 Sabaq.pk' },
                { title: 'Physics MCQs and Concept Review', type: 'Practice', language: 'Urdu/English', url: 'https://www.pakistanbix.com/physics-mcqs/', badge: '🛠️ PakistanBIX' },
                { title: 'PhET Physics Visual Practice', type: 'Practice', language: 'English', url: 'https://phet.colorado.edu/en/simulations/filter?subjects=physics', badge: '🔬 PhET' }
            ]
        },
        {
            subjectName: 'Matric Mathematics Problem Solving',
            topics: [
                { title: '9th Maths Urdu Lectures', type: 'Video', language: 'Urdu', url: 'https://sabaq.pk/video-tutorials/pakistan-9th-maths', badge: '🎥 Sabaq.pk' },
                { title: '10th Maths Chapter Lectures', type: 'Video', language: 'Urdu', url: 'https://www.youtube.com/results?search_query=10th+maths+urdu+lectures', badge: '🎥 Urdu Lectures' },
                { title: 'Math MCQs and Short Questions', type: 'Practice', language: 'Urdu/English', url: 'https://www.ilmkidunya.com/9th-class/mathematics/', badge: '🛠️ IlmKiDunya' },
                { title: 'Khan Academy Algebra Practice', type: 'Practice', language: 'English', url: 'https://www.khanacademy.org/math/algebra', badge: '📊 Khan Academy' }
            ]
        }
    ],
    college: [
        {
            subjectName: 'Programming Foundations (C and Python)',
            topics: [
                { title: 'freeCodeCamp Python Course', type: 'Video', language: 'English', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', badge: '🐍 freeCodeCamp' },
                { title: 'Learn C Programming (Programiz)', type: 'Read', language: 'English', url: 'https://www.programiz.com/c-programming', badge: '📖 Programiz' },
                { title: 'HackerRank Problem Solving Practice', type: 'Practice', language: 'English', url: 'https://www.hackerrank.com/domains/tutorials/10-days-of-javascript', badge: '🛠️ HackerRank' }
            ]
        },
        {
            subjectName: 'Statistics and Data Thinking',
            topics: [
                { title: 'Khan Academy Statistics and Probability', type: 'Video', language: 'English', url: 'https://www.khanacademy.org/math/statistics-probability', badge: '📊 Khan Academy' },
                { title: 'OpenIntro Statistics Textbook', type: 'Read', language: 'English', url: 'https://www.openintro.org/book/os/', badge: '📘 OpenIntro' },
                { title: 'StatQuest Playlists', type: 'Video', language: 'English', url: 'https://www.youtube.com/@statquest', badge: '🎥 StatQuest' }
            ]
        },
        {
            subjectName: 'FSc Physics and Numericals',
            topics: [
                { title: 'FSc Physics Urdu Lectures', type: 'Video', language: 'Urdu', url: 'https://www.youtube.com/results?search_query=FSc+physics+urdu+lectures', badge: '🎥 Urdu Physics' },
                { title: 'Physics Short Notes and Formulas', type: 'Read', language: 'Urdu', url: 'https://www.ilmkidunya.com/fsc-part-1/physics/', badge: '📖 IlmKiDunya' },
                { title: 'Board Past Paper Practice', type: 'Practice', language: 'Urdu/English', url: 'https://www.pakistanbix.com/physics-mcqs/', badge: '🛠️ PakistanBIX' }
            ]
        },
        {
            subjectName: 'Intermediate Chemistry Concepts',
            topics: [
                { title: 'FSc Chemistry Urdu Lectures', type: 'Video', language: 'Urdu', url: 'https://www.youtube.com/results?search_query=FSc+chemistry+urdu+lectures', badge: '🎥 Urdu Chemistry' },
                { title: 'Chemistry Notes and Solved Exercises', type: 'Read', language: 'Urdu', url: 'https://www.ilmkidunya.com/fsc-part-1/chemistry/', badge: '📖 IlmKiDunya' },
                { title: 'Periodic Table and Visual Practice', type: 'Practice', language: 'English', url: 'https://ptable.com/', badge: '🔬 Interactive' }
            ]
        }
    ],
    university: [
        {
            subjectName: 'System Design and Software Engineering',
            topics: [
                { title: 'System Design Primer (GitHub)', type: 'Read', language: 'English', url: 'https://github.com/donnemartin/system-design-primer', badge: '🏗️ System Design' },
                { title: 'Google Tech Dev Guide', type: 'Read', language: 'English', url: 'https://techdevguide.withgoogle.com/', badge: '🧭 Google' },
                { title: 'ByteByteGo System Design Videos', type: 'Video', language: 'English', url: 'https://www.youtube.com/@ByteByteGo', badge: '🎥 ByteByteGo' }
            ]
        },
        {
            subjectName: 'Data Engineering and Databases',
            topics: [
                { title: 'MongoDB University Free Courses', type: 'Video', language: 'English', url: 'https://learn.mongodb.com/', badge: '🍃 MongoDB' },
                { title: 'PostgreSQL Tutorial (Official Docs)', type: 'Read', language: 'English', url: 'https://www.postgresql.org/docs/', badge: '🗄️ PostgreSQL' },
                { title: 'SQL Practice Problems', type: 'Practice', language: 'English', url: 'https://www.sql-practice.com/', badge: '🛠️ SQL Practice' }
            ]
        },
        {
            subjectName: 'Data Structures and Algorithms',
            topics: [
                { title: 'DSA in Urdu for Beginners', type: 'Video', language: 'Urdu', url: 'https://www.youtube.com/results?search_query=data+structures+urdu+course', badge: '🎥 Urdu DSA' },
                { title: 'freeCodeCamp Algorithms Course', type: 'Video', language: 'English', url: 'https://www.freecodecamp.org/learn/algorithms-and-data-structures/', badge: '🐍 freeCodeCamp' },
                { title: 'LeetCode Practice Set', type: 'Practice', language: 'English', url: 'https://leetcode.com/problemset/', badge: '🛠️ LeetCode' }
            ]
        },
        {
            subjectName: 'Web Development and Frontend',
            topics: [
                { title: 'HTML CSS Urdu Tutorials', type: 'Video', language: 'Urdu', url: 'https://www.youtube.com/results?search_query=html+css+urdu+tutorial', badge: '🎥 Urdu Web' },
                { title: 'MDN Web Docs', type: 'Read', language: 'English', url: 'https://developer.mozilla.org/', badge: '📚 MDN' },
                { title: 'freeCodeCamp Responsive Web Design', type: 'Practice', language: 'English', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', badge: '🛠️ freeCodeCamp' }
            ]
        }
    ],
    'entry-test': [
        {
            subjectName: 'MDCAT and ECAT Preparation Strategy',
            topics: [
                { title: 'Khan Academy SAT and Test Prep', type: 'Video', language: 'English', url: 'https://www.khanacademy.org/test-prep', badge: '📝 Test Prep' },
                { title: 'Physics and Math MCQ Banks', type: 'Practice', language: 'English', url: 'https://www.pakistanbix.com/', badge: '🛠️ MCQ Bank' },
                { title: 'NTS Official Guide and Pattern', type: 'Read', language: 'English', url: 'https://www.nts.org.pk/', badge: '📌 NTS Official' }
            ]
        },
        {
            subjectName: 'Entry Test Biology Revision',
            topics: [
                { title: 'MDCAT Biology Urdu Lectures', type: 'Video', language: 'Urdu', url: 'https://www.youtube.com/results?search_query=mdcat+biology+urdu+lectures', badge: '🎥 Urdu Bio' },
                { title: 'Biology Short Notes and Diagrams', type: 'Read', language: 'Urdu', url: 'https://www.ilmkidunya.com/mdcat/biology/', badge: '📖 IlmKiDunya' },
                { title: 'Biology MCQs Practice', type: 'Practice', language: 'Urdu/English', url: 'https://www.pakistanbix.com/biology-mcqs/', badge: '🛠️ Practice' }
            ]
        },
        {
            subjectName: 'Entry Test English and Aptitude',
            topics: [
                { title: 'English Grammar for Entry Tests', type: 'Video', language: 'Urdu', url: 'https://www.youtube.com/results?search_query=english+grammar+entry+test+urdu', badge: '🎥 Grammar' },
                { title: 'Aptitude and IQ Practice', type: 'Practice', language: 'English', url: 'https://www.indiabix.com/', badge: '🧠 Aptitude' },
                { title: 'Vocabulary and Synonyms Guide', type: 'Read', language: 'Urdu/English', url: 'https://www.ilmkidunya.com/entry-test/english/', badge: '📘 IlmKiDunya' }
            ]
        }
    ],
    'special-education': [
        {
            subjectName: 'Special Learning and Visual Communication',
            topics: [
                { title: 'Autism Speaks Resource Library', type: 'Read', language: 'English', url: 'https://www.autismspeaks.org/autism-resources', badge: '🧩 Autism Speaks' },
                { title: 'Do2Learn Visual Supports', type: 'Practice', language: 'English', url: 'https://do2learn.com/', badge: '🖼️ Visual Learning' },
                { title: 'Understood.org Learning Guidance', type: 'Read', language: 'English', url: 'https://www.understood.org/', badge: '💙 Understood' }
            ]
        },
        {
            subjectName: 'Sensory Friendly Study Tools',
            topics: [
                { title: 'Visual Schedules and Support Tools', type: 'Practice', language: 'English', url: 'https://do2learn.com/picturecards/', badge: '🖼️ Visual' },
                { title: 'Autism Support Articles', type: 'Read', language: 'English', url: 'https://www.autismspeaks.org/signs-autism', badge: '🧩 Support' },
                { title: 'Calm Study Activities', type: 'Practice', language: 'English', url: 'https://www.understood.org/en/articles/what-are-sensory-strategies', badge: '💙 Calm Study' }
            ]
        }
    ],
    research: [
        {
            subjectName: 'Research Methods and Academic Writing',
            topics: [
                { title: 'MIT OpenCourseWare Research Methods', type: 'Video', language: 'English', url: 'https://ocw.mit.edu/', badge: '🔬 MIT OCW' },
                { title: 'Purdue OWL Academic Writing', type: 'Read', language: 'English', url: 'https://owl.purdue.edu/', badge: '✍️ Purdue OWL' },
                { title: 'Google Scholar Search Skills', type: 'Practice', language: 'English', url: 'https://scholar.google.com/', badge: '📚 Google Scholar' }
            ]
        },
        {
            subjectName: 'Literature Review and Citations',
            topics: [
                { title: 'Citation Style Guides', type: 'Read', language: 'English', url: 'https://www.bibme.org/citation-guide', badge: '📚 Citation' },
                { title: 'Research Paper Writing Basics', type: 'Video', language: 'English', url: 'https://www.youtube.com/results?search_query=research+paper+writing+basics', badge: '🎥 Writing' },
                { title: 'Reference Management Tips', type: 'Practice', language: 'English', url: 'https://www.zotero.org/support/', badge: '🗂️ Zotero' }
            ]
        }
    ],
    miscellaneous: [
        {
            subjectName: 'Career Growth and Productivity',
            topics: [
                { title: 'Google Digital Garage Free Courses', type: 'Video', language: 'English', url: 'https://learndigital.withgoogle.com/digitalgarage', badge: '🚀 Digital Garage' },
                { title: 'Notion Learning Center', type: 'Read', language: 'English', url: 'https://www.notion.so/help/guides', badge: '🗂️ Productivity' },
                { title: 'Pomofocus Study Timer', type: 'Practice', language: 'English', url: 'https://pomofocus.io/', badge: '⏱️ Focus Tool' },
                { title: 'Microsoft Learn — Digital Productivity', type: 'Read', language: 'English', url: 'https://support.microsoft.com/training', badge: '🧰 Microsoft' },
                { title: 'Google Workspace Learning Center', type: 'Read', language: 'English', url: 'https://workspace.google.com/learning-center/', badge: '📚 Google Workspace' }
            ]
        },
        {
            subjectName: 'Freelance and Digital Skills',
            topics: [
                { title: 'Freelancing Basics in Urdu', type: 'Video', language: 'Urdu', url: 'https://www.youtube.com/results?search_query=freelancing+urdu+course', badge: '🎥 Freelance' },
                { title: 'GitHub Skills', type: 'Practice', language: 'English', url: 'https://skills.github.com/', badge: '💻 GitHub' },
                { title: 'Digital Marketing Starter Guide', type: 'Read', language: 'English', url: 'https://learndigital.withgoogle.com/', badge: '🚀 Digital' },
                { title: 'Upwork Resource Center', type: 'Read', language: 'English', url: 'https://www.upwork.com/resources', badge: '💼 Upwork' },
                { title: 'Fiverr Learn and Seller Resources', type: 'Read', language: 'English', url: 'https://www.fiverr.com/resources', badge: '🧑‍💻 Fiverr' }
            ]
        },
        {"subjectName":"Web Development Starter Track","topics":[{"title":"MDN Learn Web Development","type":"Read","language":"English","url":"https://developer.mozilla.org/en-US/docs/Learn","badge":"📘 MDN"},{"title":"The Odin Project — Foundations","type":"Practice","language":"English","url":"https://www.theodinproject.com/paths/foundations/courses/foundations","badge":"🛠️ The Odin Project"},{"title":"freeCodeCamp Responsive Web Design","type":"Practice","language":"English","url":"https://www.freecodecamp.org/learn/2022/responsive-web-design/","badge":"💻 freeCodeCamp"},{"title":"CSS Flexbox Interactive Guide","type":"Practice","language":"English","url":"https://flexboxfroggy.com/","badge":"🐸 Flexbox Froggy"},{"title":"W3Schools HTML Tutorial","type":"Read","language":"English","url":"https://www.w3schools.com/html/","badge":"📗 W3Schools"}]},
        {"subjectName":"Programming Fundamentals","topics":[{"title":"CS50x Introduction to Computer Science","type":"Video","language":"English","url":"https://cs50.harvard.edu/x/","badge":"🎓 Harvard CS50"},{"title":"Python Official Tutorial","type":"Read","language":"English","url":"https://docs.python.org/3/tutorial/","badge":"🐍 Python"},{"title":"C++ Learn and Practice","type":"Read","language":"English","url":"https://www.learncpp.com/","badge":"💻 LearnCpp"},{"title":"Exercism Coding Practice","type":"Practice","language":"English","url":"https://exercism.org/tracks","badge":"🧩 Exercism"},{"title":"University of Helsinki Python MOOC","type":"Video","language":"English","url":"https://programming-24.mooc.fi/","badge":"🎓 Helsinki MOOC"}]},
        {"subjectName":"Data Analysis and Visualization","topics":[{"title":"Kaggle Learn Micro-Courses","type":"Practice","language":"English","url":"https://www.kaggle.com/learn","badge":"📊 Kaggle"},{"title":"Microsoft Learn — Power BI","type":"Video","language":"English","url":"https://learn.microsoft.com/en-us/training/powerplatform/power-bi/","badge":"📈 Microsoft Learn"},{"title":"SQLBolt Interactive SQL Lessons","type":"Practice","language":"English","url":"https://sqlbolt.com/","badge":"🗄️ SQLBolt"},{"title":"Google Colab Getting Started","type":"Practice","language":"English","url":"https://colab.research.google.com/","badge":"📓 Google Colab"},{"title":"Google Sheets Learning Center","type":"Read","language":"English","url":"https://support.google.com/a/users/answer/9282959","badge":"📊 Google Sheets"}]},
        {"subjectName":"Cybersecurity and Digital Safety","topics":[{"title":"Cisco Introduction to Cybersecurity","type":"Video","language":"English","url":"https://www.netacad.com/courses/introduction-to-cybersecurity","badge":"🛡️ Cisco"},{"title":"OWASP Top 10 Web Security Risks","type":"Read","language":"English","url":"https://owasp.org/www-project-top-ten/","badge":"🔐 OWASP"},{"title":"Google Safety Center","type":"Read","language":"English","url":"https://safety.google/","badge":"🔒 Google Safety"},{"title":"TryHackMe Pre Security Learning Path","type":"Practice","language":"English","url":"https://tryhackme.com/path/outline/presecurity","badge":"🧪 TryHackMe"},{"title":"CISA Secure Our World","type":"Read","language":"English","url":"https://www.cisa.gov/secure-our-world","badge":"🛡️ CISA"}]},
        {"subjectName":"Cloud Computing and DevOps Basics","topics":[{"title":"AWS Cloud Practitioner Essentials","type":"Video","language":"English","url":"https://skillbuilder.aws/learn","badge":"☁️ AWS Skill Builder"},{"title":"Microsoft Azure Fundamentals","type":"Read","language":"English","url":"https://learn.microsoft.com/en-us/training/azure/","badge":"☁️ Microsoft Azure"},{"title":"Docker Get Started Guide","type":"Practice","language":"English","url":"https://docs.docker.com/get-started/","badge":"🐳 Docker"},{"title":"GitHub Skills — Introduction to GitHub","type":"Practice","language":"English","url":"https://skills.github.com/","badge":"🐙 GitHub"},{"title":"Linux Journey — Learn Linux Basics","type":"Read","language":"English","url":"https://linuxjourney.com/","badge":"🐧 Linux Journey"}]},
        {"subjectName":"AI Literacy and Practical Tools","topics":[{"title":"Elements of AI — Free Course","type":"Video","language":"English","url":"https://www.elementsofai.com/","badge":"🤖 Elements of AI"},{"title":"Google Machine Learning Crash Course","type":"Practice","language":"English","url":"https://developers.google.com/machine-learning/crash-course","badge":"🧠 Google"},{"title":"Microsoft Learn — Generative AI","type":"Read","language":"English","url":"https://learn.microsoft.com/en-us/training/paths/introduction-generative-ai/","badge":"✨ Microsoft Learn"},{"title":"AI for Everyone — Course Overview","type":"Video","language":"English","url":"https://www.coursera.org/learn/ai-for-everyone","badge":"🎓 AI for Everyone"},{"title":"IBM SkillsBuild — Digital and AI Learning","type":"Practice","language":"English","url":"https://skillsbuild.org/","badge":"🤖 IBM SkillsBuild"}]}
    ]
};

const universityResourceEnrichment = {
    "Data Structures & Algorithms (DSA)": [
        {
            "title": "Princeton Algorithms — Course Materials",
            "type": "Video",
            "language": "English",
            "url": "https://algs4.cs.princeton.edu/home/",
            "badge": "🎓 Princeton"
        },
        {
            "title": "VisuAlgo Interactive Algorithm Visualizations",
            "type": "Practice",
            "language": "English",
            "url": "https://visualgo.net/en",
            "badge": "📊 VisuAlgo"
        }
    ],
    "Object Oriented Programming (OOP - C++/Java)": [
        {
            "title": "Oracle Java Tutorials",
            "type": "Read",
            "language": "English",
            "url": "https://docs.oracle.com/javase/tutorial/",
            "badge": "☕ Oracle"
        },
        {
            "title": "LearnCpp — Classes and Object-Oriented Programming",
            "type": "Read",
            "language": "English",
            "url": "https://www.learncpp.com/",
            "badge": "💻 LearnCpp"
        }
    ],
    "Database Systems (SQL & Design)": [
        {
            "title": "SQLBolt Interactive SQL Lessons",
            "type": "Practice",
            "language": "English",
            "url": "https://sqlbolt.com/",
            "badge": "🗄️ SQLBolt"
        },
        {
            "title": "PostgreSQL Exercises",
            "type": "Practice",
            "language": "English",
            "url": "https://pgexercises.com/",
            "badge": "🐘 PostgreSQL"
        }
    ],
    "Operating Systems": [
        {
            "title": "Operating Systems: Three Easy Pieces",
            "type": "Read",
            "language": "English",
            "url": "https://pages.cs.wisc.edu/~remzi/OSTEP/",
            "badge": "📘 OSTEP"
        },
        {
            "title": "MIT Operating System Engineering (6.S081)",
            "type": "Video",
            "language": "English",
            "url": "https://pdos.csail.mit.edu/6.828/2024/",
            "badge": "🎓 MIT"
        }
    ],
    "Web Development (Full Stack)": [
        {
            "title": "The Odin Project — Full Stack Curriculum",
            "type": "Practice",
            "language": "English",
            "url": "https://www.theodinproject.com/paths/full-stack-javascript",
            "badge": "🛠️ The Odin Project"
        },
        {
            "title": "MDN JavaScript Guide",
            "type": "Read",
            "language": "English",
            "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
            "badge": "📘 MDN"
        }
    ],
    "Computer Networks": [
        {
            "title": "Cloudflare Learning — Networking",
            "type": "Read",
            "language": "English",
            "url": "https://www.cloudflare.com/learning/network-layer/what-is-a-computer-network/",
            "badge": "🌐 Cloudflare"
        },
        {
            "title": "Cisco Networking Basics",
            "type": "Video",
            "language": "English",
            "url": "https://www.netacad.com/courses/networking-basics",
            "badge": "🔌 Cisco"
        }
    ],
    "Software Engineering": [
        {
            "title": "Google Engineering Practices",
            "type": "Read",
            "language": "English",
            "url": "https://google.github.io/eng-practices/",
            "badge": "🧰 Google"
        },
        {
            "title": "GitHub Skills — Code Review",
            "type": "Practice",
            "language": "English",
            "url": "https://skills.github.com/",
            "badge": "🐙 GitHub"
        }
    ],
    "Artificial Intelligence & Machine Learning": [
        {
            "title": "Google Machine Learning Crash Course",
            "type": "Practice",
            "language": "English",
            "url": "https://developers.google.com/machine-learning/crash-course",
            "badge": "🧠 Google"
        },
        {
            "title": "fast.ai Practical Deep Learning",
            "type": "Video",
            "language": "English",
            "url": "https://course.fast.ai/",
            "badge": "🤖 fast.ai"
        }
    ],
    "Cyber Security": [
        {
            "title": "OWASP Top 10",
            "type": "Read",
            "language": "English",
            "url": "https://owasp.org/www-project-top-ten/",
            "badge": "🔐 OWASP"
        },
        {
            "title": "Cisco Introduction to Cybersecurity",
            "type": "Video",
            "language": "English",
            "url": "https://www.netacad.com/courses/introduction-to-cybersecurity",
            "badge": "🛡️ Cisco"
        }
    ],
    "Calculus & Linear Algebra (University Math)": [
        {
            "title": "MIT OpenCourseWare — Linear Algebra",
            "type": "Video",
            "language": "English",
            "url": "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
            "badge": "🎓 MIT"
        },
        {
            "title": "Paul's Online Math Notes",
            "type": "Read",
            "language": "English",
            "url": "https://tutorial.math.lamar.edu/",
            "badge": "📐 Math Notes"
        }
    ],
    "Business Administration / MBA": [
        {
            "title": "OpenStax Principles of Management",
            "type": "Read",
            "language": "English",
            "url": "https://openstax.org/details/books/principles-management",
            "badge": "📚 OpenStax"
        },
        {
            "title": "MIT OpenCourseWare — Management",
            "type": "Video",
            "language": "English",
            "url": "https://ocw.mit.edu/search/?d=Sloan+School+of+Management",
            "badge": "🎓 MIT"
        }
    ],
    "Electronics & Electrical Engineering": [
        {
            "title": "All About Circuits — Textbook",
            "type": "Read",
            "language": "English",
            "url": "https://www.allaboutcircuits.com/textbook/",
            "badge": "⚡ All About Circuits"
        },
        {
            "title": "MIT OpenCourseWare — Circuits and Electronics",
            "type": "Video",
            "language": "English",
            "url": "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/",
            "badge": "🎓 MIT"
        }
    ],
    "Discrete Mathematics": [
        {
            "title": "MIT Mathematics for Computer Science",
            "type": "Read",
            "language": "English",
            "url": "https://courses.csail.mit.edu/6.042/spring18/mcs.pdf",
            "badge": "📘 MIT"
        },
        {
            "title": "Open Logic Project",
            "type": "Read",
            "language": "English",
            "url": "https://openlogicproject.org/",
            "badge": "🧩 Open Logic"
        }
    ],
    "Mechanical & Civil Engineering Foundations": [
        {
            "title": "Engineering LibreTexts",
            "type": "Read",
            "language": "English",
            "url": "https://eng.libretexts.org/",
            "badge": "📚 LibreTexts"
        },
        {
            "title": "MIT OpenCourseWare — Engineering",
            "type": "Video",
            "language": "English",
            "url": "https://ocw.mit.edu/search/?d=Mechanical+Engineering",
            "badge": "🎓 MIT"
        }
    ],
    "Medical & Allied Health Foundations": [
        {
            "title": "OpenStax Anatomy and Physiology",
            "type": "Read",
            "language": "English",
            "url": "https://openstax.org/details/books/anatomy-and-physiology-2e",
            "badge": "🩺 OpenStax"
        },
        {
            "title": "MedlinePlus — Medical Encyclopedia",
            "type": "Read",
            "language": "English",
            "url": "https://medlineplus.gov/encyclopedia.html",
            "badge": "🏥 MedlinePlus"
        }
    ],
    "Law & Legal Research (Pakistan)": [
        {
            "title": "Pakistan Code — Federal Laws",
            "type": "Read",
            "language": "English",
            "url": "https://pakistancode.gov.pk/",
            "badge": "⚖️ Pakistan Code"
        },
        {
            "title": "Supreme Court of Pakistan — Judgments and Resources",
            "type": "Read",
            "language": "English",
            "url": "https://www.supremecourt.gov.pk/",
            "badge": "🏛️ Supreme Court"
        }
    ],
    "Arts, Humanities & Social Sciences": [
        {
            "title": "OpenStax Introduction to Sociology",
            "type": "Read",
            "language": "English",
            "url": "https://openstax.org/details/books/introduction-sociology-3e",
            "badge": "📚 OpenStax"
        },
        {
            "title": "Stanford Encyclopedia of Philosophy",
            "type": "Read",
            "language": "English",
            "url": "https://plato.stanford.edu/",
            "badge": "🧠 Stanford"
        }
    ],
    "General University Study & Developer Resources": [
        {
            "title": "Zotero — Research and Reference Management",
            "type": "Practice",
            "language": "English",
            "url": "https://www.zotero.org/support/",
            "badge": "🗂️ Zotero"
        },
        {
            "title": "Purdue OWL — Academic Writing",
            "type": "Read",
            "language": "English",
            "url": "https://owl.purdue.edu/",
            "badge": "✍️ Purdue OWL"
        }
    ]
};

const uiLabels = {
    english: {
        logoTagline: 'Open Learning Hub for Pakistani Students',
        sidebarTitle: 'Categories',
        heroBadge: 'Trusted Education Resource Network',
        heroHeadline: 'EduCore Open Learning Hub',
        heroSubheadline: 'Choose your class or goal and find useful free material in minutes.',
        heroMissionQuick: 'Choose a learning stage, open a subject, and start learning.',
        heroNoteFree: 'Always free',
        heroNoteCurated: 'Curated by level',
        heroNoteFast: 'Fast discovery flow',
        missionLabel: 'Our Mission',
        missionTitle: 'One platform for free, structured, and trustworthy education.',
        missionText: 'EduCore follows a Watch, Read, Practice cycle so every learner can quickly find level-appropriate material.',
        missionCta: 'Read Full Vision',
        featuredHeading: 'Who is this for?',
        featuredSubheading: 'Matric, FSc / ICS, entry tests, university and more. Choose your stage to begin.',
        materialsShortcutLabel: 'Materials Library',
        desktopBookmarksLabel: 'Bookmarks',
        subjectsHeading: 'Subjects and Resources',
        subjectsSubheading: 'Open any subject card to explore videos, readings, and practice links.',
        showFeaturedLabel: 'Show Featured',
        searchPlaceholder: 'Search subjects, topics, or learning paths...',
        heroSearchPlaceholder: 'Try: physics, python, mdcat, accounting',
        startExploring: 'Start Exploring',
        clearFilters: 'Clear Filters',
        filterLanguageAll: 'Language: All',
        filterTypeAll: 'Type: All',
        filterTypeRead: 'Reading',
        filterLevelAll: 'Level: All',
        noResultsTitle: 'No resources matched your filters',
        noResultsText: 'Try Clear Filters or switch category to discover more material.',
        noBookmarksTitle: 'No bookmarked resources yet',
        noBookmarksText: 'Save resources using the heart icon inside topic details.',
        cardDescription: 'Curated resources with direct links and practical learning support.',
        openTopics: 'Open Topics',
        openResource: 'Open Resource',
        verifiedFree: 'External source',
        recommendedLevel: 'Recommended level',
        recommendedResources: 'Recommended Related Resources',
        bookmarkAdded: 'Saved to bookmarks',
        bookmarkRemoved: 'Removed from bookmarks',
        kpiSubjectsLabel: 'Subjects',
        kpiResourcesLabel: 'Unique Resource Links',
        kpiLanguageLabel: 'Urdu + English',
        breadcrumbHome: 'Home',
        breadcrumbAllTracks: 'All Tracks',
        breadcrumbSubjects: 'Subjects'
    },
    bilingual: {
        logoTagline: 'Open Learning Hub for Pakistani Students / پاکستانی طلبہ کے لیے',
        sidebarTitle: 'Categories / زمروں',
        heroBadge: 'Trusted Education Resource Network / معتبر تعلیمی نیٹ ورک',
        heroHeadline: 'EduCore Open Learning Hub / اوپن لرننگ حب',
        heroSubheadline: 'Choose your class or goal and find useful free material in minutes / اپنی کلاس یا مقصد منتخب کریں۔',
        heroMissionQuick: 'Taleem bunyadi haq hai. Hum best free resources ko ek clear system mein organize karte hain.',
        heroNoteFree: 'Always free / ہمیشہ مفت',
        heroNoteCurated: 'Curated by level / لیول کے مطابق',
        heroNoteFast: 'Fast discovery flow / تیز رسائی',
        missionLabel: 'Our Mission / ہمارا مقصد',
        missionTitle: 'One platform for free, structured, and trustworthy education / ایک منظم اور قابل اعتماد پلیٹ فارم',
        missionText: 'Watch, Read, Practice cycle se student ko asani se relevant material milta hai / طالب علم کو آسان رسائی ملتی ہے۔',
        missionCta: 'Read Full Vision / مکمل وژن',
        featuredHeading: 'Who is this for? / یہ کس کے لیے ہے؟',
        featuredSubheading: 'Start from your level and jump to trusted resources / اپنے لیول سے آغاز کریں',
        materialsShortcutLabel: 'Materials Library / مواد لائبریری',
        desktopBookmarksLabel: 'Bookmarks / محفوظ',
        subjectsHeading: 'Subjects and Resources / مضامین اور وسائل',
        subjectsSubheading: 'Open a subject to explore videos, readings, and practice / موضوع کھولیں',
        showFeaturedLabel: 'Show Featured / نمایاں دکھائیں',
        searchPlaceholder: 'Search subjects, topics, or learning paths / تلاش کریں',
        heroSearchPlaceholder: 'Try: physics, python, mdcat / مثال',
        startExploring: 'Start Exploring / آغاز کریں',
        clearFilters: 'Clear Filters / فلٹر صاف کریں',
        filterLanguageAll: 'Language: All / زبان: سب',
        filterTypeAll: 'Type: All / قسم: سب',
        filterTypeRead: 'Reading / مطالعہ',
        filterLevelAll: 'Level: All / سطح: سب',
        noResultsTitle: 'No resources matched your filters / وسائل نہیں ملے',
        noResultsText: 'Try Clear Filters or switch category / فلٹر صاف کریں یا زمرہ بدلیں',
        noBookmarksTitle: 'No bookmarked resources yet / ابھی کوئی بک مارک نہیں',
        noBookmarksText: 'Use the heart icon inside topic details / دل کے آئیکن سے محفوظ کریں',
        cardDescription: 'Curated resources with direct links / منتخب وسائل',
        openTopics: 'Open Topics / موضوعات کھولیں',
        openResource: 'Open Resource / وسیلہ کھولیں',
        verifiedFree: 'External source / بیرونی ذریعہ',
        recommendedLevel: 'Recommended level / تجویز کردہ سطح',
        recommendedResources: 'Recommended Related Resources / متعلقہ وسائل',
        bookmarkAdded: 'Saved to bookmarks / محفوظ ہوگیا',
        bookmarkRemoved: 'Removed from bookmarks / ہٹا دیا گیا',
        kpiSubjectsLabel: 'Subjects / مضامین',
        kpiResourcesLabel: 'Unique Resource Links / منفرد لنکس',
        kpiLanguageLabel: 'Urdu + English / اردو + انگریزی',
        breadcrumbHome: 'Home / ہوم',
        breadcrumbAllTracks: 'All Tracks / تمام ٹریکس',
        breadcrumbSubjects: 'Subjects / مضامین'
    }
};

function mergeTopicLists(existingTopics = [], incomingTopics = []) {
    const merged = [...existingTopics];
    const seen = new Set(existingTopics.map(topic => `${topic.title || topic.name || ''}::${topic.url || ''}`));

    incomingTopics.forEach(topic => {
        const key = `${topic.title || topic.name || ''}::${topic.url || ''}`;
        if (!seen.has(key)) {
            seen.add(key);
            merged.push(topic);
        }
    });

    return merged;
}

function normalizeLearningData(data) {
    if (!data || !Array.isArray(data.categories)) {
        return data;
    }

    return {
        ...data,
        categories: data.categories.map(category => ({
            ...category,
            title: category.title || category.name || category.id,
            name: category.name || category.title || category.id,
            subjects: Array.isArray(category.subjects)
                ? category.subjects.map(subject => ({
                    ...subject,
                    topics: Array.isArray(subject.topics)
                        ? subject.topics.map(topic => ({
                            ...topic,
                            title: topic.title || topic.name || '',
                            type: topic.type || 'Read',
                            language: topic.language || 'English',
                            url: topic.url || ''
                        }))
                        : []
                }))
                : []
        }))
    };
}

function mergeSupplementalData(supplementalData) {
    if (!supplementalData || !Array.isArray(supplementalData.categories) || !Array.isArray(allData.categories)) {
        return;
    }

    supplementalData.categories.forEach(incomingCategory => {
        const targetCategory = allData.categories.find(category => category.id === incomingCategory.id);

        if (!targetCategory) {
            allData.categories.push(incomingCategory);
            return;
        }

        (incomingCategory.subjects || []).forEach(incomingSubject => {
            const existingSubject = targetCategory.subjects.find(subject => subject.subjectName === incomingSubject.subjectName);

            if (!existingSubject) {
                targetCategory.subjects.push(incomingSubject);
                return;
            }

            existingSubject.topics = mergeTopicLists(existingSubject.topics, incomingSubject.topics || []);
        });
    });
}

const stickyHeader = document.querySelector('.sticky-header');
const categoryNav = document.getElementById('categoryNav');
const subjectsContainer = document.getElementById('subjectsContainer');
const searchInput = document.getElementById('searchInput');
const heroSearchInput = document.getElementById('heroSearchInput');
const topicModal = document.getElementById('topicModal');
const modalTitle = document.getElementById('modalTitle');
const modalTopics = document.getElementById('modalTopics');
const closeModal = document.getElementById('closeModal');
const noResults = document.getElementById('noResults');
const featuredSection = document.getElementById('featuredSection');
const themeToggle = document.getElementById('themeToggle');
const languageToggle = document.getElementById('languageToggle');
const hamburgerMenu = document.getElementById('hamburgerMenu');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const sidebarNav = document.getElementById('sidebarNav');
const getStartedBtn = document.getElementById('getStartedBtn');
const desktopBookmarksBtn = document.getElementById('desktopBookmarksBtn');
const showFeaturedBtn = document.getElementById('showFeaturedBtn');
const subjectCount = document.getElementById('subjectCount');
const resourceCount = document.getElementById('resourceCount');
const languageFilter = document.getElementById('languageFilter');
const typeFilter = document.getElementById('typeFilter');
const levelFilter = document.getElementById('levelFilter');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');
const breadcrumb = document.getElementById('breadcrumb');
let defaultNoResultsTitle = noResults.querySelector('.no-results-title').textContent;
let defaultNoResultsText = noResults.querySelector('.no-results-text').textContent;

document.addEventListener('DOMContentLoaded', async () => {
    initializeTheme();
    initializeLanguageMode();
    setHeaderOffset();
    loadBookmarks();
    await loadData();

    if (!allData.categories || allData.categories.length === 0) {
        return;
    }

    updateStats();
    restoreDiscoveryStateFromUrl();
    const hasSharedDiscoveryState = new URLSearchParams(window.location.search).has('cat') || Boolean(searchInput.value.trim());
    if (hasSharedDiscoveryState) hideFeaturedSection();
    else showFeaturedSection();
    renderCategories();
    renderFeaturedCategories();
    setupEventListeners();
    setActiveCategory(activeCategory || allData.categories[0].id, false);
    renderSubjects();
});

function setHeaderOffset() {
    if (!stickyHeader) {
        return;
    }

    const computedPosition = getComputedStyle(stickyHeader).position;
    const headerHeight = Math.ceil(stickyHeader.getBoundingClientRect().height);
    const offset = computedPosition === 'sticky' ? headerHeight + 16 : 36;
    document.documentElement.style.setProperty('--header-offset', `${offset}px`);
}

function getHeaderOffset() {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--header-offset');
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : 120;
}

function setBodyLocked(locked) {
    document.body.classList.toggle('body-locked', locked);
}

function initializeTheme() {
    const htmlElement = document.documentElement;

    if (currentTheme === 'dark') {
        htmlElement.setAttribute('data-theme', 'dark');
        if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        htmlElement.removeAttribute('data-theme');
        if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

function initializeLanguageMode() {
    applyLanguageMode();
    applyLocalizedText();
}

function toggleLanguageMode() {
    languageMode = languageMode === 'bilingual' ? 'english' : 'bilingual';
    writeAppSetting('ui-language', languageMode);
    applyLanguageMode();
    applyLocalizedText();
    renderCategories();
    renderFeaturedCategories();
    updateStats();
    updateBreadcrumb();
    renderSubjects();
}

function applyLanguageMode() {
    document.body.setAttribute('data-language-mode', languageMode);
    if (!languageToggle) {
        return;
    }

    if (languageMode === 'bilingual') {
        languageToggle.innerHTML = '<i class="fas fa-language"></i>';
        languageToggle.title = 'Switch to English-only labels';
    } else {
        languageToggle.innerHTML = '<i class="fas fa-font"></i>';
        languageToggle.title = 'Switch to bilingual labels';
    }
}

function getUiText(key) {
    const bundle = uiLabels[languageMode] || uiLabels.english;
    return bundle[key] || uiLabels.english[key] || key;
}

function setElementText(id, text) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = text;
    }
}

function applyLocalizedText() {
    setElementText('logoTagline', getUiText('logoTagline'));
    setElementText('sidebarTitle', `📂 ${getUiText('sidebarTitle')}`);
    setElementText('heroBadge', getUiText('heroBadge'));
    setElementText('heroHeadline', getUiText('heroHeadline'));
    setElementText('heroSubheadline', getUiText('heroSubheadline'));
    setElementText('heroMissionQuick', getUiText('heroMissionQuick'));
    setElementText('heroNoteFree', getUiText('heroNoteFree'));
    setElementText('heroNoteCurated', getUiText('heroNoteCurated'));
    setElementText('heroNoteFast', getUiText('heroNoteFast'));
    setElementText('missionLabel', getUiText('missionLabel'));
    setElementText('missionTitle', getUiText('missionTitle'));
    setElementText('missionText', getUiText('missionText'));
    setElementText('missionCta', getUiText('missionCta'));
    setElementText('featuredHeading', getUiText('featuredHeading'));
    setElementText('featuredSubheading', getUiText('featuredSubheading'));
    setElementText('materialsShortcutLabel', getUiText('materialsShortcutLabel'));
    setElementText('desktopBookmarksLabel', getUiText('desktopBookmarksLabel'));
    setElementText('subjectsHeading', getUiText('subjectsHeading'));
    setElementText('subjectsSubheading', getUiText('subjectsSubheading'));
    setElementText('showFeaturedLabel', getUiText('showFeaturedLabel'));

    if (searchInput) {
        searchInput.placeholder = getUiText('searchPlaceholder');
    }
    if (heroSearchInput) {
        heroSearchInput.placeholder = getUiText('heroSearchPlaceholder');
    }
    if (getStartedBtn) {
        getStartedBtn.textContent = getUiText('startExploring');
    }
    if (clearFiltersBtn) {
        clearFiltersBtn.innerHTML = `<i class="fas fa-filter-circle-xmark"></i> ${getUiText('clearFilters')}`;
    }

    if (languageFilter && languageFilter.options.length >= 4) {
        languageFilter.options[0].text = getUiText('filterLanguageAll');
    }

    if (typeFilter && typeFilter.options.length >= 4) {
        typeFilter.options[0].text = getUiText('filterTypeAll');
        typeFilter.options[2].text = getUiText('filterTypeRead');
    }

    if (levelFilter && levelFilter.options.length >= 4) {
        levelFilter.options[0].text = getUiText('filterLevelAll');
    }

    defaultNoResultsTitle = getUiText('noResultsTitle');
    defaultNoResultsText = getUiText('noResultsText');
}

function mergeCuratedAdditions() {
    if (!allData.categories || !Array.isArray(allData.categories)) {
        return;
    }

    allData.categories.forEach(category => {
        const additions = [...(curatedAdditions[category.id] || [])];
        if (category.id === 'university') {
            additions.push(...(curatedAdditions.research || []));
        }
        if (category.id === 'skills-it') {
            additions.push(...(curatedAdditions.miscellaneous || []));
        }
        additions.forEach(subject => {
            const alreadyExists = category.subjects.some(existing => existing.subjectName === subject.subjectName);
            if (!alreadyExists) {
                category.subjects.push(subject);
            }
        });
    });

    const university = allData.categories.find(category => category.id === 'university');
    if (university) {
        Object.entries(universityResourceEnrichment).forEach(([subjectName, topics]) => {
            const subject = university.subjects.find(item => item.subjectName === subjectName);
            if (subject) subject.topics = mergeTopicLists(subject.topics || [], topics);
        });
    }
}

function toggleTheme() {
    const htmlElement = document.documentElement;
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    writeAppSetting('theme', currentTheme);

    if (currentTheme === 'dark') {
        htmlElement.setAttribute('data-theme', 'dark');
        if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        htmlElement.removeAttribute('data-theme');
        if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

function loadBookmarks() {
    try {
        const stored = localStorage.getItem('educore_v1_bookmarks') ?? localStorage.getItem('educore-bookmarks');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
                bookmarks = new Set(parsed);
                localStorage.setItem('educore_v1_bookmarks', JSON.stringify(parsed));
            }
        }
    } catch (error) {
        console.warn('Saved bookmarks could not be restored:', error);
        bookmarks = new Set();
    }
}

function saveBookmarks() {
    try { localStorage.setItem('educore_v1_bookmarks', JSON.stringify(Array.from(bookmarks))); } catch {}
}

function getTopicId(categoryId, subjectName, topicTitle) {
    const raw = `${categoryId}::${subjectName}::${topicTitle}`
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9:-]/g, '');
    return encodeURIComponent(raw);
}

function normalizeLanguage(languageValue = '') {
    const normalized = languageValue.toLowerCase();
    if (normalized.includes('urdu')) {
        return normalized.includes('english') || normalized.includes('/') ? 'mixed' : 'urdu';
    }
    if (normalized.includes('english')) {
        return normalized.includes('/') ? 'mixed' : 'english';
    }
    return 'mixed';
}

function inferLevel(categoryId, subjectName = '', topicTitle = '', explicitLevel = '') {
    if (['beginner', 'intermediate', 'advanced'].includes(String(explicitLevel).toLowerCase())) return String(explicitLevel).toLowerCase();
    const merged = `${categoryId} ${subjectName} ${topicTitle}`.toLowerCase();

    if (categoryId === 'school' || categoryId === 'primary-middle' || categoryId === 'skills-it' || merged.includes('class 9') || merged.includes('class 10') || merged.includes('beginner')) {
        return 'beginner';
    }
    if (categoryId === 'college' || categoryId === 'entry-test' || categoryId === 'entry-tests' || merged.includes('fsc') || merged.includes('ics') || merged.includes('intermediate')) {
        return 'intermediate';
    }
    if (categoryId === 'university' || categoryId === 'research' || merged.includes('advanced') || merged.includes('system design')) {
        return 'advanced';
    }

    return 'intermediate';
}

function inferDuration(type = '') {
    const normalized = normalizeType(type);
    if (normalized === 'video') {
        return '30-90 min';
    }
    if (normalized === 'read') {
        return '10-25 min read';
    }
    if (normalized === 'practice') {
        return '20-45 min practice';
    }
    return 'Flexible';
}

function getSourceFromUrl(url = '') {
    try {
        const host = new URL(url).hostname.replace('www.', '');
        if (host.includes('youtube')) return 'YouTube';
        if (host.includes('khanacademy')) return 'Khan Academy';
        if (host.includes('sabaq')) return 'Sabaq.pk';
        if (host.includes('ilmkidunya')) return 'IlmKiDunya';
        if (host.includes('phet')) return 'PhET Labs';
        return host;
    } catch {
        return 'External Resource';
    }
}

function toggleBookmark(topicId) {
    let isAdded = false;
    if (bookmarks.has(topicId)) {
        bookmarks.delete(topicId);
    } else {
        bookmarks.add(topicId);
        isAdded = true;
    }

    saveBookmarks();
    renderCategories();

    document.querySelectorAll(`.bookmark-btn[data-topic-id="${topicId}"]`).forEach(btn => {
        const marked = bookmarks.has(topicId);
        btn.classList.toggle('bookmarked', marked);
        btn.innerHTML = marked ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
        btn.setAttribute('aria-label', marked ? 'Remove bookmark' : 'Save bookmark');
    });

    showToast(isAdded ? getUiText('bookmarkAdded') : getUiText('bookmarkRemoved'));
}

function showToast(message) {
    let toast = document.getElementById('appToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'appToast';
        toast.className = 'app-toast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add('active');
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => {
        toast.classList.remove('active');
    }, 1800);
}

async function loadData() {
    try {
        const response = await fetch(new URL('data.json', window.location.href));
        if (!response.ok) {
            throw new Error('Failed to load data');
        }
        allData = normalizeLearningData(await response.json());
        mergeCuratedAdditions();

        try {
            const supplementalResponse = await fetch(new URL('subjects.json', window.location.href), { cache: 'no-store' });
            if (supplementalResponse.ok) {
                const supplementalData = normalizeLearningData(await supplementalResponse.json());
                mergeSupplementalData(supplementalData);
            }
        } catch (supplementalError) {
            console.warn('Supplemental subject data could not be loaded:', supplementalError);
        }
    } catch (error) {
        console.error('Error loading resources:', error);
        subjectsContainer.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon"><i class="fas fa-triangle-exclamation"></i></div>
                <h3 class="no-results-title">Unable to load EduCore data</h3>
                <p class="no-results-text">Please refresh the page or check your internet connection.</p>
            </div>
        `;
    } finally {
        subjectsContainer.setAttribute('aria-busy', 'false');
    }
}

function updateStats() {
    if (!allData.categories) {
        return;
    }

    const subjects = allData.categories.reduce((sum, category) => sum + category.subjects.length, 0);
    const resourceUrls = new Set();
    allData.categories.forEach(category => {
        category.subjects.forEach(subject => {
            subject.topics.forEach(topic => {
                const url = String(topic.url || '').trim();
                if (url) resourceUrls.add(url);
            });
        });
    });
    const resources = resourceUrls.size;
    if (resourceCount) resourceCount.setAttribute('aria-label', `${resources} unique resource links across all learning tracks`);

    subjectCount.textContent = String(subjects);
    resourceCount.textContent = String(resources);

    const kpis = document.querySelectorAll('.header-kpis span');
    if (kpis.length >= 2) {
        kpis[0].innerHTML = `<i class="fas fa-graduation-cap"></i> ${subjects} ${getUiText('kpiSubjectsLabel')}`;
        kpis[1].innerHTML = `<i class="fas fa-link"></i> ${resources} ${getUiText('kpiResourcesLabel')}`;
    }

    const languageKpi = document.getElementById('kpiLanguageLabel');
    if (languageKpi) {
        languageKpi.innerHTML = `<i class="fas fa-language"></i> ${getUiText('kpiLanguageLabel')}`;
    }
}

function cleanCategoryTitle(title) {
    return (title || '').replace(/^\p{Extended_Pictographic}\s*/u, '').trim();
}

function getCategoryDisplayTitle(category) {
    const base = cleanCategoryTitle(category.title || category.name);

    if (languageMode === 'english') {
        return base;
    }

    const translations = {
        school: 'School / سکول',
        college: 'College / کالج',
        university: 'University / یونیورسٹی',
        'entry-test': 'Entry Tests / انٹری ٹیسٹس',
        'special-education': 'Special Learning / اسپیشل لرننگ',
        'skills-it': 'IT Skills / ڈیجیٹل مہارتیں'
    };

    return translations[category.id] || base;
}

function updateBreadcrumb() {
    if (!breadcrumb) {
        return;
    }

    if (!activeCategory) {
        breadcrumb.textContent = `${getUiText('breadcrumbHome')} / ${getUiText('breadcrumbAllTracks')}`;
        return;
    }

    const category = allData.categories.find(item => item.id === activeCategory);
    const categoryTitle = category ? cleanCategoryTitle(category.title || category.name) : 'All Tracks';
    breadcrumb.textContent = `${getUiText('breadcrumbHome')} / ${categoryTitle} / ${getUiText('breadcrumbSubjects')}`;
}

function renderFeaturedCategories() {
    if (!allData.categories) {
        return;
    }

    const categoryIcons = {
        school: '🎒',
        college: '🏫',
        university: '🎓',
        'entry-test': '📝',
        'entry-tests': '📝',
        'autism-special': '🧠',
        'special-education': '🧠',
        research: '🔬',
        miscellaneous: '📌',
        'skills-it': '💻'
    };

    const categoryColors = {
        school: 'school',
        college: 'college',
        university: 'university',
        'entry-test': 'entry',
        'entry-tests': 'entry',
        'autism-special': 'autism',
        'special-education': 'autism',
        research: 'research',
        miscellaneous: 'misc',
        'skills-it': 'skills'
    };

    const categoriesToRender = showAllTracks ? allData.categories : allData.categories.slice(0, 4);
    featuredSection.innerHTML = categoriesToRender.map(category => {
        const icon = categoryIcons[category.id] || '📚';
        const color = categoryColors[category.id] || 'misc';
        const topicCount = category.subjects.reduce((sum, subject) => sum + subject.topics.length, 0);
        const categoryTitle = category.title || category.name || '';
        const level = inferLevel(category.id, categoryTitle, categoryTitle);
        const levelLabel = level.charAt(0).toUpperCase() + level.slice(1);

        return `
            <article class="category-card ${color}" data-category="${category.id}" role="button" tabindex="0" aria-label="Open ${cleanCategoryTitle(categoryTitle)} resources">
                <div class="category-icon">${icon}</div>
                <h3 class="category-title">${getCategoryDisplayTitle(category)}</h3>
                <p class="category-count">${topicCount} resources across ${category.subjects.length} subjects</p>
                <p class="category-description">${getUiText('recommendedLevel')}: ${levelLabel}</p>
            </article>
        `;
    }).join('') + (allData.categories.length > 4
        ? `<button class="more-tracks-toggle" id="moreTracksToggle" type="button" aria-expanded="${showAllTracks}">${showAllTracks ? 'Show fewer tracks' : `More learning tracks (+${allData.categories.length - 4})`}</button>`
        : '');

    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => {
            const categoryId = card.dataset.category;
            setActiveCategory(categoryId, true);
            renderSubjects();
            scrollToContent();
            closeSidebar();
        });

        card.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                card.click();
            }
        });
    });

    const moreTracksToggle = document.getElementById('moreTracksToggle');
    if (moreTracksToggle) {
        moreTracksToggle.addEventListener('click', () => {
            showAllTracks = !showAllTracks;
            renderFeaturedCategories();
        });
    }
}

function renderCategories() {
    if (!allData.categories) {
        return;
    }

    const categoryIcons = {
        school: '<i class="fas fa-backpack"></i>',
        college: '<i class="fas fa-school"></i>',
        university: '<i class="fas fa-graduation-cap"></i>',
        'entry-test': '<i class="fas fa-pen"></i>',
        'entry-tests': '<i class="fas fa-pen"></i>',
        'autism-special': '<i class="fas fa-heart"></i>',
        'special-education': '<i class="fas fa-heart"></i>',
        'skills-it': '<i class="fas fa-laptop-code"></i>',
        research: '<i class="fas fa-flask"></i>',
        miscellaneous: '<i class="fas fa-folder"></i>'
    };

    categoryNav.innerHTML = allData.categories.map(category => {
        const icon = categoryIcons[category.id] || '<i class="fas fa-folder"></i>';
        return `
            <button class="category-tab ${activeCategory === category.id ? 'active' : ''}" data-category="${category.id}" role="tab" aria-selected="${activeCategory === category.id}">
                ${icon}
                <span>${getCategoryDisplayTitle(category)}</span>
            </button>
        `;
    }).join('');

    categoryNav.innerHTML += `
        <a class="category-tab nav-link" href="materials-library.html">
            <i class="fas fa-layer-group"></i>
            <span>${getUiText('materialsShortcutLabel')}</span>
        </a>
    `;

    sidebarNav.innerHTML = allData.categories.map(category => {
        const icon = categoryIcons[category.id] || '<i class="fas fa-folder"></i>';
        return `
            <button class="category-tab ${activeCategory === category.id ? 'active' : ''}" data-category="${category.id}">
                ${icon}
                <span>${getCategoryDisplayTitle(category)}</span>
            </button>
        `;
    }).join('');

    sidebarNav.innerHTML += `
        <a class="category-tab nav-link" href="materials-library.html">
            <i class="fas fa-layer-group"></i>
            <span>${getUiText('materialsShortcutLabel')}</span>
        </a>
    `;

    const desktopBookmarksMarkup = `
        <button id="desktopBookmarksTab" class="category-tab" type="button">
            <i class="fas fa-heart"></i>
            <span>${getUiText('desktopBookmarksLabel')} (${bookmarks.size})</span>
        </button>
    `;

    const sidebarBookmarksMarkup = `
        <button id="sidebarBookmarksTab" class="category-tab" type="button">
            <i class="fas fa-heart"></i>
            <span>${getUiText('desktopBookmarksLabel')} (${bookmarks.size})</span>
        </button>
    `;

    categoryNav.insertAdjacentHTML('beforeend', desktopBookmarksMarkup);
    sidebarNav.insertAdjacentHTML('beforeend', sidebarBookmarksMarkup);

    categoryNav.querySelectorAll('.category-tab[data-category]').forEach(tab => {
        tab.addEventListener('click', () => {
            setActiveCategory(tab.dataset.category, true);
            renderSubjects();
        });
    });

    sidebarNav.querySelectorAll('.category-tab[data-category]').forEach(tab => {
        tab.addEventListener('click', () => {
            setActiveCategory(tab.dataset.category, true);
            renderSubjects();
            closeSidebar();
        });
    });

    const desktopBookmarksTab = document.getElementById('desktopBookmarksTab');
    if (desktopBookmarksTab) {
        desktopBookmarksTab.addEventListener('click', () => {
            hideFeaturedSection();
            showBookmarks();
        });
    }

    const sidebarBookmarksTab = document.getElementById('sidebarBookmarksTab');
    if (sidebarBookmarksTab) {
        sidebarBookmarksTab.addEventListener('click', () => {
            hideFeaturedSection();
            showBookmarks();
            closeSidebar();
        });
    }
}

function hideFeaturedSection() {
    featuredSection.classList.add('hidden');
    isFirstLoad = false;
}

function showFeaturedSection() {
    featuredSection.classList.remove('hidden');
}

function setActiveCategory(categoryId, hideFeatured = true) {
    activeCategory = categoryId;

    if (hideFeatured) {
        hideFeaturedSection();
        syncDiscoveryUrl(true);
    }

    renderCategories();
    updateBreadcrumb();
}

function restoreDiscoveryStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get('cat');
    activeCategory = allData.categories.some(category => category.id === requestedCategory)
        ? requestedCategory
        : (allData.categories[0]?.id || null);
    activeFilters.language = ['all', 'urdu', 'english', 'mixed'].includes(params.get('lang')) ? params.get('lang') : 'all';
    activeFilters.type = ['all', 'video', 'read', 'practice'].includes(params.get('type')) ? params.get('type') : 'all';
    activeFilters.level = ['all', 'beginner', 'intermediate', 'advanced'].includes(params.get('level')) ? params.get('level') : 'all';
    const query = params.get('q') || '';
    if (searchInput) searchInput.value = query;
    if (heroSearchInput) heroSearchInput.value = query;
    if (languageFilter) languageFilter.value = activeFilters.language;
    if (typeFilter) typeFilter.value = activeFilters.type;
    if (levelFilter) levelFilter.value = activeFilters.level;
}

function syncDiscoveryUrl(push = false) {
    const url = new URL(window.location.href);
    const params = url.searchParams;
    if (activeCategory) params.set('cat', activeCategory); else params.delete('cat');
    const query = searchInput?.value.trim() || '';
    if (query) params.set('q', query); else params.delete('q');
    if (activeFilters.language !== 'all') params.set('lang', activeFilters.language); else params.delete('lang');
    if (activeFilters.type !== 'all') params.set('type', activeFilters.type); else params.delete('type');
    if (activeFilters.level !== 'all') params.set('level', activeFilters.level); else params.delete('level');
    const nextUrl = `${url.pathname}${params.toString() ? `?${params.toString()}` : ''}${url.hash}`;
    if (push) window.history.pushState({}, '', nextUrl);
    else window.history.replaceState({}, '', nextUrl);
}

function normalizeType(typeValue = '') {
    const normalized = typeValue.toLowerCase();

    if (normalized.includes('video')) {
        return 'video';
    }
    if (normalized.includes('read') || normalized.includes('pdf') || normalized.includes('article')) {
        return 'read';
    }
    if (normalized.includes('practice')) {
        return 'practice';
    }
    return 'other';
}

function getDominantType(topics = []) {
    const counts = {
        video: 0,
        read: 0,
        practice: 0,
        other: 0
    };

    topics.forEach(topic => {
        counts[normalizeType(topic.type)] += 1;
    });

    return Object.keys(counts).reduce((best, current) => counts[current] > counts[best] ? current : best, 'video');
}

function getTypeIcon(type) {
    if (type === 'video') return 'fa-video';
    if (type === 'read') return 'fa-book-open';
    if (type === 'practice') return 'fa-dumbbell';
    return 'fa-layer-group';
}

function createWhatsAppShareUrl(title, url) {
    const message = `EduCore par free resource: ${title} - ${url}`;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function escapeChipText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
}

function renderActiveFilterChips() {
    const container = document.getElementById('activeFilterChips');
    if (!container) return;
    const chips = [];
    const category = allData.categories?.find(item => item.id === activeCategory);
    if (activeCategory && allData.categories?.[0]?.id !== activeCategory) {
        chips.push({ key: 'category', label: cleanCategoryTitle(category?.title || category?.name || activeCategory) });
    }
    if (activeFilters.language !== 'all') chips.push({ key: 'language', label: `Language: ${activeFilters.language}` });
    if (activeFilters.type !== 'all') chips.push({ key: 'type', label: `Type: ${activeFilters.type}` });
    if (activeFilters.level !== 'all') chips.push({ key: 'level', label: `Level: ${activeFilters.level}` });
    const query = searchInput?.value.trim();
    if (query) chips.push({ key: 'search', label: `Search: ${query}` });
    container.innerHTML = chips.map(chip => `<button class="active-filter-chip" type="button" data-clear-filter="${escapeChipText(chip.key)}" aria-label="Remove ${escapeChipText(chip.label)} filter">${escapeChipText(chip.label)}<span aria-hidden="true"> ×</span></button>`).join('') +
        (chips.length ? '<button class="clear-all-chips" type="button" data-clear-filter="all">Clear all</button>' : '');
    container.querySelectorAll('[data-clear-filter]').forEach(button => {
        button.addEventListener('click', () => {
            const key = button.dataset.clearFilter;
            if (key === 'all') {
                activeFilters.language = 'all';
                activeFilters.type = 'all';
                activeFilters.level = 'all';
                searchInput.value = '';
                heroSearchInput.value = '';
                activeCategory = allData.categories[0].id;
                if (languageFilter) languageFilter.value = 'all';
                if (typeFilter) typeFilter.value = 'all';
                if (levelFilter) levelFilter.value = 'all';
                showFeaturedSection();
            } else if (key === 'search') {
                searchInput.value = '';
                heroSearchInput.value = '';
            } else if (key === 'category') {
                activeCategory = allData.categories[0].id;
                showFeaturedSection();
            } else {
                activeFilters[key] = 'all';
                const select = document.getElementById(key === 'language' ? 'languageFilter' : key === 'type' ? 'typeFilter' : 'levelFilter');
                if (select) select.value = 'all';
            }
            syncDiscoveryUrl(true);
            renderCategories();
            updateBreadcrumb();
            renderSubjects();
        });
    });
}

function renderSubjects() {
    if (!allData.categories || !activeCategory) {
        return;
    }

    const query = searchInput.value.trim().toLowerCase();
    renderActiveFilterChips();
    const cards = [];
    searchResultsMap.clear();
    noResults.querySelector('.no-results-title').textContent = defaultNoResultsTitle;
    noResults.querySelector('.no-results-text').textContent = defaultNoResultsText;

    if (query) {
        hideFeaturedSection();
        allData.categories.forEach(category => {
            category.subjects.forEach(subject => {
                const subjectMatch = subject.subjectName.toLowerCase().includes(query);
                const categoryMatch = cleanCategoryTitle(category.title || category.name).toLowerCase().includes(query);
                const matchedTopics = subject.topics.filter(topic => {
                    const topicText = topic.title.toLowerCase();
                    const sourceText = getSourceFromUrl(topic.url).toLowerCase();
                    const languageText = (topic.language || '').toLowerCase();
                    return topicText.includes(query) || sourceText.includes(query) || languageText.includes(query);
                });

                if (!subjectMatch && !categoryMatch && matchedTopics.length === 0) {
                    return;
                }

                const scopedTopics = (subjectMatch || categoryMatch) ? subject.topics : matchedTopics;
                const visibleTopics = scopedTopics.filter(topic => {
                    const normalizedType = normalizeType(topic.type);
                    const normalizedLanguage = normalizeLanguage(topic.language);
                    const inferredLevel = inferLevel(category.id, subject.subjectName, topic.title, topic.level);

                    const typeMatch = activeFilters.type === 'all' || normalizedType === activeFilters.type;
                    const languageMatch = activeFilters.language === 'all' || normalizedLanguage === activeFilters.language;
                    const levelMatch = activeFilters.level === 'all' || inferredLevel === activeFilters.level;

                    return typeMatch && languageMatch && levelMatch;
                });

                if (visibleTopics.length === 0) {
                    return;
                }

                const key = `${category.id}::${subject.subjectName}`;

                searchResultsMap.set(key, {
                    category,
                    subject,
                    topicsToShow: visibleTopics
                });

                cards.push({ key, category, subject, topicsToShow: visibleTopics, inSearch: true });
            });
        });
    } else {
        const category = allData.categories.find(item => item.id === activeCategory);
        if (!category) {
            return;
        }

        category.subjects.forEach(subject => {
            const visibleTopics = subject.topics.filter(topic => {
                const normalizedType = normalizeType(topic.type);
                const normalizedLanguage = normalizeLanguage(topic.language);
                const inferredLevel = inferLevel(category.id, subject.subjectName, topic.title, topic.level);

                const typeMatch = activeFilters.type === 'all' || normalizedType === activeFilters.type;
                const languageMatch = activeFilters.language === 'all' || normalizedLanguage === activeFilters.language;
                const levelMatch = activeFilters.level === 'all' || inferredLevel === activeFilters.level;

                return typeMatch && languageMatch && levelMatch;
            });

            if (visibleTopics.length === 0) {
                return;
            }

            const key = `${category.id}::${subject.subjectName}`;
            searchResultsMap.set(key, {
                category,
                subject,
                topicsToShow: visibleTopics
            });
            cards.push({ key, category, subject, topicsToShow: visibleTopics, inSearch: false });
        });
    }

    if (cards.length === 0) {
        subjectsContainer.innerHTML = '';
        noResults.classList.remove('hidden');
        noResults.querySelector('.no-results-title').textContent = getUiText('noResultsTitle');
        noResults.querySelector('.no-results-text').textContent = getUiText('noResultsText');
        const clearButton = document.getElementById('clearDiscoveryState');
        if (clearButton) clearButton.hidden = false;
        return;
    }

    noResults.classList.add('hidden');
    const clearButton = document.getElementById('clearDiscoveryState');
    if (clearButton) clearButton.hidden = true;

    subjectsContainer.innerHTML = cards.map(card => {
        const dominantType = getDominantType(card.topicsToShow);
        const icon = getTypeIcon(dominantType);
        const dominantLabel = dominantType.charAt(0).toUpperCase() + dominantType.slice(1);
        const languageSet = new Set(card.topicsToShow.map(topic => normalizeLanguage(topic.language)));
        const levelSet = new Set(card.topicsToShow.map(topic => inferLevel(card.category.id, card.subject.subjectName, topic.title, topic.level)));
        const languageText = Array.from(languageSet).map(item => item.charAt(0).toUpperCase() + item.slice(1)).join(' / ');
        const levelText = Array.from(levelSet).map(item => item.charAt(0).toUpperCase() + item.slice(1)).join(' / ');
        const typeCounts = card.topicsToShow.reduce((counts, topic) => {
            const type = normalizeType(topic.type);
            if (type in counts) counts[type] += 1;
            return counts;
        }, { video: 0, read: 0, practice: 0 });
        const resourceBreakdown = [
            typeCounts.video ? `${typeCounts.video} videos` : '',
            typeCounts.read ? `${typeCounts.read} readings` : '',
            typeCounts.practice ? `${typeCounts.practice} practice sets` : ''
        ].filter(Boolean).join(' · ');
        const comingSoon = card.subject.topics.length < 5;

        return `
            <article class="subject-card fade-in" data-subject-key="${card.key}">
                <div class="subject-head">
                    <h3 class="subject-title">${card.subject.subjectName}</h3>
                    ${card.inSearch ? `<span class="subject-category-pill">${cleanCategoryTitle(card.category.title || card.category.name)}</span>` : ''}
                </div>

                <div class="card-metadata">
                    <span class="badge count"><i class="fas fa-book"></i> ${card.topicsToShow.length}</span>
                    <span class="badge type-${dominantType}"><i class="fas ${icon}"></i> ${dominantLabel}</span>
                    <span class="badge language"><i class="fas fa-language"></i> ${languageText}</span>
                    <span class="badge level"><i class="fas fa-signal"></i> ${levelText}</span>
                </div>

                <p class="card-description">${getUiText('cardDescription')}</p>
                <p class="subject-resource-breakdown">${resourceBreakdown}</p>
                ${comingSoon ? '<span class="subject-coming-soon">More resources coming soon</span>' : ''}
                <button class="subject-open" type="button">${getUiText('openTopics')}</button>
            </article>
        `;
    }).join('');

    document.querySelectorAll('.subject-card').forEach(card => {
        const openSubject = () => {
            const result = searchResultsMap.get(card.dataset.subjectKey);
            if (!result) {
                return;
            }
            showTopicModal(result.subject.subjectName, result.category, result.topicsToShow);
        };

        card.addEventListener('click', event => {
            if (event.target.closest('.subject-open')) {
                openSubject();
                return;
            }
            openSubject();
        });
    });
}

function showBookmarks() {
    const bookmarked = [];

    allData.categories.forEach(category => {
        category.subjects.forEach(subject => {
            subject.topics.forEach(topic => {
                const topicId = getTopicId(category.id, subject.subjectName, topic.title);
                if (bookmarks.has(topicId)) {
                    bookmarked.push({ category, subject, topic, topicId });
                }
            });
        });
    });

    if (bookmarked.length === 0) {
        noResults.classList.remove('hidden');
        noResults.querySelector('.no-results-title').textContent = getUiText('noBookmarksTitle');
        noResults.querySelector('.no-results-text').textContent = getUiText('noBookmarksText');
        subjectsContainer.innerHTML = '';
        return;
    }

    noResults.classList.add('hidden');

    subjectsContainer.innerHTML = bookmarked.map(item => {
        const type = normalizeType(item.topic.type);

        return `
            <article class="subject-card fade-in">
                <div class="subject-head">
                    <h3 class="subject-title">${item.subject.subjectName}</h3>
                    <span class="subject-category-pill">${cleanCategoryTitle(item.category.title)}</span>
                </div>

                <div class="card-metadata">
                    <span class="badge type-${type}">${item.topic.type}</span>
                    <span class="badge count"><i class="fas fa-heart"></i> Saved</span>
                </div>

                <p class="card-description">${item.topic.title}</p>

                <a class="topic-link" href="${item.topic.url}" target="_blank" rel="noopener noreferrer">
                    <i class="fas fa-arrow-up-right-from-square"></i>
                    ${getUiText('openResource')}
                </a>
            </article>
        `;
    }).join('');
}

function scrollToContent() {
    const targetTop = subjectsContainer.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth'
    });
}

function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
    if (hamburgerMenu) hamburgerMenu.setAttribute('aria-expanded', 'false');

    if (!topicModal.classList.contains('active')) {
        setBodyLocked(false);
    }
}

function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('active');
    if (hamburgerMenu) hamburgerMenu.setAttribute('aria-expanded', 'true');
    setBodyLocked(true);
}

function setupEventListeners() {
    window.addEventListener('resize', setHeaderOffset);
    window.addEventListener('popstate', () => {
        restoreDiscoveryStateFromUrl();
        const hasSharedState = new URLSearchParams(window.location.search).has('cat') || Boolean(searchInput.value.trim());
        if (hasSharedState) hideFeaturedSection();
        else showFeaturedSection();
        renderCategories();
        updateBreadcrumb();
        renderSubjects();
    });

    const emptyStateClear = document.getElementById('clearDiscoveryState');
    if (emptyStateClear) {
        emptyStateClear.addEventListener('click', () => {
            searchInput.value = '';
            heroSearchInput.value = '';
            activeFilters.language = 'all';
            activeFilters.type = 'all';
            activeFilters.level = 'all';
            if (languageFilter) languageFilter.value = 'all';
            if (typeFilter) typeFilter.value = 'all';
            if (levelFilter) levelFilter.value = 'all';
            setActiveCategory(allData.categories[0].id, false);
            showFeaturedSection();
            syncDiscoveryUrl(true);
            renderSubjects();
        });
    }

    const scheduleSearchRender = () => {
        window.clearTimeout(searchDebounceTimer);
        searchDebounceTimer = window.setTimeout(() => {
            renderSubjects();
            syncDiscoveryUrl(false);
        }, 180);
    };

    searchInput.addEventListener('input', event => {
        heroSearchInput.value = event.target.value;
        scheduleSearchRender();
    });

    heroSearchInput.addEventListener('input', event => {
        searchInput.value = event.target.value;
        scheduleSearchRender();
    });

    getStartedBtn.addEventListener('click', () => {
        hideFeaturedSection();
        scrollToContent();
    });

    if (desktopBookmarksBtn) {
        desktopBookmarksBtn.addEventListener('click', () => {
            hideFeaturedSection();
            showBookmarks();
        });
    }

    if (showFeaturedBtn) {
        showFeaturedBtn.addEventListener('click', () => {
            showFeaturedSection();
            window.scrollTo({
                top: Math.max(0, featuredSection.getBoundingClientRect().top + window.scrollY - getHeaderOffset()),
                behavior: 'smooth'
            });
        });
    }

    if (languageFilter) {
        languageFilter.addEventListener('change', event => {
            activeFilters.language = event.target.value;
            syncDiscoveryUrl(true);
            renderSubjects();
        });
    }

    if (typeFilter) {
        typeFilter.addEventListener('change', event => {
            activeFilters.type = event.target.value;
            syncDiscoveryUrl(true);
            renderSubjects();
        });
    }

    if (levelFilter) {
        levelFilter.addEventListener('change', event => {
            activeFilters.level = event.target.value;
            syncDiscoveryUrl(true);
            renderSubjects();
        });
    }

    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            activeFilters.language = 'all';
            activeFilters.type = 'all';
            activeFilters.level = 'all';

            if (languageFilter) languageFilter.value = 'all';
            if (typeFilter) typeFilter.value = 'all';
            if (levelFilter) levelFilter.value = 'all';

            syncDiscoveryUrl(true);
            renderSubjects();
        });
    }

    closeModal.addEventListener('click', closeTopicModal);
    topicModal.addEventListener('click', event => {
        if (event.target === topicModal) {
            closeTopicModal();
        }
    });

    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

    if (languageToggle) {
        languageToggle.addEventListener('click', toggleLanguageMode);
    }

    hamburgerMenu.addEventListener('click', () => {
        if (sidebar.classList.contains('open')) {
            closeSidebar();
        } else {
            openSidebar();
        }
    });

    sidebarOverlay.addEventListener('click', closeSidebar);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeTopicModal();
            closeSidebar();
        }

        const activeElement = document.activeElement;
        const isInputFocused = activeElement === searchInput || activeElement === heroSearchInput || activeElement?.tagName === 'INPUT' || activeElement?.tagName === 'TEXTAREA' || activeElement?.isContentEditable;

        if (event.key === '/' && !isInputFocused) {
            event.preventDefault();
            searchInput.focus();
        }
    });
}

function closeTopicModal() {
    topicModal.classList.remove('active');

    if (!sidebar.classList.contains('open')) {
        setBodyLocked(false);
    }

    if (modalPreviousFocus && typeof modalPreviousFocus.focus === 'function') {
        modalPreviousFocus.focus();
    }
}

function getRecommendedResources(categoryId, currentSubjectName, limit = 4) {
    const category = allData.categories.find(item => item.id === categoryId);
    if (!category) {
        return [];
    }

    const pool = [];
    category.subjects.forEach(subject => {
        if (subject.subjectName === currentSubjectName) {
            return;
        }

        subject.topics.forEach(topic => {
            pool.push({
                subjectName: subject.subjectName,
                topic
            });
        });
    });

    return pool.slice(0, limit);
}

function showTopicModal(subjectName, category, topicsOverride = null) {
    const subject = category.subjects.find(item => item.subjectName === subjectName);
    if (!subject) {
        return;
    }

    const topics = topicsOverride || subject.topics;

    modalPreviousFocus = document.activeElement;
    modalTitle.textContent = `${subject.subjectName} (${cleanCategoryTitle(category.title)})`;
    const modalBreadcrumb = document.getElementById('modalBreadcrumb');
    if (modalBreadcrumb) modalBreadcrumb.textContent = `Home / ${cleanCategoryTitle(category.title)} / ${subject.subjectName}`;
    modalTitle.setAttribute('tabindex', '-1');

    modalTopics.innerHTML = topics.map(topic => {
        const topicId = getTopicId(category.id, subject.subjectName, topic.title);
        const marked = bookmarks.has(topicId);
        const type = normalizeType(topic.type);
        const level = inferLevel(category.id, subject.subjectName, topic.title, topic.level);
        const source = getSourceFromUrl(topic.url);
        const duration = inferDuration(topic.type);
        const levelLabel = level.charAt(0).toUpperCase() + level.slice(1);
        const previewUrl = topic.previewUrl || topic.url;
        const shareUrl = createWhatsAppShareUrl(topic.title, topic.url);
        const reportUrl = new URL('https://github.com/AliShah1029384756/educore-open-learning-hub/issues/new');
        reportUrl.searchParams.set('title', `Broken resource link: ${topic.title}`);
        reportUrl.searchParams.set('body', `Please review this EduCore resource link.\n\n- Category: ${cleanCategoryTitle(category.title)}\n- Subject: ${subject.subjectName}\n- Resource: ${topic.title}\n- URL: ${topic.url}\n\nWhat happened?`);

        return `
            <article class="topic-item" data-topic-id="${topicId}" data-topic-url="${topic.url}" data-topic-title="${topic.title}">
                <div class="topic-badge-group">
                    <span class="badge type-${type}">${topic.badge || topic.type}</span>
                    <span class="badge language">${topic.language || 'Mixed'}</span>
                    <span class="badge level">${levelLabel}</span>
                    <span class="badge source"><i class="fas fa-arrow-up-right-from-square"></i> ${getUiText('verifiedFree')}</span>
                </div>

                <h4 class="topic-title">${topic.title}</h4>
                <p class="topic-meta-line"><i class="fas fa-building"></i> ${source} <span>•</span> <i class="fas fa-clock"></i> ${duration}</p>

                <div class="topic-actions">
                    <a href="${topic.url}" target="_blank" rel="noopener noreferrer" class="topic-link">
                        <i class="fas fa-arrow-up-right-from-square"></i>
                        ${getUiText('openResource')}
                    </a>
                    <button type="button" class="topic-link topic-preview-btn" data-topic-preview="${previewUrl}" data-topic-title="${topic.title}">
                        <i class="fas fa-eye"></i>
                        Preview
                    </button>
                    <a href="${shareUrl}" target="_blank" rel="noopener noreferrer" class="topic-link topic-share-btn">
                        <i class="fab fa-whatsapp"></i>
                        Share
                    </a>
                    <a href="${reportUrl.toString()}" target="_blank" rel="noopener noreferrer" class="topic-link topic-report-btn">
                        <i class="fas fa-flag" aria-hidden="true"></i>
                        Report link
                    </a>
                    <button type="button" class="topic-link topic-copy-btn" data-copy-url="${topic.url}">
                        <i class="fas fa-copy" aria-hidden="true"></i>
                        Copy link
                    </button>
                    <button type="button" class="bookmark-btn ${marked ? 'bookmarked' : ''}" data-topic-id="${topicId}" aria-label="${marked ? 'Remove bookmark' : 'Save bookmark'}">
                        ${marked ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>'}
                    </button>
                </div>
                <div class="topic-preview-panel hidden" data-preview-panel="${topicId}">
                    <iframe src="${previewUrl}" title="Preview for ${topic.title}" loading="lazy"></iframe>
                    <p class="topic-preview-note">If the preview does not load, use Open Resource for the live page.</p>
                </div>
            </article>
        `;
    }).join('');

    const recommendations = getRecommendedResources(category.id, subject.subjectName, 4);
    if (recommendations.length > 0) {
        modalTopics.innerHTML += `
            <section class="recommendation-section" aria-label="Related recommendations">
                <h5 class="recommendation-title">${getUiText('recommendedResources')}</h5>
                <div class="recommendation-grid">
                    ${recommendations.map(item => {
                        const source = getSourceFromUrl(item.topic.url);
                        return `
                            <article class="recommendation-card">
                                <p class="recommendation-subject">${item.subjectName}</p>
                                <h6 class="recommendation-topic">${item.topic.title}</h6>
                                <p class="recommendation-meta"><i class="fas fa-building"></i> ${source}</p>
                                <a href="${item.topic.url}" target="_blank" rel="noopener noreferrer" class="topic-link recommendation-link">
                                    <i class="fas fa-arrow-up-right-from-square"></i>
                                    ${getUiText('openResource')}
                                </a>
                            </article>
                        `;
                    }).join('')}
                </div>
            </section>
        `;
    }

    modalTopics.querySelectorAll('.topic-copy-btn').forEach(button => {
        button.addEventListener('click', async event => {
            event.preventDefault();
            event.stopPropagation();
            try {
                await navigator.clipboard.writeText(button.dataset.copyUrl);
                showToast('Resource link copied');
            } catch {
                showToast('Copy is unavailable in this browser');
            }
        });
    });

    modalTopics.querySelectorAll('.bookmark-btn').forEach(button => {
        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            toggleBookmark(button.dataset.topicId);
        });
    });

    modalTopics.querySelectorAll('.topic-preview-btn').forEach(button => {
        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();

            const article = button.closest('.topic-item');
            if (!article) {
                return;
            }

            const previewPanel = article.querySelector('.topic-preview-panel');
            if (!previewPanel) {
                return;
            }

            previewPanel.classList.toggle('hidden');
        });
    });

    topicModal.classList.add('active');
    setBodyLocked(true);
    window.setTimeout(() => modalTitle.focus(), 40);
}
