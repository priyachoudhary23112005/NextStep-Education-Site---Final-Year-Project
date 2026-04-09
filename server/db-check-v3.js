const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');

dotenv.config();

async function checkDB() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const courseStats = await Course.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  console.log('--- Course Statuses ---');
  console.log(courseStats);

  const courses = await Course.find({ status: 'published' });
  console.log('--- Published Courses ---');
  console.log(courses.map(c => ({ title: c.title, instructorId: c.instructorId })));

  process.exit(0);
}

checkDB();
