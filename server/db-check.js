const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');

dotenv.config();

async function checkDB() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const courses = await Course.find();
  console.log(`Total Courses in DB: ${courses.length}`);
  
  const instructors = [...new Set(courses.map(c => c.instructorId))];
  console.log('Unique Instructor IDs in DB:', instructors);

  const users = await User.find();
  console.log(`Total Users in DB: ${users.length}`);
  console.log('All Users IDs:', users.map(u => ({ clerkId: u.clerkId, role: u.role })));

  process.exit(0);
}

checkDB();
