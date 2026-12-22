import mongoose from "mongoose";

const marksSchema = new mongoose.Schema(
  {
    totalMarks: { type: String, default: "" },
    marksObtained: { type: String, default: "" },
    division: { type: String, default: "" },
  },
  { _id: false }
);

const mbbsYearSchema = new mongoose.Schema(
  {
    yearLabel: { type: String, default: "" },
    totalMarks: { type: String, default: "" },
    marksObtained: { type: String, default: "" },
    percentage: { type: String, default: "" },
    isPositionHolder: { type: Boolean, default: false },
    position: {
      type: String,
      enum: ["", "1st", "2nd", "3rd"],
      default: "",
    },
  },
  { _id: false }
);

const otherEducationSchema = new mongoose.Schema(
  {
    degreeName: { type: String, default: "" },
    passingYear: { type: String, default: "" },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    designation: { type: String, default: "" },
    departmentInstitute: { type: String, default: "" },
    from: { type: String, default: "" },
    to: { type: String, default: "" },
  },
  { _id: false }
);

const researchPaperSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    journalName: { type: String, default: "" },
  },
  { _id: false }
);

const postgraduateSchema = new mongoose.Schema(
  {
    pgType: {
      type: String,
      enum: ["FCPS", "MD", "MS", "other"],
      required: true,
    },
    degreeName: { type: String, default: "" },
    passingYear: { type: String, default: "" },
    institute: { type: String, default: "" },
  },
  { _id: false }
);

const careerSchema = new mongoose.Schema(
  {
    college: {
      type: String,
      enum: ["SMC", "MNSMC"],
      default: "SMC",
      required: true,
    },
    appliedPost: { type: String, required: true, trim: true },
    name: { type: String, required: true },
    fatherName: { type: String, required: true },
    cnic: { type: String, required: true, unique: true, trim: true },
    contactNo: { type: String, required: true },
    mailingAddress: { type: String, required: true },
    dateOfBirth: { type: String, required: true },
    profilePicture: { type: String, default: "" },
    governmentEmployee: { type: String, enum: ["Yes", "No"], default: "No" },
    nocAttachment: { type: String, default: "" },
    pmdcCertificate: { type: String, enum: ["Yes", "No"], default: "No" },
    pmdcAttachment: { type: String, default: "" },
    education: {
      matric: { type: marksSchema, default: () => ({}) },
      intermediate: { type: marksSchema, default: () => ({}) },
      mbbs: {
        totalMarks: { type: String, default: "" },
        marksObtained: { type: String, default: "" },
        division: { type: String, default: "" },
        years: { type: [mbbsYearSchema], default: [] },
      },
      otherEducation: { type: [otherEducationSchema], default: [] },
      postgraduate: { type: [postgraduateSchema], default: [] },
    },
    teachingExperience: { type: [experienceSchema], default: [] },
    practicalExperience: { type: [experienceSchema], default: [] },
    researchPapers: { type: [researchPaperSchema], default: [] },
    positionHolder: { type: Boolean, default: false },
    hifzEQuran: { type: Boolean, default: false },
    exServiceMan: { type: String, enum: ["Yes", "No"], default: "No" },
    exServiceFrom: { type: String, default: "" },
    exServiceTo: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "reviewed", "shortlisted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export const Career = mongoose.model("Career", careerSchema);
export const MnsmcCareer = mongoose.model("MnsmcCareer", careerSchema, "mnsmc_careers");

export default Career;
