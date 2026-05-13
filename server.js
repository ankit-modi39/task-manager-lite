require('dotenv').config();
const fs = require('fs');
const path = require('path');

const app = require('./app');
const { sequelize, DATABASE_PATH } = require('./config/database');
require('./models');

const PORT = process.env.PORT || 5000;

async function start() {
  fs.mkdirSync(path.dirname(DATABASE_PATH), { recursive: true });
  await sequelize.sync();
  app.listen(PORT, () => {
    console.log(`Task Manager running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
