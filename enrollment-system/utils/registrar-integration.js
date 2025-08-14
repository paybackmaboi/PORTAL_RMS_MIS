const axios = require('axios');
const { logger } = require('../logging-config');

const REGISTRAR_API = process.env.REGISTRAR_API || 'http://localhost:5001/api';
const INTEGRATION_KEY = process.env.INTEGRATION_KEY || 'dev-integration-key';

// Function to send approved enrollment to registrar's unenrolled registration
async function sendToRegistrarUnenrolled(enrollment) {
    try {
        console.log('Sending enrollment to registrar:', enrollment.id);
        
        // Transform enrollment data for registrar format
        const registrarData = {
            studentId: enrollment.student?.student_number || '',
            courseId: enrollment.course?.id,
            academicYear: enrollment.academic_year || '2024-2025',
            semester: enrollment.semester || '1st Semester',
            enrollmentData: {
                studentId: enrollment.student?.student_number || '',
                fullName: `${enrollment.student?.first_name || ''} ${enrollment.student?.middle_name || ''} ${enrollment.student?.last_name || ''}`.trim(),
                email: enrollment.student?.email || enrollment.student?.user?.email || '',
                contactNumber: enrollment.phone_number || '',
                gender: enrollment.gender || '',
                birthDate: enrollment.birth_date || '',
                birthPlace: enrollment.birth_place || '',
                maritalStatus: enrollment.civil_status || '',
                religion: enrollment.religion || '',
                citizenship: enrollment.nationality || '',
                country: 'Philippines',
                cityAddress: enrollment.address || '',
                provincialAddress: enrollment.address || '',
                studentType: enrollment.student_type || 'Regular',
                yearOfEntry: new Date().getFullYear(),
                applicationType: 'Regular',
                elementarySchool: '',
                elementaryGraduation: '',
                jhsSchool: '',
                jhsGraduation: '',
                shsSchool: '',
                shsGraduation: ''
            },
            selectedSubjects: []  // This will be populated later in the registrar system
        };

        // Send to registrar's unenrolled registration endpoint
        const response = await axios.post(
            `${REGISTRAR_API}/enrollment-applications`,
            registrarData,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'x-integration-key': INTEGRATION_KEY
                },
                timeout: 15000
            }
        );

        if (response.data && response.data.success) {
            console.log('Successfully sent to registrar:', enrollment.id);
            logger.info(`Enrollment ${enrollment.id} sent to registrar successfully`);
            return true;
        } else {
            throw new Error(response.data?.message || 'Failed to send to registrar');
        }
    } catch (error) {
        console.error('Error sending to registrar:', error);
        logger.error(`Failed to send enrollment ${enrollment.id} to registrar: ${error.message}`);
        throw error;
    }
}

module.exports = {
    sendToRegistrarUnenrolled
};
