const assert = require("node:assert/strict");
const test = require("node:test");

const prismaModulePath = require.resolve("../src/utils/prisma");
const controllerModulePath = require.resolve("../src/controllers/adminProviderController");

function createController(prisma) {
  const previousPrismaModule = require.cache[prismaModulePath];
  const previousControllerModule = require.cache[controllerModulePath];
  require.cache[prismaModulePath] = {
    id: prismaModulePath,
    filename: prismaModulePath,
    loaded: true,
    exports: prisma,
    children: [],
    paths: [],
  };
  delete require.cache[controllerModulePath];
  const controller = require(controllerModulePath);

  return {
    controller,
    restore() {
      if (previousPrismaModule) require.cache[prismaModulePath] = previousPrismaModule;
      else delete require.cache[prismaModulePath];
      if (previousControllerModule) require.cache[controllerModulePath] = previousControllerModule;
      else delete require.cache[controllerModulePath];
    },
  };
}

function createResponse() {
  return {
    statusCode: 200,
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
}

test("pending provider list filters pending profiles and omits private storage keys", async () => {
  let query;
  const { controller, restore } = createController({
    organizerProfile: {
      async findMany(options) {
        query = options;
        return [{
          id: 5,
          orgName: "Example Foundation",
          officialEmail: "provider@example.org",
          licenseNumber: "LIC-5",
          isTrustedDomain: true,
          docMatchesOrgName: false,
          website: "https://example.org",
          country: "Ethiopia",
          licenseDocUrl: "/api/admin/providers/5/verification-document",
          verificationDocStorageKey: "private-name.pdf",
          verificationStatus: "PENDING",
          user: { email: "provider@example.org" },
        }];
      },
    },
  });

  try {
    const response = createResponse();
    await controller.getPendingProviders({}, response, (error) => {
      throw error;
    });

    assert.deepEqual(query.where, { verificationStatus: "PENDING" });
    assert.equal(response.body.providers[0].isVerified, false);
    assert.equal(response.body.providers[0].officialEmail, "provider@example.org");
    assert.equal(response.body.providers[0].verificationDocUrl, "/api/admin/providers/5/verification-document");
    assert.equal(response.body.providers[0].isTrustedDomain, true);
    assert.equal(response.body.providers[0].docMatchesOrgName, false);
    assert.equal("verificationDocStorageKey" in response.body.providers[0], false);
  } finally {
    restore();
  }
});

test("provider approval requires a submitted license and marks verification status verified", async () => {
  let updateData;
  const { controller, restore } = createController({
    organizerProfile: {
      async findUnique() {
        return {
          id: 7,
          userId: 9,
          orgName: "Example Foundation",
          licenseNumber: "LIC-7",
          licenseDocUrl: "/license.pdf",
          verificationStatus: "PENDING",
          user: { email: "provider@example.org" },
        };
      },
      async update({ data }) {
        updateData = data;
        return { id: 7, ...data };
      },
    },
  });

  try {
    const response = createResponse();
    await controller.verifyProvider(
      { params: { id: "7" }, body: { action: "APPROVE" } },
      response,
      (error) => {
        throw error;
      }
    );

    assert.equal(updateData.verificationStatus, "VERIFIED");
    assert.equal(updateData.isVerified, true);
    assert.equal(updateData.rejectionReason, null);
    assert.ok(updateData.verifiedAt instanceof Date);
    assert.equal(response.body.provider.isVerified, true);
  } finally {
    restore();
  }
});

test("provider rejection requires and stores a meaningful reason", async () => {
  let updateData;
  const { controller, restore } = createController({
    organizerProfile: {
      async findUnique() {
        return {
          id: 8,
          userId: 10,
          orgName: "Example Foundation",
          licenseNumber: "LIC-8",
          licenseDocUrl: "/license.pdf",
          verificationStatus: "PENDING",
          user: { email: "provider@example.org" },
        };
      },
      async update({ data }) {
        updateData = data;
        return { id: 8, ...data };
      },
    },
  });

  try {
    const missingReason = createResponse();
    await controller.verifyProvider(
      { params: { id: "8" }, body: { action: "REJECT" } },
      missingReason,
      (error) => {
        throw error;
      }
    );
    assert.equal(missingReason.statusCode, 400);
    assert.equal(updateData, undefined);

    const rejected = createResponse();
    await controller.verifyProvider(
      {
        params: { id: "8" },
        body: { action: "REJECT", rejectionReason: "  License expired  " },
      },
      rejected,
      (error) => {
        throw error;
      }
    );

    assert.deepEqual(updateData, {
      verificationStatus: "REJECTED",
      isVerified: false,
      verifiedAt: null,
      rejectionReason: "License expired",
    });
    assert.equal(rejected.body.provider.isVerified, false);
  } finally {
    restore();
  }
});
