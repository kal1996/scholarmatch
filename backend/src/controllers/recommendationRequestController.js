const crypto = require("crypto");
const fs = require("fs").promises;
const path = require("path");
const prisma = require("../utils/prisma");

const LETTER_DIRECTORY = path.join(__dirname, "../../uploads/recommendation-letters");
const REQUEST_INCLUDE = {
  student: {
    select: {
      id: true,
      name: true,
      email: true,
      profile: true,
    },
  },
  recommender: {
    select: { id: true, name: true, email: true },
  },
};

function serializeRequest(request) {
  return {
    id: request.id,
    studentId: request.studentId,
    recommenderId: request.recommenderId,
    title: request.title,
    details: request.details,
    deadline: request.deadline,
    status: request.status,
    responseMessage: request.responseMessage,
    letterText: request.letterText,
    letterFileName: request.letterFileName,
    submittedAt: request.submittedAt,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
    student: request.student,
    recommender: request.recommender,
  };
}

async function listRecommenders(req, res, next) {
  try {
    const recommenders = await prisma.user.findMany({
      where: { role: "RECOMMENDER", isActive: true },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    });

    res.json({ success: true, recommenders });
  } catch (error) {
    next(error);
  }
}

async function createRequest(req, res, next) {
  try {
    const body = req.body || {};
    const recommenderId = Number(body.recommenderId);
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const details = typeof body.details === "string" ? body.details.trim() : "";
    const deadlineValue = typeof body.deadline === "string" ? body.deadline : "";
    const deadline = new Date(deadlineValue);
    const today = new Date().toISOString().slice(0, 10);

    if (!Number.isInteger(recommenderId) || recommenderId <= 0) {
      return res.status(400).json({ success: false, message: "Choose a recommender." });
    }
    if (!title || title.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Enter a request title of 1 to 150 characters.",
      });
    }
    if (details.length < 10 || details.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Request details must be between 10 and 5,000 characters.",
      });
    }
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(deadlineValue) ||
      Number.isNaN(deadline.getTime()) ||
      deadline.toISOString().slice(0, 10) !== deadlineValue ||
      deadlineValue < today
    ) {
      return res.status(400).json({
        success: false,
        message: "Choose a future deadline.",
      });
    }

    const recommender = await prisma.user.findUnique({ where: { id: recommenderId } });
    if (!recommender || recommender.role !== "RECOMMENDER" || recommender.isActive === false) {
      return res.status(404).json({
        success: false,
        message: "That recommender is not available.",
      });
    }

    const request = await prisma.recommendationRequest.create({
      data: {
        studentId: req.user.id,
        recommenderId,
        title,
        details,
        deadline,
      },
      include: REQUEST_INCLUDE,
    });

    res.status(201).json({
      success: true,
      message: "Recommendation request sent.",
      request: serializeRequest(request),
    });
  } catch (error) {
    next(error);
  }
}

async function listStudentRequests(req, res, next) {
  try {
    const requests = await prisma.recommendationRequest.findMany({
      where: { studentId: req.user.id },
      include: REQUEST_INCLUDE,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      requests: requests.map(serializeRequest),
    });
  } catch (error) {
    next(error);
  }
}

async function listAssignedRequests(req, res, next) {
  try {
    const requests = await prisma.recommendationRequest.findMany({
      where: { recommenderId: req.user.id },
      include: REQUEST_INCLUDE,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      requests: requests.map(serializeRequest),
    });
  } catch (error) {
    next(error);
  }
}

async function updateDecision(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    const body = req.body || {};
    const decision = body.decision;
    const responseMessage =
      typeof body.responseMessage === "string"
        ? body.responseMessage.trim()
        : "";

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid request ID." });
    }
    if (!["ACCEPTED", "DECLINED"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Choose whether to accept or decline this request.",
      });
    }
    if (responseMessage.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Response message must be 1,000 characters or fewer.",
      });
    }

    const existing = await prisma.recommendationRequest.findUnique({
      where: { id: requestId },
    });
    if (!existing || existing.recommenderId !== req.user.id) {
      return res.status(404).json({ success: false, message: "Request not found." });
    }
    if (existing.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: "This request has already been answered.",
      });
    }

    const request = await prisma.recommendationRequest.update({
      where: { id: requestId },
      data: {
        status: decision,
        responseMessage: responseMessage || null,
      },
      include: REQUEST_INCLUDE,
    });

    res.json({
      success: true,
      message: decision === "ACCEPTED" ? "Request accepted." : "Request declined.",
      request: serializeRequest(request),
    });
  } catch (error) {
    next(error);
  }
}

async function submitLetter(req, res, next) {
  let storedFilePath;

  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid request ID." });
    }

    const existing = await prisma.recommendationRequest.findUnique({
      where: { id: requestId },
    });
    if (!existing || existing.recommenderId !== req.user.id) {
      return res.status(404).json({ success: false, message: "Request not found." });
    }
    if (existing.status !== "ACCEPTED") {
      return res.status(409).json({
        success: false,
        message: "Accept the request before submitting a letter.",
      });
    }

    const letterText =
      typeof req.body?.letterText === "string" ? req.body.letterText.trim() : "";
    if (req.file && letterText) {
      return res.status(400).json({
        success: false,
        message: "Write a letter or upload a file, not both.",
      });
    }
    if (!req.file && !letterText) {
      return res.status(400).json({
        success: false,
        message: "Write a letter or upload a file before submitting.",
      });
    }
    if (letterText.length > 20000) {
      return res.status(400).json({
        success: false,
        message: "Letter text must be 20,000 characters or fewer.",
      });
    }

    const ratingValue = Number(req.body?.rating);
    const rating =
      Number.isInteger(ratingValue) && ratingValue >= 1 && ratingValue <= 5
        ? ratingValue
        : 5;
    const strengths =
      typeof req.body?.strengths === "string"
        ? req.body.strengths.trim().slice(0, 500) || null
        : null;

    const updateData = {
      status: "SUBMITTED",
      submittedAt: new Date(),
      letterText: letterText || null,
      letterFilePath: null,
      letterFileName: null,
    };

    if (req.file) {
      const extension = path.extname(req.file.originalname).toLowerCase();
      const storedName = `${crypto.randomBytes(16).toString("hex")}${extension}`;
      const displayName =
        path.basename(req.file.originalname).replace(/[^A-Za-z0-9._ -]/g, "").slice(0, 150) ||
        `recommendation-letter${extension}`;

      await fs.mkdir(LETTER_DIRECTORY, { recursive: true });
      storedFilePath = path.join(LETTER_DIRECTORY, storedName);
      await fs.writeFile(storedFilePath, req.file.buffer, { flag: "wx" });
      updateData.letterFilePath = storedName;
      updateData.letterFileName = displayName;
    }

    let request;
    try {
      request = await prisma.recommendationRequest.update({
        where: { id: requestId },
        data: updateData,
        include: REQUEST_INCLUDE,
      });
    } catch (error) {
      if (storedFilePath) {
        try {
          await fs.unlink(storedFilePath);
        } catch (cleanupError) {
          if (cleanupError.code !== "ENOENT") {
            console.error("Could not remove an unlinked recommendation letter file:", cleanupError);
          }
        }
      }
      throw error;
    }

    try {
      const existingLetter = await prisma.recommendationLetter.findUnique({
        where: { requestId },
      });
      const letterData = {
        recommenderId: req.user.id,
        studentId: existing.studentId,
        scholarshipId: existing.scholarshipId || null,
        letterContent:
          letterText ||
          `Uploaded signed recommendation letter: ${updateData.letterFileName || "recommendation-letter"}`,
        pdfUrl: updateData.letterFilePath || null,
        fileName: updateData.letterFileName || null,
        rating,
        strengths,
        isConfidential: true,
        submittedAt: updateData.submittedAt,
      };

      if (existingLetter) {
        await prisma.recommendationLetter.update({
          where: { id: existingLetter.id },
          data: letterData,
        });
      } else {
        await prisma.recommendationLetter.create({
          data: {
            requestId,
            ...letterData,
          },
        });
      }
    } catch (error) {
      await prisma.recommendationRequest.update({
        where: { id: requestId },
        data: {
          status: "ACCEPTED",
          submittedAt: null,
          letterText: null,
          letterFilePath: null,
          letterFileName: null,
        },
      });
      if (storedFilePath) {
        try {
          await fs.unlink(storedFilePath);
        } catch (cleanupError) {
          if (cleanupError.code !== "ENOENT") {
            console.error("Could not remove an unlinked recommendation letter file:", cleanupError);
          }
        }
      }
      throw error;
    }

    res.json({
      success: true,
      message: "Recommendation letter submitted successfully.",
      request: serializeRequest(request),
    });
  } catch (error) {
    next(error);
  }
}

async function downloadLetter(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid request ID." });
    }

    const request = await prisma.recommendationRequest.findUnique({
      where: { id: requestId },
    });
    if (
      !request ||
      !request.letterFilePath ||
      ![request.studentId, request.recommenderId].includes(req.user.id)
    ) {
      return res.status(404).json({ success: false, message: "Letter file not found." });
    }

    const filePath = path.resolve(LETTER_DIRECTORY, request.letterFilePath);
    if (!filePath.startsWith(`${path.resolve(LETTER_DIRECTORY)}${path.sep}`)) {
      return res.status(404).json({ success: false, message: "Letter file not found." });
    }

    try {
      await fs.access(filePath);
    } catch (error) {
      if (error.code === "ENOENT") {
        return res.status(404).json({ success: false, message: "Letter file not found." });
      }
      throw error;
    }

    res.download(filePath, request.letterFileName, (error) => {
      if (error && !res.headersSent) next(error);
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listRecommenders,
  createRequest,
  listStudentRequests,
  listAssignedRequests,
  updateDecision,
  submitLetter,
  downloadLetter,
};
