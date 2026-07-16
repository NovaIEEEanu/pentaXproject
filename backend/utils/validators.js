function validateEmail(email) {
  const re = /\S+@\S+\.\S+/;
  return typeof email === 'string' && re.test(email.trim());
}

function validateRegisterInput({ name, email, password, role, universityId } = {}) {
  const errors = [];
  if (!name || !name.trim()) errors.push('Name is required');
  if (!validateEmail(email)) errors.push('A valid email is required');
  if (typeof password !== 'string' || password.length < 8) errors.push('Password must be at least 8 characters');
  if (!['student', 'organizer'].includes(role)) errors.push('Role must be student or organizer');
  if (role === 'student' && (!universityId || !String(universityId).trim())) errors.push('University ID is required for students');
  return { valid: errors.length === 0, errors };
}

function validateEventInput({ title, description, date, location, capacity, category } = {}) {
  const errors = [];
  if (!title || !title.trim()) errors.push('Title is required');
  if (!description || !description.trim()) errors.push('Description is required');
  if (!location || !location.trim()) errors.push('Location is required');
  if (!date || Number.isNaN(new Date(date).getTime())) errors.push('A valid date is required');
  if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) errors.push('Capacity must be a positive integer');
  if (category && !['academic', 'social', 'sports', 'career', 'other'].includes(category)) errors.push('Invalid category');
  return { valid: errors.length === 0, errors };
}

module.exports = { validateEmail, validateRegisterInput, validateEventInput };
