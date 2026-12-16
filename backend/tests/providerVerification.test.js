const assert = require("node:assert/strict");
const test = require("node:test");
const localStore = require("../src/utils/localStore");
const { requireVerifiedProvider } = require("../src/middleware/organizerMiddleware");

async function runMiddleware(userId) {
  const req = { user: { id: userId } };
  const res = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextCalled = false;

  await requireVerifiedProvider(req, res, () => {
    nextCalled = true;
  });
  return { req, res, nextCalled };
}

test("requireVerifiedProvider rejects pending providers", async () => {
  const userId = Number.MAX_SAFE_INTEGER;
  localStore.data.organizerProfiles.push({
    id: userId,
    userId,
    organizationName: "Pending verification test",
    verificationStatus: "PENDING",
    isVerified: false,
  });
  try {
    const { req, res, nextCalled } = await runMiddleware(userId);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
    assert.equal(req.user.providerProfile.isVerified, false);
    assert.equal(nextCalled, false);
  } finally {
    const index = localStore.data.organizerProfiles.findIndex((profile) => profile.userId === userId);
    if (index !== -1) localStore.data.organizerProfiles.splice(index, 1);
  }
});

test("requireVerifiedProvider permits verified providers", async () => {
  const userId = Number.MAX_SAFE_INTEGER - 1;
  localStore.data.organizerProfiles.push({
    id: userId,
    userId,
    organizationName: "Verified provider test",
    verificationStatus: "VERIFIED",
    isVerified: true,
  });
  try {
    const { req, res, nextCalled } = await runMiddleware(userId);
    assert.equal(req.user.providerProfile.isVerified, true);
    assert.equal(req.organizerProfile.verificationStatus, "VERIFIED");
    assert.equal(res.statusCode, null);
    assert.equal(nextCalled, true);
  } finally {
    const index = localStore.data.organizerProfiles.findIndex((profile) => profile.userId === userId);
    if (index !== -1) localStore.data.organizerProfiles.splice(index, 1);
  }
});

test("requireVerifiedProvider rejects a profile whose persisted flag is false", async () => {
  const userId = Number.MAX_SAFE_INTEGER - 2;
  localStore.data.organizerProfiles.push({
    id: userId,
    userId,
    organizationName: "Status and flag mismatch test",
    verificationStatus: "VERIFIED",
    isVerified: false,
  });
  try {
    const { res, nextCalled } = await runMiddleware(userId);
    assert.equal(res.statusCode, 403);
    assert.equal(nextCalled, false);
  } finally {
    const index = localStore.data.organizerProfiles.findIndex((profile) => profile.userId === userId);
    if (index !== -1) localStore.data.organizerProfiles.splice(index, 1);
  }
});
