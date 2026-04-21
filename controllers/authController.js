const User = require('../models/User');

const parseAdminEmails = () => {
  if (!process.env.ADMIN_EMAILS) return [];
  return process.env.ADMIN_EMAILS.split(',').map((email) => email.trim().toLowerCase());
};

const renderWithMessages = (res, view, data = {}) => {
  const { error, success } = res.locals.flashMessages || {};
  return res.render(view, {
    ...data,
    error,
    success,
  });
};

exports.getSignup = (req, res) => {
  renderWithMessages(res, 'pages/signup', { title: 'Create account' });
};

exports.getSignin = (req, res) => {
  renderWithMessages(res, 'pages/signin', { title: 'Sign in' });
};

exports.postSignup = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      req.session.flash = { error: 'An account with that email already exists.' };
      return res.redirect('/signup');
    }

    const adminEmails = parseAdminEmails();
    const user = await User.create({
      name,
      email,
      password,
      isAdmin: adminEmails.includes(email.toLowerCase()),
    });

    req.session.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    };
    req.session.flash = { success: 'Welcome aboard!' };
    return res.redirect('/');
  } catch (error) {
    console.error('Signup error', error);
    req.session.flash = { error: 'Unable to create account. Please try again.' };
    return res.redirect('/signup');
  }
};

exports.postSignin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const normalizedEmail = email.toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      req.session.flash = { error: 'No account found with that email.' };
      return res.redirect('/signin');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.session.flash = { error: 'Invalid credentials.' };
      return res.redirect('/signin');
    }

    const adminEmails = parseAdminEmails();
    const shouldBeAdmin = adminEmails.includes(normalizedEmail);

    // Keep persisted admin flag in sync with ADMIN_EMAILS for old accounts too.
    if (user.isAdmin !== shouldBeAdmin) {
      user.isAdmin = shouldBeAdmin;
      await user.save();
    }

    req.session.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      isAdmin: shouldBeAdmin,
    };
    req.session.flash = { success: 'Signed in successfully.' };
    return res.redirect('/');
  } catch (error) {
    console.error('Signin error', error);
    req.session.flash = { error: 'Unable to sign in. Please try again.' };
    return res.redirect('/signin');
  }
};

exports.signOut = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
};

