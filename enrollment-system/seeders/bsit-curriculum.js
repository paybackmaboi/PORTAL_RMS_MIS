const { sequelize } = require('../database-config');
const Subject = require('../models/Subject');

const bsitCurriculum = [
  // FIRST YEAR - First Semester
  {
    code: 'IT 110',
    name: 'Introduction to Computing',
    description: 'Introduction to Computing course covering basic computer concepts and applications',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 111',
    name: 'Computer Programming 1',
    description: 'Fundamentals of computer programming and problem solving',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 112',
    name: 'PC Assembly & Troubleshooting',
    description: 'Computer hardware assembly, maintenance, and troubleshooting techniques',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'UTS',
    name: 'Understanding the Self',
    description: 'General Education course on self-awareness and personal development',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'Fil 1',
    name: 'Wikang Filipino',
    description: 'Filipino language and communication course',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'PATHFIT 1',
    name: 'Movement Competency Training',
    description: 'Physical education course for movement and fitness',
    units: 2.0,
    department: 'Physical Education',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 2,
    status: 'active'
  },
  {
    code: 'NSTP 1',
    name: 'National Service Training Program 1',
    description: 'National service and civic responsibility training',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'MathWorld',
    name: 'Mathematics in the Modern World',
    description: 'Mathematics concepts and applications in modern context',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'MathPrep',
    name: 'Pre-calculus (for non-STEM)',
    description: 'Pre-calculus mathematics preparation course',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // FIRST YEAR - Second Semester
  {
    code: 'IT 120',
    name: 'Discrete Mathematics',
    description: 'Mathematical foundations for computer science',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: 'MathWorld',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 121',
    name: 'Computer Programming 2',
    description: 'Advanced programming concepts and techniques',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 111',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'Purcom',
    name: 'Purposive Communication',
    description: 'Effective communication skills and strategies',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'HIST',
    name: 'Readings in Philippine History',
    description: 'Philippine history and historical analysis',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'Fil 2',
    name: 'Panitikan ng Pilipinas',
    description: 'Philippine literature and cultural heritage',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'PATHFIT 2',
    name: 'Exercise-based Fitness Activities',
    description: 'Physical fitness and exercise training',
    units: 2.0,
    department: 'Physical Education',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: 'PATHFIT 1',
    co_requisites: null,
    hours_per_week: 2,
    status: 'active'
  },
  {
    code: 'NSTP 2',
    name: 'National Service Training Program 2',
    description: 'Advanced national service training',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: 'NSTP 1',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'Ethics',
    name: 'Ethics',
    description: 'Moral philosophy and ethical reasoning',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'STS',
    name: 'Science, Technology & Society',
    description: 'Interrelationship between science, technology, and society',
    units: 3.0,
    department: 'General Education',
    year_level: '1st',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // FIRST YEAR - Summer
  {
    code: 'IT 130',
    name: 'Information Management',
    description: 'Principles and practices of information management',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '1st',
    semester: 'Summer',
    subject_type: 'Lecture',
    prerequisites: 'IT 121',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 131',
    name: 'Platform Technologies (Tangible)',
    description: 'Hardware platform technologies and architectures',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '1st',
    semester: 'Summer',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 112/IT 121',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 132',
    name: 'Social Issues & Practices',
    description: 'Social and ethical issues in information technology',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '1st',
    semester: 'Summer',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // SECOND YEAR - First Semester
  {
    code: 'IT 210',
    name: 'Data Structures & Algorithms',
    description: 'Advanced data structures and algorithmic analysis',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 121',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 211',
    name: 'Platform Technologies 1 (Intangible)',
    description: 'Software platform technologies and virtualization',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 130',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 212',
    name: 'Web Systems & Technologies 1',
    description: 'Web development fundamentals and technologies',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 111',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 213',
    name: 'Introduction to Human Computer Interaction',
    description: 'Principles of user interface design and usability',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 111',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'ArtApp',
    name: 'Art Appreciation',
    description: 'Understanding and appreciation of various art forms',
    units: 3.0,
    department: 'General Education',
    year_level: '2nd',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'CW',
    name: 'The Contemporary World',
    description: 'Contemporary global issues and perspectives',
    units: 3.0,
    department: 'General Education',
    year_level: '2nd',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'PATHFIT 3',
    name: 'Sports',
    description: 'Sports and athletic training',
    units: 2.0,
    department: 'Physical Education',
    year_level: '2nd',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: 'PATHFIT 2',
    co_requisites: null,
    hours_per_week: 2,
    status: 'active'
  },
  {
    code: 'STAT',
    name: 'Statistics',
    description: 'Statistical methods and data analysis',
    units: 3.0,
    department: 'General Education',
    year_level: '2nd',
    semester: '1st',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // SECOND YEAR - Second Semester
  {
    code: 'IT 220',
    name: 'Object Oriented Programming',
    description: 'Object-oriented programming concepts and implementation',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 121',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 221',
    name: 'Networking 1',
    description: 'Computer networking fundamentals and protocols',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 211',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 222',
    name: 'Systems Analysis & Design',
    description: 'Software systems analysis and design methodologies',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 120/IT 130',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 223',
    name: 'Human Computer Interaction 2',
    description: 'Advanced HCI principles and design patterns',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 213',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 224',
    name: 'Fundamentals of Database Management',
    description: 'Database design, implementation, and management',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 130/IT 210',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'PATHFIT 4',
    name: 'Dance',
    description: 'Dance and movement arts',
    units: 2.0,
    department: 'Physical Education',
    year_level: '2nd',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: 'PATHFIT 3',
    co_requisites: null,
    hours_per_week: 2,
    status: 'active'
  },
  {
    code: 'Rizal',
    name: 'Rizal\'s Life & Works',
    description: 'Study of Jose Rizal\'s life, works, and writings',
    units: 3.0,
    department: 'General Education',
    year_level: '2nd',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // SECOND YEAR - Summer
  {
    code: 'IT 230',
    name: 'Quantitative Methods',
    description: 'Quantitative analysis and mathematical modeling',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: 'Summer',
    subject_type: 'Lecture',
    prerequisites: 'MathWorld/STAT',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'Techno',
    name: 'Technopreneurship',
    description: 'Technology entrepreneurship and business innovation',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '2nd',
    semester: 'Summer',
    subject_type: 'Lecture',
    prerequisites: 'IT 130',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'FILIT',
    name: 'The Philippine Society in the IT Era',
    description: 'Philippine society and culture in the information technology age',
    units: 3.0,
    department: 'General Education',
    year_level: '2nd',
    semester: 'Summer',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // THIRD YEAR - First Semester
  {
    code: 'IT 310',
    name: 'Applications Development & Emerging Technologies',
    description: 'Modern application development and emerging tech trends',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 130',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 311',
    name: 'Networking 2',
    description: 'Advanced networking concepts and administration',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 221',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 312',
    name: 'Integrative Programming & Technologies 1',
    description: 'Integration of various programming technologies and platforms',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 211/IT 220',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 313',
    name: 'Web Systems & Technologies 2',
    description: 'Advanced web development and modern web technologies',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 212',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 314',
    name: 'Advanced Database Systems',
    description: 'Advanced database concepts, optimization, and administration',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 224',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // THIRD YEAR - Second Semester
  {
    code: 'IT 320',
    name: 'Systems Integration & Architecture 1',
    description: 'System integration principles and architectural design',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 312',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 321',
    name: 'Information Assurance & Security 1',
    description: 'Information security principles and practices',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 312/IT 320',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 322',
    name: 'Integrative Programming & Technologies 2',
    description: 'Advanced integration of programming technologies',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 312',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 323',
    name: 'Web Systems & Technologies 3',
    description: 'Advanced web systems and emerging web technologies',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 313',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 324',
    name: 'Event Driven Programming',
    description: 'Event-driven programming paradigms and implementation',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: '2nd',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 210',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // THIRD YEAR - Summer
  {
    code: 'Cap 1',
    name: 'Capstone Project 1',
    description: 'First phase of the capstone project development',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: 'Summer',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'Going 4th Year',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 330',
    name: 'Information Assurance & Security 2',
    description: 'Advanced information security and cybersecurity',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '3rd',
    semester: 'Summer',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 321',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // FOURTH YEAR - First Semester
  {
    code: 'IT 410',
    name: 'Systems Integration & Architecture 2',
    description: 'Advanced systems integration and enterprise architecture',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '4th',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 320',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 411',
    name: 'Systems Administration & Maintenance',
    description: 'System administration, maintenance, and management',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '4th',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 330',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'IT 412',
    name: 'Applications Development & Emerging Technologies 2',
    description: 'Advanced application development and emerging technologies',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '4th',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'IT 310',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'Cap 2',
    name: 'Capstone Project 2',
    description: 'Final phase of the capstone project implementation',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '4th',
    semester: '1st',
    subject_type: 'Lecture-Laboratory',
    prerequisites: 'Cap 1',
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },

  // FOURTH YEAR - Second Semester
  {
    code: 'IT 420',
    name: 'IT Seminars & Tours',
    description: 'Industry seminars, workshops, and company tours',
    units: 3.0,
    department: 'College of Computer Studies',
    year_level: '4th',
    semester: '2nd',
    subject_type: 'Lecture',
    prerequisites: null,
    co_requisites: null,
    hours_per_week: 3,
    status: 'active'
  },
  {
    code: 'OJT',
    name: 'Practicum (500 Hours of On-the-Job Training)',
    description: 'On-the-job training in related IT field with industry partners',
    units: 6.0,
    department: 'College of Computer Studies',
    year_level: '4th',
    semester: '2nd',
    subject_type: 'Practicum',
    prerequisites: '4th Year Standing',
    co_requisites: null,
    hours_per_week: 40,
    status: 'active'
  }
];

const seedBSITCurriculum = async () => {
  try {
    console.log('🌱 Starting BSIT curriculum seeding...');
    
    // Sync database
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced');
    
    // Clear existing subjects (optional - comment out if you want to keep existing data)
    // await Subject.destroy({ where: {} });
    // console.log('🗑️ Existing subjects cleared');
    
    // Insert BSIT curriculum subjects
    for (const subject of bsitCurriculum) {
      const [createdSubject, created] = await Subject.findOrCreate({
        where: { code: subject.code },
        defaults: subject
      });
      
      if (created) {
        console.log(`✅ Created: ${subject.code} - ${subject.name}`);
      } else {
        console.log(`⚠️ Already exists: ${subject.code} - ${subject.name}`);
      }
    }
    
    console.log('🎉 BSIT curriculum seeding completed successfully!');
    console.log(`📊 Total subjects in curriculum: ${bsitCurriculum.length}`);
    
    // Display summary by year level
    const summary = bsitCurriculum.reduce((acc, subject) => {
      if (!acc[subject.year_level]) {
        acc[subject.year_level] = { total: 0, units: 0 };
      }
      acc[subject.year_level].total++;
      acc[subject.year_level].units += subject.units;
      return acc;
    }, {});
    
    console.log('\n📋 Curriculum Summary:');
    Object.entries(summary).forEach(([year, data]) => {
      console.log(`${year} Year: ${data.total} subjects, ${data.units} units`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding BSIT curriculum:', error);
    process.exit(1);
  }
};

// Run the seeding
seedBSITCurriculum();
