const { z } = require("zod");

const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100),

  email: z
    .string()
    .email("Please provide a valid email"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters"),

  faydaId: z
    .string()
    .optional(),
  orgName: z.string().trim().min(2).max(150).optional(),
  officialEmail: z.string().trim().email("Please provide a valid official organization email").optional(),
  website: z.string().trim().min(1).max(2048).optional(),
  country: z.string().trim().min(2).max(100).optional(),
});

const loginSchema = z.object({
  email: z
    .string()
    .email("Please provide a valid email"),

  password: z
    .string()
    .min(1, "Password is required"),
});

module.exports = {
  registerSchema,
  loginSchema,
};
