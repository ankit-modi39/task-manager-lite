const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const csurf = require('csurf');
const passport = require('passport');
const rateLimit = require('express-rate-limit');

require('./auth/passport');

const authRoutes = require('./routes/auth');
const oauthRoutes = require('./routes/oauth');
const taskRoutes = require('./routes/tasks');

const app = express();

app.set('trust proxy', 1);

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use('/static', express.static(path.join(__dirname, 'static')));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SECRET_KEY || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());
app.use(flash());

const csrfProtection = csurf();
app.use(csrfProtection);

const defaultLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(defaultLimiter);

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  res.locals.csrfToken = req.csrfToken();
  res.locals.googleEnabled = googleEnabled;
  res.locals.flashMessages = {
    success: req.flash('success'),
    error: req.flash('error'),
    info: req.flash('info'),
    default: req.flash('message'),
  };
  next();
});

app.use('/', authRoutes);
app.use('/', oauthRoutes);
app.use('/', taskRoutes);

app.use((req, res) => {
  res.status(404).render('404');
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).render('403');
  }
  console.error(err);
  res.status(500).render('500');
});

module.exports = app;
