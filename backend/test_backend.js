const http = require("http");
const app = require("./src/app");
const prisma = require("./src/utils/prisma");

async function runTests() {
  console.log("==================================================");
  console.log("       STARTING SCHOLARMATCH BACKEND TEST SUITE   ");
  console.log("==================================================");

  // Initialize db layer
  await prisma.$connect();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;

  console.log(`Test server running on ${baseUrl}`);

  let passed = 0;
  let failed = 0;

  async function request(path, options = {}) {
    const url = `${baseUrl}${path}`;
    const headers = options.headers || {};
    if (options.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(url, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const data = await res.json().catch(() => null);
    return { status: res.status, data };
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
    // 1. Health check
    const health = await request("/api/health");
    assert("Health check returns 200", health.status === 200 && health.data?.status === "ok");

    // 2. Public scholarships list
    const scholarships = await request("/api/scholarships");
    assert(
      "Public scholarships returns list with items",
      scholarships.status === 200 && scholarships.data?.scholarships?.length > 0,
      `count: ${scholarships.data?.scholarships?.length}`
    );

    // 3. Single scholarship by id
    const single = await request("/api/scholarships/1");
    assert(
      "Get scholarship #1 returns correct details",
      single.status === 200 && single.data?.scholarship?.id === 1,
      `id: ${single.data?.scholarship?.id}`
    );

    // 4. Student registration with Fayda ID
    const studentEmail = `student_test_${Date.now()}@example.com`;
    const regStudent = await request("/api/auth/register", {
      method: "POST",
      body: {
        name: "Dawit Wolde",
        email: studentEmail,
        password: "SecurePassword123!",
        faydaId: "9876 5432 1098",
      },
    });
    assert(
      "Student registration succeeds with Fayda ID",
      regStudent.status === 201 &&
        regStudent.data?.token &&
        regStudent.data?.user?.faydaId === "9876 5432 1098",
      JSON.stringify(regStudent.data)
    );

    const studentToken = regStudent.data?.token;
    const studentAuthHeader = { Authorization: `Bearer ${studentToken}` };

    // 5. Student login
    const loginStudent = await request("/api/auth/login", {
      method: "POST",
      body: {
        email: studentEmail,
        password: "SecurePassword123!",
      },
    });
    assert(
      "Student login succeeds with valid token",
      loginStudent.status === 200 && Boolean(loginStudent.data?.token)
    );

    // 6. User profile me endpoint
    const me = await request("/api/users/me", { headers: studentAuthHeader });
    assert(
      "Get /api/users/me returns authenticated student with Fayda ID",
      me.status === 200 && me.data?.user?.faydaId === "9876 5432 1098"
    );

    // 7. Student profile update
    const updateProfile = await request("/api/profile", {
      method: "PUT",
      headers: studentAuthHeader,
      body: {
        university: "Addis Ababa University",
        major: "Computer Science",
        degreeLevel: "BACHELOR",
        gpa: 3.9,
        graduationYear: 2027,
        country: "Ethiopia",
        phone: "+251911998877",
        skills: "Python, AI, React",
      },
    });
    assert(
      "Update student profile returns 200 with saved data",
      updateProfile.status === 200 && updateProfile.data?.profile?.gpa === 3.9
    );

    // 8. Get student profile
    const getProfile = await request("/api/profile", { headers: studentAuthHeader });
    assert(
      "Get student profile retrieves updated GPA and University",
      getProfile.status === 200 &&
        getProfile.data?.profile?.university === "Addis Ababa University"
    );

    // 9. Recommendations
    const recs = await request("/api/recommendations", { headers: studentAuthHeader });
    assert(
      "Recommendations returns ranked matches for student profile",
      recs.status === 200 && Array.isArray(recs.data?.recommendations) && recs.data.recommendations.length > 0,
      `recs: ${recs.data?.recommendations?.length}`
    );

    // 10. Save scholarship
    const save = await request("/api/saved-scholarships", {
      method: "POST",
      headers: studentAuthHeader,
      body: { scholarshipId: 1 },
    });
    assert("Save scholarship #1 succeeds", save.status === 201);

    // 11. Get saved scholarships
    const savedList = await request("/api/saved-scholarships", { headers: studentAuthHeader });
    assert(
      "Get saved scholarships returns saved list",
      savedList.status === 200 && savedList.data?.savedScholarships?.length > 0
    );

    // 12. Apply for scholarship
    const apply = await request("/api/applications", {
      method: "POST",
      headers: studentAuthHeader,
      body: {
        scholarshipId: 1,
        coverLetter: "I am passionate about studying technology and giving back to my community.",
      },
    });
    assert(
      "Submit application returns 201 with application status PENDING",
      apply.status === 201 && apply.data?.application?.status === "PENDING"
    );

    // 13. Get student applications
    const myApps = await request("/api/applications", { headers: studentAuthHeader });
    assert(
      "Get student applications contains submitted application",
      myApps.status === 200 && myApps.data?.applications?.length > 0
    );

    // 14. Organizer registration
    const orgEmail = `org_test_${Date.now()}@example.com`;
    const regOrg = await request("/api/auth/register-organizer", {
      method: "POST",
      body: {
        name: "African Tech Foundation",
        email: orgEmail,
        password: "SecurePassword123!",
      },
    });
    assert(
      "Organizer registration succeeds with ORGANIZER role",
      regOrg.status === 201 && regOrg.data?.user?.role === "ORGANIZER"
    );

    const orgToken = regOrg.data?.token;
    const orgAuthHeader = { Authorization: `Bearer ${orgToken}` };

    // 15. Organizer profile setup & update
    const orgProfile = await request("/api/organizer/profile", {
      method: "PUT",
      headers: orgAuthHeader,
      body: {
        organizationName: "African Tech Foundation Global",
        country: "Ethiopia",
        description: "Supporting tech innovators in East Africa",
        website: "https://africatech.example.com",
      },
    });
    assert(
      "Update organizer profile returns 200 with saved organization name",
      orgProfile.status === 200 &&
        orgProfile.data?.profile?.organizationName === "African Tech Foundation Global"
    );

    // 16. Organizer create scholarship
    const createSchol = await request("/api/organizer/scholarships", {
      method: "POST",
      headers: orgAuthHeader,
      body: {
        title: "East Africa Future Tech Leaders Grant",
        description: "Grant for talented software engineering students.",
        country: "Ethiopia",
        degreeLevel: "BACHELOR",
        fieldOfStudy: "Software Engineering",
        minimumGPA: 3.0,
        fundingAmount: 15000,
        currency: "USD",
        deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
    });
    assert(
      "Organizer create scholarship succeeds",
      createSchol.status === 201 && Boolean(createSchol.data?.scholarship?.id)
    );

    // 17. Organizer view own scholarships
    const orgSchols = await request("/api/organizer/scholarships", { headers: orgAuthHeader });
    assert(
      "Organizer gets list of their posted scholarships",
      orgSchols.status === 200 && orgSchols.data?.scholarships?.length > 0
    );

    // 18. Organizer view applications
    const orgApps = await request("/api/organizer/applications", { headers: orgAuthHeader });
    assert(
      "Organizer gets applications query with 200",
      orgApps.status === 200 && Array.isArray(orgApps.data?.applications)
    );

  } catch (err) {
    console.error("Test execution error:", err);
    failed++;
  } finally {
    server.close();
    console.log("==================================================");
    console.log(`  TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log("==================================================");
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
