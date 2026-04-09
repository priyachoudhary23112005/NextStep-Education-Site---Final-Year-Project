const adminOnly = (req, res, next) => {
   console.log("DEBUG USER:", req.dbUser) 
  if (!req.dbUser || req.dbUser.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}

const educatorOnly = (req, res, next) => {
  if (!req.dbUser || (req.dbUser.role !== 'educator' && req.dbUser.role !== 'admin')) {
    return res.status(403).json({ error: 'Educator access required' })
  }
  next()
}

module.exports = { adminOnly, educatorOnly }