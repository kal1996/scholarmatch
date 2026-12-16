const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { Readable } = require("stream");
const app = require("./src/app");
const prisma = require("./src/utils/prisma");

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
      json(data) {
        finish(this.statusCode || 200, data);
        return this;
      },
      send(data) {
        let parsed = data;
        if (typeof data === "string") {
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
        }
        finish(this.statusCode || 200, parsed);
        return this;
      },
      end(data) {
        finish(this.statusCode || 200, data || null);
        return this;
      },
    };

    app(req, res, (err) => {
      if (err) {
        finish(500, { error: err.message });
      } else {
        finish(404, { message: "Not Found" });
      }
    });
  });
}

async function run() {
  console.log("======================================================================");
  console.log("       VERIFYING POST CREATION & DYNAMIC FETCHING WORKFLOW            ");
  console.log("======================================================================");

  await prisma.$connect();

  // 1. Initial GET /api/scholarships
  console.log("\n[Test 1] Initial Fetch: GET /api/scholarships");
  const initialFetch = await dispatch(app, { method: "GET", url: "/api/scholarships" });
  console.log(`Status: ${initialFetch.status}, Found: ${initialFetch.data?.count || initialFetch.data?.scholarships?.length} scholarships`);
  if (initialFetch.status !== 200 || !Array.isArray(initialFetch.data?.scholarships)) {
    throw new Error("Failed to fetch initial scholarships");
  }
  const initialCount = initialFetch.data.scholarships.length;

  // 2. Submit / Create a new scholarship post via POST /api/scholarships
  console.log("\n[Test 2] User Creates/Submits Post via POST /api/scholarships");
  const newPostData = {
    title: "Global Tech Future Leaders Fellowship 2026",
    description: "Full tuition scholarship and living stipend for international students in Computer Science and Engineering.",
    provider: "Global Technology Alliance",
    degreeLevel: "MASTER",
    fieldOfStudy: "Computer Science",
    country: "Ethiopia",
    fundingAmount: 55000,
    currency: "USD",
    deadline: new Date(Date.now() + 90 * 86400000).toISOString(),
    eligibility: "Bachelor degree with minimum GPA of 3.2 in relevant technical field.",
    applicationURL: "https://globaltech.org/apply",
    isActive: true,
  };

  const createRes = await dispatch(app, {
    method: "POST",
    url: "/api/scholarships",
    body: newPostData,
  });
  console.log(`Status: ${createRes.status}`);
  console.log(`Response message: ${createRes.data?.message}`);
  console.log(`Created Post ID: ${createRes.data?.scholarship?.id}`);
  console.log(`Created Post Title: ${createRes.data?.scholarship?.title}`);

  if (createRes.status !== 201 || !createRes.data?.scholarship?.id) {
    throw new Error("Failed to create scholarship post!");
  }

  const createdId = createRes.data.scholarship.id;

  // 3. Dynamic Re-fetch: GET /api/scholarships
  console.log("\n[Test 3] Dynamic Re-fetch: Verify Post is fetched and present in Homepage Feed");
  const reFetch = await dispatch(app, { method: "GET", url: "/api/scholarships" });
  console.log(`Status: ${reFetch.status}, Found: ${reFetch.data?.count || reFetch.data?.scholarships?.length} scholarships`);

  const matchingPost = reFetch.data?.scholarships?.find((s) => s.id === createdId);
  if (!matchingPost) {
    throw new Error(`Newly created post with ID ${createdId} was NOT returned by GET /api/scholarships!`);
  }

  console.log(`[PASS] Post ID ${matchingPost.id} was dynamically fetched from the backend!`);
  console.log(`       Title: "${matchingPost.title}"`);
  console.log(`       Provider: "${matchingPost.provider}"`);
  console.log(`       Funding: ${matchingPost.currency} ${matchingPost.fundingAmount}`);
  console.log(`       Total Count increased from ${initialCount} to ${reFetch.data.scholarships.length}`);

  // 4. Test Single Post Retrieval: GET /api/scholarships/:id
  console.log(`\n[Test 4] Fetch Single Post Details: GET /api/scholarships/${createdId}`);
  const singleFetch = await dispatch(app, { method: "GET", url: `/api/scholarships/${createdId}` });
  if (singleFetch.status !== 200 || singleFetch.data?.scholarship?.id !== createdId) {
    throw new Error("Failed to retrieve single post details!");
  }
  console.log(`[PASS] Single post details fetched successfully (Status: ${singleFetch.status})`);

  console.log("\n======================================================================");
  console.log("       ALL WORKFLOW VERIFICATION CHECKS PASSED SUCCESSFULLY!          ");
  console.log("======================================================================");
}

run().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
