const { validateProviderDomain } = require("../utils/providerDomainValidation");

function validateProviderDomainRequest(req, res, next) {
  const result = validateProviderDomain(req.body?.officialEmail, req.body?.website);
  if (!result.valid) {
    return res.status(400).json({
      success: false,
      field: result.field,
      message: result.message,
    });
  }

  req.providerDomainVerification = result;
  next();
}

module.exports = {
  validateProviderDomainRequest,
};
