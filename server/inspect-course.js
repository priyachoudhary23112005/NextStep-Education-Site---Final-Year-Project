const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');

dotenv.config();

async function inspectCourse() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('--- INDIVIDUAL COURSE INSPECTION ---');
  const course = await Course.findOne({ status: 'published' });
  if (course) {
    console.log(JSON.stringify(course.toObject(), null, 2));
  } else {
    console.log('No published courses found.');
  }
  process.exit(0);
}

inspectCourse();
