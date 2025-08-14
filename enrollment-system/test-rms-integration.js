const fetch = require('node-fetch');

const testRMSIntegration = async () => {
  try {
    console.log('🧪 Testing RMS Integration...\n');

    // Test 1: Check if enrollment system is running
    console.log('1️⃣ Testing enrollment system health...');
    try {
      const healthResponse = await fetch('http://localhost:5000/api/health');
      if (healthResponse.ok) {
        const healthData = await healthResponse.json();
        console.log('✅ Enrollment system is running');
        console.log(`   Service: ${healthData.service}`);
        console.log(`   Status: ${healthData.status}`);
      } else {
        console.log('❌ Enrollment system health check failed');
        return;
      }
    } catch (error) {
      console.log('❌ Cannot connect to enrollment system');
      console.log('   Make sure the enrollment system is running on port 5000');
      return;
    }

    // Test 2: Check debug endpoint
    console.log('\n2️⃣ Testing debug endpoint...');
    try {
      const debugResponse = await fetch('http://localhost:5000/api/enrollment/debug/enrollments');
      if (debugResponse.ok) {
        const debugData = await debugResponse.json();
        console.log(`✅ Debug endpoint working! Found ${debugData.count} enrollments`);
        
        if (debugData.enrollments.length > 0) {
          console.log('\n📊 Sample enrollment data:');
          const sample = debugData.enrollments[0];
          console.log(`   ID: ${sample.id}`);
          console.log(`   Status: ${sample.status}`);
          console.log(`   Student: ${sample.student?.first_name} ${sample.student?.last_name}`);
          console.log(`   Course: ${sample.course?.code} - ${sample.course?.name}`);
          console.log(`   Semester: ${sample.semester}`);
          console.log(`   Year Level: ${sample.year_level}`);
          console.log(`   Academic Year: ${sample.academic_year}`);
        }
      } else {
        console.log('❌ Debug endpoint failed');
      }
    } catch (error) {
      console.log('❌ Debug endpoint error:', error.message);
    }

    // Test 3: Check RMS pending endpoint
    console.log('\n3️⃣ Testing RMS pending endpoint...');
    try {
      const rmsResponse = await fetch('http://localhost:5000/api/enrollment/rms/pending');
      if (rmsResponse.ok) {
        const rmsData = await rmsResponse.json();
        console.log(`✅ RMS endpoint working! Found ${rmsData.count} pending enrollments`);
        
        if (rmsData.enrollments.length > 0) {
          console.log('\n📊 Sample RMS enrollment data:');
          const sample = rmsData.enrollments[0];
          console.log(`   Registration No: ${sample.regNo}`);
          console.log(`   Name: ${sample.name}`);
          console.log(`   Student ID: ${sample.studentId}`);
          console.log(`   Course: ${sample.course} - ${sample.courseName}`);
          console.log(`   Department: ${sample.department}`);
          console.log(`   Semester: ${sample.semester}`);
          console.log(`   Academic Year: ${sample.academicYear}`);
          console.log(`   Credits: ${sample.credits}`);
          console.log(`   Date: ${sample.date}`);
          console.log(`   Status: ${sample.status}`);
        }
      } else {
        console.log('❌ RMS endpoint failed');
      }
    } catch (error) {
      console.log('❌ RMS endpoint error:', error.message);
    }

    console.log('\n🎉 RMS Integration Test Complete!');
    
    if (debugData?.count > 0) {
      console.log(`\n📋 Summary:`);
      console.log(`   Total enrollments in system: ${debugData.count}`);
      console.log(`   Pending enrollments for RMS: ${rmsData?.count || 0}`);
      console.log(`   Ready for RMS integration: ${rmsData?.count > 0 ? '✅ Yes' : '❌ No'}`);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

// Run the test
testRMSIntegration();
