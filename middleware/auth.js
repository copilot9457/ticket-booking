const User = require('../models/User');

const parseAdminEmails = () => {
  if (!process.env.ADMIN_EMAILS) return [];
  return process.env.ADMIN_EMAILS.split(',').map((email) => email.trim().toLowerCase());
};

function ensureAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.redirect('/signin');
}

function ensureGuest(req, res, next) {
  if (req.session && req.session.user) {
    return res.redirect('/');
  }
  return next();
}

async function ensureAdmin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/signin');
  }

  try {
    const user = await User.findById(req.session.user.id).select('name email isAdmin').lean();
    if (!user) {
      req.session.destroy(() => {});
      return res.redirect('/signin');
    }

    const adminEmails = parseAdminEmails();
    const shouldBeAdmin = Boolean(user.isAdmin) || adminEmails.includes((user.email || '').toLowerCase());

    req.session.user = {
      ...req.session.user,
      id: String(user._id),
      name: user.name,
      email: user.email,
      isAdmin: shouldBeAdmin,
    };

    if (shouldBeAdmin) {
      return next();
    }

    return res.status(403).render('pages/403', { title: 'Forbidden' });
  } catch (error) {
    console.error('Admin auth check error', error);
    return res.status(500).render('pages/500', { title: 'Server error' });
  }
}

module.exports = {
  ensureAuth,
  ensureGuest,
  ensureAdmin,
};

