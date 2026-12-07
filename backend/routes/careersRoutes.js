import express from "express";
import Career from "../models/Career.js";
import { uploadCareers } from "../config/cloudinary.js";

const router = express.Router();

const cpUpload = uploadCareers.fields([
  { name: "profilePicture", maxCount: 1 },
  { name: "nocAttachment", maxCount: 1 },
  { name: "pmdcAttachment", maxCount: 1 },
]);

function fileUrl(files, fieldName) {
  const file = files?.[fieldName]?.[0];
  if (!file) return "";
  if (file.path && /^https?:\/\//i.test(file.path)) {
    return file.path;
  }
  return `/uploads/careers/${file.filename}`;
}

function normalizeMediaUrl(url) {
  if (!url || /^https?:\/\//i.test(url)) return url || "";
  const normalized = String(url).replace(/\\/g, "/");
  const idx = normalized.toLowerCase().indexOf("/uploads/");
  return idx !== -1 ? normalized.slice(idx) : url;
}

function parseJsonArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toBool(value) {
  return value === true || value === "true" || value === "Yes" || value === "on" || value === "1";
}

const AVAILABLE_POSTS = [
  "Professor of Orthopedics",
  "Professor of Neurosurgery",
  "Professor of Physiology",
  "Associate Professor of Nephrology",
  "Associate Professor of Obs & Gynae",
  "Associate Professor of Paediatric Medicine",
];

function normalizeCnic(value) {
  const raw = String(value || "").trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 13) {
    return {
      formatted: `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`,
      digits,
      raw,
    };
  }
  return { formatted: raw, digits, raw };
}

async function findCareerByCnic(cnic) {
  const cnicInfo = normalizeCnic(cnic);
  const cnicCandidates = [cnicInfo.formatted, cnicInfo.raw].filter(Boolean);
  if (cnicInfo.digits.length === 13) {
    cnicCandidates.push(cnicInfo.digits);
  }
  const record = await Career.findOne({
    cnic: { $in: [...new Set(cnicCandidates)] },
  });
  return { cnicInfo, record };
}

function formatRecord(record) {
  const obj = record.toObject ? record.toObject() : { ...record };
  obj.profilePicture = normalizeMediaUrl(obj.profilePicture);
  obj.nocAttachment = normalizeMediaUrl(obj.nocAttachment);
  obj.pmdcAttachment = normalizeMediaUrl(obj.pmdcAttachment);
  return obj;
}

router.post("/", cpUpload, async (req, res) => {
  try {
    const {
      appliedPost,
      name,
      fatherName,
      cnic,
      contactNo,
      mailingAddress,
      dateOfBirth,
      governmentEmployee,
      pmdcCertificate,
      postgraduate,
      matricTotalMarks,
      matricMarksObtained,
      matricDivision,
      intermediateTotalMarks,
      intermediateMarksObtained,
      intermediateDivision,
      mbbsTotalMarks,
      mbbsMarksObtained,
      mbbsDivision,
      mbbsYears,
      otherEducation,
      teachingExperience,
      practicalExperience,
      researchPapers,
      positionHolder,
      hifzEQuran,
      exServiceMan,
      exServiceFrom,
      exServiceTo,
    } = req.body;

    if (!appliedPost?.trim() || !AVAILABLE_POSTS.includes(appliedPost.trim())) {
      return res.status(400).json({
        error: "Please select a valid post to apply for.",
      });
    }

    if (!name?.trim() || !fatherName?.trim() || !cnic?.trim() || !contactNo?.trim()) {
      return res.status(400).json({
        error: "Name, Father's Name, CNIC, and Contact No. are required.",
      });
    }

    const { cnicInfo, record: existingCnic } = await findCareerByCnic(cnic);
    if (existingCnic) {
      return res.status(409).json({
        error: `An application with CNIC ${cnicInfo.formatted} has already been submitted (for ${existingCnic.appliedPost || "a post"}). Only one application per CNIC is allowed.`,
      });
    }

    if (!mailingAddress?.trim() || !dateOfBirth?.trim()) {
      return res.status(400).json({
        error: "Mailing Address and Date of Birth are required.",
      });
    }

    const isGovEmployee = governmentEmployee === "Yes";
    const hasPmdc = pmdcCertificate === "Yes";
    const profilePictureUrl = fileUrl(req.files, "profilePicture");
    const nocUrl = fileUrl(req.files, "nocAttachment");
    const pmdcUrl = fileUrl(req.files, "pmdcAttachment");

    if (!profilePictureUrl) {
      return res.status(400).json({
        error: "Passport size profile picture is required.",
      });
    }

    if (isGovEmployee && !nocUrl) {
      return res.status(400).json({
        error: "NOC / Approval attachment is required for government employees.",
      });
    }

    if (hasPmdc && !pmdcUrl) {
      return res.status(400).json({
        error: "PM&DC Experience / Eligibility Certificate upload is required.",
      });
    }

    const allowedPg = ["FCPS", "MD", "MS", "other"];
    const postgraduateList = parseJsonArray(postgraduate)
      .filter((p) => allowedPg.includes(p?.pgType))
      .map((p) => ({
        pgType: p.pgType,
        degreeName: p.pgType === "other" ? p.degreeName || "" : "",
        passingYear: p.passingYear || "",
        institute: p.institute || "",
      }));

    const allowedPositions = ["", "1st", "2nd", "3rd"];
    const mbbsYearsList = parseJsonArray(mbbsYears).map((y) => {
      const isHolder = toBool(y?.isPositionHolder);
      const position = allowedPositions.includes(y?.position) ? y.position : "";
      return {
        yearLabel: y.yearLabel || "",
        totalMarks: y.totalMarks || "",
        marksObtained: y.marksObtained || "",
        percentage: y.percentage || "",
        isPositionHolder: isHolder,
        position: isHolder ? position : "",
      };
    });

    const teaching = parseJsonArray(teachingExperience)
      .filter((e) => e?.designation || e?.departmentInstitute || e?.from || e?.to)
      .map((e) => ({
        designation: e.designation || "",
        departmentInstitute: e.departmentInstitute || "",
        from: e.from || "",
        to: e.to || "",
      }));

    const practical = parseJsonArray(practicalExperience)
      .filter((e) => e?.designation || e?.departmentInstitute || e?.from || e?.to)
      .map((e) => ({
        designation: e.designation || "",
        departmentInstitute: e.departmentInstitute || "",
        from: e.from || "",
        to: e.to || "",
      }));

    const papers = parseJsonArray(researchPapers)
      .filter((p) => p?.title || p?.journalName)
      .map((p) => ({
        title: p.title || "",
        journalName: p.journalName || "",
      }));

    const otherEduList = parseJsonArray(otherEducation)
      .filter((e) => e?.degreeName || e?.passingYear)
      .map((e) => ({
        degreeName: e.degreeName || "",
        passingYear: e.passingYear || "",
      }));

    const newApplication = new Career({
      appliedPost: appliedPost.trim(),
      name: name.trim(),
      fatherName: fatherName.trim(),
      cnic: cnicInfo.formatted,
      contactNo: contactNo.trim(),
      mailingAddress: mailingAddress.trim(),
      dateOfBirth,
      profilePicture: profilePictureUrl,
      governmentEmployee: isGovEmployee ? "Yes" : "No",
      nocAttachment: nocUrl,
      pmdcCertificate: hasPmdc ? "Yes" : "No",
      pmdcAttachment: pmdcUrl,
      education: {
        matric: {
          totalMarks: matricTotalMarks || "",
          marksObtained: matricMarksObtained || "",
          division: matricDivision || "",
        },
        intermediate: {
          totalMarks: intermediateTotalMarks || "",
          marksObtained: intermediateMarksObtained || "",
          division: intermediateDivision || "",
        },
        mbbs: {
          totalMarks: mbbsTotalMarks || "",
          marksObtained: mbbsMarksObtained || "",
          division: mbbsDivision || "",
          years: mbbsYearsList,
        },
        otherEducation: otherEduList,
        postgraduate: postgraduateList,
      },
      teachingExperience: teaching,
      practicalExperience: practical,
      researchPapers: papers,
      positionHolder: toBool(positionHolder),
      hifzEQuran: toBool(hifzEQuran),
      exServiceMan: exServiceMan === "Yes" ? "Yes" : "No",
      exServiceFrom: exServiceMan === "Yes" ? exServiceFrom || "" : "",
      exServiceTo: exServiceMan === "Yes" ? exServiceTo || "" : "",
      status: "pending",
    });

    await newApplication.save();

    res.status(201).json({
      message: "Job application submitted successfully.",
      record: formatRecord(newApplication),
    });
  } catch (error) {
    console.error("Error submitting career application:", error);
    if (error?.code === 11000) {
      return res.status(409).json({
        error: "An application with this CNIC has already been submitted. Only one application per CNIC is allowed.",
      });
    }
    res.status(500).json({
      error: "An error occurred while submitting the application. Please try again.",
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const records = await Career.find().sort({ createdAt: -1 });
    res.status(200).json(records.map(formatRecord));
  } catch (error) {
    console.error("Error fetching career applications:", error);
    res.status(500).json({ error: "Failed to fetch applications" });
  }
});

router.get("/by-cnic/:cnic", async (req, res) => {
  try {
    const { cnicInfo, record } = await findCareerByCnic(req.params.cnic);
    if (cnicInfo.digits.length !== 13) {
      return res.status(400).json({
        error: "Please enter a valid 13-digit CNIC (e.g., 38405-3646987-7).",
      });
    }
    if (!record) {
      return res.status(404).json({
        error: "No application found for this CNIC.",
      });
    }
    res.status(200).json({ record: formatRecord(record) });
  } catch (error) {
    console.error("Error looking up career application by CNIC:", error);
    res.status(500).json({ error: "Failed to look up application by CNIC." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const record = await Career.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.status(200).json(formatRecord(record));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch application" });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "reviewed", "shortlisted", "rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid status value." });
    }

    const record = await Career.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ error: "Application not found" });
    }

    record.status = status;
    await record.save();

    res.status(200).json({
      message: `Application marked as ${status}.`,
      record: formatRecord(record),
    });
  } catch (error) {
    console.error("Error updating career status:", error);
    res.status(500).json({ error: "Failed to update status" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Career.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.status(200).json({ message: "Application deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete application" });
  }
});

export default router;
