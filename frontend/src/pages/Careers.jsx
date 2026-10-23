import React, { useState, useEffect, useCallback } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Captcha from "../components/Captcha";
import { Helmet } from "react-helmet-async";
import { CONTENT_API } from "../api";
import { FaShieldAlt } from "react-icons/fa";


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
  name: "",
  fatherName: "",
  cnic: "",
  contactNo: "",
  mailingAddress: "",
  dateOfBirth: "",
  governmentEmployee: "No",
  nocAttachment: null,
  pmdcCertificate: "No",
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
  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" });
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaError, setCaptchaError] = useState("");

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


  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === "file") {
      setFormData((prev) => ({ ...prev, [name]: files[0] || null }));
    } else if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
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


    if (formData.governmentEmployee === "Yes" && !formData.nocAttachment) {
      setSubmitStatus({
        type: "error",
        message: "Please upload NOC / Approval for government employees.",
      });
      setIsSubmitting(false);
      return;
    }

    if (formData.pmdcCertificate === "Yes" && !formData.pmdcAttachment) {
      setSubmitStatus({
        type: "error",
        message: "Please upload PM&DC Experience / Eligibility Certificate.",
      });
      setIsSubmitting(false);
      return;
    }

    const data = new FormData();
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

    try {
      const response = await fetch(CONTENT_API.CAREERS, {
        method: "POST",
        body: data,
      });
      const result = await response.json();

      if (response.ok) {
        setSubmitStatus({
          type: "success",
          message: "Application submitted successfully. We will contact you soon.",
        });
        setFormData(initialForm);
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
        <div className="max-w-4xl mx-auto bg-white shadow-xl flex flex-col rounded-lg overflow-hidden border border-gray-100">
          <div className="bg-[#8b0000] text-white py-6 px-8 text-center">
            <h1 className="text-3xl font-bold font-serif tracking-wide">
              Job Application Form
            </h1>
            <p className="mt-2 text-sm opacity-90">
              Sargodha Medical College — Careers
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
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
                    required
                    value={formData.cnic}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="XXXXX-XXXXXXX-X"
                  />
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

            {/* Government Employee */}
            <div>
              <h2 className={sectionTitle}>Government Employee</h2>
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
              {formData.governmentEmployee === "Yes" && (
                <div className="bg-gray-50 border border-gray-200 p-4 rounded-md">
                  <label className={labelClass}>
                    Upload NOC / Approval *{" "}
                    <span className="text-gray-500 font-normal">(PDF or Image)</span>
                  </label>
                  <input
                    type="file"
                    name="nocAttachment"
                    accept="image/*,.pdf"
                    required
                    onChange={handleChange}
                    className={fileClass}
                  />
                </div>
              )}
            </div>

            {/* PM&DC */}
            <div>
              <h2 className={sectionTitle}>
                PM&amp;DC Experience / Eligibility Certificate
              </h2>
              <div className="mb-4">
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
              {formData.pmdcCertificate === "Yes" && (
                <div className="bg-gray-50 border border-gray-200 p-4 rounded-md">
                  <label className={labelClass}>
                    Upload Certificate *{" "}
                    <span className="text-gray-500 font-normal">(PDF or Image)</span>
                  </label>
                  <input
                    type="file"
                    name="pmdcAttachment"
                    accept="image/*,.pdf"
                    required
                    onChange={handleChange}
                    className={fileClass}
                  />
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
                disabled={isSubmitting}
                className="bg-[#8b0000] text-white px-8 py-3 rounded-md font-semibold hover:bg-[#6b0000] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8b0000] disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Careers;
