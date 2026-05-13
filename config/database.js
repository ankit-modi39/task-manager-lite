const path = require('path');
const { Sequelize } = require('sequelize');

const BASE_DIR = path.resolve(__dirname, '..');
const DATABASE_PATH = path.join(BASE_DIR, 'instance', 'task_manager.db');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: DATABASE_PATH,
  logging: false,
});

module.exports = { sequelize, DATABASE_PATH };
