const express = require('express');
const passport = require('passport');

const router = express.Router();

router.get(
  '/login/google',
  passport.authenticate('google', { scope: ['openid', 'email', 'profile'], prompt: 'select_account' })
);

router.get(
  '/login/google/authorize',
  passport.authenticate('google', { failureRedirect: '/login', failureFlash: true }),
  (req, res) => res.redirect('/')
);

module.exports = router;
