// closesAt is midnight Pakistan time at the end of lastDate (i.e. 11:59:59 PM is still valid).
// The API enforces the same deadlines: keep in sync with backend/routes/careersRoutes.js.
export const DEC_28_CLOSES_AT = "2026-12-29T00:00:00+05:00";

export const CLOSED_28_DEC_SMC_POSTS = [
  "Professor of Orthopedics",
  "Professor of Neurosurgery",
  "Professor of Physiology",
  "Associate Professor of Nephrology",
  "Associate Professor of Obs & Gynae",
  "Associate Professor of Paediatric Medicine",
];

export const COLLEGES = {
  SMC: {
    key: "SMC",
    shortName: "Sargodha Medical College",
    name: "Sargodha Medical College, Sargodha",
    subtitle:
      "Institution-specific, non-transferable contract recruitment (3 years, extendable) against initial recruitment quota.",
    hardCopyAddress:
      "Office of the Principal, Sargodha Medical College, Faisalabad Road, Sargodha",
    lastDate: "07 January 2027",
    closesAt: "2027-01-08T00:00:00+05:00",
  },
  MNSMC: {
    key: "MNSMC",
    shortName: "Maryam Nawaz Sharif Medical College, Mianwali",
    name: "Maryam Nawaz Sharif Medical College, Mianwali",
    subtitle:
      "Institution-specific, non-transferable contract recruitment (3 years, extendable) under Specialized Healthcare & Medical Education Department, Lahore.",
    hardCopyAddress:
      "Office of the Principal, Sargodha Medical College, Sargodha (for Maryam Nawaz Sharif Medical College, Mianwali)",
    lastDate: "12 January 2027 (11:59:59 PM)",
    closesAt: "2027-01-13T00:00:00+05:00",
  },
};

export const isJobClosed = (collegeKey, job, now = Date.now()) => {
  const closesAt = job?.closesAt || COLLEGES[collegeKey]?.closesAt;
  return closesAt ? now >= Date.parse(closesAt) : false;
};

export const isCollegeClosed = (collegeKey, now = Date.now()) => {
  const jobs = CAREER_JOBS_BY_COLLEGE[collegeKey] || [];
  if (jobs.length === 0) return now >= Date.parse(COLLEGES[collegeKey].closesAt);
  return jobs.every((job) => isJobClosed(collegeKey, job, now));
};

const AGE_PROF_ASSOC = "Male: 35–55 yrs | Female: 35–58 yrs";
const AGE_ASST_SR = "Male: 25–50 yrs | Female: 25–53 yrs";

const qualClinicalProf = (specialty, fallback = "General Surgery or Medicine") =>
  `MBBS or equivalent recognized by PMDC and FCPS/MS/FRCS/MRCP/MD/Diplomat of American Board in ${specialty} (or ${fallback} with 3 years' post-graduation practical experience in ${specialty}), AND 3 years teaching experience as Associate Professor (total 8 years as Assistant/Associate Professor) OR 9 years as Assistant Professor with at least 5 research papers published in standard medical journals.`;

const qualBasicProf = (specialty, degrees = "D.Sc., Ph.D., M.D., M.Phil. (Pak)") =>
  `MBBS or equivalent recognized by PMDC with ${degrees} or equivalent in ${specialty}, AND 3 years teaching experience as Associate Professor in basic specialties (total 8 years as Assistant/Associate Professor) OR 9 years as Assistant Professor with at least 5 research papers published in standard medical journals.`;

const qualClinicalAssoc = (specialty, fallback = "General Surgery or Medicine") =>
  `MBBS or equivalent recognized by PMDC and FCPS/MS/FRCS/MRCP/MD/Diplomat of American Board in ${specialty} (or ${fallback} with 3 years' post-graduation practical experience in ${specialty}), AND 5 years teaching experience as Assistant Professor with at least 3 research papers published in standard medical journals.`;

const qualBasicAssoc = (specialty, degrees = "D.Sc., Ph.D., M.D., M.Phil. (Pak)") =>
  `MBBS or equivalent recognized by PMDC with ${degrees} or equivalent in ${specialty}, AND 5 years teaching experience as Assistant Professor in basic specialties with at least 3 research papers published in standard medical journals.`;

const qualClinicalAsstOrSr = (specialty, fallback = "General Surgery or Medicine") =>
  `MBBS or equivalent recognized by PMDC and FCPS/MS/FRCS/MRCP/MD/Diplomat of American Board in ${specialty} (or ${fallback} with 3 years' post-graduation practical experience in ${specialty}).`;

const qualBasicAsst = (specialty, degrees = "D.Sc., Ph.D., M.D., M.Phil. (Pak)") =>
  `MBBS or equivalent recognized by PMDC with ${degrees} or equivalent in ${specialty}; OR Post-graduate Minor Diploma in ${specialty} recognized by PMDC with 3 years teaching experience as Demonstrator.`;

export const CAREER_JOBS_BY_COLLEGE = {
  SMC: [
    {
      srNo: 1,
      title: "Professor of Orthopedics",
      rank: "Professor",
      bps: "20",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      lastDate: "28 December 2026",
      closesAt: DEC_28_CLOSES_AT,
      qualification: qualClinicalProf("Orthopedics", "General Surgery"),
    },
    {
      srNo: 2,
      title: "Professor of Neurosurgery",
      rank: "Professor",
      bps: "20",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      lastDate: "28 December 2026",
      closesAt: DEC_28_CLOSES_AT,
      qualification: qualClinicalProf("Neurosurgery", "General Surgery"),
    },
    {
      srNo: 3,
      title: "Professor of Physiology",
      rank: "Professor",
      bps: "20",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      lastDate: "28 December 2026",
      closesAt: DEC_28_CLOSES_AT,
      qualification: qualBasicProf("Physiology"),
    },
    {
      srNo: 4,
      title: "Associate Professor of Nephrology",
      rank: "Associate Professor",
      bps: "19",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      lastDate: "28 December 2026",
      closesAt: DEC_28_CLOSES_AT,
      qualification: qualClinicalAssoc("Nephrology", "Medicine"),
    },
    {
      srNo: 5,
      title: "Associate Professor of Obs & Gynae",
      rank: "Associate Professor",
      bps: "19",
      posts: 2,
      ageLimit: AGE_PROF_ASSOC,
      lastDate: "28 December 2026",
      closesAt: DEC_28_CLOSES_AT,
      qualification: qualClinicalAssoc("Obs & Gynae"),
    },
    {
      srNo: 6,
      title: "Associate Professor of Paediatric Medicine",
      rank: "Associate Professor",
      bps: "19",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      lastDate: "28 December 2026",
      closesAt: DEC_28_CLOSES_AT,
      qualification: qualClinicalAssoc("Paediatric Medicine", "Medicine"),
    },
    {
      srNo: 7,
      title: "Professor of Obstetrics & Gynaecology",
      rank: "Professor",
      bps: "20",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      lastDate: "07 January 2027",
      closesAt: "2027-01-08T00:00:00+05:00",
      qualification:
        "MBBS or equivalent qualification recognized by PMC/PMDC with valid PMC/PMDC registration, and FCPS/MD/MRCPCH/Diplomate American Board in Obs & Gynae or equivalent qualification in Obs & Gynae recognized by PMC/PMDC; AND 3 years' experience as Associate Professor Obs & Gynae (BS-19) in an institution recognized by PMDC, OR not less than 8 years as Assistant Professor (BS-18) and Associate Professor Obs & Gynae (BS-19) in an institution recognized by PMC/PMDC, OR 9 years' teaching experience as Assistant Professor (BS-18) or Associate Professor Obs & Gynae (BS-19) in an institution recognized by PMC/PMDC; AND 5 research papers published as Assistant Professor (BS-18) or Associate Professor Obs & Gynae (BS-19), recognized by PMC/PMDC or the Higher Education Commission (HEC).",
    },
  ],
  MNSMC: [
    { srNo: 1, title: "Prof. of Anatomy", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicProf("Anatomy") },
    { srNo: 2, title: "Prof. of Anesthesia", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("Anesthesia") },
    { srNo: 3, title: "Prof. of Biochemistry", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicProf("Biochemistry", "D.Sc., Ph.D., M.Phil. (Pak)") },
    { srNo: 4, title: "Prof. of Cardiology", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("Cardiology", "Medicine") },
    { srNo: 5, title: "Prof. of Community Medicine", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicProf("Community Medicine") },
    { srNo: 6, title: "Prof. of Dermatology", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("Dermatology", "Medicine") },
    { srNo: 7, title: "Prof. of ENT", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("ENT", "General Surgery") },
    { srNo: 8, title: "Prof. of Forensic Medicine", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicProf("Forensic Medicine", "D.Sc., Ph.D., M.Phil. (Pak)") },
    { srNo: 9, title: "Prof. of General Medicine", rank: "Professor", bps: "20", posts: 2, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("General Medicine", "Medicine") },
    { srNo: 10, title: "Prof. of General Surgery", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("General Surgery", "General Surgery") },
    {
      srNo: 11,
      title: "Prof. of Nephrology",
      rank: "Professor",
      bps: "20",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      qualification:
        "MBBS or equivalent recognized by PMDC and FCPS/MS/FRCS/MRCP/MD/Diplomat of American Board in Nephrology (or Medicine with 3 years' post-graduation practical experience in Nephrology), AND 3 years teaching experience as Associate Professor Nephrology with at least 2 research papers (total 8 years as Assistant/Associate Professor) OR 9 years as Assistant Professor Nephrology with at least 5 research papers.",
    },
    { srNo: 12, title: "Prof. of Ophthalmology", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("Ophthalmology", "General Surgery") },
    { srNo: 13, title: "Prof. of Orthopedics", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("Orthopedics", "General Surgery") },
    {
      srNo: 14,
      title: "Prof. of Paediatrics",
      rank: "Professor",
      bps: "20",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      qualification:
        "MBBS or equivalent recognized by PMDC and FCPS/MS/FRCS/MRCP/MD/Diplomat of American Board in Paediatrics (or Medicine with 3 years' post-graduation practical experience in Paediatrics), AND 3 years experience as Associate Professor Paediatric Medicine (BS-19) with total 8 years (or 9 years) teaching experience as Assistant/Associate Professor and 5 published research papers recognized by PMC/HEC.",
    },
    {
      srNo: 15,
      title: "Prof. of Pathology",
      rank: "Professor",
      bps: "20",
      posts: 2,
      ageLimit: AGE_PROF_ASSOC,
      qualification:
        "MBBS recognized & registered with PMDC; postgraduate qualification of Ph.D., FCPS, MRC in Chemical/Histopathology/Microbiology/Haematology Pathology, Diplomat American Board, M.Phil or equivalent; 3 years teaching experience as Associate Professor (total 8 years as Assistant/Associate Professor) OR 9 years as Assistant Professor, with at least 5 published research papers.",
    },
    { srNo: 16, title: "Prof. of Pharmacology", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicProf("Pharmacology") },
    { srNo: 17, title: "Prof. of Physiology", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicProf("Physiology") },
    { srNo: 18, title: "Prof. of Psychiatry", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("Psychiatry", "Medicine") },
    { srNo: 19, title: "Prof. of Pulmonology", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("Pulmonology", "Medicine") },
    { srNo: 20, title: "Prof. of Radiology", rank: "Professor", bps: "20", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalProf("Radiology") },
    {
      srNo: 21,
      title: "Associate Prof. of Anatomy",
      rank: "Associate Professor",
      bps: "19",
      posts: 1,
      ageLimit: AGE_PROF_ASSOC,
      qualification:
        "MBBS or equivalent recognized by PMDC with D.Sc., Ph.D., M.D., M.Phil. (Pak) or equivalent and 5 years teaching experience as Assistant Professor with at least 3 research papers; OR Post-graduate Minor Diploma with 3 years teaching experience as Demonstrator and 7 years as Assistant Professor with at least 5 research papers.",
    },
    { srNo: 22, title: "Associate Prof. of Anesthesia", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("Anesthesia") },
    { srNo: 23, title: "Associate Prof. of Biochemistry", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicAssoc("Biochemistry", "D.Sc., Ph.D., M.Phil. (Pak)") },
    { srNo: 24, title: "Associate Prof. of Community Medicine", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicAssoc("Community Medicine") },
    { srNo: 25, title: "Associate Prof. of ENT", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("ENT", "General Surgery") },
    { srNo: 26, title: "Associate Prof. of Forensic Medicine", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicAssoc("Forensic Medicine", "D.Sc., Ph.D., M.Phil. (Pak)") },
    { srNo: 27, title: "Associate Prof. of General Medicine", rank: "Associate Professor", bps: "19", posts: 2, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("General Medicine", "Medicine") },
    { srNo: 28, title: "Associate Prof. of General Surgery", rank: "Associate Professor", bps: "19", posts: 2, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("General Surgery", "General Surgery") },
    { srNo: 29, title: "Associate Prof. of Nephrology", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("Nephrology", "Medicine") },
    { srNo: 30, title: "Associate Prof. of Obs & Gynae", rank: "Associate Professor", bps: "19", posts: 2, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("Obs & Gynae") },
    { srNo: 31, title: "Associate Prof. of Orthopedics", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("Orthopedics", "General Surgery") },
    { srNo: 32, title: "Associate Prof. of Paediatrics", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("Paediatrics", "Medicine") },
    {
      srNo: 33,
      title: "Associate Prof. of Pathology",
      rank: "Associate Professor",
      bps: "19",
      posts: 2,
      ageLimit: AGE_PROF_ASSOC,
      qualification:
        "MBBS recognized & registered with PMDC; postgraduate qualification of Ph.D., FCPS, MRC in Chemical/Histopathology/Microbiology/Haematology Pathology, Diplomat American Board, M.Phil or equivalent; 5 years teaching experience as Assistant Professor and at least 3 published research papers.",
    },
    { srNo: 34, title: "Associate Prof. of Pharmacology", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualBasicAssoc("Pharmacology") },
    { srNo: 35, title: "Associate Prof. of Pulmonology", rank: "Associate Professor", bps: "19", posts: 1, ageLimit: AGE_PROF_ASSOC, qualification: qualClinicalAssoc("Pulmonology", "Medicine") },
    { srNo: 36, title: "Assistant Prof. Anesthesia", rank: "Assistant Professor", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualClinicalAsstOrSr("Anesthesia") },
    { srNo: 37, title: "Assistant Prof. of Anatomy", rank: "Assistant Professor", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualBasicAsst("Anatomy") },
    { srNo: 38, title: "Assistant Prof. of ENT", rank: "Assistant Professor", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualClinicalAsstOrSr("ENT", "General Surgery") },
    { srNo: 39, title: "Assistant Prof. of Forensic Medicine", rank: "Assistant Professor", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualBasicAsst("Forensic Medicine", "D.Sc., Ph.D., M.Phil. (Pak)") },
    { srNo: 40, title: "Assistant Prof. of General Medicine", rank: "Assistant Professor", bps: "18", posts: 3, ageLimit: AGE_ASST_SR, qualification: qualClinicalAsstOrSr("General Medicine", "Medicine") },
    { srNo: 41, title: "Assistant Prof. of General Surgery", rank: "Assistant Professor", bps: "18", posts: 2, ageLimit: AGE_ASST_SR, qualification: qualClinicalAsstOrSr("General Surgery", "General Surgery") },
    {
      srNo: 42,
      title: "Assistant Prof. of Pathology",
      rank: "Assistant Professor",
      bps: "18",
      posts: 3,
      ageLimit: AGE_ASST_SR,
      qualification:
        "MBBS recognized & registered with PMDC; postgraduate qualification of Ph.D., FCPS, MRC in Chemical Pathology/Microbiology/Haematology, Diplomat American Board, M.Phil. or equivalent recognized by PMDC.",
    },
    { srNo: 43, title: "Assistant Prof. of Pharmacology", rank: "Assistant Professor", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualBasicAsst("Pharmacology") },
    { srNo: 44, title: "Assistant Prof. of Pulmonology", rank: "Assistant Professor", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualClinicalAsstOrSr("Pulmonology", "Medicine") },
    { srNo: 45, title: "Senior Registrar of Ophthalmology", rank: "Senior Registrar", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualClinicalAsstOrSr("Ophthalmology", "General Surgery") },
    { srNo: 46, title: "Senior Registrar of ENT", rank: "Senior Registrar", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualClinicalAsstOrSr("ENT", "General Surgery") },
    { srNo: 47, title: "Senior Registrar of Orthopaedics", rank: "Senior Registrar", bps: "18", posts: 1, ageLimit: AGE_ASST_SR, qualification: qualClinicalAsstOrSr("Orthopaedics", "General Surgery") },
  ],
};
