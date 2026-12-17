const fs = require("fs");
const path = require("path");
const {
  defaultRoles,
  defaultUsers,
  defaultStudentProfiles,
  defaultOrganizerProfiles,
  defaultRecommenderProfiles,
  defaultCategories,
  defaultScholarships,
  defaultDocuments,
  defaultApplications,
  defaultSavedScholarships,
  defaultRecommendationRequests,
  defaultRecommendationLetters,
  defaultNotifications,
  defaultEvaluations,
  defaultReports,
  defaultAdminActivities,
  defaultSystemSettings,
} = require("./seedData");

const DATA_DIR = path.join(__dirname, "../../data");
const STORE_FILE = path.join(DATA_DIR, "dev_store.json");

function normalizeOrganizerProfile(profile) {
  const verificationStatus =
    profile.verificationStatus || (profile.isVerified === false ? "PENDING" : "VERIFIED");
  const orgName = profile.orgName || profile.organizationName;
  const officialEmail = profile.officialEmail || profile.contactEmail || null;
  const licenseDocUrl = profile.licenseDocUrl || profile.verificationDocUrl || null;

  return {
    ...profile,
    orgName,
    organizationName: orgName,
    officialEmail,
    contactEmail: officialEmail,
    licenseDocUrl,
    verificationDocUrl: licenseDocUrl,
    licenseNumber: profile.licenseNumber || null,
    isTrustedDomain: profile.isTrustedDomain === true,
    docMatchesOrgName: profile.docMatchesOrgName === true,
    verificationStatus,
    isVerified: profile.isVerified ?? verificationStatus === "VERIFIED",
    verifiedAt: profile.verifiedAt ? new Date(profile.verifiedAt) : null,
  };
}

class LocalStore {
  constructor() {
    this.data = {
      roles: [...defaultRoles],
      users: [...defaultUsers],
      studentProfiles: [...defaultStudentProfiles],
      organizerProfiles: defaultOrganizerProfiles.map(normalizeOrganizerProfile),
      recommenderProfiles: [...defaultRecommenderProfiles],
      categories: [...defaultCategories],
      scholarships: defaultScholarships.map((scholarship) => ({
        ...scholarship,
        publicationStatus: scholarship.publicationStatus || "APPROVED",
        categoryId: scholarship.categoryId || null,
      })),
      documents: [...defaultDocuments],
      applications: [...defaultApplications],
      savedScholarships: [...defaultSavedScholarships],
      recommendationRequests: [...defaultRecommendationRequests],
      recommendationLetters: [...defaultRecommendationLetters],
      notifications: [...defaultNotifications],
      evaluations: [...defaultEvaluations],
      reports: [...defaultReports],
      complaints: [],
      adminActivities: [...defaultAdminActivities],
      systemSettings: [...defaultSystemSettings],
    };

    this.loadFromFile();
  }

  loadFromFile() {
    try {
      if (fs.existsSync(STORE_FILE)) {
        const fileContent = fs.readFileSync(STORE_FILE, "utf-8");
        const parsed = JSON.parse(fileContent);

        if (parsed && typeof parsed === "object") {
          // Restore users & ensure standard demo accounts exist
          if (Array.isArray(parsed.users) && parsed.users.length > 0) {
            this.data.users = parsed.users.map((u) => ({
              ...u,
              isActive: u.isActive !== false,
              createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
              updatedAt: u.updatedAt ? new Date(u.updatedAt) : new Date(),
            }));
            // Ensure essential seeded users exist
            for (const defUser of defaultUsers) {
              if (!this.data.users.some((u) => u.email.toLowerCase() === defUser.email.toLowerCase())) {
                this.data.users.push(defUser);
              }
            }
          }

          if (Array.isArray(parsed.roles) && parsed.roles.length > 0) {
            this.data.roles = parsed.roles;
          } else {
            this.data.roles = [...defaultRoles];
          }

          if (Array.isArray(parsed.recommenderProfiles) && parsed.recommenderProfiles.length > 0) {
            this.data.recommenderProfiles = parsed.recommenderProfiles;
          } else {
            this.data.recommenderProfiles = [...defaultRecommenderProfiles];
          }

          if (Array.isArray(parsed.studentProfiles) && parsed.studentProfiles.length > 0) {
            this.data.studentProfiles = parsed.studentProfiles;
          }

          if (Array.isArray(parsed.organizerProfiles) && parsed.organizerProfiles.length > 0) {
            this.data.organizerProfiles = parsed.organizerProfiles.map(normalizeOrganizerProfile);
          }

          if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
            this.data.categories = parsed.categories;
          } else {
            this.data.categories = [...defaultCategories];
          }

          if (Array.isArray(parsed.scholarships) && parsed.scholarships.length > 0) {
            this.data.scholarships = parsed.scholarships.map((s) => ({
              ...s,
              publicationStatus: s.publicationStatus || (s.isActive === false ? "DRAFT" : "APPROVED"),
              categoryId: s.categoryId || null,
              deadline: s.deadline ? new Date(s.deadline) : new Date(),
              createdAt: s.createdAt ? new Date(s.createdAt) : new Date(),
              updatedAt: s.updatedAt ? new Date(s.updatedAt) : new Date(),
            }));
          } else {
            this.data.scholarships = [...defaultScholarships];
          }

          if (Array.isArray(parsed.documents) && parsed.documents.length > 0) {
            this.data.documents = parsed.documents.map((d) => ({
              ...d,
              createdAt: d.createdAt ? new Date(d.createdAt) : new Date(),
              updatedAt: d.updatedAt ? new Date(d.updatedAt) : new Date(),
            }));
          } else {
            this.data.documents = [...defaultDocuments];
          }

          if (Array.isArray(parsed.applications) && parsed.applications.length > 0) {
            this.data.applications = parsed.applications.map((a) => ({
              ...a,
              appliedAt: a.appliedAt ? new Date(a.appliedAt) : new Date(),
              updatedAt: a.updatedAt ? new Date(a.updatedAt) : new Date(),
            }));
          } else {
            this.data.applications = [...defaultApplications];
          }

          if (Array.isArray(parsed.savedScholarships)) {
            this.data.savedScholarships = parsed.savedScholarships;
          }

          if (Array.isArray(parsed.recommendationRequests) && parsed.recommendationRequests.length > 0) {
            this.data.recommendationRequests = parsed.recommendationRequests.map((request) => ({
              ...request,
              deadline: request.deadline ? new Date(request.deadline) : new Date(),
              submittedAt: request.submittedAt ? new Date(request.submittedAt) : null,
              createdAt: request.createdAt ? new Date(request.createdAt) : new Date(),
              updatedAt: request.updatedAt ? new Date(request.updatedAt) : new Date(),
            }));
          } else {
            this.data.recommendationRequests = [...defaultRecommendationRequests];
          }

          if (Array.isArray(parsed.recommendationLetters) && parsed.recommendationLetters.length > 0) {
            this.data.recommendationLetters = parsed.recommendationLetters;
          } else {
            this.data.recommendationLetters = [...defaultRecommendationLetters];
          }

          if (Array.isArray(parsed.notifications) && parsed.notifications.length > 0) {
            this.data.notifications = parsed.notifications.map((n) => ({
              ...n,
              createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
            }));
          } else {
            this.data.notifications = [...defaultNotifications];
          }

          if (Array.isArray(parsed.evaluations) && parsed.evaluations.length > 0) {
            this.data.evaluations = parsed.evaluations;
          } else {
            this.data.evaluations = [...defaultEvaluations];
          }

          if (Array.isArray(parsed.reports) && parsed.reports.length > 0) {
            this.data.reports = parsed.reports;
          } else {
            this.data.reports = [...defaultReports];
          }

          if (Array.isArray(parsed.complaints)) {
            this.data.complaints = parsed.complaints.map((complaint) => ({
              ...complaint,
              createdAt: complaint.createdAt ? new Date(complaint.createdAt) : new Date(),
              updatedAt: complaint.updatedAt ? new Date(complaint.updatedAt) : new Date(),
            }));
          }

          if (Array.isArray(parsed.adminActivities) && parsed.adminActivities.length > 0) {
            this.data.adminActivities = parsed.adminActivities.map((activity) => ({
              ...activity,
              createdAt: activity.createdAt ? new Date(activity.createdAt) : new Date(),
            }));
          } else {
            this.data.adminActivities = [...defaultAdminActivities];
          }

          if (Array.isArray(parsed.systemSettings) && parsed.systemSettings.length > 0) {
            this.data.systemSettings = parsed.systemSettings.map((setting) => ({
              ...setting,
              updatedAt: setting.updatedAt ? new Date(setting.updatedAt) : new Date(),
            }));
          } else {
            this.data.systemSettings = [...defaultSystemSettings];
          }
        }
      } else {
        this.saveToFile();
      }
    } catch (err) {
      console.warn("[ScholarMatch DB] Note: Initializing fresh persistent database store.");
      this.saveToFile();
    }
  }

  saveToFile() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(STORE_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (_) {
      // In restricted environments, keep safely in memory
    }
  }

  // Next auto-incrementing ID for a table
  nextId(table) {
    const items = this.data[table] || [];
    const max = items.reduce((acc, curr) => Math.max(acc, Number(curr.id) || 0), 0);
    return max + 1;
  }

  /* -------------------------------------------------------------
     1. USER MODEL
  ------------------------------------------------------------- */
  get user() {
    const store = this;
    return {
      async findUnique({ where, select, include }) {
        let found = null;
        if (where.email !== undefined) {
          found = store.data.users.find(
            (u) => u.email.toLowerCase() === where.email.toLowerCase()
          );
        } else if (where.id !== undefined) {
          found = store.data.users.find((u) => u.id === Number(where.id));
        }

        if (!found) return null;

        const copy = { ...found };
        if (include) {
          if (include.profile) {
            copy.profile = store.data.studentProfiles.find((p) => p.userId === copy.id) || null;
          }
          if (include.organizerProfile) {
            copy.organizerProfile = store.data.organizerProfiles.find((p) => p.userId === copy.id) || null;
          }
          if (include.recommenderProfile) {
            copy.recommenderProfile = store.data.recommenderProfiles.find((p) => p.userId === copy.id) || null;
          }
        }

        if (select) {
          const res = {};
          for (const key of Object.keys(select)) {
            if (select[key]) {
              if (key === "profile") {
                res.profile = store.data.studentProfiles.find((p) => p.userId === copy.id) || null;
              } else if (key === "organizerProfile") {
                res.organizerProfile = store.data.organizerProfiles.find((p) => p.userId === copy.id) || null;
              } else if (key === "recommenderProfile") {
                res.recommenderProfile = store.data.recommenderProfiles.find((p) => p.userId === copy.id) || null;
              } else {
                res[key] = copy[key];
              }
            }
          }
          return res;
        }

        return copy;
      },

      async findFirst({ where, select, include }) {
        let found = null;
        if (where.resetPasswordToken !== undefined) {
          found = store.data.users.find(
            (u) =>
              u.resetPasswordToken === where.resetPasswordToken &&
              u.resetPasswordExpires &&
              new Date(u.resetPasswordExpires).getTime() >
                (where.resetPasswordExpires?.gt
                  ? new Date(where.resetPasswordExpires.gt).getTime()
                  : Date.now())
          ) || null;
        } else {
          found = await this.findUnique({ where, select, include });
          if (found) return found;
        }

        if (!found) return null;

        const copy = { ...found };
        if (include) {
          if (include.profile) {
            copy.profile = store.data.studentProfiles.find((p) => p.userId === copy.id) || null;
          }
          if (include.organizerProfile) {
            copy.organizerProfile = store.data.organizerProfiles.find((p) => p.userId === copy.id) || null;
          }
          if (include.recommenderProfile) {
            copy.recommenderProfile = store.data.recommenderProfiles.find((p) => p.userId === copy.id) || null;
          }
        }
        if (select) {
          const res = {};
          for (const key of Object.keys(select)) {
            if (select[key]) res[key] = copy[key];
          }
          return res;
        }
        return copy;
      },

      async create({ data }) {
        const id = store.nextId("users");
        const now = new Date();
        const newUser = {
          id,
          name: data.name,
          email: data.email,
          password: data.password,
          role: data.role || "STUDENT",
          faydaId: data.faydaId || null,
          phone: data.phone || null,
          avatar: data.avatar || null,
          isActive: data.isActive !== false,
          isEmailVerified: true,
          resetPasswordToken: data.resetPasswordToken || null,
          resetPasswordExpires: data.resetPasswordExpires || null,
          createdAt: now,
          updatedAt: now,
        };

        store.data.users.push(newUser);
        store.saveToFile();
        return { ...newUser };
      },

      async update({ where, data }) {
        const user = store.data.users.find((u) => u.id === Number(where.id));
        if (!user) throw new Error("User not found");

        Object.assign(user, data, { updatedAt: new Date() });
        store.saveToFile();
        return { ...user };
      },

      async findMany({ where = {}, select, include, orderBy } = {}) {
        let items = [...store.data.users];
        if (where.role !== undefined) {
          items = items.filter((u) => u.role === where.role);
        }
        if (where.isActive !== undefined) {
          items = items.filter((u) => (u.isActive !== false) === where.isActive);
        }
        if (orderBy?.name === "asc") {
          items.sort((a, b) => a.name.localeCompare(b.name));
        }
        return items.map((u) => {
          const copy = { ...u };
          if (include) {
            if (include.profile) copy.profile = store.data.studentProfiles.find((p) => p.userId === u.id) || null;
            if (include.organizerProfile) copy.organizerProfile = store.data.organizerProfiles.find((p) => p.userId === u.id) || null;
            if (include.recommenderProfile) copy.recommenderProfile = store.data.recommenderProfiles.find((p) => p.userId === u.id) || null;
          }
          if (select) {
            const res = {};
            for (const key of Object.keys(select)) {
              if (select[key]) {
                if (key === "profile") res.profile = store.data.studentProfiles.find((p) => p.userId === u.id) || null;
                else if (key === "organizerProfile") res.organizerProfile = store.data.organizerProfiles.find((p) => p.userId === u.id) || null;
                else if (key === "recommenderProfile") res.recommenderProfile = store.data.recommenderProfiles.find((p) => p.userId === u.id) || null;
                else res[key] = u[key];
              }
            }
            return res;
          }
          return copy;
        });
      },

      async count({ where = {} } = {}) {
        let items = store.data.users;
        if (where.role !== undefined) items = items.filter((u) => u.role === where.role);
        if (where.isActive !== undefined) items = items.filter((u) => (u.isActive !== false) === where.isActive);
        return items.length;
      },
    };
  }

  /* -------------------------------------------------------------
     2. ROLE MODEL (RBAC)
  ------------------------------------------------------------- */
  get role() {
    const store = this;
    return {
      async findMany() {
        return [...store.data.roles];
      },
      async findUnique({ where }) {
        return store.data.roles.find((r) => r.id === Number(where.id) || r.name === where.name) || null;
      },
    };
  }

  /* -------------------------------------------------------------
     3. STUDENT PROFILE MODEL
  ------------------------------------------------------------- */
  get studentProfile() {
    const store = this;
    return {
      async findUnique({ where, include }) {
        let found = null;
        if (where.userId !== undefined) {
          found = store.data.studentProfiles.find((p) => p.userId === Number(where.userId));
        } else if (where.id !== undefined) {
          found = store.data.studentProfiles.find((p) => p.id === Number(where.id));
        }

        if (!found) return null;

        const copy = { ...found };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) {
            copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, faydaId: u.faydaId, phone: u.phone };
          }
        }
        return copy;
      },

      async create({ data, include }) {
        const id = store.nextId("studentProfiles");
        const now = new Date();
        const profile = {
          id,
          userId: Number(data.userId),
          isProfileComplete: data.isProfileComplete ?? false,
          isCvValidated: data.isCvValidated ?? false,
          gpaMatchedInCv: data.gpaMatchedInCv ?? false,
          phone: data.phone || null,
          university: data.university || null,
          country: data.country || null,
          major: data.major || null,
          fieldOfStudy: data.fieldOfStudy || data.major || null,
          degreeLevel: data.degreeLevel || null,
          gpa: data.gpa !== undefined && data.gpa !== null ? Number(data.gpa) : null,
          graduationYear: data.graduationYear ? Number(data.graduationYear) : null,
          language: data.language || null,
          skills: data.skills || null,
          interests: data.interests || null,
          bio: data.bio || null,
          academicYear: data.academicYear || null,
          targetCountry: data.targetCountry || null,
          destinationPreference: data.destinationPreference || data.targetCountry || null,
          financialNeed: data.financialNeed || null,
          verificationStatus: data.verificationStatus || "PENDING",
          createdAt: now,
          updatedAt: now,
        };

        store.data.studentProfiles.push(profile);
        store.saveToFile();

        const copy = { ...profile };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, faydaId: u.faydaId };
        }
        return copy;
      },

      async update({ where, data, include }) {
        let profile = null;
        if (where.userId !== undefined) {
          profile = store.data.studentProfiles.find((p) => p.userId === Number(where.userId));
        } else if (where.id !== undefined) {
          profile = store.data.studentProfiles.find((p) => p.id === Number(where.id));
        }

        if (!profile) throw new Error("Student profile not found");

        Object.assign(profile, data, { updatedAt: new Date() });
        store.saveToFile();

        const copy = { ...profile };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, faydaId: u.faydaId };
        }
        return copy;
      },

      async upsert({ where, create, update, include }) {
        const existing = await this.findUnique({ where, include });
        if (existing) {
          return this.update({ where, data: update, include });
        }
        return this.create({ data: create, include });
      },

      async findMany({ include } = {}) {
        return store.data.studentProfiles.map((p) => {
          const copy = { ...p };
          if (include?.user) {
            const u = store.data.users.find((x) => x.id === copy.userId);
            if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, faydaId: u.faydaId };
          }
          return copy;
        });
      },

      async count() {
        return store.data.studentProfiles.length;
      },
    };
  }

  /* -------------------------------------------------------------
     4. PROVIDER (ORGANIZER) PROFILE MODEL
  ------------------------------------------------------------- */
  get organizerProfile() {
    const store = this;
    return {
      async findUnique({ where, include }) {
        let found = null;
        if (where.userId !== undefined) {
          found = store.data.organizerProfiles.find((p) => p.userId === Number(where.userId));
        } else if (where.id !== undefined) {
          found = store.data.organizerProfiles.find((p) => p.id === Number(where.id));
        }

        if (!found) return null;

        const copy = { ...found };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, faydaId: u.faydaId };
        }
        if (include?.scholarships) {
          copy.scholarships = store.data.scholarships.filter((s) => s.organizerId === copy.id);
        }
        return copy;
      },

      async create({ data, include }) {
        const id = store.nextId("organizerProfiles");
        const now = new Date();
        const verificationStatus = data.verificationStatus || "PENDING";
        const orgName = data.orgName || data.organizationName;
        const officialEmail = data.officialEmail || data.contactEmail || null;
        const licenseDocUrl = data.licenseDocUrl || data.verificationDocUrl || null;
        const profile = {
          id,
          userId: Number(data.userId),
          orgName,
          organizationName: orgName,
          officialEmail,
          contactEmail: officialEmail,
          organizationType: data.organizationType || "Foundation",
          country: data.country || null,
          address: data.address || null,
          description: data.description || null,
          website: data.website || null,
          contactPerson: data.contactPerson || null,
          phone: data.phone || null,
          licenseNumber: data.licenseNumber || null,
          licenseDocUrl,
          verificationDocUrl: licenseDocUrl,
          verificationDocStorageKey: data.verificationDocStorageKey || null,
          verificationDocFileName: data.verificationDocFileName || null,
          verificationDocMimeType: data.verificationDocMimeType || null,
          isTrustedDomain: data.isTrustedDomain === true,
          docMatchesOrgName: data.docMatchesOrgName === true,
          verificationStatus,
          isVerified: data.isVerified ?? verificationStatus === "VERIFIED",
          verifiedAt: data.verifiedAt || null,
          rejectionReason: data.rejectionReason || null,
          createdAt: now,
          updatedAt: now,
        };

        store.data.organizerProfiles.push(profile);
        store.saveToFile();

        const copy = { ...profile };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, faydaId: u.faydaId };
        }
        return copy;
      },

      async update({ where, data, include }) {
        let profile = null;
        if (where.userId !== undefined) {
          profile = store.data.organizerProfiles.find((p) => p.userId === Number(where.userId));
        } else if (where.id !== undefined) {
          profile = store.data.organizerProfiles.find((p) => p.id === Number(where.id));
        }

        if (!profile) throw new Error("Provider profile not found");

        const normalizedData = { ...data };
        if (data.orgName !== undefined || data.organizationName !== undefined) {
          const value = data.orgName ?? data.organizationName;
          normalizedData.orgName = value;
          normalizedData.organizationName = value;
        }
        if (data.officialEmail !== undefined || data.contactEmail !== undefined) {
          const value = data.officialEmail ?? data.contactEmail;
          normalizedData.officialEmail = value;
          normalizedData.contactEmail = value;
        }
        if (data.licenseDocUrl !== undefined || data.verificationDocUrl !== undefined) {
          const value = data.licenseDocUrl ?? data.verificationDocUrl;
          normalizedData.licenseDocUrl = value;
          normalizedData.verificationDocUrl = value;
        }
        if (data.verificationStatus !== undefined && data.isVerified === undefined) {
          normalizedData.isVerified = data.verificationStatus === "VERIFIED";
        }
        Object.assign(profile, normalizedData, { updatedAt: new Date() });
        store.saveToFile();

        const copy = { ...profile };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, faydaId: u.faydaId };
        }
        return copy;
      },

      async upsert({ where, create, update, include }) {
        const existing = await this.findUnique({ where, include });
        if (existing) {
          return this.update({ where, data: update, include });
        }
        return this.create({ data: create, include });
      },

      async findMany({ where = {}, include } = {}) {
        let items = [...store.data.organizerProfiles];
        if (where.verificationStatus) {
          items = items.filter((p) => p.verificationStatus === where.verificationStatus);
        }
        return items.map((p) => {
          const copy = { ...p };
          if (include?.user) {
            const u = store.data.users.find((x) => x.id === copy.userId);
            if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, faydaId: u.faydaId };
          }
          if (include?.scholarships) {
            copy.scholarships = store.data.scholarships.filter((s) => s.organizerId === copy.id);
          }
          return copy;
        });
      },

      async count({ where = {} } = {}) {
        let items = store.data.organizerProfiles;
        if (where.verificationStatus) {
          items = items.filter((p) => p.verificationStatus === where.verificationStatus);
        }
        return items.length;
      },
    };
  }

  /* -------------------------------------------------------------
     5. RECOMMENDER PROFILE MODEL (LECTURERS)
  ------------------------------------------------------------- */
  get recommenderProfile() {
    const store = this;
    return {
      async findUnique({ where, include }) {
        let found = null;
        if (where.userId !== undefined) {
          found = store.data.recommenderProfiles.find((p) => p.userId === Number(where.userId));
        } else if (where.id !== undefined) {
          found = store.data.recommenderProfiles.find((p) => p.id === Number(where.id));
        }

        if (!found) return null;

        const copy = { ...found };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone };
        }
        return copy;
      },

      async findFirst({ where, include }) {
        return this.findUnique({ where, include });
      },

      async create({ data, include }) {
        const id = store.nextId("recommenderProfiles");
        const now = new Date();
        const profile = {
          id,
          userId: Number(data.userId),
          title: data.title || "Dr.",
          institution: data.institution || "Addis Ababa University",
          department: data.department || "Computer Science",
          designation: data.designation || "Lecturer / Advisor",
          specialization: data.specialization || null,
          officePhone: data.officePhone || null,
          officeLocation: data.officeLocation || null,
          bio: data.bio || null,
          createdAt: now,
          updatedAt: now,
        };

        store.data.recommenderProfiles.push(profile);
        store.saveToFile();

        const copy = { ...profile };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone };
        }
        return copy;
      },

      async update({ where, data, include }) {
        let profile = null;
        if (where.userId !== undefined) {
          profile = store.data.recommenderProfiles.find((p) => p.userId === Number(where.userId));
        } else if (where.id !== undefined) {
          profile = store.data.recommenderProfiles.find((p) => p.id === Number(where.id));
        }

        if (!profile) throw new Error("Recommender profile not found");

        Object.assign(profile, data, { updatedAt: new Date() });
        store.saveToFile();

        const copy = { ...profile };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone };
        }
        return copy;
      },

      async upsert({ where, create, update, include }) {
        const existing = await this.findUnique({ where, include });
        if (existing) {
          return this.update({ where, data: update, include });
        }
        return this.create({ data: create, include });
      },

      async findMany({ include } = {}) {
        return store.data.recommenderProfiles.map((p) => {
          const copy = { ...p };
          if (include?.user) {
            const u = store.data.users.find((x) => x.id === copy.userId);
            if (u) copy.user = { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone };
          }
          return copy;
        });
      },

      async count() {
        return store.data.recommenderProfiles.length;
      },
    };
  }

  /* -------------------------------------------------------------
     6. SCHOLARSHIP MODEL
  ------------------------------------------------------------- */
  get scholarship() {
    const store = this;

    function populate(s, include = {}) {
      const copy = { ...s };
      if (include.organizer) {
        const organizer =
          store.data.organizerProfiles.find((o) => o.id === copy.organizerId) || null;
        const selectedFields = include.organizer?.select;
        copy.organizer =
          organizer && selectedFields
            ? Object.fromEntries(
                Object.keys(selectedFields)
                  .filter((key) => selectedFields[key])
                  .map((key) => [key, organizer[key]])
              )
            : organizer;
      }
      if (include.category) {
        copy.category = store.data.categories.find((c) => c.id === copy.categoryId) || null;
      }
      if (include.applications) {
        copy.applications = store.data.applications.filter((a) => a.scholarshipId === copy.id);
      }
      return copy;
    }

    return {
      async findMany({ where = {}, include = {}, orderBy, skip, take } = {}) {
        let items = [...store.data.scholarships];

        if (where.isActive !== undefined) {
          items = items.filter((s) => (s.isActive !== false) === where.isActive);
        }
        if (where.publicationStatus !== undefined) {
          items = items.filter((s) => s.publicationStatus === where.publicationStatus);
        }
        if (where.organizerId !== undefined) {
          items = items.filter((s) => s.organizerId === Number(where.organizerId));
        }
        if (where.categoryId !== undefined) {
          items = items.filter((s) => s.categoryId === Number(where.categoryId));
        }
        if (where.country !== undefined) {
          items = items.filter((s) => s.country?.toLowerCase() === where.country.toLowerCase());
        }
        if (where.degreeLevel !== undefined) {
          items = items.filter((s) => s.degreeLevel === where.degreeLevel);
        }
        if (where.minimumGPA !== undefined && where.minimumGPA.lte !== undefined) {
          items = items.filter((s) => s.minimumGPA === null || s.minimumGPA <= Number(where.minimumGPA.lte));
        }

        if (orderBy?.deadline === "asc") {
          items.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
        } else if (orderBy?.deadline === "desc") {
          items.sort((a, b) => new Date(b.deadline) - new Date(a.deadline));
        } else if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        if (skip) items = items.slice(skip);
        if (take) items = items.slice(0, take);

        return items.map((s) => populate(s, include));
      },

      async findUnique({ where, include = {} }) {
        const s = store.data.scholarships.find((x) => x.id === Number(where.id));
        return s ? populate(s, include) : null;
      },

      async findFirst({ where, include = {} }) {
        if (where.id) return this.findUnique({ where, include });
        const list = await this.findMany({ where, include, take: 1 });
        return list[0] || null;
      },

      async create({ data, include = {} }) {
        const id = store.nextId("scholarships");
        const now = new Date();
        const s = {
          id,
          title: data.title,
          description: data.description,
          provider: data.provider || "Scholarship Provider",
          country: data.country || null,
          degreeLevel: data.degreeLevel || "BACHELOR",
          fieldOfStudy: data.fieldOfStudy || null,
          minimumGPA: data.minimumGPA !== undefined && data.minimumGPA !== null ? Number(data.minimumGPA) : null,
          fundingAmount: data.fundingAmount ? Number(data.fundingAmount) : null,
          fundingType: data.fundingType || null,
          currency: data.currency || "USD",
          benefits: data.benefits || null,
          awardsAvailable: data.awardsAvailable ? Number(data.awardsAvailable) : 1,
          deadline: new Date(data.deadline),
          eligibility: data.eligibility || null,
          requiredDocuments: Array.isArray(data.requiredDocuments) ? data.requiredDocuments : ["ACADEMIC_TRANSCRIPT", "CURRICULUM_VITAE"],
          applicationURL: data.applicationURL || null,
          imageURL: data.imageURL || null,
          isActive: data.isActive !== false,
          publicationStatus: data.publicationStatus || "APPROVED",
          organizerId: data.organizerId ? Number(data.organizerId) : null,
          categoryId: data.categoryId ? Number(data.categoryId) : null,
          createdAt: now,
          updatedAt: now,
        };

        store.data.scholarships.push(s);
        store.saveToFile();
        return populate(s, include);
      },

      async update({ where, data, include = {} }) {
        const s = store.data.scholarships.find((x) => x.id === Number(where.id));
        if (!s) throw new Error("Scholarship not found");

        Object.assign(s, data, { updatedAt: new Date() });
        if (data.deadline) s.deadline = new Date(data.deadline);

        store.saveToFile();
        return populate(s, include);
      },

      async delete({ where }) {
        const id = Number(where.id);
        const idx = store.data.scholarships.findIndex((x) => x.id === id);
        if (idx < 0) throw new Error("Scholarship not found");

        const [removed] = store.data.scholarships.splice(idx, 1);
        store.saveToFile();
        return removed;
      },

      async count({ where = {} } = {}) {
        let items = store.data.scholarships;
        if (where.isActive !== undefined) {
          items = items.filter((s) => (s.isActive !== false) === where.isActive);
        }
        if (where.publicationStatus !== undefined) {
          items = items.filter((s) => s.publicationStatus === where.publicationStatus);
        }
        if (where.organizerId !== undefined) {
          items = items.filter((s) => s.organizerId === Number(where.organizerId));
        }
        return items.length;
      },
    };
  }

  /* -------------------------------------------------------------
     7. SCHOLARSHIP CATEGORY MODEL
  ------------------------------------------------------------- */
  get scholarshipCategory() {
    const store = this;
    return {
      async findMany({ where = {}, orderBy } = {}) {
        let items = [...store.data.categories];
        if (where.isActive !== undefined) items = items.filter((item) => item.isActive === where.isActive);
        if (orderBy?.name === "asc") items.sort((a, b) => a.name.localeCompare(b.name));
        return items;
      },
      async findUnique({ where }) {
        return store.data.categories.find(
          (item) =>
            (where.id !== undefined && item.id === Number(where.id)) ||
            (where.name !== undefined && item.name.toLowerCase() === where.name.toLowerCase()) ||
            (where.slug !== undefined && item.slug === where.slug)
        ) || null;
      },
      async create({ data }) {
        if (store.data.categories.some((item) => item.name.toLowerCase() === data.name.toLowerCase())) {
          const error = new Error("Category name already exists");
          error.code = "P2002";
          throw error;
        }
        const now = new Date();
        const category = {
          id: store.nextId("categories"),
          name: data.name,
          slug: data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          description: data.description || null,
          icon: data.icon || "academic-cap",
          isActive: data.isActive !== false,
          createdAt: now,
          updatedAt: now,
        };
        store.data.categories.push(category);
        store.saveToFile();
        return { ...category };
      },
      async update({ where, data }) {
        const category = store.data.categories.find((item) => item.id === Number(where.id));
        if (!category) throw new Error("Category not found");
        Object.assign(category, data, { updatedAt: new Date() });
        store.saveToFile();
        return { ...category };
      },
      async delete({ where }) {
        const categoryId = Number(where.id);
        const index = store.data.categories.findIndex((item) => item.id === categoryId);
        if (index < 0) throw new Error("Category not found");
        for (const scholarship of store.data.scholarships) {
          if (scholarship.categoryId === categoryId) scholarship.categoryId = null;
        }
        const [deleted] = store.data.categories.splice(index, 1);
        store.saveToFile();
        return deleted;
      },
    };
  }

  /* -------------------------------------------------------------
     8. APPLICATION MODEL
  ------------------------------------------------------------- */
  get application() {
    const store = this;

    function populate(a, include = {}) {
      const copy = { ...a };
      if (include.scholarship) {
        copy.scholarship = store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
      }
      if (include.user) {
        const u = store.data.users.find((x) => x.id === copy.userId);
        if (u) {
          copy.user = {
            id: u.id,
            name: u.name,
            email: u.email,
            profile: store.data.studentProfiles.find((p) => p.userId === u.id) || null,
          };
        } else {
          copy.user = null;
        }
      }
      if (include.evaluations) {
        copy.evaluations = store.data.evaluations.filter((e) => e.applicationId === copy.id);
      }
      return copy;
    }

    return {
      async findMany({ where = {}, include = {}, orderBy } = {}) {
        let items = [...store.data.applications];

        if (where.userId !== undefined) {
          items = items.filter((a) => a.userId === Number(where.userId));
        }
        if (where.scholarshipId !== undefined) {
          items = items.filter((a) => a.scholarshipId === Number(where.scholarshipId));
        }
        if (where.status !== undefined) {
          items = items.filter((a) => a.status === where.status);
        }
        if (where.scholarship && where.scholarship.organizerId !== undefined) {
          const orgId = Number(where.scholarship.organizerId);
          const orgScholarshipIds = store.data.scholarships
            .filter((s) => s.organizerId === orgId)
            .map((s) => s.id);
          items = items.filter((a) => orgScholarshipIds.includes(a.scholarshipId));
        }

        if (orderBy?.appliedAt === "desc") {
          items.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
        } else if (orderBy?.appliedAt === "asc") {
          items.sort((a, b) => new Date(a.appliedAt) - new Date(b.appliedAt));
        }

        return items.map((a) => populate(a, include));
      },

      async findUnique({ where, include = {} }) {
        let a = null;
        if (where.id !== undefined) {
          a = store.data.applications.find((x) => x.id === Number(where.id));
        } else if (where.userId_scholarshipId) {
          const { userId, scholarshipId } = where.userId_scholarshipId;
          a = store.data.applications.find(
            (x) => x.userId === Number(userId) && x.scholarshipId === Number(scholarshipId)
          );
        }
        return a ? populate(a, include) : null;
      },

      async findFirst({ where, include = {} }) {
        if (where.id) return this.findUnique({ where, include });
        const list = await this.findMany({ where, include, take: 1 });
        return list[0] || null;
      },

      async create({ data, include = {} }) {
        const id = store.nextId("applications");
        const now = new Date();
        const a = {
          id,
          userId: Number(data.userId),
          scholarshipId: Number(data.scholarshipId),
          status: data.status || "PENDING",
          coverLetter: data.coverLetter || null,
          statementOfPurpose: data.statementOfPurpose || data.coverLetter || null,
          gpa: data.gpa !== undefined && data.gpa !== null ? Number(data.gpa) : null,
          documentURL: data.documentURL || null,
          feedback: data.feedback || null,
          decisionDate: data.decisionDate ? new Date(data.decisionDate) : null,
          appliedAt: now,
          updatedAt: now,
        };

        store.data.applications.push(a);
        store.saveToFile();
        return populate(a, include);
      },

      async update({ where, data, include = {} }) {
        let a = null;
        if (where.id !== undefined) {
          a = store.data.applications.find((x) => x.id === Number(where.id));
        }
        if (!a) throw new Error("Application not found");

        Object.assign(a, data, { updatedAt: new Date() });
        if (data.decisionDate) a.decisionDate = new Date(data.decisionDate);

        store.saveToFile();
        return populate(a, include);
      },

      async count({ where = {} } = {}) {
        let items = store.data.applications;
        if (where.status !== undefined) items = items.filter((a) => a.status === where.status);
        if (where.scholarshipId !== undefined) {
          items = items.filter((a) => a.scholarshipId === Number(where.scholarshipId));
        }
        if (where.scholarship && where.scholarship.organizerId !== undefined) {
          const orgId = Number(where.scholarship.organizerId);
          const orgScholarshipIds = store.data.scholarships.filter((s) => s.organizerId === orgId).map((s) => s.id);
          items = items.filter((a) => orgScholarshipIds.includes(a.scholarshipId));
        }
        return items.length;
      },
    };
  }

  /* -------------------------------------------------------------
     9. DOCUMENT MODEL (STUDENT PORTFOLIO & VERIFICATION)
  ------------------------------------------------------------- */
  get document() {
    const store = this;

    function populate(doc, include = {}) {
      const copy = { ...doc };
      if (include.student) {
        const student = store.data.users.find((u) => u.id === copy.studentId);
        copy.student = student ? { id: student.id, name: student.name, email: student.email, faydaId: student.faydaId } : null;
      }
      return copy;
    }

    return {
      async findMany({ where = {}, include = {}, orderBy } = {}) {
        let items = [...store.data.documents];
        if (where.studentId !== undefined) {
          items = items.filter((d) => d.studentId === Number(where.studentId));
        }
        if (where.status !== undefined) {
          items = items.filter((d) => d.status === where.status);
        }
        if (where.documentType !== undefined) {
          items = items.filter((d) => d.documentType === where.documentType);
        }

        if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return items.map((d) => populate(d, include));
      },

      async findUnique({ where, include = {} }) {
        const doc = store.data.documents.find((d) => d.id === Number(where.id));
        return doc ? populate(doc, include) : null;
      },

      async findFirst({ where, include = {} }) {
        return this.findUnique({ where, include });
      },

      async create({ data, include = {} }) {
        const id = store.nextId("documents");
        const now = new Date();
        const doc = {
          id,
          studentId: Number(data.studentId),
          title: data.title,
          documentType: data.documentType || "OTHER",
          fileUrl: data.fileUrl || "https://example.com/docs/file.pdf",
          fileName: data.fileName || "document.pdf",
          fileSize: data.fileSize || "1.0 MB",
          mimeType: data.mimeType || "application/pdf",
          status: data.status || "UPLOADED",
          verificationNotes: data.verificationNotes || null,
          verifiedById: data.verifiedById || null,
          verifiedAt: data.verifiedAt ? new Date(data.verifiedAt) : null,
          createdAt: now,
          updatedAt: now,
        };

        store.data.documents.push(doc);
        store.saveToFile();
        return populate(doc, include);
      },

      async update({ where, data, include = {} }) {
        const doc = store.data.documents.find((d) => d.id === Number(where.id));
        if (!doc) throw new Error("Document not found");

        Object.assign(doc, data, { updatedAt: new Date() });
        if (data.verifiedAt) doc.verifiedAt = new Date(data.verifiedAt);

        store.saveToFile();
        return populate(doc, include);
      },

      async delete({ where }) {
        const id = Number(where.id);
        const idx = store.data.documents.findIndex((d) => d.id === id);
        if (idx < 0) throw new Error("Document not found");

        const [removed] = store.data.documents.splice(idx, 1);
        store.saveToFile();
        return removed;
      },

      async count({ where = {} } = {}) {
        let items = store.data.documents;
        if (where.studentId !== undefined) items = items.filter((d) => d.studentId === Number(where.studentId));
        if (where.status !== undefined) items = items.filter((d) => d.status === where.status);
        return items.length;
      },
    };
  }

  /* -------------------------------------------------------------
     10. RECOMMENDATION REQUEST MODEL
  ------------------------------------------------------------- */
  get recommendationRequest() {
    const store = this;

    function withRelations(request, include = {}) {
      const copy = { ...request };
      if (include.student) {
        const student = store.data.users.find((user) => user.id === copy.studentId);
        copy.student = student
          ? {
              id: student.id,
              name: student.name,
              email: student.email,
              profile: store.data.studentProfiles.find((profile) => profile.userId === student.id) || null,
            }
          : null;
      }
      if (include.recommender) {
        const recommender = store.data.users.find((user) => user.id === copy.recommenderId);
        copy.recommender = recommender
          ? {
              id: recommender.id,
              name: recommender.name,
              email: recommender.email,
              recommenderProfile: store.data.recommenderProfiles.find((p) => p.userId === recommender.id) || null,
            }
          : null;
      }
      if (include.scholarship) {
        copy.scholarship = store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
      }
      if (include.letter) {
        copy.letter = store.data.recommendationLetters.find((l) => l.requestId === copy.id) || null;
      }
      return copy;
    }

    return {
      async findMany({ where = {}, include = {}, orderBy } = {}) {
        let requests = [...store.data.recommendationRequests];
        for (const key of ["id", "studentId", "recommenderId", "status", "scholarshipId"]) {
          if (where[key] !== undefined) {
            requests = requests.filter((request) => request[key] === Number(where[key]) || request[key] === where[key]);
          }
        }
        if (orderBy?.createdAt === "desc" || orderBy?.createdAt?.sort === "desc") {
          requests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (orderBy?.createdAt === "asc" || orderBy?.createdAt?.sort === "asc") {
          requests.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        }
        return requests.map((request) => withRelations(request, include));
      },

      async findUnique({ where, include = {} }) {
        const request = store.data.recommendationRequests.find((item) => item.id === Number(where.id));
        return request ? withRelations(request, include) : null;
      },

      async findFirst({ where, include = {} }) {
        return this.findUnique({ where, include });
      },

      async create({ data, include = {} }) {
        const now = new Date();
        const request = {
          id: store.nextId("recommendationRequests"),
          status: data.status || "PENDING",
          scholarshipId: data.scholarshipId ? Number(data.scholarshipId) : null,
          responseMessage: null,
          letterText: null,
          letterFilePath: null,
          letterFileName: null,
          submittedAt: null,
          ...data,
          deadline: new Date(data.deadline),
          createdAt: now,
          updatedAt: now,
        };
        store.data.recommendationRequests.push(request);
        store.saveToFile();
        return withRelations(request, include);
      },

      async update({ where, data, include = {} }) {
        const request = store.data.recommendationRequests.find((item) => item.id === Number(where.id));
        if (!request) throw new Error("Recommendation request not found");
        Object.assign(request, data, { updatedAt: new Date() });
        store.saveToFile();
        return withRelations(request, include);
      },

      async count({ where = {} } = {}) {
        let items = store.data.recommendationRequests;
        if (where.studentId !== undefined) items = items.filter((r) => r.studentId === Number(where.studentId));
        if (where.recommenderId !== undefined) items = items.filter((r) => r.recommenderId === Number(where.recommenderId));
        if (where.status !== undefined) items = items.filter((r) => r.status === where.status);
        return items.length;
      },
    };
  }

  /* -------------------------------------------------------------
     11. RECOMMENDATION LETTER MODEL (CONFIDENTIAL)
  ------------------------------------------------------------- */
  get recommendationLetter() {
    const store = this;

    function populate(letter, include = {}) {
      const copy = { ...letter };
      if (include.recommender) {
        const rec = store.data.users.find((u) => u.id === copy.recommenderId);
        copy.recommender = rec ? { id: rec.id, name: rec.name, email: rec.email } : null;
      }
      if (include.student) {
        const stu = store.data.users.find((u) => u.id === copy.studentId);
        copy.student = stu ? { id: stu.id, name: stu.name, email: stu.email } : null;
      }
      return copy;
    }

    return {
      async findMany({ where = {}, include = {}, orderBy } = {}) {
        let items = [...store.data.recommendationLetters];
        if (where.recommenderId !== undefined) items = items.filter((l) => l.recommenderId === Number(where.recommenderId));
        if (where.studentId !== undefined) items = items.filter((l) => l.studentId === Number(where.studentId));
        if (where.scholarshipId !== undefined) items = items.filter((l) => l.scholarshipId === Number(where.scholarshipId));
        if (where.requestId !== undefined) items = items.filter((l) => l.requestId === Number(where.requestId));

        if (orderBy?.submittedAt === "desc") {
          items.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
        }
        return items.map((l) => populate(l, include));
      },

      async findUnique({ where, include = {} }) {
        let letter = null;
        if (where.id !== undefined) letter = store.data.recommendationLetters.find((l) => l.id === Number(where.id));
        else if (where.requestId !== undefined) letter = store.data.recommendationLetters.find((l) => l.requestId === Number(where.requestId));
        return letter ? populate(letter, include) : null;
      },

      async findFirst({ where, include = {} }) {
        return this.findUnique({ where, include });
      },

      async create({ data, include = {} }) {
        const id = store.nextId("recommendationLetters");
        const now = new Date();
        const letter = {
          id,
          requestId: Number(data.requestId),
          recommenderId: Number(data.recommenderId),
          studentId: Number(data.studentId),
          scholarshipId: data.scholarshipId ? Number(data.scholarshipId) : null,
          letterContent: data.letterContent,
          pdfUrl: data.pdfUrl || null,
          fileName: data.fileName || null,
          rating: data.rating ? Number(data.rating) : 5,
          strengths: data.strengths || null,
          isConfidential: data.isConfidential !== false,
          submittedAt: now,
          createdAt: now,
          updatedAt: now,
        };

        store.data.recommendationLetters.push(letter);
        store.saveToFile();
        return populate(letter, include);
      },

      async update({ where, data, include = {} }) {
        const letter = store.data.recommendationLetters.find((l) => l.id === Number(where.id));
        if (!letter) throw new Error("Letter not found");

        Object.assign(letter, data, { updatedAt: new Date() });
        store.saveToFile();
        return populate(letter, include);
      },

      async count({ where = {} } = {}) {
        let items = store.data.recommendationLetters;
        if (where.recommenderId !== undefined) items = items.filter((l) => l.recommenderId === Number(where.recommenderId));
        return items.length;
      },
    };
  }

  /* -------------------------------------------------------------
     12. NOTIFICATION MODEL
  ------------------------------------------------------------- */
  get notification() {
    const store = this;
    return {
      async findMany({ where = {}, orderBy } = {}) {
        let items = [...store.data.notifications];
        if (where.userId !== undefined) {
          items = items.filter((n) => n.userId === Number(where.userId));
        }
        if (where.isRead !== undefined) {
          items = items.filter((n) => n.isRead === where.isRead);
        }

        if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        return items;
      },

      async findUnique({ where }) {
        return store.data.notifications.find((n) => n.id === Number(where.id)) || null;
      },

      async create({ data }) {
        const id = store.nextId("notifications");
        const item = {
          id,
          userId: Number(data.userId),
          title: data.title,
          message: data.message,
          type: data.type || "INFO",
          isRead: false,
          link: data.link || null,
          createdAt: new Date(),
        };

        store.data.notifications.push(item);
        store.saveToFile();
        return { ...item };
      },

      async update({ where, data }) {
        const item = store.data.notifications.find((n) => n.id === Number(where.id));
        if (!item) throw new Error("Notification not found");

        Object.assign(item, data);
        store.saveToFile();
        return { ...item };
      },

      async updateMany({ where = {}, data }) {
        let updatedCount = 0;
        for (const item of store.data.notifications) {
          if (where.userId !== undefined && item.userId !== Number(where.userId)) continue;
          if (where.isRead !== undefined && item.isRead !== where.isRead) continue;
          Object.assign(item, data);
          updatedCount++;
        }
        store.saveToFile();
        return { count: updatedCount };
      },

      async count({ where = {} } = {}) {
        let items = store.data.notifications;
        if (where.userId !== undefined) items = items.filter((n) => n.userId === Number(where.userId));
        if (where.isRead !== undefined) items = items.filter((n) => n.isRead === where.isRead);
        return items.length;
      },
    };
  }

  /* -------------------------------------------------------------
     13. EVALUATION MODEL (PROVIDER APPLICANT SCORING)
  ------------------------------------------------------------- */
  get evaluation() {
    const store = this;
    return {
      async findMany({ where = {}, include = {} } = {}) {
        let items = [...store.data.evaluations];
        if (where.applicationId !== undefined) items = items.filter((e) => e.applicationId === Number(where.applicationId));
        if (where.evaluatorId !== undefined) items = items.filter((e) => e.evaluatorId === Number(where.evaluatorId));

        return items.map((e) => {
          const copy = { ...e };
          if (include.evaluator) {
            const ev = store.data.users.find((u) => u.id === copy.evaluatorId);
            copy.evaluator = ev ? { id: ev.id, name: ev.name, email: ev.email } : null;
          }
          return copy;
        });
      },

      async findUnique({ where, include = {} }) {
        const e = store.data.evaluations.find((x) => x.id === Number(where.id));
        if (!e) return null;
        const copy = { ...e };
        if (include.evaluator) {
          const ev = store.data.users.find((u) => u.id === copy.evaluatorId);
          copy.evaluator = ev ? { id: ev.id, name: ev.name, email: ev.email } : null;
        }
        return copy;
      },

      async findFirst({ where, include = {} }) {
        const list = await this.findMany({ where, include });
        return list[0] || null;
      },

      async create({ data }) {
        const id = store.nextId("evaluations");
        const now = new Date();
        const scoreAcademic = data.scoreAcademic ? Number(data.scoreAcademic) : 0;
        const scoreNeed = data.scoreNeed ? Number(data.scoreNeed) : 0;
        const scoreLeadership = data.scoreLeadership ? Number(data.scoreLeadership) : 0;
        const overallScore = data.overallScore ? Number(data.overallScore) : Number(((scoreAcademic + scoreNeed + scoreLeadership) / 3).toFixed(1));

        const item = {
          id,
          applicationId: Number(data.applicationId),
          evaluatorId: Number(data.evaluatorId),
          scoreAcademic,
          scoreNeed,
          scoreLeadership,
          overallScore,
          comments: data.comments || null,
          recommendationStatus: data.recommendationStatus || "RECOMMENDED",
          evaluatedAt: now,
          updatedAt: now,
        };

        store.data.evaluations.push(item);
        store.saveToFile();
        return { ...item };
      },

      async update({ where, data }) {
        const e = store.data.evaluations.find((x) => x.id === Number(where.id));
        if (!e) throw new Error("Evaluation not found");

        Object.assign(e, data, { updatedAt: new Date() });
        store.saveToFile();
        return { ...e };
      },
    };
  }

  /* -------------------------------------------------------------
     14. REPORT MODEL
  ------------------------------------------------------------- */
  get report() {
    const store = this;
    return {
      async findMany({ where = {}, orderBy } = {}) {
        let items = [...store.data.reports];
        if (where.generatedBy !== undefined) items = items.filter((r) => r.generatedBy === Number(where.generatedBy));
        if (where.reportType !== undefined) items = items.filter((r) => r.reportType === where.reportType);

        if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        return items;
      },

      async findUnique({ where }) {
        return store.data.reports.find((r) => r.id === Number(where.id)) || null;
      },

      async create({ data }) {
        const id = store.nextId("reports");
        const now = new Date();
        const item = {
          id,
          title: data.title,
          reportType: data.reportType || "APPLICATION_SUMMARY",
          generatedBy: data.generatedBy ? Number(data.generatedBy) : null,
          filters: typeof data.filters === "object" ? JSON.stringify(data.filters) : data.filters || null,
          dataSummary: typeof data.dataSummary === "object" ? JSON.stringify(data.dataSummary) : data.dataSummary || null,
          fileUrl: data.fileUrl || `https://example.com/reports/ScholarMatch_Report_${id}.pdf`,
          createdAt: now,
        };

        store.data.reports.push(item);
        store.saveToFile();
        return { ...item };
      },

      async delete({ where }) {
        const id = Number(where.id);
        const idx = store.data.reports.findIndex((r) => r.id === id);
        if (idx < 0) throw new Error("Report not found");
        const [removed] = store.data.reports.splice(idx, 1);
        store.saveToFile();
        return removed;
      },
    };
  }

  /* -------------------------------------------------------------
     15. AUDIT LOGS MODEL (ADMIN ACTIVITY)
  ------------------------------------------------------------- */
  get adminActivity() {
    const store = this;
    return {
      async create({ data }) {
        const item = {
          id: store.nextId("adminActivities"),
          actorId: data.actorId || null,
          action: data.action,
          entityType: data.entityType,
          entityId: data.entityId || null,
          details: data.details || null,
          createdAt: new Date(),
        };
        store.data.adminActivities.push(item);
        store.saveToFile();
        return { ...item };
      },
      async findMany({ include = {}, orderBy, take } = {}) {
        let items = [...store.data.adminActivities];
        if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        if (take) items = items.slice(0, take);
        return items.map((item) => {
          const copy = { ...item };
          if (include.actor) {
            const actor = store.data.users.find((user) => user.id === item.actorId);
            copy.actor = actor ? { id: actor.id, name: actor.name, email: actor.email, role: actor.role } : null;
          }
          return copy;
        });
      },
    };
  }

  /* -------------------------------------------------------------
     16. SYSTEM SETTING MODEL
  ------------------------------------------------------------- */
  get systemSetting() {
    const store = this;
    return {
      async findMany({ orderBy } = {}) {
        const items = [...store.data.systemSettings];
        if (orderBy?.key === "asc") items.sort((a, b) => a.key.localeCompare(b.key));
        return items;
      },
      async upsert({ where, create, update }) {
        let item = store.data.systemSettings.find((setting) => setting.key === where.key);
        if (item) {
          Object.assign(item, update, { updatedAt: new Date() });
        } else {
          item = { ...create, updatedAt: new Date() };
          store.data.systemSettings.push(item);
        }
        store.saveToFile();
        return { ...item };
      },
    };
  }

  /* -------------------------------------------------------------
     SAVED SCHOLARSHIP MODEL
  ------------------------------------------------------------- */
  get savedScholarship() {
    const store = this;
    return {
      async findMany({ where = {}, include = {}, orderBy } = {}) {
        let items = store.data.savedScholarships.filter((s) => s.userId === Number(where.userId));

        if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return items.map((saved) => {
          const copy = { ...saved };
          if (include.scholarship) {
            copy.scholarship = store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
          }
          return copy;
        });
      },

      async findUnique({ where, include = {} }) {
        if (!where.userId_scholarshipId) return null;
        const { userId, scholarshipId } = where.userId_scholarshipId;

        const found = store.data.savedScholarships.find(
          (s) => s.userId === Number(userId) && s.scholarshipId === Number(scholarshipId)
        );

        if (!found) return null;

        const copy = { ...found };
        if (include.scholarship) {
          copy.scholarship = store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
        }
        return copy;
      },

      async create({ data, include = {} }) {
        const id = store.nextId("savedScholarships");
        const item = {
          id,
          userId: Number(data.userId),
          scholarshipId: Number(data.scholarshipId),
          createdAt: new Date(),
        };

        store.data.savedScholarships.push(item);
        store.saveToFile();

        const copy = { ...item };
        if (include.scholarship) {
          copy.scholarship = store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
        }
        return copy;
      },

      async delete({ where }) {
        if (!where.userId_scholarshipId) return;
        const { userId, scholarshipId } = where.userId_scholarshipId;

        store.data.savedScholarships = store.data.savedScholarships.filter(
          (s) => !(s.userId === Number(userId) && s.scholarshipId === Number(scholarshipId))
        );
        store.saveToFile();
        return { count: 1 };
      },
    };
  }

  /* -------------------------------------------------------------
     RECOMMENDATION MODEL (LEGACY SUPPORT)
  ------------------------------------------------------------- */
  get recommendation() {
    return {
      async findMany() {
        return [];
      },
    };
  }

  /* -------------------------------------------------------------
     COMPLAINTS / INQUIRIES MODEL
  ------------------------------------------------------------- */
  get complaint() {
    const store = this;
    return {
      async findMany({ where = {}, include = {}, orderBy, take } = {}) {
        let items = [...store.data.complaints];
        if (where.status) items = items.filter((item) => item.status === where.status);
        if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        if (take) items = items.slice(0, take);
        return items.map((item) => {
          const copy = { ...item };
          if (include.reporter) {
            const reporter = store.data.users.find((user) => user.id === item.reporterId);
            copy.reporter = reporter ? { id: reporter.id, name: reporter.name, email: reporter.email } : null;
          }
          if (include.handledBy) {
            const handler = store.data.users.find((user) => user.id === item.handledById);
            copy.handledBy = handler ? { id: handler.id, name: handler.name } : null;
          }
          return copy;
        });
      },
      async create({ data }) {
        const now = new Date();
        const item = {
          id: store.nextId("complaints"),
          reporterId: data.reporterId || null,
          targetType: data.targetType || "OTHER",
          targetId: data.targetId || null,
          subject: data.subject,
          description: data.description,
          status: data.status || "OPEN",
          adminNote: data.adminNote || null,
          handledById: data.handledById || null,
          createdAt: now,
          updatedAt: now,
        };
        store.data.complaints.push(item);
        store.saveToFile();
        return { ...item };
      },
      async update({ where, data }) {
        const item = store.data.complaints.find((complaint) => complaint.id === Number(where.id));
        if (!item) throw new Error("Complaint not found");
        Object.assign(item, data, { updatedAt: new Date() });
        store.saveToFile();
        return { ...item };
      },
    };
  }

  /* -------------------------------------------------------------
     PRISMA CONNECTION METHODS
  ------------------------------------------------------------- */
  async $connect() {
    return true;
  }

  async $disconnect() {
    return true;
  }
}

const localStore = new LocalStore();
module.exports = localStore;
