const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You are not authorized to perform this action.",
      });
    }
    next();
  };
};

module.exports = allowRoles;