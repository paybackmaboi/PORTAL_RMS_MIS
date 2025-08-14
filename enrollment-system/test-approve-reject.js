const axios = require('axios');

async function testApproveReject() {
    try {
        console.log('🧪 Testing Approve/Reject Functionality...\n');

        // Test 1: Check if enrollment system is running
        console.log('1️⃣ Checking enrollment system health...');
        try {
            const healthResponse = await axios.get('http://localhost:5000/api/enrollment/debug/enrollments');
            console.log('✅ Enrollment system is running');
            console.log(`   Found ${healthResponse.data.count} total enrollments`);
        } catch (error) {
            console.log('❌ Cannot connect to enrollment system');
            console.log('   Make sure the enrollment system is running on port 5000');
            return;
        }

        // Test 2: Get pending enrollments
        console.log('\n2️⃣ Fetching pending enrollments...');
        try {
            const pendingResponse = await axios.get('http://localhost:5000/api/enrollment/rms/pending');
            if (pendingResponse.data.success) {
                console.log(`✅ Found ${pendingResponse.data.count} pending enrollments`);
                
                if (pendingResponse.data.count > 0) {
                    const firstEnrollment = pendingResponse.data.enrollments[0];
                    console.log(`   First enrollment: ${firstEnrollment.name} (ID: ${firstEnrollment.id})`);
                    
                    // Test 3: Test approve functionality
                    console.log('\n3️⃣ Testing approve functionality...');
                    try {
                        const approveResponse = await axios.put(
                            `http://localhost:5000/api/enrollment/${firstEnrollment.id}/status`,
                            {
                                status: 'approved',
                                notes: 'Test approval from RMS integration test'
                            }
                        );
                        
                        if (approveResponse.data.message) {
                            console.log('✅ Approve functionality working');
                            console.log(`   Response: ${approveResponse.data.message}`);
                        } else {
                            console.log('⚠️ Approve response format unexpected');
                            console.log('   Response:', approveResponse.data);
                        }
                    } catch (error) {
                        console.log('❌ Approve functionality failed');
                        console.log('   Error:', error.response?.data?.error || error.message);
                    }

                    // Test 4: Test reject functionality
                    console.log('\n4️⃣ Testing reject functionality...');
                    try {
                        const rejectResponse = await axios.put(
                            `http://localhost:5000/api/enrollment/${firstEnrollment.id}/status`,
                            {
                                status: 'rejected',
                                notes: 'Test rejection from RMS integration test'
                            }
                        );
                        
                        if (rejectResponse.data.message) {
                            console.log('✅ Reject functionality working');
                            console.log(`   Response: ${rejectResponse.data.message}`);
                        } else {
                            console.log('⚠️ Reject response format unexpected');
                            console.log('   Response:', rejectResponse.data);
                        }
                    } catch (error) {
                        console.log('❌ Reject functionality failed');
                        console.log('   Error:', error.response?.data?.error || error.message);
                    }

                    // Test 5: Test revert to pending
                    console.log('\n5️⃣ Testing revert to pending...');
                    try {
                        const revertResponse = await axios.put(
                            `http://localhost:5000/api/enrollment/${firstEnrollment.id}/status`,
                            {
                                status: 'pending',
                                notes: 'Test revert to pending from RMS integration test'
                            }
                        );
                        
                        if (revertResponse.data.message) {
                            console.log('✅ Revert functionality working');
                            console.log(`   Response: ${revertResponse.data.message}`);
                        } else {
                            console.log('⚠️ Revert response format unexpected');
                            console.log('   Response:', revertResponse.data);
                        }
                    } catch (error) {
                        console.log('❌ Revert functionality failed');
                        console.log('   Error:', error.response?.data?.error || error.message);
                    }

                } else {
                    console.log('⚠️ No pending enrollments found to test with');
                    console.log('   Create some test enrollments first using create-sample-enrollments.js');
                }
            } else {
                console.log('❌ Failed to fetch pending enrollments');
                console.log('   Response:', pendingResponse.data);
            }
        } catch (error) {
            console.log('❌ Error fetching pending enrollments');
            console.log('   Error:', error.response?.data?.error || error.message);
        }

        console.log('\n🎯 Approve/Reject Test Complete!');
        console.log('\n📋 Next Steps:');
        console.log('   1. Open the RMS frontend in your browser');
        console.log('   2. Go to the "All Registrations" view');
        console.log('   3. Try clicking Approve/Reject buttons on pending students');
        console.log('   4. Check that students move to the appropriate tabs');
        console.log('   5. Verify the status updates in the Enrollment System');

    } catch (error) {
        console.error('❌ Test failed with error:', error.message);
    }
}

// Run the test
testApproveReject();
