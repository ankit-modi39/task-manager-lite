const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');

class User extends Model {
  async setPassword(password) {
    this.password_hash = await bcrypt.hash(password, 10);
  }

  async checkPassword(password) {
    if (!this.password_hash) return false;
    return bcrypt.compare(password, this.password_hash);
  }
}

User.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING(120), unique: true, allowNull: false },
    password_hash: { type: DataTypes.STRING(256), allowNull: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    oauth_id: { type: DataTypes.STRING(100), allowNull: true },
    oauth_provider: { type: DataTypes.STRING(20), allowNull: true },
    email_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
    verification_token: { type: DataTypes.STRING(100), allowNull: true },
    token_expiration: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: false,
  }
);

module.exports = User;
