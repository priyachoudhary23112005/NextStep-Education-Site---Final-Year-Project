const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  clerkId: { type: String, required: true, unique: true },
  email: { type: String, required: true },  // ✅ removed unique:true to prevent duplicate key errors on sync
  fullName: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  role: { type: String, enum: ['student', 'educator', 'admin'], default: 'student' },
  educatorStatus: { type: String, enum: ['pending', 'approved', 'rejected', null], default: null },

  // ✅ Ban support for admin panel
  isBanned: { type: Boolean, default: false },
  banReason: { type: String, default: '' },

  profile: {
    bio: { type: String, default: '' },
    phone: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    website: { type: String, default: '' },
    location: { type: String, default: '' },
    portfolio: { type: String, default: '' },
    interests: [{ type: String }],
    skills: [{ type: String }],
    subjectExpertise: [{ type: String }],
    experience: { type: String, default: '' },
    education: [{
      degree: { type: String, default: '' },
      institution: { type: String, default: '' },
      year: { type: String, default: '' },
      grade: { type: String, default: '' },
    }],
    projects: [{
      name: { type: String, default: '' },
      description: { type: String, default: '' },
      techStack: { type: String, default: '' },
      link: { type: String, default: '' },
    }],
  },

  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],

  certificates: [
    {
      courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
      issuedAt: { type: Date, default: Date.now },
      certificateUrl: { type: String, default: '' },
    }
  ],

  isProfileComplete: { type: Boolean, default: false },
  lastLogin: { type: Date, default: Date.now },

  // ✅ firstName and lastName for display
  firstName: { type: String, default: '' },
  lastName: { type: String, default: '' },

}, { timestamps: true })

module.exports = mongoose.model('User', userSchema)
