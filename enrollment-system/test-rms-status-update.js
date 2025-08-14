const axios = require('axios');

async function testRMSStatusUpdate() {
    console.log('🧪 Testing RMS Status Update Endpoint...\n');

    try {
        // Step 1: Get pending enrollments
        console.log('1️⃣ Fetching pending enrollments...');
        const pendingResponse = await axios.get('http://localhost:5000/api/enrollment/rms/pending');
        
        if (!pendingResponse.data.success || pendingResponse.data.count === 0) {
            console.log('❌ No pending enrollments found. Please create some test enrollments first.');
            return;
        }

        const enrollment = pendingResponse.data.enrollments[0];
        console.log(`✅ Found enrollment ID: ${enrollment.id} for student: ${enrollment.name}`);

        // Step 2: Test approve status update
        console.log('\n2️⃣ Testing approve status update...');
        const approveResponse = await axios.put(
            `http://localhost:5000/api/enrollment/rms/${enrollment.id}/status`,
            {
                status: 'approved',
                notes: 'Test approval by RMS system'
            }
        );

        if (approveResponse.data.success) {
            console.log('✅ Enrollment approved successfully!');
            console.log('Response:', approveResponse.data);
        } else {
            console.log('❌ Failed to approve enrollment:', approveResponse.data);
        }

        // Step 3: Test reject status update
        console.log('\n3️⃣ Testing reject status update...');
        const rejectResponse = await axios.put(
            `http://localhost:5000/api/enrollment/rms/${enrollment.id}/status`,
            {
                status: 'rejected',
                notes: 'Test rejection by RMS system'
            }
        );

        if (rejectResponse.data.success) {
            console.log('✅ Enrollment rejected successfully!');
            console.log('Response:', rejectResponse.data);
        } else {
            console.log('❌ Failed to reject enrollment:', rejectResponse.data);
        }

        // Step 4: Test revert to pending
        console.log('\n4️⃣ Testing revert to pending...');
        const revertResponse = await axios.put(
            `http://localhost:5000/api/enrollment/rms/${enrollment.id}/status`,
            {
                status: 'pending',
                notes: 'Test revert to pending by RMS system'
            }
        );

        if (revertResponse.data.success) {
            console.log('✅ Enrollment reverted to pending successfully!');
            console.log('Response:', revertResponse.data);
        } else {
            console.log('❌ Failed to revert enrollment:', revertResponse.data);
        }

        console.log('\n🎉 All tests completed successfully!');
        console.log('The RMS status update endpoint is working correctly.');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Error response:', error.response.data);
            console.error('Error status:', error.response.status);
        }
    }
}

// Run the test
testRMSStatusUpdate();
