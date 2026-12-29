import * as XLSX from "xlsx";
import { resolveMediaUrl } from "../api";
import { COLLEGES } from "../data/careerJobs";

const MBBS_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-PK", { timeZone: "Asia/Karachi" });
}

function autoFitColumns(rows, minWidth = 12, maxWidth = 48) {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    const longest = rows.reduce((max, row) => {
      const len = String(row[key] ?? "").length;
      return Math.max(max, len);
    }, key.length);
    return { wch: Math.min(Math.max(longest + 2, minWidth), maxWidth) };
  });
}

function appendSheet(wb, name, rows, emptyPlaceholder) {
  const safeRows = rows.length ? rows : [emptyPlaceholder];
  const ws = XLSX.utils.json_to_sheet(safeRows);
  ws["!cols"] = autoFitColumns(safeRows);
  XLSX.utils.book_append_sheet(wb, ws, name);
}

/**
 * Exports career applications with all nested education, experience,
 * research, and attachment links into a multi-sheet .xlsx workbook.
 */
export function exportCareersToExcel(records, filename) {
  const appRows = [];
  const mbbsRows = [];
  const pgOtherRows = [];
  const expRows = [];
  const paperRows = [];

  for (const r of records) {
    const collegeKey = r.college === "MNSMC" ? "MNSMC" : "SMC";
    const collegeName = COLLEGES[collegeKey]?.name || collegeKey;
    const edu = r.education || {};
    const mbbsYears = Array.isArray(edu.mbbs?.years) ? edu.mbbs.years : [];
    const otherEdu = Array.isArray(edu.otherEducation) ? edu.otherEducation : [];
    const pgList = Array.isArray(edu.postgraduate) ? edu.postgraduate : [];
    const teaching = Array.isArray(r.teachingExperience) ? r.teachingExperience : [];
    const practical = Array.isArray(r.practicalExperience) ? r.practicalExperience : [];
    const papers = Array.isArray(r.researchPapers) ? r.researchPapers : [];

    const yearColumns = {};
    for (const label of MBBS_YEARS) {
      const y = mbbsYears.find((item) => item?.yearLabel === label);
      const hasData =
        y && (y.totalMarks || y.marksObtained || y.percentage || y.isPositionHolder);
      yearColumns[`MBBS ${label}`] = hasData
        ? `${y.marksObtained || "-"}/${y.totalMarks || "-"} (${y.percentage || "-"}%)${
            y.isPositionHolder ? ` [Position: ${y.position || "Yes"}]` : ""
          }`
        : "";
    }

    const row = {
      "Application ID": r._id || "",
      Institution: collegeName,
      "Applied Post": r.appliedPost || "",
      Status: r.status || "pending",
      "Submitted At": formatDate(r.createdAt),
      Name: r.name || "",
      "Father's Name": r.fatherName || "",
      CNIC: r.cnic || "",
      "Contact No": r.contactNo || "",
      "Date of Birth": r.dateOfBirth || "",
      "Mailing Address": r.mailingAddress || "",
      "Profile Picture URL": r.profilePicture ? resolveMediaUrl(r.profilePicture) : "",
      "Govt Employee": r.governmentEmployee || "No",
      "NOC Attachment URL": r.nocAttachment ? resolveMediaUrl(r.nocAttachment) : "",
      "PM&DC Certificate": r.pmdcCertificate || "No",
      "PM&DC Attachment URL": r.pmdcAttachment ? resolveMediaUrl(r.pmdcAttachment) : "",
      "Matric Total Marks": edu.matric?.totalMarks || "",
      "Matric Marks Obtained": edu.matric?.marksObtained || "",
      "Matric Division": edu.matric?.division || "",
      "Inter Total Marks": edu.intermediate?.totalMarks || "",
      "Inter Marks Obtained": edu.intermediate?.marksObtained || "",
      "Inter Division": edu.intermediate?.division || "",
      "MBBS Total Marks": edu.mbbs?.totalMarks || "",
      "MBBS Marks Obtained": edu.mbbs?.marksObtained || "",
      "MBBS Division": edu.mbbs?.division || "",
      ...yearColumns,
      "Other Education": otherEdu
        .map((e) => `${e.degreeName || "Degree"}${e.passingYear ? ` (${e.passingYear})` : ""}`)
        .join("; "),
      "Postgraduate Qualifications": pgList
        .map((pg) => {
          const type = pg.pgType === "other" ? pg.degreeName || "Other" : pg.pgType;
          const yr = pg.passingYear ? ` (${pg.passingYear})` : "";
          const inst = pg.institute ? ` @ ${pg.institute}` : "";
          return `${type}${yr}${inst}`;
        })
        .join("; "),
      "Teaching Experience": teaching
        .map(
          (e) =>
            `${e.designation || ""}${
              e.departmentInstitute ? ` - ${e.departmentInstitute}` : ""
            } (${e.from || "?"} to ${e.to || "?"})`
        )
        .join("; "),
      "Practical Experience": practical
        .map(
          (e) =>
            `${e.designation || ""}${
              e.departmentInstitute ? ` - ${e.departmentInstitute}` : ""
            } (${e.from || "?"} to ${e.to || "?"})`
        )
        .join("; "),
      "Research Papers Count": papers.length,
      "Research Papers": papers
        .map((p) => `${p.title || ""}${p.journalName ? ` [${p.journalName}]` : ""}`)
        .join("; "),
      "Hafiz-e-Quran": r.hifzEQuran ? "Yes" : "No",
      "Ex-Service Man": r.exServiceMan || "No",
      "Ex-Service From": r.exServiceFrom || "",
      "Ex-Service To": r.exServiceTo || "",
    };

    appRows.push(row);

    for (const y of mbbsYears) {
      if (y?.totalMarks || y?.marksObtained || y?.percentage || y?.isPositionHolder) {
        mbbsRows.push({
          "Application ID": r._id || "",
          Name: r.name || "",
          CNIC: r.cnic || "",
          "Applied Post": r.appliedPost || "",
          Year: y.yearLabel || "",
          "Total Marks": y.totalMarks || "",
          "Marks Obtained": y.marksObtained || "",
          Percentage: y.percentage || "",
          "Position Holder": y.isPositionHolder ? "Yes" : "No",
          Position: y.position || "",
        });
      }
    }

    for (const pg of pgList) {
      pgOtherRows.push({
        "Application ID": r._id || "",
        Name: r.name || "",
        CNIC: r.cnic || "",
        "Applied Post": r.appliedPost || "",
        Category: "Postgraduate",
        "Type / Degree": pg.pgType === "other" ? pg.degreeName || "Other" : pg.pgType,
        "Passing Year": pg.passingYear || "",
        Institute: pg.institute || "",
      });
    }

    for (const oe of otherEdu) {
      pgOtherRows.push({
        "Application ID": r._id || "",
        Name: r.name || "",
        CNIC: r.cnic || "",
        "Applied Post": r.appliedPost || "",
        Category: "Other Education",
        "Type / Degree": oe.degreeName || "",
        "Passing Year": oe.passingYear || "",
        Institute: "",
      });
    }

    for (const e of teaching) {
      expRows.push({
        "Application ID": r._id || "",
        Name: r.name || "",
        CNIC: r.cnic || "",
        "Applied Post": r.appliedPost || "",
        "Experience Type": "Teaching",
        Designation: e.designation || "",
        "Dept / Institute": e.departmentInstitute || "",
        From: e.from || "",
        To: e.to || "",
      });
    }

    for (const e of practical) {
      expRows.push({
        "Application ID": r._id || "",
        Name: r.name || "",
        CNIC: r.cnic || "",
        "Applied Post": r.appliedPost || "",
        "Experience Type": "Practical",
        Designation: e.designation || "",
        "Dept / Institute": e.departmentInstitute || "",
        From: e.from || "",
        To: e.to || "",
      });
    }

    for (const p of papers) {
      paperRows.push({
        "Application ID": r._id || "",
        Name: r.name || "",
        CNIC: r.cnic || "",
        "Applied Post": r.appliedPost || "",
        Title: p.title || "",
        "Journal Name": p.journalName || "",
      });
    }
  }

  const wb = XLSX.utils.book_new();
  appendSheet(wb, "Applications", appRows, { Info: "No applications found" });
  appendSheet(wb, "MBBS Year-Wise", mbbsRows, { Info: "No MBBS year-wise entries" });
  appendSheet(wb, "Postgraduate & Other", pgOtherRows, {
    Info: "No postgraduate or other education entries",
  });
  appendSheet(wb, "Experience", expRows, { Info: "No experience entries" });
  appendSheet(wb, "Research Papers", paperRows, { Info: "No research papers" });

  XLSX.writeFile(wb, filename);
}
