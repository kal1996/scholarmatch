const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { Readable } = require("stream");
const app = require("./src/app");
const prisma = require("./src/utils/prisma");

// Stream-based in-memory Express dispatcher
function dispatch(app, { method = "GET", url = "/", headers = {}, body = null }) {
  return new Promise((resolve) => {
    const rawBody = body ? JSON.stringify(body) : "";
    const req = Readable.from(rawBody ? [Buffer.from(rawBody)] : []);

    const normalizedHeaders = {};
    for (const [k, v] of Object.entries(headers)) {
      normalizedHeaders[k.toLowerCase()] = v;
    }
    if (body) {
      normalizedHeaders["content-type"] = "application/json";
      normalizedHeaders["content-length"] = Buffer.byteLength(rawBody);
    }

    Object.assign(req, {
      method: method.toUpperCase(),
      url,
      originalUrl: url,
      headers: normalizedHeaders,
      get(name) {
        return normalizedHeaders[name.toLowerCase()] || undefined;
      },
      header(name) {
        return this.get(name);
      },
    });

    const resHeaders = {};
    let resolved = false;

    const finish = (statusCode, data) => {
      if (!resolved) {
        resolved = true;
        resolve({ status: statusCode, data });
      }
    };

    const res = {
      statusCode: 200,
      headersSent: false,
      status(code) {
        this.statusCode = code;
        return this;
      },
      setHeader(name, value) {
        resHeaders[name.toLowerCase()] = value;
      },
      getHeader(name) {
        return resHeaders[name.toLowerCase()];
      },
      set(name, value) {
        return this.setHeader(name, value);
      },
      json(obj) {
        this.headersSent = true;
        finish(this.statusCode, obj);
      },
      send(data) {
        this.headersSent = true;
        let parsed = data;
        try {
          parsed = JSON.parse(data);
        } catch (_) {}
        finish(this.statusCode, parsed);
      },
      end(data) {
        this.headersSent = true;
        let parsed = data;
        if (data) {
          try {
            parsed = JSON.parse(data);
          } catch (_) {}
        }
        finish(this.statusCode, parsed || null);
      },
    };

    app.handle(req, res, (err) => {
      if (err) {
        finish(500, { success: false, message: err.message });
      } else {
        finish(res.statusCode, null);
      }
    });
  });
}

async function runTests() {
  console.log("======================================================================");
  console.log("        SCHOLARMATCH FULL BACKEND FEATURE VERIFICATION SUITE         ");
  console.log("======================================================================");

  await prisma.$connect();

  let passed = 0;
  let failed = 0;

  async function request(path, options = {}) {
    return dispatch(app, {
      method: options.method || "GET",
      url: path,
      headers: options.headers || {},
      body: options.body || null,
    });
  }

  function assert(testName, condition, details = "") {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${testName}: ${details}`);
      failed++;
    }
  }

  try {
    // -------------------------------------------------------------
    // FEATURE 1: System Health & Base Endpoints
    // -------------------------------------------------------------
    console.log("\n--- [Step 1] System Health & Base Endpoints ---");
    const rootRes = await request("/");
    assert("Root API '/' returns 200 & status ok", rootRes.status === 200 && rootRes.data?.status === "ok");

    const healthRes = await request("/api/health");
    assert(
      "Health endpoint '/api/health' returns uptime & status",
      healthRes.status === 200 && healthRes.data?.status === "ok" && typeof healthRes.data?.uptime === "number"
    );

    // -------------------------------------------------------------
    // FEATURE 2: Public Scholarship Catalog & Filtering
    // -------------------------------------------------------------
    console.log("\n--- [Step 2] Public Scholarship Discovery & Filtering ---");
    const publicList = await request("/api/scholarships");
    assert(
      "Public scholarships returns list with items",
      publicList.status === 200 && publicList.data?.scholarships?.length > 0,
      `Count: ${publicList.data?.scholarships?.length}`
    );

    const filteredByCountry = await request("/api/scholarships?country=Ethiopia");
    assert(
      "Filter scholarships by country (Ethiopia)",
      filteredByCountry.status === 200 &&
        filteredByCountry.data?.scholarships?.every((s) => s.country?.toLowerCase() === "ethiopia")
    );

    const filteredBySearch = await request("/api/scholarships?search=Mastercard");
    assert(
      "Search scholarships by keyword 'Mastercard'",
      filteredBySearch.status === 200 && filteredBySearch.data?.scholarships?.length > 0
    );

    const singleScholarship = await request("/api/scholarships/1");
    assert(
      "Get scholarship details by ID #1",
      singleScholarship.status === 200 && singleScholarship.data?.scholarship?.id === 1
    );

    // -------------------------------------------------------------
    // FEATURE 3: Student Authentication with Fayda ID
    // -------------------------------------------------------------
    console.log("\n--- [Step 3] Student Authentication & Fayda ID ---");
    const uniqueStudentEmail = `student_step_${Date.now()}@example.com`;
    const regStudent = await request("/api/auth/register", {
      method: "POST",
      body: {
        name: "Yonas Tadesse",
        email: uniqueStudentEmail,
        password: "SecurePassword123!",
        faydaId: "1234 5678 9876",
      },
    });
    assert(
      "Student registration succeeds with Fayda ID",
      regStudent.status === 201 &&
        Boolean(regStudent.data?.token) &&
        regStudent.data?.user?.faydaId === "1234 5678 9876",
      JSON.stringify(regStudent.data)
    );

    const studentToken = regStudent.data?.token;
    const studentAuthHeader = { Authorization: `Bearer ${studentToken}` };

    const loginStudent = await request("/api/auth/login", {
      method: "POST",
      body: {
        email: uniqueStudentEmail,
        password: "SecurePassword123!",
      },
    });
    assert(
      "Student login validates password and issues JWT token",
      loginStudent.status === 200 && Boolean(loginStudent.data?.token)
    );

    const meRes = await request("/api/users/me", { headers: studentAuthHeader });
    assert(
      "Get /api/users/me returns authenticated student account details",
      meRes.status === 200 && meRes.data?.user?.email === uniqueStudentEmail
    );

    // -------------------------------------------------------------
    // FEATURE 4: Student Academic Profile Management
    // -------------------------------------------------------------
    console.log("\n--- [Step 4] Student Academic Profile Management ---");
    const updateProfileRes = await request("/api/profile", {
      method: "PUT",
      headers: studentAuthHeader,
      body: {
        university: "Addis Ababa University",
        major: "Software Engineering",
        degreeLevel: "BACHELOR",
        gpa: 3.85,
        graduationYear: 2026,
        country: "Ethiopia",
        phone: "+251912345678",
        skills: "Python, JavaScript, Machine Learning",
        interests: "AI, FinTech",
      },
    });
    assert(
      "Update student academic profile returns 200 with saved GPA and Major",
      updateProfileRes.status === 200 &&
        updateProfileRes.data?.profile?.gpa === 3.85 &&
        updateProfileRes.data?.profile?.major === "Software Engineering"
    );

    const getProfileRes = await request("/api/profile", { headers: studentAuthHeader });
    assert(
      "Get student profile returns populated academic data",
      getProfileRes.status === 200 &&
        getProfileRes.data?.profile?.university === "Addis Ababa University"
    );

    // -------------------------------------------------------------
    // FEATURE 5: AI / Algorithmic Smart Recommendations
    // -------------------------------------------------------------
    console.log("\n--- [Step 5] Algorithmic Smart Recommendation Engine ---");
    const recsRes = await request("/api/recommendations", { headers: studentAuthHeader });
    assert(
      "Recommendations engine computes match scores and reasons",
      recsRes.status === 200 &&
        Array.isArray(recsRes.data?.recommendations) &&
        recsRes.data.recommendations.length > 0 &&
        typeof recsRes.data.recommendations[0].score === "number" &&
        Array.isArray(recsRes.data.recommendations[0].reasons),
      `Top score: ${recsRes.data?.recommendations?.[0]?.score}%`
    );

    // -------------------------------------------------------------
    // FEATURE 6: Saved Scholarships Watchlist (Deadlines)
    // -------------------------------------------------------------
    console.log("\n--- [Step 6] Saved Scholarships (Watchlist & Deadlines) ---");
    const saveRes = await request("/api/saved-scholarships", {
      method: "POST",
      headers: studentAuthHeader,
      body: { scholarshipId: 1 },
    });
    assert("Save scholarship #1 succeeds", saveRes.status === 201);

    const duplicateSaveRes = await request("/api/saved-scholarships", {
      method: "POST",
      headers: studentAuthHeader,
      body: { scholarshipId: 1 },
    });
    assert(
      "Prevent duplicate scholarship saving returns 409 Conflict",
      duplicateSaveRes.status === 409
    );

    const savedListRes = await request("/api/saved-scholarships", { headers: studentAuthHeader });
    assert(
      "Get saved scholarships returns student's saved list",
      savedListRes.status === 200 && savedListRes.data?.savedScholarships?.length > 0
    );

    const deleteSavedRes = await request("/api/saved-scholarships/1", {
      method: "DELETE",
      headers: studentAuthHeader,
    });
    assert("Remove scholarship from saved list returns 200", deleteSavedRes.status === 200);

    // -------------------------------------------------------------
    // FEATURE 7: Student Application Submission & Tracking
    // -------------------------------------------------------------
    console.log("\n--- [Step 7] Student Application Lifecycle ---");
    const applyRes = await request("/api/applications", {
      method: "POST",
      headers: studentAuthHeader,
      body: {
        scholarshipId: 1,
        coverLetter: "I am passionate about building software solutions for education.",
        documentURL: "https://example.com/transcripts.pdf",
      },
    });
    assert(
      "Submit student application returns 201 with status PENDING",
      applyRes.status === 201 && applyRes.data?.application?.status === "PENDING"
    );

    const duplicateApplyRes = await request("/api/applications", {
      method: "POST",
      headers: studentAuthHeader,
      body: {
        scholarshipId: 1,
        coverLetter: "Trying again",
      },
    });
    assert(
      "Prevent duplicate application submission returns 409 Conflict",
      duplicateApplyRes.status === 409
    );

    const myAppsRes = await request("/api/applications", { headers: studentAuthHeader });
    assert(
      "Get student applications returns application history",
      myAppsRes.status === 200 && myAppsRes.data?.applications?.length > 0
    );

    const applicationId = applyRes.data?.application?.id;
    const singleAppRes = await request(`/api/applications/${applicationId}`, {
      headers: studentAuthHeader,
    });
    assert(
      "Get single application by ID returns application details",
      singleAppRes.status === 200 && singleAppRes.data?.application?.id === applicationId
    );

    const withdrawRes = await request(`/api/applications/${applicationId}`, {
      method: "PUT",
      headers: studentAuthHeader,
      body: { status: "WITHDRAWN" },
    });
    assert(
      "Student withdraw application sets status to WITHDRAWN",
      withdrawRes.status === 200 && withdrawRes.data?.application?.status === "WITHDRAWN"
    );

    // -------------------------------------------------------------
    // FEATURE 8: Scholarship Provider / Organizer Suite
    // -------------------------------------------------------------
    console.log("\n--- [Step 8] Scholarship Provider / Organizer Suite ---");
    const orgEmail = `org_step_${Date.now()}@example.com`;
    const regOrgRes = await request("/api/auth/register-organizer", {
      method: "POST",
      body: {
        name: "Ethiopian Youth Tech Foundation",
        email: orgEmail,
        password: "SecurePassword123!",
      },
    });
    assert(
      "Register scholarship provider returns 201 with ORGANIZER role",
      regOrgRes.status === 201 && regOrgRes.data?.user?.role === "ORGANIZER"
    );

    const orgToken = regOrgRes.data?.token;
    const orgAuthHeader = { Authorization: `Bearer ${orgToken}` };

    const updateOrgProfileRes = await request("/api/organizer/profile", {
      method: "PUT",
      headers: orgAuthHeader,
      body: {
        organizationName: "Ethiopian Youth Tech Foundation Global",
        country: "Ethiopia",
        description: "Empowering upcoming youth technologists.",
        website: "https://youthtech.org.et",
        contactEmail: "info@youthtech.org.et",
        phone: "+251111223344",
      },
    });
    assert(
      "Update organizer profile succeeds",
      updateOrgProfileRes.status === 200 &&
        updateOrgProfileRes.data?.profile?.organizationName ===
          "Ethiopian Youth Tech Foundation Global"
    );

    const createOrgScholarshipRes = await request("/api/organizer/scholarships", {
      method: "POST",
      headers: orgAuthHeader,
      body: {
        title: "East African AI Pioneers Grant 2026",
        description: "Comprehensive grant for emerging AI practitioners.",
        country: "Ethiopia",
        degreeLevel: "BACHELOR",
        fieldOfStudy: "Artificial Intelligence",
        minimumGPA: 3.2,
        fundingAmount: 25000,
        currency: "USD",
        deadline: new Date(Date.now() + 60 * 86400000).toISOString(),
      },
    });
    assert(
      "Organizer create scholarship succeeds",
      createOrgScholarshipRes.status === 201 &&
        Boolean(createOrgScholarshipRes.data?.scholarship?.id)
    );

    const orgScholarshipId = createOrgScholarshipRes.data?.scholarship?.id;

    const orgScholarshipsRes = await request("/api/organizer/scholarships", {
      headers: orgAuthHeader,
    });
    assert(
      "Organizer lists their posted scholarships",
      orgScholarshipsRes.status === 200 && orgScholarshipsRes.data?.scholarships?.length > 0
    );

    const toggleStatusRes = await request(`/api/organizer/scholarships/${orgScholarshipId}`, {
      method: "PUT",
      headers: orgAuthHeader,
      body: { isActive: false },
    });
    assert(
      "Organizer toggles scholarship active status",
      toggleStatusRes.status === 200 && toggleStatusRes.data?.scholarship?.isActive === false
    );

    // Student applies to seeded scholarship #1 (Mastercard Foundation)
    // Seeded organizer is user #2 with organizer profile #1
    const seededOrgLogin = await request("/api/auth/login", {
      method: "POST",
      body: {
        email: "organizer@scholarmatch.com",
        password: "Password123!",
      },
    });
    const seededOrgAuthHeader = {
      Authorization: `Bearer ${seededOrgLogin.data?.token}`,
    };

    const orgAppsRes = await request("/api/organizer/applications", {
      headers: seededOrgAuthHeader,
    });
    assert(
      "Organizer retrieves student applications for their scholarships",
      orgAppsRes.status === 200 &&
        Array.isArray(orgAppsRes.data?.applications) &&
        orgAppsRes.data.applications.length > 0
    );

    const seededAppId = orgAppsRes.data?.applications[0]?.id;
    const reviewAppRes = await request(
      `/api/organizer/applications/${seededAppId}/status`,
      {
        method: "PUT",
        headers: seededOrgAuthHeader,
        body: { status: "UNDER_REVIEW" },
      }
    );
    assert(
      "Organizer updates applicant review status to UNDER_REVIEW",
      reviewAppRes.status === 200 &&
        reviewAppRes.data?.application?.status === "UNDER_REVIEW" &&
        Boolean(reviewAppRes.data?.application?.user?.profile)
    );

    // Test GET /api/organizer/stats
    const orgStatsRes = await request("/api/organizer/stats", {
      headers: seededOrgAuthHeader,
    });
    assert(
      "Organizer retrieves aggregated KPI & analytics stats",
      orgStatsRes.status === 200 &&
        orgStatsRes.data?.hasProfile === true &&
        typeof orgStatsRes.data?.stats?.totalScholarships === "number" &&
        Array.isArray(orgStatsRes.data?.stats?.recentApplications)
    );

    // Test POST /api/organizer/scholarships/:id/duplicate
    const duplicateRes = await request(`/api/organizer/scholarships/${orgScholarshipId}/duplicate`, {
      method: "POST",
      headers: orgAuthHeader,
    });
    assert(
      "Organizer duplicates scholarship as draft",
      duplicateRes.status === 201 &&
        duplicateRes.data?.scholarship?.title?.includes("(Copy)") &&
        duplicateRes.data?.scholarship?.isActive === false
    );

    // Test PUT /api/organizer/applications/bulk-status
    const bulkStatusRes = await request("/api/organizer/applications/bulk-status", {
      method: "PUT",
      headers: seededOrgAuthHeader,
      body: {
        applicationIds: [seededAppId],
        status: "ACCEPTED",
      },
    });
    assert(
      "Organizer bulk updates applications status to ACCEPTED",
      bulkStatusRes.status === 200 &&
        bulkStatusRes.data?.count >= 1 &&
        bulkStatusRes.data?.applications?.[0]?.status === "ACCEPTED"
    );

    // Test GET /api/scholarships?provider=Mastercard includes organizer profile
    const providerFilterRes = await request("/api/scholarships?provider=Mastercard");
    assert(
      "Filter scholarships by provider includes organizer details",
      providerFilterRes.status === 200 &&
        providerFilterRes.data?.scholarships?.length > 0 &&
        providerFilterRes.data?.scholarships?.[0]?.organizer !== undefined
    );

    // -------------------------------------------------------------
    // FEATURE 9: Admin Portal, Analytics & Status Control
    // -------------------------------------------------------------
    console.log("\n--- [Step 9] Admin Portal & Application Controls ---");
    const adminLoginRes = await request("/api/auth/login", {
      method: "POST",
      body: {
        email: "admin@scholarmatch.com",
        password: "Password123!",
      },
    });
    assert(
      "Admin login succeeds with ADMIN role",
      adminLoginRes.status === 200 && adminLoginRes.data?.user?.role === "ADMIN"
    );

    const adminAuthHeader = {
      Authorization: `Bearer ${adminLoginRes.data?.token}`,
    };

    const adminAllAppsRes = await request("/api/applications/admin/all", {
      headers: adminAuthHeader,
    });
    assert(
      "Admin fetches all applications platform-wide",
      adminAllAppsRes.status === 200 && Array.isArray(adminAllAppsRes.data?.applications)
    );

    const adminUpdateStatusRes = await request(
      `/api/applications/admin/${seededAppId}/status`,
      {
        method: "PUT",
        headers: adminAuthHeader,
        body: { status: "ACCEPTED" },
      }
    );
    assert(
      "Admin updates application status to ACCEPTED",
      adminUpdateStatusRes.status === 200 &&
        adminUpdateStatusRes.data?.application?.status === "ACCEPTED"
    );

    // -------------------------------------------------------------
    // FEATURE 10: Security, Role Guards & Error Handling
    // -------------------------------------------------------------
    console.log("\n--- [Step 10] Security Guards & Error Handling ---");
    // Non-admin student trying admin route -> 403 Forbidden
    const forbiddenRes = await request("/api/applications/admin/all", {
      headers: studentAuthHeader,
    });
    assert(
      "Student blocked from admin route with 403 Forbidden",
      forbiddenRes.status === 403
    );

    // Unauthenticated request to protected route -> 401 Unauthorized
    const unauthRes = await request("/api/profile");
    assert(
      "Unauthenticated request rejected with 401 Unauthorized",
      unauthRes.status === 401
    );

    // Invalid login credentials -> 401
    const invalidLoginRes = await request("/api/auth/login", {
      method: "POST",
      body: {
        email: "nonexistent@scholarmatch.com",
        password: "WrongPassword!",
      },
    });
    assert(
      "Invalid login credentials returns 401",
      invalidLoginRes.status === 401
    );

    // 404 Route handling
    const notFoundRes = await request("/api/non-existent-endpoint");
    assert("Non-existent route returns 404 Not Found", notFoundRes.status === 404);

  } catch (err) {
    console.error("Test execution caught unexpected error:", err);
    failed++;
  } finally {
    console.log("\n======================================================================");
    console.log(`       TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log("======================================================================");
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
