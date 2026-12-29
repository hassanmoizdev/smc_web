import express from "express";
import Career, { MnsmcCareer } from "../models/Career.js";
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

const COLLEGE_LABELS = {
  SMC: "Sargodha Medical College, Sargodha",
  MNSMC: "Maryam Nawaz Sharif Medical College, Mianwali",
};

// Applications close at these moments (midnight Pakistan time, UTC+05:00).
// Keep in sync with COLLEGES & CAREER_JOBS_BY_COLLEGE in frontend/src/data/careerJobs.js.
const APPLICATION_DEADLINES = {
  SMC: { lastDate: "07 January 2027", closesAt: "2027-01-08T00:00:00+05:00" },
  MNSMC: { lastDate: "12 January 2027 (11:59:59 PM)", closesAt: "2027-01-13T00:00:00+05:00" },
};

const SMC_CLOSED_28_DEC_DEADLINE = {
  lastDate: "28 December 2026",
  closesAt: "2026-12-29T00:00:00+05:00",
};

const POST_DEADLINES_BY_COLLEGE = {
  SMC: {
    "Professor of Orthopedics": SMC_CLOSED_28_DEC_DEADLINE,
    "Professor of Neurosurgery": SMC_CLOSED_28_DEC_DEADLINE,
    "Professor of Physiology": SMC_CLOSED_28_DEC_DEADLINE,
    "Associate Professor of Nephrology": SMC_CLOSED_28_DEC_DEADLINE,
    "Associate Professor of Obs & Gynae": SMC_CLOSED_28_DEC_DEADLINE,
    "Associate Professor of Paediatric Medicine": SMC_CLOSED_28_DEC_DEADLINE,
    "Professor of Obstetrics & Gynaecology": {
      lastDate: "07 January 2027",
      closesAt: "2027-01-08T00:00:00+05:00",
    },
  },
};

function getPostDeadline(college, postTitle) {
  return (
    POST_DEADLINES_BY_COLLEGE[college]?.[postTitle] ||
    APPLICATION_DEADLINES[college]
  );
}

function isPostClosed(college, postTitle) {
  const deadline = getPostDeadline(college, postTitle);
  return Date.now() >= Date.parse(deadline.closesAt);
}

const AVAILABLE_POSTS_BY_COLLEGE = {
  SMC: [
    "Professor of Orthopedics",
    "Professor of Neurosurgery",
    "Professor of Physiology",
    "Associate Professor of Nephrology",
    "Associate Professor of Obs & Gynae",
    "Associate Professor of Paediatric Medicine",
    "Professor of Obstetrics & Gynaecology",
  ],
  MNSMC: [
    "Prof. of Anatomy",
    "Prof. of Anesthesia",
    "Prof. of Biochemistry",
    "Prof. of Cardiology",
    "Prof. of Community Medicine",
    "Prof. of Dermatology",
    "Prof. of ENT",
    "Prof. of Forensic Medicine",
    "Prof. of General Medicine",
    "Prof. of General Surgery",
    "Prof. of Nephrology",
    "Prof. of Ophthalmology",
    "Prof. of Orthopedics",
    "Prof. of Paediatrics",
    "Prof. of Pathology",
    "Prof. of Pharmacology",
    "Prof. of Physiology",
    "Prof. of Psychiatry",
    "Prof. of Pulmonology",
    "Prof. of Radiology",
    "Associate Prof. of Anatomy",
    "Associate Prof. of Anesthesia",
    "Associate Prof. of Biochemistry",
    "Associate Prof. of Community Medicine",
    "Associate Prof. of ENT",
    "Associate Prof. of Forensic Medicine",
    "Associate Prof. of General Medicine",
    "Associate Prof. of General Surgery",
    "Associate Prof. of Nephrology",
    "Associate Prof. of Obs & Gynae",
    "Associate Prof. of Orthopedics",
    "Associate Prof. of Paediatrics",
    "Associate Prof. of Pathology",
    "Associate Prof. of Pharmacology",
    "Associate Prof. of Pulmonology",
    "Assistant Prof. Anesthesia",
    "Assistant Prof. of Anatomy",
    "Assistant Prof. of ENT",
    "Assistant Prof. of Forensic Medicine",
    "Assistant Prof. of General Medicine",
    "Assistant Prof. of General Surgery",
    "Assistant Prof. of Pathology",
    "Assistant Prof. of Pharmacology",
    "Assistant Prof. of Pulmonology",
    "Senior Registrar of Ophthalmology",
    "Senior Registrar of ENT",
    "Senior Registrar of Orthopaedics",
  ],
};

function normalizeCollege(value) {
  const upper = String(value || "").trim().toUpperCase();
  if (upper === "MNSMC" || upper === "MIANWALI") return "MNSMC";
  if (upper === "SMC" || upper === "SARGODHA") return "SMC";
  return "";
}

function getCareerModel(college) {
  return college === "MNSMC" ? MnsmcCareer : Career;
}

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

async function findCareerByCnic(Model, cnic) {
  const cnicInfo = normalizeCnic(cnic);
  const cnicCandidates = [cnicInfo.formatted, cnicInfo.raw].filter(Boolean);
  if (cnicInfo.digits.length === 13) {
    cnicCandidates.push(cnicInfo.digits);
  }
  const record = await Model.findOne({
    cnic: { $in: [...new Set(cnicCandidates)] },
  });
  return { cnicInfo, record };
}

function formatRecord(record, fallbackCollege = "SMC") {
  const obj = record.toObject ? record.toObject() : { ...record };
  obj.college = obj.college || fallbackCollege;
  obj.profilePicture = normalizeMediaUrl(obj.profilePicture);
  obj.nocAttachment = normalizeMediaUrl(obj.nocAttachment);
  obj.pmdcAttachment = normalizeMediaUrl(obj.pmdcAttachment);
  return obj;
}

async function findRecordAcrossColleges(id, collegeQuery) {
  const requestedCollege = normalizeCollege(collegeQuery);
  if (requestedCollege) {
    const Model = getCareerModel(requestedCollege);
    const record = await Model.findById(id);
    return record ? { record, college: requestedCollege, Model } : null;
  }
  const smcRecord = await Career.findById(id);
  if (smcRecord) return { record: smcRecord, college: "SMC", Model: Career };
  const mnsmcRecord = await MnsmcCareer.findById(id);
  if (mnsmcRecord) return { record: mnsmcRecord, college: "MNSMC", Model: MnsmcCareer };
  return null;
}

router.post("/", cpUpload, async (req, res) => {
  try {
    const {
      college: rawCollege,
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

    const college = normalizeCollege(rawCollege) || "SMC";
    const allowedPosts = AVAILABLE_POSTS_BY_COLLEGE[college];
    const CareerModel = getCareerModel(college);

    if (!appliedPost?.trim() || !allowedPosts.includes(appliedPost.trim())) {
      return res.status(400).json({
        error: `Please select a valid post for ${COLLEGE_LABELS[college]}.`,
      });
    }

    const postDeadline = getPostDeadline(college, appliedPost.trim());
    if (isPostClosed(college, appliedPost.trim())) {
      return res.status(403).json({
        error: `Applications for "${appliedPost.trim()}" (${COLLEGE_LABELS[college]}) are closed. The last date to apply was ${postDeadline.lastDate}.`,
      });
    }

    if (!name?.trim() || !fatherName?.trim() || !cnic?.trim() || !contactNo?.trim()) {
      return res.status(400).json({
        error: "Name, Father's Name, CNIC, and Contact No. are required.",
      });
    }

    const { cnicInfo, record: existingCnic } = await findCareerByCnic(CareerModel, cnic);
    if (existingCnic) {
      return res.status(409).json({
        error: `An application with CNIC ${cnicInfo.formatted} has already been submitted for ${COLLEGE_LABELS[college]} (${existingCnic.appliedPost || "a post"}). Only one application per CNIC is allowed per college.`,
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

    const newApplication = new CareerModel({
      college,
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
      record: formatRecord(newApplication, college),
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
    const requestedCollege = normalizeCollege(req.query.college);
    if (requestedCollege) {
      const Model = getCareerModel(requestedCollege);
      const records = await Model.find().sort({ createdAt: -1 });
      return res.status(200).json(records.map((r) => formatRecord(r, requestedCollege)));
    }

    const [smcRecords, mnsmcRecords] = await Promise.all([
      Career.find().sort({ createdAt: -1 }),
      MnsmcCareer.find().sort({ createdAt: -1 }),
    ]);

    const combined = [
      ...smcRecords.map((r) => formatRecord(r, "SMC")),
      ...mnsmcRecords.map((r) => formatRecord(r, "MNSMC")),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json(combined);
  } catch (error) {
    console.error("Error fetching career applications:", error);
    res.status(500).json({ error: "Failed to fetch applications" });
  }
});

router.get("/by-cnic/:cnic", async (req, res) => {
  try {
    const requestedCollege = normalizeCollege(req.query.college);
    const cnicInfo = normalizeCnic(req.params.cnic);
    if (cnicInfo.digits.length !== 13) {
      return res.status(400).json({
        error: "Please enter a valid 13-digit CNIC (e.g., 38405-3646987-7).",
      });
    }

    if (requestedCollege) {
      const Model = getCareerModel(requestedCollege);
      const { record } = await findCareerByCnic(Model, req.params.cnic);
      if (!record) {
        return res.status(404).json({
          error: `No application found for this CNIC in ${COLLEGE_LABELS[requestedCollege]}.`,
        });
      }
      const formatted = formatRecord(record, requestedCollege);
      return res.status(200).json({ record: formatted, records: [formatted] });
    }

    const [smcRes, mnsmcRes] = await Promise.all([
      findCareerByCnic(Career, req.params.cnic),
      findCareerByCnic(MnsmcCareer, req.params.cnic),
    ]);

    const found = [];
    if (smcRes.record) found.push(formatRecord(smcRes.record, "SMC"));
    if (mnsmcRes.record) found.push(formatRecord(mnsmcRes.record, "MNSMC"));

    if (found.length === 0) {
      return res.status(404).json({
        error: "No application found for this CNIC.",
      });
    }

    res.status(200).json({ record: found[0], records: found });
  } catch (error) {
    console.error("Error looking up career application by CNIC:", error);
    res.status(500).json({ error: "Failed to look up application by CNIC." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const match = await findRecordAcrossColleges(req.params.id, req.query.college);
    if (!match) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.status(200).json(formatRecord(match.record, match.college));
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

    const match = await findRecordAcrossColleges(req.params.id, req.query.college);
    if (!match) {
      return res.status(404).json({ error: "Application not found" });
    }

    match.record.status = status;
    await match.record.save();

    res.status(200).json({
      message: `Application marked as ${status}.`,
      record: formatRecord(match.record, match.college),
    });
  } catch (error) {
    console.error("Error updating career status:", error);
    res.status(500).json({ error: "Failed to update status" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const match = await findRecordAcrossColleges(req.params.id, req.query.college);
    if (!match) {
      return res.status(404).json({ error: "Application not found" });
    }
    await match.Model.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Application deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete application" });
  }
});

export default router;
