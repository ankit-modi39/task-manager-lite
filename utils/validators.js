function validateTaskInput(data) {
  if (!data || !data.title) return 'Title is required';
  if ((data.title || '').length > 100) return 'Title must be less than 100 characters';
  return null;
}

function validatePassword(password) {
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (!/\d/.test(password)) {
    return { valid: false, error: 'Password must contain at least one digit.' };
  }
  if (!/[A-Za-z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one letter.' };
  }
  return { valid: true, error: null };
}

module.exports = { validateTaskInput, validatePassword };
