const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');
const Enrollment = require('./models/Enrollment');
const Payment = require('./models/Payment');

dotenv.config();

async function simulateStats() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const admin = await User.findOne({ role: 'admin' });
  const educatorId = admin.clerkId;
  console.log('Simulating for Educator:', educatorId);

  const educatorCourses = await Course.find({ instructorId: educatorId });
  const educatorCourseIds = educatorCourses.map(c => String(c._id));
  console.log(`Total Courses Found: ${educatorCourses.length}`);

  const enrollments = await Enrollment.find({
    courseId: { $in: educatorCourseIds }
  });
  console.log(`Total Enrollments Found: ${enrollments.length}`);

  const payments = await Payment.find({
    courseId: { $in: educatorCourseIds },
    status: 'completed'
  });
  console.log(`Total Payments Found: ${payments.length}`);

  const totalRevenue = payments.reduce((s, p) => s + (p.amount || 0), 0);
  console.log(`Total Revenue Calculated: ₹${totalRevenue}`);

  process.exit(0);
}

simulateStats();
