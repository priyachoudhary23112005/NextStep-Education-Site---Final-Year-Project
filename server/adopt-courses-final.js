const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');

dotenv.config();

async function adoptCoursesFinal() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    console.error('No admin found');
    process.exit(1);
  }

  // Update ALL courses to have this admin as instructor and be 'published'
  const result = await Course.updateMany(
    {},
    { $set: { instructorId: admin.clerkId, status: 'published' } }
  );

  console.log(`Final Update: Re-assigned and published ${result.modifiedCount} courses for user ${admin.clerkId}`);
  
  process.exit(0);
}

adoptCoursesFinal();
