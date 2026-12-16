const prisma = require("../utils/prisma");
const { isProfileComplete } = require("../utils/eligibility");
const { matchGpaInCv } = require("../utils/cvValidation");
const { calculateProfileReadiness } = require("../utils/studentProfileReadiness");
const { extractStoredCvText } = require("./cvController");

const VALID_DEGREE_LEVELS = ["DIPLOMA", "BACHELOR", "MASTER", "PHD"];

function normalizeDegreeLevel(value) {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const upper = String(value).trim().toUpperCase();
  return VALID_DEGREE_LEVELS.includes(upper) ? upper : null;
}

function normalizeOptionalNumber(value) {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
}

async function getGpaMatchUpdate(profile, gpa) {
  if (gpa === undefined || gpa === profile.gpa) return {};
  if (gpa === null || !profile.cvStorageKey) return { gpaMatchedInCv: false };
  const cvText = await extractStoredCvText(profile);
  return { gpaMatchedInCv: matchGpaInCv(cvText, gpa) };
}

// ==========================================
// GET /api/profile
// Get the logged-in student's profile
// ==========================================
async function getMyProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const profile = await prisma.studentProfile.findUnique({
      where: {
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            faydaId: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// POST /api/profile
// Create the logged-in student's profile
// ==========================================
async function createProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      phone,
      university,
      country,
      major,
      fieldOfStudy,
      degreeLevel,
      gpa,
      graduationYear,
      language,
      skills,
      interests,
      dob,
      gender,
      nationality,
      residenceCountry,
      address,
      profilePicture,
      achievements,
      destinationPreference,
      targetCountry,
      financialNeed,
      documents,
      preferredCountries,
    } = req.body;

    const resolvedTargetCountry =
      targetCountry !== undefined ? targetCountry : destinationPreference;
    const resolvedMajor = fieldOfStudy !== undefined ? fieldOfStudy : major;

    const existingProfile = await prisma.studentProfile.findUnique({
      where: {
        userId,
      },
    });

    if (existingProfile) {
      // If already exists, update smoothly instead of erroring with 409
      const normalizedDegree = normalizeDegreeLevel(degreeLevel);
      const normalizedGpa = normalizeOptionalNumber(gpa);
      const normalizedGradYear = normalizeOptionalNumber(graduationYear);
      const gpaMatchUpdate = await getGpaMatchUpdate(existingProfile, normalizedGpa);
      const nextPreferredCountries = Array.isArray(preferredCountries)
        ? preferredCountries
        : existingProfile.preferredCountries || [];
      const nextProfile = {
        ...existingProfile,
        degreeLevel: normalizedDegree !== undefined ? normalizedDegree : existingProfile.degreeLevel,
        fieldOfStudy: resolvedMajor !== undefined ? resolvedMajor : existingProfile.fieldOfStudy,
        gpa: normalizedGpa !== undefined ? normalizedGpa : existingProfile.gpa,
        graduationYear: normalizedGradYear !== undefined ? normalizedGradYear : existingProfile.graduationYear,
        preferredCountries: nextPreferredCountries,
      };
      const updatedProfile = await prisma.studentProfile.update({
        where: {
          userId,
        },
        data: {
          phone: phone !== undefined ? phone : existingProfile.phone,
          university: university !== undefined ? university : existingProfile.university,
          country: country !== undefined ? country : existingProfile.country,
          major: resolvedMajor !== undefined ? resolvedMajor : existingProfile.major,
          fieldOfStudy: resolvedMajor !== undefined ? resolvedMajor : existingProfile.fieldOfStudy,
          degreeLevel: normalizedDegree !== undefined ? normalizedDegree : existingProfile.degreeLevel,
          gpa: normalizedGpa !== undefined ? normalizedGpa : existingProfile.gpa,
          ...gpaMatchUpdate,
          graduationYear: normalizedGradYear !== undefined ? normalizedGradYear : existingProfile.graduationYear,
          language: language !== undefined ? language : existingProfile.language,
          skills: skills !== undefined ? skills : existingProfile.skills,
          interests: interests !== undefined ? interests : existingProfile.interests,
          dob: dob !== undefined ? dob : existingProfile.dob,
          gender: gender !== undefined ? gender : existingProfile.gender,
          nationality: nationality !== undefined ? nationality : existingProfile.nationality,
          residenceCountry: residenceCountry !== undefined ? residenceCountry : existingProfile.residenceCountry,
          address: address !== undefined ? address : existingProfile.address,
          profilePicture: profilePicture !== undefined ? profilePicture : existingProfile.profilePicture,
          achievements: achievements !== undefined ? achievements : existingProfile.achievements,
          destinationPreference:
            resolvedTargetCountry !== undefined
              ? resolvedTargetCountry
              : existingProfile.destinationPreference,
          targetCountry:
            resolvedTargetCountry !== undefined
              ? resolvedTargetCountry
              : existingProfile.targetCountry,
          financialNeed:
            financialNeed !== undefined ? financialNeed : existingProfile.financialNeed,
          documents: documents !== undefined ? documents : existingProfile.documents,
          preferredCountries: nextPreferredCountries,
          profileCompletion: calculateProfileReadiness(nextProfile).profileCompletion,
          isProfileComplete: isProfileComplete({
            gpa: normalizedGpa !== undefined ? normalizedGpa : existingProfile.gpa,
            degreeLevel: normalizedDegree !== undefined ? normalizedDegree : existingProfile.degreeLevel,
            major: resolvedMajor !== undefined ? resolvedMajor : existingProfile.major,
            targetCountry: resolvedTargetCountry !== undefined ? resolvedTargetCountry : existingProfile.targetCountry,
            destinationPreference: resolvedTargetCountry !== undefined ? resolvedTargetCountry : existingProfile.destinationPreference,
            country: country !== undefined ? country : existingProfile.country,
          }),
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              faydaId: true,
            },
          },
        },
      });

      return res.status(200).json({
        success: true,
        message: "Student profile updated successfully.",
        profile: updatedProfile,
      });
    }

    const profile = await prisma.studentProfile.create({
      data: {
        userId,
        phone: phone || null,
        university: university || null,
        country: country || null,
        major: resolvedMajor || null,
        fieldOfStudy: resolvedMajor || null,
        degreeLevel: normalizeDegreeLevel(degreeLevel) ?? null,
        gpa: normalizeOptionalNumber(gpa) ?? null,
        graduationYear: normalizeOptionalNumber(graduationYear) ?? null,
        language: language || null,
        skills: skills || null,
        interests: interests || null,
        dob: dob || null,
        gender: gender || null,
        nationality: nationality || null,
        residenceCountry: residenceCountry || null,
        address: address || null,
        profilePicture: profilePicture || null,
        achievements: achievements || null,
        destinationPreference: resolvedTargetCountry || null,
        targetCountry: resolvedTargetCountry || null,
        financialNeed: financialNeed || null,
        documents: documents || null,
        preferredCountries: Array.isArray(preferredCountries) ? preferredCountries : [],
        profileCompletion: calculateProfileReadiness({
          degreeLevel: normalizeDegreeLevel(degreeLevel),
          fieldOfStudy: resolvedMajor,
          gpa: normalizeOptionalNumber(gpa),
          graduationYear: normalizeOptionalNumber(graduationYear),
          preferredCountries: Array.isArray(preferredCountries) ? preferredCountries : [],
          isCvValidated: false,
          isTranscriptValidated: false,
        }).profileCompletion,
        isProfileComplete: isProfileComplete({
          gpa: normalizeOptionalNumber(gpa),
          degreeLevel: normalizeDegreeLevel(degreeLevel),
          major: resolvedMajor,
          targetCountry: resolvedTargetCountry,
          destinationPreference: resolvedTargetCountry,
          country,
        }),
        isProfileComplete: isProfileComplete({
          gpa: normalizeOptionalNumber(gpa),
          degreeLevel: normalizeDegreeLevel(degreeLevel),
          major: resolvedMajor,
          targetCountry: resolvedTargetCountry,
          destinationPreference: resolvedTargetCountry,
          country,
        }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            faydaId: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Student profile created successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// PUT /api/profile  &  PUT /api/student/profile
// Update or upsert the logged-in student's profile
// ==========================================
async function updateProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      phone,
      university,
      country,
      major,
      fieldOfStudy,
      degreeLevel,
      gpa,
      graduationYear,
      language,
      skills,
      interests,
      dob,
      gender,
      nationality,
      residenceCountry,
      address,
      profilePicture,
      achievements,
      destinationPreference,
      targetCountry,
      financialNeed,
      documents,
      preferredCountries,
    } = req.body;

    const resolvedTargetCountry =
      targetCountry !== undefined ? targetCountry : destinationPreference;
    const resolvedMajor = fieldOfStudy !== undefined ? fieldOfStudy : major;

    const existingProfile = await prisma.studentProfile.findUnique({
      where: {
        userId,
      },
    });

    // If profile does not exist yet, create it (upsert)
    if (!existingProfile) {
      const newProfile = await prisma.studentProfile.create({
        data: {
          userId,
          phone: phone || null,
          university: university || null,
          country: country || null,
          major: resolvedMajor || null,
          fieldOfStudy: resolvedMajor || null,
          degreeLevel: normalizeDegreeLevel(degreeLevel) ?? null,
          gpa: normalizeOptionalNumber(gpa) ?? null,
          graduationYear: normalizeOptionalNumber(graduationYear) ?? null,
          language: language || null,
          skills: skills || null,
          interests: interests || null,
          dob: dob || null,
          gender: gender || null,
          nationality: nationality || null,
          residenceCountry: residenceCountry || null,
          address: address || null,
          profilePicture: profilePicture || null,
          achievements: achievements || null,
          destinationPreference: resolvedTargetCountry || null,
          targetCountry: resolvedTargetCountry || null,
          financialNeed: financialNeed || null,
          documents: documents || null,
          preferredCountries: Array.isArray(preferredCountries) ? preferredCountries : [],
          profileCompletion: calculateProfileReadiness({
            degreeLevel: normalizeDegreeLevel(degreeLevel),
            fieldOfStudy: resolvedMajor,
            gpa: normalizeOptionalNumber(gpa),
            graduationYear: normalizeOptionalNumber(graduationYear),
            preferredCountries: Array.isArray(preferredCountries) ? preferredCountries : [],
            isCvValidated: false,
            isTranscriptValidated: false,
          }).profileCompletion,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              faydaId: true,
            },
          },
        },
      });

      return res.status(200).json({
        success: true,
        message: "Student profile saved successfully.",
        profile: newProfile,
      });
    }

    const updateData = {};

    if (phone !== undefined) updateData.phone = phone;
    if (university !== undefined) updateData.university = university;
    if (country !== undefined) updateData.country = country;
    if (resolvedMajor !== undefined) {
      updateData.major = resolvedMajor;
      updateData.fieldOfStudy = resolvedMajor;
    }
    if (degreeLevel !== undefined) updateData.degreeLevel = normalizeDegreeLevel(degreeLevel);
    if (gpa !== undefined) {
      updateData.gpa = normalizeOptionalNumber(gpa);
      Object.assign(updateData, await getGpaMatchUpdate(existingProfile, updateData.gpa));
    }
    if (graduationYear !== undefined) {
      updateData.graduationYear = normalizeOptionalNumber(graduationYear);
    }
    if (language !== undefined) updateData.language = language;
    if (skills !== undefined) updateData.skills = skills;
    if (interests !== undefined) updateData.interests = interests;
    if (dob !== undefined) updateData.dob = dob;
    if (gender !== undefined) updateData.gender = gender;
    if (nationality !== undefined) updateData.nationality = nationality;
    if (residenceCountry !== undefined) updateData.residenceCountry = residenceCountry;
    if (address !== undefined) updateData.address = address;
    if (profilePicture !== undefined) updateData.profilePicture = profilePicture;
    if (achievements !== undefined) updateData.achievements = achievements;
    if (resolvedTargetCountry !== undefined) {
      updateData.destinationPreference = resolvedTargetCountry;
      updateData.targetCountry = resolvedTargetCountry;
    }
    if (financialNeed !== undefined) updateData.financialNeed = financialNeed;
    if (documents !== undefined) updateData.documents = documents;
    if (preferredCountries !== undefined) {
      if (!Array.isArray(preferredCountries)) {
        return res.status(400).json({
          success: false,
          message: "Preferred countries must be a list of country names.",
        });
      }
      updateData.preferredCountries = preferredCountries;
    }
    updateData.profileCompletion = calculateProfileReadiness({
      ...existingProfile,
      ...updateData,
    }).profileCompletion;
    updateData.isProfileComplete = isProfileComplete({
      ...existingProfile,
      ...updateData,
    });

    const profile = await prisma.studentProfile.update({
      where: {
        userId,
      },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            faydaId: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Student profile updated successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyProfile,
  createProfile,
  updateProfile,
};
