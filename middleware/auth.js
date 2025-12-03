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

function ensureAdmin(req, res, next) {
  if (req.session && req.session.user && req.session.user.isAdmin) {
    return next();
  }
  return res.status(403).render('pages/403', { title: 'Forbidden' });
}

module.exports = {
  ensureAuth,
  ensureGuest,
  ensureAdmin,
};

