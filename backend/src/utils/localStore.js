const fs = require("fs");
const path = require("path");
const {
  defaultUsers,
  defaultStudentProfiles,
  defaultOrganizerProfiles,
  defaultScholarships,
  defaultApplications,
  defaultSavedScholarships,
} = require("./seedData");

const DATA_DIR = path.join(__dirname, "../../data");
const STORE_FILE = path.join(DATA_DIR, "dev_store.json");

class LocalStore {
  constructor() {
    this.data = {
      users: [...defaultUsers],
      studentProfiles: [...defaultStudentProfiles],
      organizerProfiles: [...defaultOrganizerProfiles],
      scholarships: [...defaultScholarships],
      applications: [...defaultApplications],
      savedScholarships: [...defaultSavedScholarships],
    };

    this.loadFromFile();
  }

  loadFromFile() {
    try {
      if (fs.existsSync(STORE_FILE)) {
        const fileContent = fs.readFileSync(STORE_FILE, "utf-8");
        const parsed = JSON.parse(fileContent);

        if (parsed && typeof parsed === "object") {
          // Restore dates
          if (Array.isArray(parsed.users)) {
            this.data.users = parsed.users.map((u) => ({
              ...u,
              createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
              updatedAt: u.updatedAt ? new Date(u.updatedAt) : new Date(),
            }));
          }

          if (Array.isArray(parsed.scholarships)) {
            this.data.scholarships = parsed.scholarships.map((s) => ({
              ...s,
              deadline: s.deadline ? new Date(s.deadline) : new Date(),
              createdAt: s.createdAt ? new Date(s.createdAt) : new Date(),
              updatedAt: s.updatedAt ? new Date(s.updatedAt) : new Date(),
            }));
          }

          if (Array.isArray(parsed.applications)) {
            this.data.applications = parsed.applications.map((a) => ({
              ...a,
              appliedAt: a.appliedAt ? new Date(a.appliedAt) : new Date(),
              updatedAt: a.updatedAt ? new Date(a.updatedAt) : new Date(),
            }));
          }

          if (Array.isArray(parsed.studentProfiles)) {
            this.data.studentProfiles = parsed.studentProfiles;
          }

          if (Array.isArray(parsed.organizerProfiles)) {
            this.data.organizerProfiles = parsed.organizerProfiles;
          }

          if (Array.isArray(parsed.savedScholarships)) {
            this.data.savedScholarships = parsed.savedScholarships;
          }
        }
      } else {
        this.saveToFile();
      }
    } catch (err) {
      console.warn("[ScholarMatch DB] Note: Initializing fresh in-memory database store.");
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
     USER MODEL
  ------------------------------------------------------------- */
  get user() {
    const store = this;
    return {
      async findUnique({ where, select }) {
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
        if (select) {
          const res = {};
          for (const key of Object.keys(select)) {
            if (select[key]) {
              if (key === "profile") {
                res.profile =
                  store.data.studentProfiles.find((p) => p.userId === copy.id) || null;
              } else if (key === "organizerProfile") {
                res.organizerProfile =
                  store.data.organizerProfiles.find((p) => p.userId === copy.id) || null;
              } else {
                res[key] = copy[key];
              }
            }
          }
          return res;
        }

        return copy;
      },

      async findFirst({ where, select }) {
        return this.findUnique({ where, select });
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
    };
  }

  /* -------------------------------------------------------------
     STUDENT PROFILE MODEL
  ------------------------------------------------------------- */
  get studentProfile() {
    const store = this;
    return {
      async findUnique({ where, include }) {
        let found = null;
        if (where.userId !== undefined) {
          found = store.data.studentProfiles.find(
            (p) => p.userId === Number(where.userId)
          );
        } else if (where.id !== undefined) {
          found = store.data.studentProfiles.find((p) => p.id === Number(where.id));
        }

        if (!found) return null;

        const copy = { ...found };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) {
            copy.user = {
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              faydaId: u.faydaId,
            };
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
          phone: data.phone || null,
          university: data.university || null,
          country: data.country || null,
          major: data.major || null,
          degreeLevel: data.degreeLevel || null,
          gpa: data.gpa !== undefined && data.gpa !== null ? Number(data.gpa) : null,
          graduationYear:
            data.graduationYear !== undefined && data.graduationYear !== null
              ? Number(data.graduationYear)
              : null,
          language: data.language || null,
          skills: data.skills || null,
          interests: data.interests || null,
          createdAt: now,
          updatedAt: now,
        };

        store.data.studentProfiles.push(profile);
        store.saveToFile();

        if (include?.user) {
          const u = store.data.users.find((x) => x.id === profile.userId);
          if (u) {
            profile.user = {
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              faydaId: u.faydaId,
            };
          }
        }
        return { ...profile };
      },

      async update({ where, data, include }) {
        const profile = store.data.studentProfiles.find(
          (p) => p.userId === Number(where.userId)
        );
        if (!profile) throw new Error("Student profile not found");

        Object.assign(profile, data, { updatedAt: new Date() });
        store.saveToFile();

        const copy = { ...profile };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) {
            copy.user = {
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              faydaId: u.faydaId,
            };
          }
        }
        return copy;
      },
    };
  }

  /* -------------------------------------------------------------
     ORGANIZER PROFILE MODEL
  ------------------------------------------------------------- */
  get organizerProfile() {
    const store = this;
    return {
      async findUnique({ where, include }) {
        let found = null;
        if (where.userId !== undefined) {
          found = store.data.organizerProfiles.find(
            (p) => p.userId === Number(where.userId)
          );
        } else if (where.id !== undefined) {
          found = store.data.organizerProfiles.find((p) => p.id === Number(where.id));
        }

        if (!found) return null;

        const copy = { ...found };
        if (include?.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) {
            copy.user = {
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
            };
          }
        }
        return copy;
      },

      async create({ data }) {
        const id = store.nextId("organizerProfiles");
        const now = new Date();
        const profile = {
          id,
          userId: Number(data.userId),
          organizationName: data.organizationName,
          country: data.country || null,
          description: data.description || null,
          website: data.website || null,
          contactEmail: data.contactEmail || null,
          phone: data.phone || null,
          createdAt: now,
          updatedAt: now,
        };

        store.data.organizerProfiles.push(profile);
        store.saveToFile();
        return { ...profile };
      },

      async update({ where, data }) {
        const profile = store.data.organizerProfiles.find(
          (p) => p.userId === Number(where.userId)
        );
        if (!profile) throw new Error("Organizer profile not found");

        Object.assign(profile, data, { updatedAt: new Date() });
        store.saveToFile();
        return { ...profile };
      },
    };
  }

  /* -------------------------------------------------------------
     SCHOLARSHIP MODEL
  ------------------------------------------------------------- */
  get scholarship() {
    const store = this;
    return {
      async findMany({ where = {}, orderBy } = {}) {
        let items = [...store.data.scholarships];

        if (where.isActive !== undefined) {
          items = items.filter((s) => s.isActive === where.isActive);
        }

        if (where.organizerId !== undefined) {
          items = items.filter((s) => s.organizerId === Number(where.organizerId));
        }

        if (orderBy?.deadline === "asc") {
          items.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
        } else if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return items.map((s) => ({ ...s }));
      },

      async findUnique({ where }) {
        const found = store.data.scholarships.find((s) => s.id === Number(where.id));
        return found ? { ...found } : null;
      },

      async findFirst({ where }) {
        const found = store.data.scholarships.find((s) => {
          if (where.id !== undefined && s.id !== Number(where.id)) return false;
          if (
            where.organizerId !== undefined &&
            s.organizerId !== Number(where.organizerId)
          ) {
            return false;
          }
          if (where.isActive !== undefined && s.isActive !== where.isActive) return false;
          return true;
        });

        return found ? { ...found } : null;
      },

      async create({ data, include }) {
        const id = store.nextId("scholarships");
        const now = new Date();
        const item = {
          id,
          title: data.title,
          description: data.description,
          provider: data.provider,
          country: data.country || null,
          degreeLevel: data.degreeLevel || null,
          fieldOfStudy: data.fieldOfStudy || null,
          minimumGPA: data.minimumGPA !== undefined ? data.minimumGPA : null,
          fundingAmount: data.fundingAmount !== undefined ? data.fundingAmount : null,
          currency: data.currency || null,
          deadline: data.deadline ? new Date(data.deadline) : now,
          eligibility: data.eligibility || null,
          applicationURL: data.applicationURL || null,
          imageURL: data.imageURL || null,
          isActive: data.isActive !== undefined ? data.isActive : true,
          organizerId: data.organizerId !== undefined ? data.organizerId : null,
          createdAt: now,
          updatedAt: now,
        };

        store.data.scholarships.push(item);
        store.saveToFile();

        const copy = { ...item };
        if (include?.organizer && item.organizerId) {
          copy.organizer =
            store.data.organizerProfiles.find((o) => o.id === item.organizerId) || null;
        }
        return copy;
      },

      async update({ where, data }) {
        const item = store.data.scholarships.find((s) => s.id === Number(where.id));
        if (!item) throw new Error("Scholarship not found");

        Object.assign(item, data, { updatedAt: new Date() });
        store.saveToFile();
        return { ...item };
      },
    };
  }

  /* -------------------------------------------------------------
     APPLICATION MODEL
  ------------------------------------------------------------- */
  get application() {
    const store = this;
    return {
      async findMany({ where = {}, include = {}, orderBy } = {}) {
        let items = [...store.data.applications];

        if (where.userId !== undefined) {
          items = items.filter((a) => a.userId === Number(where.userId));
        }

        if (where.scholarship?.organizerId !== undefined) {
          const orgId = Number(where.scholarship.organizerId);
          items = items.filter((a) => {
            const s = store.data.scholarships.find((x) => x.id === a.scholarshipId);
            return s && s.organizerId === orgId;
          });
        }

        if (orderBy?.appliedAt === "desc") {
          items.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
        }

        return items.map((a) => {
          const copy = { ...a };
          if (include.scholarship) {
            copy.scholarship =
              store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
          }
          if (include.user) {
            const u = store.data.users.find((x) => x.id === copy.userId);
            if (u) {
              copy.user = {
                id: u.id,
                name: u.name,
                email: u.email,
                role: u.role,
                profile:
                  store.data.studentProfiles.find((p) => p.userId === u.id) || null,
              };
            }
          }
          return copy;
        });
      },

      async findUnique({ where, include = {} }) {
        let found = null;
        if (where.userId_scholarshipId) {
          const { userId, scholarshipId } = where.userId_scholarshipId;
          found = store.data.applications.find(
            (a) => a.userId === Number(userId) && a.scholarshipId === Number(scholarshipId)
          );
        } else if (where.id !== undefined) {
          found = store.data.applications.find((a) => a.id === Number(where.id));
        }

        if (!found) return null;

        const copy = { ...found };
        if (include.scholarship) {
          copy.scholarship =
            store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
        }
        if (include.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) {
            copy.user = {
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              profile:
                store.data.studentProfiles.find((p) => p.userId === u.id) || null,
            };
          }
        }
        return copy;
      },

      async findFirst({ where, include = {} }) {
        const found = store.data.applications.find((a) => {
          if (where.id !== undefined && a.id !== Number(where.id)) return false;
          if (where.userId !== undefined && a.userId !== Number(where.userId)) return false;
          if (where.scholarship?.organizerId !== undefined) {
            const s = store.data.scholarships.find((x) => x.id === a.scholarshipId);
            if (!s || s.organizerId !== Number(where.scholarship.organizerId)) return false;
          }
          return true;
        });

        if (!found) return null;

        const copy = { ...found };
        if (include.scholarship) {
          copy.scholarship =
            store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
        }
        return copy;
      },

      async create({ data, include = {} }) {
        const id = store.nextId("applications");
        const now = new Date();
        const app = {
          id,
          userId: Number(data.userId),
          scholarshipId: Number(data.scholarshipId),
          status: data.status || "PENDING",
          coverLetter: data.coverLetter || null,
          documentURL: data.documentURL || null,
          appliedAt: now,
          updatedAt: now,
        };

        store.data.applications.push(app);
        store.saveToFile();

        const copy = { ...app };
        if (include.scholarship) {
          copy.scholarship =
            store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
        }
        return copy;
      },

      async update({ where, data, include = {} }) {
        const app = store.data.applications.find((a) => a.id === Number(where.id));
        if (!app) throw new Error("Application not found");

        Object.assign(app, data, { updatedAt: new Date() });
        store.saveToFile();

        const copy = { ...app };
        if (include.scholarship) {
          copy.scholarship =
            store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
        }
        if (include.user) {
          const u = store.data.users.find((x) => x.id === copy.userId);
          if (u) {
            copy.user = {
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              profile:
                store.data.studentProfiles.find((p) => p.userId === u.id) || null,
            };
          }
        }
        return copy;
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
        let items = store.data.savedScholarships.filter(
          (s) => s.userId === Number(where.userId)
        );

        if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return items.map((saved) => {
          const copy = { ...saved };
          if (include.scholarship) {
            copy.scholarship =
              store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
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
          copy.scholarship =
            store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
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
          copy.scholarship =
            store.data.scholarships.find((s) => s.id === copy.scholarshipId) || null;
        }
        return copy;
      },

      async delete({ where }) {
        if (!where.userId_scholarshipId) return;
        const { userId, scholarshipId } = where.userId_scholarshipId;

        store.data.savedScholarships = store.data.savedScholarships.filter(
          (s) =>
            !(s.userId === Number(userId) && s.scholarshipId === Number(scholarshipId))
        );
        store.saveToFile();
        return { count: 1 };
      },
    };
  }

  /* -------------------------------------------------------------
     RECOMMENDATION MODEL
  ------------------------------------------------------------- */
  get recommendation() {
    const store = this;
    return {
      async findMany({ where = {} }) {
        return [];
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
