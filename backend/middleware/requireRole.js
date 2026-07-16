function requireRole(user, allowedRoles = []) {
  if (!allowedRoles.includes(user.role)) {
    throw { status: 403, message: 'Forbidden' };
  }
}

module.exports = requireRole;
