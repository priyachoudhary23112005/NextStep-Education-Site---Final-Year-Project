const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');

dotenv.config();

async function adoptCourses() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    console.error('No admin user found');
    process.exit(1);
  }

  // Update EVERY course in the collection to be owned by this admin
  const result = await Course.updateMany(
    {},
    { $set: { instructorId: admin.clerkId } }
  );

  console.log(`Updated ALL ${result.modifiedCount} courses in the DB to be owned by ${admin.clerkId}`);
  
  // Verify
  const courses = await Course.find();
  const owners = [...new Set(courses.map(c => c.instructorId))];
  console.log('New Instructor IDs in DB:', owners);

  process.exit(0);
}

adoptCourses();
