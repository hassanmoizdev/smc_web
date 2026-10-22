import mongoose from "mongoose";

const marksSchema = new mongoose.Schema(
  {
    totalMarks: { type: String, default: "" },
    marksObtained: { type: String, default: "" },
    division: { type: String, default: "" },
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
  },
  { _id: false }
);

const careerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    fatherName: { type: String, required: true },
    cnic: { type: String, required: true },
    contactNo: { type: String, required: true },
    mailingAddress: { type: String, required: true },
    dateOfBirth: { type: String, required: true },
    governmentEmployee: { type: String, enum: ["Yes", "No"], default: "No" },
    nocAttachment: { type: String, default: "" },
    pmdcCertificate: { type: String, enum: ["Yes", "No"], default: "No" },
    pmdcAttachment: { type: String, default: "" },
    education: {
      matric: { type: marksSchema, default: () => ({}) },
      intermediate: { type: marksSchema, default: () => ({}) },
      mbbs: { type: marksSchema, default: () => ({}) },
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

export default mongoose.model("Career", careerSchema);
