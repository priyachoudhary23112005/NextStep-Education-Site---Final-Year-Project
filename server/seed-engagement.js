const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');
const Enrollment = require('./models/Enrollment');
const Payment = require('./models/Payment');
const Activity = require('./models/Activity');

dotenv.config();

async function seedEngagement() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    console.error('No admin found');
    process.exit(1);
  }
  
  const courses = await Course.find({ instructorId: admin.clerkId });
  console.log(`Found ${courses.length} courses for instructor ${admin.clerkId}`);
  
  // Clear old dummy data
  await Enrollment.deleteMany({ clerkId: admin.clerkId });
  await Payment.deleteMany({ clerkId: admin.clerkId });
  await Activity.deleteMany({ userId: admin.clerkId });

  // Create mock enrollments/payments
  for (let i = 0; i < 5; i++) {
    const randomCourse = courses[i % courses.length];
    
    await Enrollment.create({
      userId: admin._id, // Must be ObjectId
      clerkId: admin.clerkId,
      courseId: String(randomCourse._id),
      courseTitle: randomCourse.title,
      progress: Math.floor(Math.random() * 100),
      paymentStatus: 'paid'
    });

    await Payment.create({
      userId: admin.clerkId, // Schema says String
      courseId: String(randomCourse._id),
      courseTitle: randomCourse.title,
      amount: randomCourse.price || 499,
      status: 'completed',
      paidAt: new Date(Date.now() - Math.random() * 1000000000)
    });
  }

  // Create mock activities
  for (let i = 0; i < 3; i++) {
    await Activity.create({
      userId: admin.clerkId,
      type: i === 0 ? 'student_enrolled' : i === 1 ? 'payment' : 'course_complete',
      title: i === 0 ? 'New Student: Rahul M.' : i === 1 ? 'Sales: ₹499' : 'Course Completion!',
      icon: i === 0 ? '💎' : i === 1 ? '💰' : '🏆',
      createdAt: new Date(Date.now() - i * 86400000)
    });
  }

  console.log('Successfully seeded Engagement data');
  process.exit(0);
}

seedEngagement();
