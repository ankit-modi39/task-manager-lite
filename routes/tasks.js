const express = require('express');

const { Task } = require('../models');
const { ensureAuthenticated } = require('../middleware/auth');
const { validateTaskInput } = require('../utils/validators');

const router = express.Router();

router.get('/', ensureAuthenticated, async (req, res, next) => {
  try {
    const tasks = await Task.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'ASC']],
    });
    res.render('index', { tasks });
  } catch (err) {
    next(err);
  }
});

router.post('/add', ensureAuthenticated, async (req, res, next) => {
  try {
    const data = req.body || {};
    const wantsJson = req.is('application/json') || req.xhr;

    const error = validateTaskInput(data);
    if (error) return res.status(400).json({ error });

    let dueDate = null;
    const dueDateStr = (data.due_date || '').trim();
    if (dueDateStr) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDateStr)) {
        if (wantsJson) {
          return res.status(400).json({ error: 'Invalid date format. Please use YYYY-MM-DD format.' });
        }
        req.flash('error', 'Invalid date format. Please use YYYY-MM-DD format.');
        return res.redirect('/');
      }
      dueDate = dueDateStr;
    }

    const task = await Task.create({
      title: data.title,
      description: data.description || '',
      due_date: dueDate,
      user_id: req.user.id,
      completed: false,
    });

    if (wantsJson) {
      return res.json({
        id: task.id,
        title: task.title,
        description: task.description,
        due_date: task.due_date,
        completed: task.completed,
      });
    }
    req.flash('success', 'Task added successfully!');
    return res.redirect('/');
  } catch (err) {
    next(err);
  }
});

router.delete('/delete/:taskId', ensureAuthenticated, async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.taskId);
    if (!task) return res.status(404).end();
    if (task.user_id !== req.user.id) return res.status(403).end();
    await task.destroy();
    return res.status(204).end();
  } catch (err) {
    next(err);
  }
});

router.put('/update_status/:taskId', ensureAuthenticated, async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.taskId);
    if (!task) return res.status(404).end();
    if (task.user_id !== req.user.id) return res.status(403).end();

    if (!req.body || typeof req.body.completed === 'undefined') {
      return res.status(400).json({ error: 'Missing completed status' });
    }
    task.completed = Boolean(req.body.completed);
    await task.save();
    return res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
