// Simple integration key check to secure system-to-system endpoints
module.exports = function integrationAuth(req, res, next) {
  try {
    const configuredKey = process.env.INTEGRATION_KEY || 'dev-integration-key';
    const providedKey = req.header('x-integration-key');

    if (!providedKey || providedKey !== configuredKey) {
      return res.status(401).json({ success: false, error: 'Unauthorized integration request' });
    }

    next();
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Integration auth error' });
  }
};

