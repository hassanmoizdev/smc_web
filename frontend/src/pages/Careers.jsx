import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Captcha from "../components/Captcha";
import { Helmet } from "react-helmet-async";
import { CONTENT_API, resolveMediaUrl } from "../api";
import { FaShieldAlt, FaHospitalAlt } from "react-icons/fa";
import { COLLEGES, CAREER_JOBS_BY_COLLEGE, isJobClosed } from "../data/careerJobs";
import useClosedColleges from "../hooks/useClosedColleges";

const parseCollegeParam = (val) => {
  const upper = String(val || "").trim().toUpperCase();
  return upper === "MNSMC" ? "MNSMC" : "SMC";
};


const emptyMarks = () => ({ totalMarks: "", marksObtained: "", division: "" });
const emptyMbbsYear = (yearLabel) => ({
  yearLabel,
  totalMarks: "",
  marksObtained: "",
  percentage: "",
  isPositionHolder: false,
  position: "",
});
const MBBS_YEAR_LABELS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "5th Year",
];
const emptyOtherEducation = () => ({
  degreeName: "",
  passingYear: "",
});
const emptyExperience = () => ({
  designation: "",
  departmentInstitute: "",
  from: "",
  to: "",
});
const emptyPaper = () => ({ title: "", journalName: "" });

const initialForm = {
  appliedPost: "",
  name: "",
  fatherName: "",
  cnic: "",
  contactNo: "",
  mailingAddress: "",
  dateOfBirth: "",
  profilePicture: null,
  governmentEmployee: "No",
  nocAttachment: null,
  pmdcCertificate: "Yes",
  pmdcAttachment: null,
  matric: emptyMarks(),
  intermediate: emptyMarks(),
  mbbs: emptyMarks(),
  mbbsYears: MBBS_YEAR_LABELS.map((label) => emptyMbbsYear(label)),
  otherEducation: [],
  postgraduate: {
    FCPS: { selected: false, passingYear: "", institute: "" },
    MD: { selected: false, passingYear: "", institute: "" },
    MS: { selected: false, passingYear: "", institute: "" },
    other: { selected: false, degreeName: "", passingYear: "", institute: "" },
  },
  teachingExperience: [emptyExperience()],
  practicalExperience: [emptyExperience()],
  researchPapers: [emptyPaper()],
  hifzEQuran: false,
  exServiceMan: "No",
  exServiceFrom: "",
  exServiceTo: "",
};

const inputClass =
  "w-full border border-gray-300 rounded-md p-2 focus:ring-[#8b0000] focus:border-[#8b0000]";
const fileClass =
  "w-full border border-gray-300 rounded-md p-2 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[#8b0000] file:text-white hover:file:bg-[#6b0000]";
const labelClass = "block text-sm font-medium text-gray-700 mb-1";
const sectionTitle =
  "text-xl font-semibold border-b pb-2 mb-4 text-[#8b0000]";

const Careers = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCollege, setSelectedCollege] = useState(() =>
    parseCollegeParam(searchParams.get("college"))
  );
  const [rankFilter, setRankFilter] = useState("All");
  const [jobSearch, setJobSearch] = useState("");
  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" });
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [fileErrors, setFileErrors] = useState({
    profilePicture: "",
    nocAttachment: "",
    pmdcAttachment: "",
  });
  const [submittedApp, setSubmittedApp] = useState(null);
  const [expandedJob, setExpandedJob] = useState(null);
  const [lookupCnic, setLookupCnic] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupRecords, setLookupRecords] = useState([]);
  const formRef = useRef(null);

  useEffect(() => {
    const paramCollege = searchParams.get("college");
    if (paramCollege) {
      const normalized = parseCollegeParam(paramCollege);
      setSelectedCollege(normalized);
    }
  }, [searchParams]);

  const collegeInfo = COLLEGES[selectedCollege];
  const closedColleges = useClosedColleges();
  const isClosed = closedColleges[selectedCollege];
  const otherCollege = selectedCollege === "SMC" ? "MNSMC" : "SMC";
  const collegeJobs = useMemo(
    () => CAREER_JOBS_BY_COLLEGE[selectedCollege] || [],
    [selectedCollege]
  );

  const availableRanks = useMemo(() => {
    const ranks = [...new Set(collegeJobs.map((j) => j.rank))];
    return ["All", ...ranks];
  }, [collegeJobs]);

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return collegeJobs
      .filter((job) => {
        const matchesRank = rankFilter === "All" || job.rank === rankFilter;
        const matchesQuery =
          !q ||
          job.title.toLowerCase().includes(q) ||
          `bps-${job.bps}`.includes(q);
        return matchesRank && matchesQuery;
      })
      .sort(
        (a, b) =>
          Number(isJobClosed(selectedCollege, a)) -
          Number(isJobClosed(selectedCollege, b))
      );
  }, [collegeJobs, rankFilter, jobSearch, selectedCollege]);

  const handleCollegeSwitch = (collegeKey) => {
    if (collegeKey === selectedCollege) return;
    setSelectedCollege(collegeKey);
    setSearchParams({ college: collegeKey }, { replace: true });
    setRankFilter("All");
    setJobSearch("");
    setExpandedJob(null);
    setFormData((prev) => ({ ...prev, appliedPost: "" }));
    setSubmitStatus({ type: "", message: "" });
  };

  const handleLookupByCnic = async (e) => {
    e.preventDefault();
    setLookupError("");
    setLookupRecords([]);
    if (lookupCnic.replace(/\D/g, "").length !== 13) {
      setLookupError("Please enter a valid 13-digit CNIC (e.g., 38405-3646987-7).");
      return;
    }
    setLookupLoading(true);
    try {
      const res = await fetch(
        `${CONTENT_API.CAREERS}/by-cnic/${encodeURIComponent(lookupCnic)}`
      );
      const result = await res.json();
      const found = Array.isArray(result.records)
        ? result.records
        : result.record
        ? [result.record]
        : [];
      if (res.ok && found.length > 0) {
        setLookupRecords(found);
      } else {
        setLookupError(result.error || "No application found for this CNIC.");
      }
    } catch (err) {
      console.error("CNIC lookup error:", err);
      setLookupError("Unable to search right now. Please try again.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSelectJob = (jobTitle) => {
    setFormData((prev) => ({ ...prev, appliedPost: jobTitle }));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const generateNewCaptcha = useCallback(() => {
    // Alphanumeric pool excluding easily confused characters (0, O, 1, I, l)
    const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
    setCaptchaInput("");
    setCaptchaError("");
    return result;
  }, []);

  useEffect(() => {
    generateNewCaptcha();
  }, [generateNewCaptcha]);


const formatCnicInput = (value) => {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_EXTS = ["jpg", "jpeg", "png", "webp"];
const ALLOWED_DOC_EXTS = ["jpg", "jpeg", "png", "webp", "pdf"];

const validateUploadedFile = (file, { allowPdf = false, label = "File" } = {}) => {
  if (!file) return "";
  const ext = file.name?.split(".").pop()?.toLowerCase() || "";
  const allowedExts = allowPdf ? ALLOWED_DOC_EXTS : ALLOWED_IMAGE_EXTS;
  const isImageMime = file.type?.startsWith("image/");
  const isPdfMime = file.type === "application/pdf";
  const validType =
    allowedExts.includes(ext) ||
    (allowPdf ? isImageMime || isPdfMime : isImageMime);

  if (!validType) {
    return allowPdf
      ? `${label} must be a PDF or Image (JPG, PNG, WEBP).`
      : `${label} must be an Image (JPG, PNG, WEBP).`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `${label} must not exceed 5 MB.`;
  }
  return "";
};

const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === "file") {
      const file = files[0] || null;
      const allowPdf = name === "nocAttachment" || name === "pmdcAttachment";
      const label =
        name === "profilePicture"
          ? "Passport Size Picture"
          : name === "nocAttachment"
          ? "NOC Attachment"
          : "PM&DC Certificate";
      const errMsg = validateUploadedFile(file, { allowPdf, label });
      if (errMsg) {
        e.target.value = "";
        setFileErrors((prev) => ({ ...prev, [name]: errMsg }));
        setFormData((prev) => ({ ...prev, [name]: null }));
        if (name === "profilePicture") setPhotoPreview("");
        return;
      }
      setFileErrors((prev) => ({ ...prev, [name]: "" }));
      setFormData((prev) => ({ ...prev, [name]: file }));
      if (name === "profilePicture") {
        setPhotoPreview(file ? URL.createObjectURL(file) : "");
      }
    } else if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else if (name === "cnic") {
      setFormData((prev) => ({ ...prev, cnic: formatCnicInput(value) }));
    } else if (name === "governmentEmployee" && value === "No") {
      setFileErrors((prev) => ({ ...prev, nocAttachment: "" }));
      setFormData((prev) => ({
        ...prev,
        governmentEmployee: "No",
        nocAttachment: null,
      }));
    } else if (name === "pmdcCertificate" && value === "No") {
      setFileErrors((prev) => ({ ...prev, pmdcAttachment: "" }));
      setFormData((prev) => ({
        ...prev,
        pmdcCertificate: "No",
        pmdcAttachment: null,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleMarksChange = (level, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [level]: { ...prev[level], [field]: value },
    }));
  };

  const handleListChange = (listName, index, field, value) => {
    setFormData((prev) => {
      const list = [...prev[listName]];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, [listName]: list };
    });
  };

  const addListItem = (listName, factory) => {
    setFormData((prev) => ({
      ...prev,
      [listName]: [...prev[listName], factory()],
    }));
  };

  const removeListItem = (listName, index) => {
    setFormData((prev) => {
      const list = prev[listName].filter((_, i) => i !== index);
      if (listName === "otherEducation") {
        return { ...prev, otherEducation: list };
      }
      return {
        ...prev,
        [listName]: list.length
          ? list
          : [listName === "researchPapers" ? emptyPaper() : emptyExperience()],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ type: "", message: "" });
    setCaptchaError("");

    if (!formData.appliedPost) {
      setSubmitStatus({
        type: "error",
        message: "Please select a post from the available positions before submitting.",
      });
      setIsSubmitting(false);
      return;
    }

    const chosenJob = collegeJobs.find((j) => j.title === formData.appliedPost);
    if (chosenJob && isJobClosed(selectedCollege, chosenJob)) {
      setSubmitStatus({
        type: "error",
        message: `Applications for "${chosenJob.title}" are closed (last date was ${chosenJob.lastDate || collegeInfo.lastDate}).`,
      });
      setIsSubmitting(false);
      return;
    }

    if (formData.cnic.replace(/\D/g, "").length !== 13) {
      setSubmitStatus({
        type: "error",
        message: "Please enter a valid 13-digit CNIC (e.g., 38405-3646987-7).",
      });
      setIsSubmitting(false);
      return;
    }

    if (!captchaInput.trim()) {
      setCaptchaError("Please enter the verification code.");
      setSubmitStatus({
        type: "error",
        message: "Security verification (CAPTCHA) is required before submitting.",
      });
      setIsSubmitting(false);
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setCaptchaError("Incorrect code. A new code has been generated.");
      setSubmitStatus({
        type: "error",
        message: "Incorrect CAPTCHA verification code. Please enter the new code shown.",
      });
      generateNewCaptcha();
      setIsSubmitting(false);
      return;
    }


    if (!formData.profilePicture) {
      setFileErrors((prev) => ({
        ...prev,
        profilePicture: "Passport Size Picture is required.",
      }));
      setSubmitStatus({
        type: "error",
        message: "Please upload your Passport Size Picture (JPG, PNG, or WEBP).",
      });
      setIsSubmitting(false);
      return;
    }

    const photoErr = validateUploadedFile(formData.profilePicture, {
      allowPdf: false,
      label: "Passport Size Picture",
    });
    if (photoErr) {
      setFileErrors((prev) => ({ ...prev, profilePicture: photoErr }));
      setSubmitStatus({ type: "error", message: photoErr });
      setIsSubmitting(false);
      return;
    }

    if (formData.governmentEmployee === "Yes" && !formData.nocAttachment) {
      setFileErrors((prev) => ({
        ...prev,
        nocAttachment: "NOC / Approval attachment is required for government employees.",
      }));
      setSubmitStatus({
        type: "error",
        message: "Please upload NOC / Approval for government employees.",
      });
      setIsSubmitting(false);
      return;
    }

    if (formData.governmentEmployee === "Yes") {
      const nocErr = validateUploadedFile(formData.nocAttachment, {
        allowPdf: true,
        label: "NOC Attachment",
      });
      if (nocErr) {
        setFileErrors((prev) => ({ ...prev, nocAttachment: nocErr }));
        setSubmitStatus({ type: "error", message: nocErr });
        setIsSubmitting(false);
        return;
      }
    }

    if (formData.pmdcCertificate === "Yes" && !formData.pmdcAttachment) {
      setFileErrors((prev) => ({
        ...prev,
        pmdcAttachment: "PM&DC Experience / Eligibility Certificate upload is required.",
      }));
      setSubmitStatus({
        type: "error",
        message: "Please upload PM&DC Experience / Eligibility Certificate.",
      });
      setIsSubmitting(false);
      return;
    }

    if (formData.pmdcCertificate === "Yes") {
      const pmdcErr = validateUploadedFile(formData.pmdcAttachment, {
        allowPdf: true,
        label: "PM&DC Certificate",
      });
      if (pmdcErr) {
        setFileErrors((prev) => ({ ...prev, pmdcAttachment: pmdcErr }));
        setSubmitStatus({ type: "error", message: pmdcErr });
        setIsSubmitting(false);
        return;
      }
    }

    const data = new FormData();
    data.append("college", selectedCollege);
    data.append("appliedPost", formData.appliedPost);
    data.append("name", formData.name);
    data.append("fatherName", formData.fatherName);
    data.append("cnic", formData.cnic);
    data.append("contactNo", formData.contactNo);
    data.append("mailingAddress", formData.mailingAddress);
    data.append("dateOfBirth", formData.dateOfBirth);
    data.append("governmentEmployee", formData.governmentEmployee);
    data.append("pmdcCertificate", formData.pmdcCertificate);
    const postgraduateList = ["FCPS", "MD", "MS", "other"]
      .filter((key) => formData.postgraduate[key].selected)
      .map((key) => ({
        pgType: key,
        degreeName: key === "other" ? formData.postgraduate.other.degreeName : "",
        passingYear: formData.postgraduate[key].passingYear || "",
        institute: formData.postgraduate[key].institute || "",
      }));
    data.append("postgraduate", JSON.stringify(postgraduateList));
    data.append("matricTotalMarks", formData.matric.totalMarks);
    data.append("matricMarksObtained", formData.matric.marksObtained);
    data.append("matricDivision", formData.matric.division);
    data.append("intermediateTotalMarks", formData.intermediate.totalMarks);
    data.append("intermediateMarksObtained", formData.intermediate.marksObtained);
    data.append("intermediateDivision", formData.intermediate.division);
    data.append("mbbsTotalMarks", formData.mbbs.totalMarks);
    data.append("mbbsMarksObtained", formData.mbbs.marksObtained);
    data.append("mbbsDivision", formData.mbbs.division);
    data.append("mbbsYears", JSON.stringify(formData.mbbsYears));
    data.append("otherEducation", JSON.stringify(formData.otherEducation));
    data.append("teachingExperience", JSON.stringify(formData.teachingExperience));
    data.append("practicalExperience", JSON.stringify(formData.practicalExperience));
    data.append("researchPapers", JSON.stringify(formData.researchPapers));
    data.append("positionHolder", "false");
    data.append("hifzEQuran", formData.hifzEQuran ? "true" : "false");
    data.append("exServiceMan", formData.exServiceMan);
    data.append("exServiceFrom", formData.exServiceFrom);
    data.append("exServiceTo", formData.exServiceTo);

    if (formData.nocAttachment) data.append("nocAttachment", formData.nocAttachment);
    if (formData.pmdcAttachment) data.append("pmdcAttachment", formData.pmdcAttachment);
    if (formData.profilePicture) {
      data.append("profilePicture", formData.profilePicture);
    }
    try {
      const response = await fetch(CONTENT_API.CAREERS, {
        method: "POST",
        body: data,
      });
      const result = await response.json();

      if (response.ok) {
        setSubmittedApp({
          record: {
            ...result.record,
            college: result.record?.college || selectedCollege,
            appliedPost: result.record?.appliedPost || formData.appliedPost,
            education: {
              ...result.record?.education,
              mbbs: {
                ...result.record?.education?.mbbs,
                years: result.record?.education?.mbbs?.years?.length
                  ? result.record.education.mbbs.years
                  : formData.mbbsYears,
              },
              otherEducation: result.record?.education?.otherEducation?.length
                ? result.record.education.otherEducation
                : formData.otherEducation,
            },
          },
          photoUrl: photoPreview,
        });
        setSubmitStatus({
          type: "success",
          message: "Application submitted successfully.",
        });
        setFormData(initialForm);
        setPhotoPreview("");
        setFileErrors({
          profilePicture: "",
          nocAttachment: "",
          pmdcAttachment: "",
        });
        document.querySelectorAll('input[type="file"]').forEach((input) => {
          input.value = "";
        });
        generateNewCaptcha();
      } else {
        setSubmitStatus({
          type: "error",
          message: result.error || "Failed to submit application.",
        });
        generateNewCaptcha();
      }

    } catch (error) {
      console.error("Submission error:", error);
      setSubmitStatus({
        type: "error",
        message: "An error occurred while submitting. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPdf = (appOverride) => {
    const targetApp = appOverride?.record ? appOverride : submittedApp;
    if (!targetApp?.record) return;
    const r = targetApp.record;
    const recordCollegeKey = r.college === "MNSMC" ? "MNSMC" : "SMC";
    const recordCollege = COLLEGES[recordCollegeKey];
    const photo =
      targetApp.photoUrl ||
      (r.profilePicture ? resolveMediaUrl(r.profilePicture) : "");

    const renderRows = (items, cols) =>
      items?.length
        ? items
            .map(
              (item) =>
                `<tr>${cols.map((c) => `<td>${item[c] || "—"}</td>`).join("")}</tr>`
            )
            .join("")
        : `<tr><td colspan="${cols.length}" style="text-align:center;color:#777;">None</td></tr>`;

    const mbbsYearsList = (r.education?.mbbs?.years || []).filter(
      (y) =>
        y?.totalMarks ||
        y?.marksObtained ||
        y?.percentage ||
        y?.isPositionHolder
    );
    const mbbsYearsRows = (r.education?.mbbs?.years || [])
      .map(
        (y) => `<tr>
          <td>${y.yearLabel || "—"}</td>
          <td>${y.totalMarks || "—"}</td>
          <td>${y.marksObtained || "—"}</td>
          <td>${y.percentage || "—"}</td>
          <td>${
            y.isPositionHolder
              ? `Yes${y.position ? ` (${y.position})` : ""}`
              : "No"
          }</td>
        </tr>`
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Job Application - ${r.name}</title>
          <style>
            @page { size: A4; margin: 15mm; }
            body { font-family: Arial, sans-serif; color: #111; font-size: 12px; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #8b0000; padding-bottom: 12px; margin-bottom: 16px; }
            .header h1 { margin: 0; color: #8b0000; font-size: 20px; }
            .header p { margin: 2px 0 0; color: #444; font-size: 12px; }
            .photo-box { width: 105px; height: 125px; border: 1px solid #999; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #777; overflow: hidden; }
            .photo-box img { width: 100%; height: 100%; object-fit: cover; }
            h2 { color: #8b0000; font-size: 14px; border-bottom: 1px solid #ddd; padding-bottom: 4px; margin: 16px 0 8px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
            th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; font-size: 11.5px; }
            th { background: #f5f5f5; font-weight: bold; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; }
            .notice { margin-top: 18px; padding: 10px; background: #fff8f8; border: 1px solid #8b0000; font-size: 11.5px; }
            .signature-section { margin-top: 45px; display: flex; justify-content: space-between; align-items: flex-end; }
            .sig-line { width: 220px; border-top: 1px solid #111; text-align: center; padding-top: 6px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1>${recordCollege.name}</h1>
              <p>Job Application Form</p>
              <p><strong>Applied Post:</strong> ${r.appliedPost || "—"}</p>
              <p><strong>Application ID:</strong> ${r._id || "—"}</p>
            </div>
            <div class="photo-box">
              ${photo ? `<img src="${photo}" alt="Applicant Photo" />` : "Passport Photo"}
            </div>
          </div>

          <h2>Personal Information</h2>
          <div class="info-grid">
            <div><strong>Name:</strong> ${r.name}</div>
            <div><strong>Father's Name:</strong> ${r.fatherName}</div>
            <div><strong>CNIC No.:</strong> ${r.cnic}</div>
            <div><strong>Contact No.:</strong> ${r.contactNo}</div>
            <div><strong>Date of Birth:</strong> ${r.dateOfBirth}</div>
            <div><strong>Government Employee:</strong> ${r.governmentEmployee}</div>
            <div><strong>PM&DC Certificate:</strong> ${r.pmdcCertificate}</div>
            <div><strong>Hafiz-e-Quran:</strong> ${r.hifzEQuran ? "Yes" : "No"}</div>
            <div style="grid-column: span 2;"><strong>Mailing Address:</strong> ${r.mailingAddress}</div>
            ${
              r.exServiceMan === "Yes"
                ? `<div style="grid-column: span 2;"><strong>Ex-Service Man:</strong> Yes (${r.exServiceFrom || "—"} to ${r.exServiceTo || "—"})</div>`
                : ""
            }
          </div>

          <h2>Educational Background</h2>
          <table>
            <thead>
              <tr><th>Level</th><th>Total Marks</th><th>Marks Obtained</th><th>Division</th></tr>
            </thead>
            <tbody>
              <tr><td>Matric</td><td>${r.education?.matric?.totalMarks || "—"}</td><td>${r.education?.matric?.marksObtained || "—"}</td><td>${r.education?.matric?.division || "—"}</td></tr>
              <tr><td>Intermediate</td><td>${r.education?.intermediate?.totalMarks || "—"}</td><td>${r.education?.intermediate?.marksObtained || "—"}</td><td>${r.education?.intermediate?.division || "—"}</td></tr>
              <tr><td>MBBS</td><td>${r.education?.mbbs?.totalMarks || "—"}</td><td>${r.education?.mbbs?.marksObtained || "—"}</td><td>${r.education?.mbbs?.division || "—"}</td></tr>
            </tbody>
          </table>

          ${
            mbbsYearsList.length
              ? `<h2>MBBS Year-Wise Marks (1st Year - 5th Year)</h2>
                 <table>
                   <thead>
                     <tr><th>Year</th><th>Total Marks</th><th>Marks Obtained</th><th>Percentage</th><th>Position Holder</th></tr>
                   </thead>
                   <tbody>${mbbsYearsRows}</tbody>
                 </table>`
              : ""
          }

          ${
            r.education?.otherEducation?.length
              ? `<h2>Other Education</h2>
                 <table>
                   <thead><tr><th>Degree Name</th><th>Passing Year</th></tr></thead>
                   <tbody>${renderRows(r.education.otherEducation, ["degreeName", "passingYear"])}</tbody>
                 </table>`
              : ""
          }

          ${
            r.education?.postgraduate?.length
              ? `<h2>Postgraduate Qualifications</h2>
                 <table>
                   <thead><tr><th>Type</th><th>Degree Name</th><th>Passing Year</th><th>Institute</th></tr></thead>
                   <tbody>${renderRows(r.education.postgraduate, ["pgType", "degreeName", "passingYear", "institute"])}</tbody>
                 </table>`
              : ""
          }

          <h2>Teaching Experience</h2>
          <table>
            <thead><tr><th>Designation</th><th>Department / Institute</th><th>From</th><th>To</th></tr></thead>
            <tbody>${renderRows(r.teachingExperience, ["designation", "departmentInstitute", "from", "to"])}</tbody>
          </table>

          <h2>Practical Experience</h2>
          <table>
            <thead><tr><th>Designation</th><th>Department / Institute</th><th>From</th><th>To</th></tr></thead>
            <tbody>${renderRows(r.practicalExperience, ["designation", "departmentInstitute", "from", "to"])}</tbody>
          </table>

          <h2>Research Papers</h2>
          <table>
            <thead><tr><th>Title</th><th>Journal Name</th></tr></thead>
            <tbody>${renderRows(r.researchPapers, ["title", "journalName"])}</tbody>
          </table>

          <div class="notice">
            <strong>Important Instruction:</strong> Please print this downloaded application form, sign it below, and send it <strong>by post</strong> along with <strong>attested copies of all supporting documents</strong> to <strong>${recordCollege.hardCopyAddress}</strong>.
          </div>

          <div class="signature-section">
            <div class="sig-line">Date</div>
            <div class="sig-line">Applicant's Signature</div>
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
    }
  };

  const renderMarksRow = (label, level) => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end border border-gray-100 rounded-md p-4 bg-gray-50">
      <div className="md:col-span-1">
        <p className="font-semibold text-gray-800">{label}</p>
      </div>
      <div>
        <label className={labelClass}>Total Marks</label>
        <input
          type="text"
          value={formData[level].totalMarks}
          onChange={(e) => handleMarksChange(level, "totalMarks", e.target.value)}
          className={inputClass}
          placeholder="Total"
        />
      </div>
      <div>
        <label className={labelClass}>Marks Obtained</label>
        <input
          type="text"
          value={formData[level].marksObtained}
          onChange={(e) => handleMarksChange(level, "marksObtained", e.target.value)}
          className={inputClass}
          placeholder="Obtained"
        />
      </div>
      <div>
        <label className={labelClass}>Division</label>
        <input
          type="text"
          value={formData[level].division}
          onChange={(e) => handleMarksChange(level, "division", e.target.value)}
          className={inputClass}
          placeholder="Division"
        />
      </div>
    </div>
  );

  const handleMbbsYearChange = (index, field, value) => {
    setFormData((prev) => {
      const years = [...prev.mbbsYears];
      years[index] = { ...years[index], [field]: value };
      if (field === "isPositionHolder" && !value) {
        years[index].position = "";
      }
      return { ...prev, mbbsYears: years };
    });
  };

  const renderExperienceList = (title, listName) => (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800">{title}</h3>
        <button
          type="button"
          onClick={() => addListItem(listName, emptyExperience)}
          className="text-sm text-[#8b0000] font-semibold hover:underline"
        >
          + Add Experience
        </button>
      </div>
      <div className="space-y-4">
        {formData[listName].map((item, index) => (
          <div
            key={`${listName}-${index}`}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 border border-gray-100 rounded-md p-4 bg-gray-50"
          >
            <div>
              <label className={labelClass}>Designation</label>
              <input
                type="text"
                value={item.designation}
                onChange={(e) =>
                  handleListChange(listName, index, "designation", e.target.value)
                }
                className={inputClass}
                placeholder="Designation"
              />
            </div>
            <div>
              <label className={labelClass}>Dept / Institute</label>
              <input
                type="text"
                value={item.departmentInstitute}
                onChange={(e) =>
                  handleListChange(
                    listName,
                    index,
                    "departmentInstitute",
                    e.target.value
                  )
                }
                className={inputClass}
                placeholder="Department / Institute"
              />
            </div>
            <div>
              <label className={labelClass}>From</label>
              <input
                type="date"
                value={item.from}
                onChange={(e) => handleListChange(listName, index, "from", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>To</label>
              <input
                type="date"
                value={item.to}
                onChange={(e) => handleListChange(listName, index, "to", e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="flex items-end">
              {formData[listName].length > 1 && (
                <button
                  type="button"
                  onClick={() => removeListItem(listName, index)}
                  className="text-sm text-red-600 font-medium hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const togglePostgraduate = (opt) => {
    setFormData((prev) => ({
      ...prev,
      postgraduate: {
        ...prev.postgraduate,
        [opt]: {
          ...prev.postgraduate[opt],
          selected: !prev.postgraduate[opt].selected,
          ...(prev.postgraduate[opt].selected
            ? opt === "other"
              ? { degreeName: "", passingYear: "", institute: "" }
              : { passingYear: "", institute: "" }
            : {}),
        },
      },
    }));
  };

  const updatePostgraduateField = (opt, field, value) => {
    setFormData((prev) => ({
      ...prev,
      postgraduate: {
        ...prev.postgraduate,
        [opt]: { ...prev.postgraduate[opt], [field]: value },
      },
    }));
  };

  return (
    <>
      <Helmet>
        <title>Careers | Job Application | SMC</title>
      </Helmet>
      <Header />

      <div className="bg-gray-50 min-h-screen py-10 px-4 md:px-0">
        {/* College Selection */}
        <div className="max-w-4xl mx-auto mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
            Select Institution to View Jobs &amp; Apply
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {["SMC", "MNSMC"].map((key) => {
              const info = COLLEGES[key];
              const jobs = CAREER_JOBS_BY_COLLEGE[key] || [];
              const openJobs = jobs.filter((j) => !isJobClosed(key, j));
              const openPosts = openJobs.reduce((sum, j) => sum + j.posts, 0);
              const isSelectedCollege = selectedCollege === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCollegeSwitch(key)}
                  className={`text-left p-5 rounded-xl border-2 transition-all shadow-sm ${
                    isSelectedCollege
                      ? "border-[#8b0000] bg-white ring-2 ring-[#8b0000]/20"
                      : "border-gray-200 bg-white/80 hover:border-[#8b0000]/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isSelectedCollege
                          ? "bg-[#8b0000] text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      <FaHospitalAlt size={11} />
                      {key === "SMC" ? "Sargodha" : "Mianwali"}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {openJobs.length} Open • {openPosts}{" "}
                      {openPosts === 1 ? "Post" : "Posts"}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">
                    {info.name}
                  </h2>
                  {info.lastDate && (
                    <p className="text-xs font-semibold text-[#8b0000] mt-1">
                      {closedColleges[key]
                        ? `Applications Closed (last date was ${info.lastDate})`
                        : `Last Date to Apply: ${info.lastDate}`}
                    </p>
                  )}
                  <p className="text-xs text-gray-600 mt-1">
                    {isSelectedCollege
                      ? closedColleges[key]
                        ? "Currently viewing this college"
                        : "Currently viewing & applying for this college"
                      : "Click to switch to this college's positions"}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Available Career Positions */}
        <div className="max-w-4xl mx-auto mb-8 bg-white shadow-xl rounded-lg overflow-hidden border border-gray-100">
          <div className="bg-[#8b0000] text-white py-6 px-8">
            <h1 className="text-2xl md:text-3xl font-bold font-serif tracking-wide">
              Teaching Faculty — {collegeInfo.name}
            </h1>
            <p className="mt-2 text-sm opacity-90">{collegeInfo.subtitle}</p>
            {collegeInfo.lastDate && (
              <p className="mt-3">
                <span className="inline-block text-sm font-bold bg-amber-400 text-red-950 px-3 py-1 rounded">
                  {isClosed
                    ? `Applications Closed (last date was ${collegeInfo.lastDate})`
                    : `Last Date to Apply: ${collegeInfo.lastDate}`}
                </span>
              </p>
            )}
            <p className="mt-2 text-xs bg-white/15 inline-block px-3 py-1 rounded">
              Important: One CNIC can only be used to apply for one post per college. Select a position below to apply.
            </p>
          </div>

          <div className="px-6 pt-5 pb-2 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {availableRanks.map((rank) => (
                <button
                  key={rank}
                  type="button"
                  onClick={() => setRankFilter(rank)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                    rankFilter === rank
                      ? "bg-[#8b0000] text-white border-[#8b0000]"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {rank}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={jobSearch}
              onChange={(e) => setJobSearch(e.target.value)}
              placeholder="Search post or BPS..."
              className="border border-gray-300 rounded-md px-3 py-1.5 text-xs focus:ring-[#8b0000] focus:border-[#8b0000] sm:w-52"
            />
          </div>

          <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
            {filteredJobs.length === 0 ? (
              <p className="text-center text-sm text-gray-500 py-8">
                No matching positions found.
              </p>
            ) : (
              filteredJobs.map((job) => {
                const jobClosed = isJobClosed(selectedCollege, job);
                const isSelected = formData.appliedPost === job.title;
                const isExpanded = expandedJob === `${selectedCollege}-${job.srNo}`;
                return (
                  <div
                    key={`${selectedCollege}-${job.srNo}`}
                    className={`border rounded-lg p-4 transition-all ${
                      jobClosed
                        ? "border-gray-200 bg-gray-50 opacity-80"
                        : isSelected
                        ? "border-[#8b0000] bg-red-50/40 ring-1 ring-[#8b0000]"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                            Sr. {job.srNo}
                          </span>
                          <h2 className="text-lg font-bold text-gray-900">
                            {job.title}
                          </h2>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#8b0000]/10 text-[#8b0000]">
                            BPS-{job.bps}
                          </span>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            Posts: {job.posts}
                          </span>
                          {jobClosed ? (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
                              Closed ({job.lastDate || collegeInfo.lastDate})
                            </span>
                          ) : (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              Open until {job.lastDate || collegeInfo.lastDate}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          <strong>Age Limit:</strong> {job.ageLimit}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedJob(
                              isExpanded ? null : `${selectedCollege}-${job.srNo}`
                            )
                          }
                          className="text-xs font-semibold px-3 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                          {isExpanded ? "Hide Eligibility" : "View Eligibility"}
                        </button>
                        <button
                          type="button"
                          disabled={jobClosed}
                          onClick={() => handleSelectJob(job.title)}
                          className={`text-xs font-semibold px-4 py-2 rounded-md transition-colors ${
                            jobClosed
                              ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                              : isSelected
                              ? "bg-green-700 text-white"
                              : "bg-[#8b0000] text-white hover:bg-[#6b0000]"
                          }`}
                        >
                          {jobClosed ? "Closed" : isSelected ? "Selected ✓" : "Select & Apply"}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-700 leading-relaxed">
                        <strong>Qualification / Experience / Research:</strong>{" "}
                        {job.qualification}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Print / Download Submitted Application by CNIC */}
        <div className="max-w-4xl mx-auto mb-8 bg-white shadow-md rounded-lg overflow-hidden border border-gray-200 p-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-lg font-bold text-[#8b0000]">
                Already Applied? Print / Download Your Application
              </h2>
              <p className="text-xs text-gray-600 mt-1">
                Forgot to print your submitted application form? Enter your 13-digit CNIC below to retrieve and print it.
              </p>
            </div>
            <form
              onSubmit={handleLookupByCnic}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto"
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength={15}
                value={lookupCnic}
                onChange={(e) => setLookupCnic(formatCnicInput(e.target.value))}
                placeholder="38405-3646987-7"
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-[#8b0000] focus:border-[#8b0000] sm:w-52"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="bg-[#8b0000] text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-[#6b0000] transition-colors disabled:bg-gray-400"
              >
                {lookupLoading ? "Searching..." : "Find Application"}
              </button>
            </form>
          </div>

          {lookupError && (
            <div className="mt-3 p-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-200">
              {lookupError}
            </div>
          )}

          {lookupRecords.length > 0 && (
            <div className="mt-4 space-y-3">
              {lookupRecords.map((rec) => {
                const recCollege = COLLEGES[rec.college === "MNSMC" ? "MNSMC" : "SMC"];
                return (
                  <div
                    key={rec._id}
                    className="p-4 rounded-lg bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="text-sm text-amber-950 space-y-1">
                      <p className="text-xs font-bold uppercase text-[#8b0000]">
                        {recCollege.name}
                      </p>
                      <p>
                        <strong>Applicant Name:</strong> {rec.name}
                      </p>
                      <p>
                        <strong>Applied Post:</strong> {rec.appliedPost || "—"}
                      </p>
                      <p>
                        <strong>CNIC:</strong> {rec.cnic} &nbsp;|&nbsp;{" "}
                        <strong>Application ID:</strong> {rec._id}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf({ record: rec })}
                      className="inline-flex items-center justify-center gap-2 bg-[#8b0000] text-white px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-[#6b0000] transition-colors shrink-0"
                    >
                      Print / Download PDF
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          ref={formRef}
          className="max-w-4xl mx-auto bg-white shadow-xl flex flex-col rounded-lg overflow-hidden border border-gray-100"
        >
          <div className="bg-[#8b0000] text-white py-6 px-8 text-center">
            <h2 className="text-3xl font-bold font-serif tracking-wide">
              Job Application Form
            </h2>
            <p className="mt-2 text-sm opacity-90">
              {collegeInfo.name} — Careers
            </p>
          </div>

          {/* Keep the form mounted after a submission so its PDF stays downloadable */}
          {isClosed && !submittedApp ? (
            <div className="p-8 text-center space-y-4">
              <p className="text-lg font-bold text-[#8b0000]">
                Applications for {collegeInfo.name} are closed.
              </p>
              <p className="text-sm text-gray-600">
                The last date to apply was {collegeInfo.lastDate}.
              </p>
              {!closedColleges[otherCollege] && (
                <button
                  type="button"
                  onClick={() => handleCollegeSwitch(otherCollege)}
                  className="bg-[#8b0000] text-white px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-[#6b0000] transition-colors"
                >
                  Apply for {COLLEGES[otherCollege].name}
                </button>
              )}
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Post Selection */}
            <div>
              <h2 className={sectionTitle}>Position Applied For</h2>
              <div className="space-y-3">
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-gray-800 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Applying for: <strong className="text-[#8b0000]">{collegeInfo.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCollegeSwitch(selectedCollege === "SMC" ? "MNSMC" : "SMC")
                    }
                    className="text-[#8b0000] font-semibold hover:underline"
                  >
                    Switch to {selectedCollege === "SMC" ? "MNSMC Mianwali" : "SMC Sargodha"}
                  </button>
                </div>
                <div>
                  <label className={labelClass}>Select Post *</label>
                  <select
                    name="appliedPost"
                    required
                    value={formData.appliedPost}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">-- Select a Post --</option>
                    {collegeJobs.map((job) => {
                      const jobClosed = isJobClosed(selectedCollege, job);
                      return (
                        <option
                          key={`${selectedCollege}-${job.srNo}`}
                          value={job.title}
                          disabled={jobClosed}
                        >
                          {job.srNo}. {job.title} (BPS-{job.bps} — {job.posts}{" "}
                          {job.posts === 1 ? "Post" : "Posts"})
                          {jobClosed ? ` — Closed (${job.lastDate || collegeInfo.lastDate})` : ""}
                        </option>
                      );
                    })}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Note: You may apply for only one post per CNIC in {collegeInfo.shortName}.
                  </p>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div>
              <h2 className={sectionTitle}>Personal Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className={labelClass}>Father&apos;s Name *</label>
                  <input
                    type="text"
                    name="fatherName"
                    required
                    value={formData.fatherName}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter father's name"
                  />
                </div>
                <div>
                  <label className={labelClass}>CNIC No. *</label>
                  <input
                    type="text"
                    name="cnic"
                    inputMode="numeric"
                    maxLength={15}
                    pattern="\d{5}-\d{7}-\d"
                    title="Enter 13-digit CNIC (e.g., 38405-3646987-7)"
                    required
                    value={formData.cnic}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="38405-3646987-7"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Unique per applicant (1 application per CNIC).
                  </p>
                </div>
                <div>
                  <label className={labelClass}>Contact No. *</label>
                  <input
                    type="text"
                    name="contactNo"
                    required
                    value={formData.contactNo}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="03XX-XXXXXXX"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Mailing Address *</label>
                  <textarea
                    name="mailingAddress"
                    required
                    rows="3"
                    value={formData.mailingAddress}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter complete mailing address"
                  />
                </div>
                <div>
                  <label className={labelClass}>Date of Birth *</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    required
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
<div>
  <label className={labelClass}>
    Passport Size Picture *{" "}
    <span className="text-gray-500 font-normal">(JPG / PNG / WEBP, max 5MB)</span>
  </label>
  <input
    type="file"
    name="profilePicture"
    accept="image/jpeg,image/png,image/webp"
    required
    onChange={handleChange}
    className={fileClass}
  />
  {fileErrors.profilePicture && (
    <p className="text-xs text-red-600 mt-1">{fileErrors.profilePicture}</p>
  )}
  {photoPreview && (
    <img
      src={photoPreview}
      alt="Preview"
      className="mt-2 w-24 h-28 object-cover rounded border border-gray-300"
    />
  )}
</div>
            {/* Government Employee & NOC Attachment */}
            <div>
              <h2 className={sectionTitle}>Government Employee &amp; NOC Attachment</h2>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Are you a Government Employee?
                </label>
                <div className="flex gap-4">
                  {["Yes", "No"].map((opt) => (
                    <label key={opt} className="inline-flex items-center">
                      <input
                        type="radio"
                        name="governmentEmployee"
                        value={opt}
                        checked={formData.governmentEmployee === opt}
                        onChange={handleChange}
                        className="text-[#8b0000] focus:ring-[#8b0000]"
                      />
                      <span className="ml-2">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              {formData.governmentEmployee === "Yes" ? (
                <div className="bg-gray-50 border border-gray-200 p-4 rounded-md">
                  <label className={labelClass}>
                    Upload NOC / Approval Attachment *{" "}
                    <span className="text-gray-500 font-normal">(PDF or Image, max 5MB)</span>
                  </label>
                  <input
                    type="file"
                    name="nocAttachment"
                    accept="image/jpeg,image/png,image/webp,.pdf"
                    required
                    onChange={handleChange}
                    className={fileClass}
                  />
                  {fileErrors.nocAttachment && (
                    <p className="text-xs text-red-600 mt-1">{fileErrors.nocAttachment}</p>
                  )}
                  {formData.nocAttachment && !fileErrors.nocAttachment && (
                    <p className="text-xs text-green-700 mt-1">
                      Selected: {formData.nocAttachment.name}
                    </p>
                  )}
                </div>
              ) : (
                <div className="bg-gray-50 border border-dashed border-gray-300 p-3 rounded-md text-xs text-gray-600">
                  NOC Attachment: Required only if you are a Government / Semi-Government / Autonomous body employee (select <strong>Yes</strong> above to upload).
                </div>
              )}
            </div>

            {/* PM&DC */}
            <div>
              <h2 className={sectionTitle}>
                PM&amp;DC Experience / Eligibility Certificate
              </h2>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Do you have PM&amp;DC Experience / Eligibility Certificate?
                </label>
                <div className="flex gap-4">
                  {["Yes", "No"].map((opt) => (
                    <label key={opt} className="inline-flex items-center">
                      <input
                        type="radio"
                        name="pmdcCertificate"
                        value={opt}
                        checked={formData.pmdcCertificate === opt}
                        onChange={handleChange}
                        className="text-[#8b0000] focus:ring-[#8b0000]"
                      />
                      <span className="ml-2">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              {formData.pmdcCertificate === "Yes" ? (
                <div className="bg-gray-50 border border-gray-200 p-4 rounded-md">
                  <label className={labelClass}>
                    Upload PM&amp;DC Certificate *{" "}
                    <span className="text-gray-500 font-normal">(PDF or Image, max 5MB)</span>
                  </label>
                  <input
                    type="file"
                    name="pmdcAttachment"
                    accept="image/jpeg,image/png,image/webp,.pdf"
                    required
                    onChange={handleChange}
                    className={fileClass}
                  />
                  {fileErrors.pmdcAttachment && (
                    <p className="text-xs text-red-600 mt-1">{fileErrors.pmdcAttachment}</p>
                  )}
                  {formData.pmdcAttachment && !fileErrors.pmdcAttachment && (
                    <p className="text-xs text-green-700 mt-1">
                      Selected: {formData.pmdcAttachment.name}
                    </p>
                  )}
                </div>
              ) : (
                <div className="bg-gray-50 border border-dashed border-gray-300 p-3 rounded-md text-xs text-gray-600">
                  PM&amp;DC Certificate upload is disabled because <strong>No</strong> is selected. Select <strong>Yes</strong> above to attach your PM&amp;DC Certificate.
                </div>
              )}
            </div>

            {/* Education */}
            <div>
              <div className="flex items-center justify-between border-b pb-2 mb-4">
                <h2 className="text-xl font-semibold text-[#8b0000]">
                  Educational Background
                </h2>
                <button
                  type="button"
                  onClick={() => addListItem("otherEducation", emptyOtherEducation)}
                  className="text-sm text-[#8b0000] font-semibold hover:underline"
                >
                  + Add Education
                </button>
              </div>
              <div className="space-y-4">
                {renderMarksRow("Matric", "matric")}
                {renderMarksRow("Intermediate", "intermediate")}
                {renderMarksRow("MBBS", "mbbs")}

                <div className="ml-0 md:ml-4 space-y-3 border-l-2 border-[#8b0000]/20 pl-0 md:pl-4">
                  <p className="text-sm font-semibold text-gray-600">
                    MBBS Year-wise Details
                  </p>
                  {formData.mbbsYears.map((year, index) => (
                    <div
                      key={year.yearLabel}
                      className="border border-gray-200 rounded-md p-4 bg-white space-y-3"
                    >
                      <p className="font-semibold text-[#8b0000]">{year.yearLabel}</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className={labelClass}>Total Marks</label>
                          <input
                            type="text"
                            value={year.totalMarks}
                            onChange={(e) =>
                              handleMbbsYearChange(index, "totalMarks", e.target.value)
                            }
                            className={inputClass}
                            placeholder="Total"
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Marks Obtained</label>
                          <input
                            type="text"
                            value={year.marksObtained}
                            onChange={(e) =>
                              handleMbbsYearChange(index, "marksObtained", e.target.value)
                            }
                            className={inputClass}
                            placeholder="Obtained"
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Percentage</label>
                          <input
                            type="text"
                            value={year.percentage}
                            onChange={(e) =>
                              handleMbbsYearChange(index, "percentage", e.target.value)
                            }
                            className={inputClass}
                            placeholder="e.g. 75%"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="inline-flex items-center gap-2 mb-2">
                          <input
                            type="checkbox"
                            checked={year.isPositionHolder}
                            onChange={(e) =>
                              handleMbbsYearChange(
                                index,
                                "isPositionHolder",
                                e.target.checked
                              )
                            }
                            className="rounded text-[#8b0000] focus:ring-[#8b0000]"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            Position Holder
                          </span>
                        </label>
                        {year.isPositionHolder && (
                          <div className="flex flex-wrap gap-4 mt-1 ml-6">
                            {["1st", "2nd", "3rd"].map((pos) => (
                              <label key={pos} className="inline-flex items-center">
                                <input
                                  type="radio"
                                  name={`mbbs-pos-${index}`}
                                  value={pos}
                                  checked={year.position === pos}
                                  onChange={() =>
                                    handleMbbsYearChange(index, "position", pos)
                                  }
                                  className="text-[#8b0000] focus:ring-[#8b0000]"
                                />
                                <span className="ml-2 text-sm">{pos}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {formData.otherEducation.map((edu, index) => (
                  <div
                    key={`other-edu-${index}`}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end border border-gray-100 rounded-md p-4 bg-gray-50"
                  >
                    <div>
                      <label className={labelClass}>Degree Name</label>
                      <input
                        type="text"
                        value={edu.degreeName}
                        onChange={(e) =>
                          handleListChange(
                            "otherEducation",
                            index,
                            "degreeName",
                            e.target.value
                          )
                        }
                        className={inputClass}
                        placeholder="Enter degree name"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Passing Year</label>
                      <input
                        type="text"
                        value={edu.passingYear}
                        onChange={(e) =>
                          handleListChange(
                            "otherEducation",
                            index,
                            "passingYear",
                            e.target.value
                          )
                        }
                        className={inputClass}
                        placeholder="e.g. 2020"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => removeListItem("otherEducation", index)}
                        className="text-sm text-red-600 font-medium hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <label className={labelClass}>Postgraduate</label>
                <div className="flex flex-wrap gap-4 mb-4">
                  {["FCPS", "MD", "MS", "other"].map((opt) => (
                    <label key={opt} className="inline-flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.postgraduate[opt].selected}
                        onChange={() => togglePostgraduate(opt)}
                        className="rounded text-[#8b0000] focus:ring-[#8b0000]"
                      />
                      <span className="ml-2">
                        {opt === "other" ? "Other" : opt}
                      </span>
                    </label>
                  ))}
                </div>

                <div className="space-y-4">
                  {["FCPS", "MD", "MS"].map(
                    (opt) =>
                      formData.postgraduate[opt].selected && (
                        <div
                          key={opt}
                          className="bg-gray-50 border border-gray-200 p-4 rounded-md grid grid-cols-1 md:grid-cols-2 gap-4"
                        >
                          <div>
                            <label className={labelClass}>{opt} — Passing Year</label>
                            <input
                              type="text"
                              value={formData.postgraduate[opt].passingYear}
                              onChange={(e) =>
                                updatePostgraduateField(opt, "passingYear", e.target.value)
                              }
                              className={inputClass}
                              placeholder="e.g. 2020"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Institute</label>
                            <input
                              type="text"
                              value={formData.postgraduate[opt].institute}
                              onChange={(e) =>
                                updatePostgraduateField(opt, "institute", e.target.value)
                              }
                              className={inputClass}
                              placeholder="Institute name"
                            />
                          </div>
                        </div>
                      )
                  )}

                  {formData.postgraduate.other.selected && (
                    <div className="bg-gray-50 border border-gray-200 p-4 rounded-md grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className={labelClass}>Degree Name</label>
                        <input
                          type="text"
                          value={formData.postgraduate.other.degreeName}
                          onChange={(e) =>
                            updatePostgraduateField("other", "degreeName", e.target.value)
                          }
                          className={inputClass}
                          placeholder="Enter degree name"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Passing Year</label>
                        <input
                          type="text"
                          value={formData.postgraduate.other.passingYear}
                          onChange={(e) =>
                            updatePostgraduateField("other", "passingYear", e.target.value)
                          }
                          className={inputClass}
                          placeholder="e.g. 2020"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Institute</label>
                        <input
                          type="text"
                          value={formData.postgraduate.other.institute}
                          onChange={(e) =>
                            updatePostgraduateField("other", "institute", e.target.value)
                          }
                          className={inputClass}
                          placeholder="Institute name"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Experience */}
            <div>
              <h2 className={sectionTitle}>Experience</h2>
              <div className="space-y-8">
                {renderExperienceList("Teaching Experience", "teachingExperience")}
                {renderExperienceList("Practical Experience", "practicalExperience")}
              </div>
            </div>

            {/* Research Papers */}
            <div>
              <div className="flex items-center justify-between border-b pb-2 mb-4">
                <h2 className="text-xl font-semibold text-[#8b0000]">
                  Research Papers
                </h2>
                <button
                  type="button"
                  onClick={() => addListItem("researchPapers", emptyPaper)}
                  className="text-sm text-[#8b0000] font-semibold hover:underline"
                >
                  + Add Paper
                </button>
              </div>
              <div className="space-y-4">
                {formData.researchPapers.map((paper, index) => (
                  <div
                    key={`paper-${index}`}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-gray-100 rounded-md p-4 bg-gray-50"
                  >
                    <div>
                      <label className={labelClass}>Title</label>
                      <input
                        type="text"
                        value={paper.title}
                        onChange={(e) =>
                          handleListChange(
                            "researchPapers",
                            index,
                            "title",
                            e.target.value
                          )
                        }
                        className={inputClass}
                        placeholder="Paper title"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Journal Name</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={paper.journalName}
                          onChange={(e) =>
                            handleListChange(
                              "researchPapers",
                              index,
                              "journalName",
                              e.target.value
                            )
                          }
                          className={inputClass}
                          placeholder="Journal name"
                        />
                        {formData.researchPapers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeListItem("researchPapers", index)}
                            className="text-sm text-red-600 font-medium whitespace-nowrap hover:underline px-2"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hafiz-e-Quran */}
            <div>
              <h2 className={sectionTitle}>Hafiz-e-Quran</h2>
              <label className="inline-flex items-start gap-2">
                <input
                  type="checkbox"
                  name="hifzEQuran"
                  checked={formData.hifzEQuran}
                  onChange={handleChange}
                  className="mt-1 rounded text-[#8b0000] focus:ring-[#8b0000]"
                />
                <span className="text-sm font-medium text-gray-700">
                  Yes — Certificate issued by Government approved boards
                </span>
              </label>
            </div>

            {/* Ex-Service Man */}
            <div>
              <h2 className={sectionTitle}>Ex-Service Man</h2>
              <div className="flex gap-4 mb-4">
                {["Yes", "No"].map((opt) => (
                  <label key={opt} className="inline-flex items-center">
                    <input
                      type="radio"
                      name="exServiceMan"
                      value={opt}
                      checked={formData.exServiceMan === opt}
                      onChange={handleChange}
                      className="text-[#8b0000] focus:ring-[#8b0000]"
                    />
                    <span className="ml-2">{opt}</span>
                  </label>
                ))}
              </div>
              {formData.exServiceMan === "Yes" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 border border-gray-200 p-4 rounded-md">
                  <div>
                    <label className={labelClass}>From</label>
                    <input
                      type="date"
                      name="exServiceFrom"
                      value={formData.exServiceFrom}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>To</label>
                    <input
                      type="date"
                      name="exServiceTo"
                      value={formData.exServiceTo}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Security Verification (CAPTCHA) */}
            <div>
              <h2 className={sectionTitle}>
                <span className="inline-flex items-center gap-2">
                  <FaShieldAlt className="text-[#8b0000] text-lg" />
                  Security Verification
                </span>
              </h2>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
                <p className="text-sm text-gray-700 mb-3 font-medium">
                  Please enter the 6 characters shown in the security image below:
                </p>
                <Captcha
                  code={captchaCode}
                  onRefresh={generateNewCaptcha}
                  userInput={captchaInput}
                  onChange={(val) => {
                    setCaptchaInput(val);
                    if (captchaError) setCaptchaError("");
                  }}
                  error={captchaError}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 flex flex-col items-end gap-4">
              {submitStatus.message && (
                <div
                  className={`w-full p-3 rounded-md text-sm ${
                    submitStatus.type === "success"
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {submitStatus.message}
                </div>
              )}
              <button
                type="submit"
                disabled={isSubmitting || isClosed}
                className="bg-[#8b0000] text-white px-8 py-3 rounded-md font-semibold hover:bg-[#6b0000] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8b0000] disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isClosed
                  ? "Applications Closed"
                  : isSubmitting
                  ? "Submitting..."
                  : "Submit Application"}
              </button>
            </div>
            {submittedApp && (
  <div className="w-full p-5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 space-y-3">
    <p className="font-semibold text-base">
      Next Step — Required for Application Completion:
    </p>
    <p className="text-sm leading-relaxed">
      Please download your completed application form as a PDF, print and sign it
      at the bottom, and send it <strong>by post at {COLLEGES[submittedApp.record?.college === "MNSMC" ? "MNSMC" : "SMC"].hardCopyAddress}</strong> along with{" "}
      <strong>attested copies of your supporting documents</strong>.
    </p>
    <button
      type="button"
      onClick={handleDownloadPdf}
      className="inline-flex items-center gap-2 bg-[#8b0000] text-white px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-[#6b0000] transition-colors"
    >
      Download Application Form (PDF)
    </button>
  </div>
)}
          </form>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Careers;
