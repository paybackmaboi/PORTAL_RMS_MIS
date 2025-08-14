const { BlockSubject, BlockSubjectItem, Subject, Course } = require('../models');

async function seedBlockSubjects() {
    try {
        // Get or create a test course
        const [course] = await Course.findOrCreate({
            where: { code: 'BSCS' },
            defaults: {
                name: 'Bachelor of Science in Computer Science',
                department: 'College of Computer Studies',
                description: 'Computer Science Program'
            }
        });

        // Create some subjects
        const subjects = await Subject.bulkCreate([
            {
                code: 'CS101',
                name: 'Introduction to Programming',
                description: 'Basic programming concepts',
                units: 3,
                subject_type: 'Lecture',
                prerequisites: []
            },
            {
                code: 'CS102',
                name: 'Data Structures',
                description: 'Basic data structures',
                units: 3,
                subject_type: 'Lecture',
                prerequisites: ['CS101']
            },
            {
                code: 'MATH101',
                name: 'College Algebra',
                description: 'Basic algebra concepts',
                units: 3,
                subject_type: 'Lecture',
                prerequisites: []
            }
        ]);

        // Create block subject
        const blockSubject = await BlockSubject.create({
            block_code: 'BSCS-4A',
            block_name: 'CS Block A',
            course_id: course.id,
            year_level: '4th',
            semester: '1st',
            academic_year: '2024-2025',
            description: 'Fourth Year First Semester Block',
            total_units: 9,
            max_students: 40,
            status: 'active'
        });

        // Create block subject items
        await BlockSubjectItem.bulkCreate(subjects.map((subject, index) => ({
            block_subject_id: blockSubject.id,
            subject_id: subject.id,
            is_required: true,
            order_index: index
        })));

        console.log('Block subjects seeded successfully');
    } catch (error) {
        console.error('Error seeding block subjects:', error);
    }
}

module.exports = seedBlockSubjects;
