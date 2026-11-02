const bcrypt = require("bcryptjs");
const prisma = require("./src/utils/prisma");

async function createAdmin() {
  try {
    const hashedPassword = await bcrypt.hash("admin12345", 10);

    const existingAdmin = await prisma.user.findUnique({
      where: {
        email: "admin@scholarmatch.com",
      },
    });

    if (existingAdmin) {
      console.log("Admin already exists.");
      return;
    }

    const admin = await prisma.user.create({
      data: {
        name: "ScholarMatch Admin",
        email: "admin@scholarmatch.com",
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    console.log("Admin created successfully.");
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);
  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();