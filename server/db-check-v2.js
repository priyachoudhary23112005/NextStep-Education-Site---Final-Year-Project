const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');

dotenv.config();

async function checkDB() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const users = await User.find();
  console.log('--- USERS ---');
  console.log(users.map(u => ({ clerkId: u.clerkId, role: u.role, fullName: u.fullName })));

  const courses = await Course.find();
  console.log('--- COURSES (First 3) ---');
  console.log(courses.slice(0, 3).map(c => ({ title: c.title, instructorId: c.instructorId, status: c.status })));
  console.log('Total Courses:', courses.length);
  
  const owners = [...new Set(courses.map(c => c.instructorId))];
  console.log('Unique Instructors in DB:', owners);

  process.exit(0);
}

checkDB();
