const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');

dotenv.config();

async function adoptPrity() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  // Find users with name containing Prity
  const users = await User.find({ fullName: /Prity/i });
  console.log('Found matching users:', users.map(u => ({ clerkId: u.clerkId, fullName: u.fullName })));

  if (users.length === 0) {
    console.error('No user found with name Prity');
    process.exit(1);
  }

  // Update ALL courses to have the first matching user as instructor
  const prity = users[0];
  const result = await Course.updateMany(
    {},
    { $set: { instructorId: prity.clerkId, status: 'published' } }
  );

  console.log(`Adopted ${result.modifiedCount} courses to ${prity.fullName} (${prity.clerkId})`);
  process.exit(0);
}

adoptPrity();
