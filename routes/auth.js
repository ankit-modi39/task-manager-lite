const express = require('express');
const rateLimit = require('express-rate-limit');
const passport = require('passport');

const { User, Task } = require('../models');
const { ensureAuthenticated } = require('../middleware/auth');
const { validatePassword } = require('../utils/validators');
const { sendVerificationEmail } = require('../utils/email');

const router = express.Router();

const signupLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 10 });
const loginLimiter = rateLimit({ windowMs: 60 * 1000, max: 5 });
const resendLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 3 });

router.get('/signup', (req, res) => {
  res.render('auth/signup');
});

router.post('/signup', signupLimiter, async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const { valid, error } = validatePassword(password || '');
    if (!valid) {
      req.flash('error', error);
      return res.redirect('/signup');
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      req.flash('error', 'Email already exists');
      return res.redirect('/signup');
    }

    const autoVerify = process.env.AUTO_VERIFY_EMAIL === 'true';

    const user = User.build({
      email,
      name,
      oauth_provider: 'local',
      email_verified: autoVerify,
    });
    await user.setPassword(password);
    await user.save();

    if (autoVerify) {
      req.flash('success', 'Account created! You can now log in.');
    } else {
      await sendVerificationEmail(user, req);
      req.flash('info', 'Please check your email to verify your account');
    }
    return res.redirect('/login');
  } catch (err) {
    next(err);
  }
});

router.get('/login', (req, res) => {
  res.render('auth/login');
});

router.post('/login', loginLimiter, (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.flash('error', (info && info.message) || 'Login failed');
      return res.redirect('/login');
    }
    req.logIn(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      return res.redirect('/');
    });
  })(req, res, next);
});

router.get('/logout', ensureAuthenticated, (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/login');
  });
});

router.get('/profile', ensureAuthenticated, async (req, res) => {
  const taskCount = await Task.count({ where: { user_id: req.user.id } });
  res.render('auth/profile', { taskCount });
});

router.post('/update-password', ensureAuthenticated, async (req, res, next) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;

    if (!current_password || !new_password || !confirm_password) {
      req.flash('error', 'All fields are required');
      return res.redirect('/profile');
    }
    if (new_password !== confirm_password) {
      req.flash('error', 'New passwords do not match');
      return res.redirect('/profile');
    }

    const user = await User.findByPk(req.user.id);
    const ok = await user.checkPassword(current_password);
    if (!ok) {
      req.flash('error', 'Current password is incorrect');
      return res.redirect('/profile');
    }

    await user.setPassword(new_password);
    await user.save();
    req.flash('success', 'Password updated successfully');
    res.redirect('/profile');
  } catch (err) {
    next(err);
  }
});

router.post('/delete-account', ensureAuthenticated, async (req, res, next) => {
  try {
    const userId = req.user.id;
    await Task.destroy({ where: { user_id: userId } });
    await User.destroy({ where: { id: userId } });
    req.logout((err) => {
      if (err) return next(err);
      req.flash('info', 'Your account has been deleted');
      res.redirect('/login');
    });
  } catch (err) {
    next(err);
  }
});

router.get('/verify/:token', async (req, res, next) => {
  try {
    const user = await User.findOne({ where: { verification_token: req.params.token } });
    if (!user) {
      req.flash('error', 'Invalid verification link');
      return res.redirect('/login');
    }
    if (user.email_verified) {
      req.flash('success', 'Email already verified. You can log in.');
      return res.redirect('/login');
    }
    if (user.token_expiration && user.token_expiration < new Date()) {
      req.flash('error', 'Verification link has expired. Please request a new one');
      return res.redirect('/login');
    }
    user.email_verified = true;
    await user.save();
    req.flash('success', 'Email verified successfully! You can now log in');
    res.redirect('/login');
  } catch (err) {
    next(err);
  }
});

router.get('/resend-verification', (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated()) return res.redirect('/');
  res.render('auth/resend_verification');
});

router.post('/resend-verification', resendLimiter, async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      req.flash('error', 'Email not found');
      return res.redirect('/resend-verification');
    }
    if (user.email_verified) {
      req.flash('info', 'Email already verified');
      return res.redirect('/login');
    }
    await sendVerificationEmail(user, req);
    req.flash('success', 'Verification email sent. Please check your inbox');
    res.redirect('/login');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
