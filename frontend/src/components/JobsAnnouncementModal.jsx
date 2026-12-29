import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaTimes,
  FaBriefcase,
  FaArrowRight,
  FaCheckCircle,
  FaHospitalAlt,
} from "react-icons/fa";
import { COLLEGES, CAREER_JOBS_BY_COLLEGE, isJobClosed } from "../data/careerJobs";
import useClosedColleges from "../hooks/useClosedColleges";

const getCollegeSummary = (key) => {
  const jobs = CAREER_JOBS_BY_COLLEGE[key] || [];
  const openJobs = jobs.filter((j) => !isJobClosed(key, j));
  const openVacancies = openJobs.reduce((s, j) => s + j.posts, 0);
  const closedCount = jobs.length - openJobs.length;
  return {
    key,
    badge: key === "SMC" ? "Sargodha" : "Mianwali",
    openJobsCount: openJobs.length,
    openVacancies,
    closedCount,
    highlights:
      key === "SMC"
        ? [
            "Open: Professor of Obstetrics & Gynaecology (BPS-20)",
            ...(closedCount > 0 ? [`${closedCount} earlier posts closed on 28 Dec 2026`] : []),
          ]
        : [
            "Professors (BPS-20)",
            "Associate Professors (BPS-19)",
            "Assistant Professors & Senior Registrars (BPS-18)",
          ],
  };
};

const JobsAnnouncementModal = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [previewCollege, setPreviewCollege] = useState("SMC");
  const closedColleges = useClosedColleges();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const previewJobs = [...(CAREER_JOBS_BY_COLLEGE[previewCollege] || [])].sort(
    (a, b) => Number(isJobClosed(previewCollege, a)) - Number(isJobClosed(previewCollege, b))
  );
  const collegeSummaries = ["SMC", "MNSMC"].map(getCollegeSummary);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={() => setIsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="jobs-modal-title"
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh] border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#8B0000] text-white px-5 py-4 flex justify-between items-start relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-red-950 via-[#8B0000] to-red-900 opacity-70" />
          <div className="relative z-10 pr-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-red-950 px-2.5 py-0.5 rounded-full mb-2">
              <FaBriefcase size={11} />
              Admissions &amp; Teaching Faculty Jobs Open
            </span>
            <h2
              id="jobs-modal-title"
              className="text-lg sm:text-xl font-bold tracking-wide leading-snug"
            >
              Teaching Faculty Recruitment — Two Medical Colleges
            </h2>
            <p className="text-xs text-red-100 mt-1">
              Choose the college you wish to apply for below. Separate applications &amp; records are maintained for each institution.
            </p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:text-red-100 hover:bg-white/20 transition-all p-2 rounded-full relative z-10 flex-shrink-0"
            aria-label="Close announcement"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto bg-gray-50 space-y-5">
          {/* Both Colleges Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {collegeSummaries.map((col) => {
              const info = COLLEGES[col.key];
              const isActive = previewCollege === col.key;
              const isClosed = closedColleges[col.key];
              return (
                <div
                  key={col.key}
                  className={`bg-white rounded-xl p-4 border-2 transition-all shadow-sm flex flex-col justify-between gap-3 ${
                    isActive
                      ? "border-[#8B0000] ring-1 ring-[#8B0000]/20"
                      : "border-gray-200 hover:border-[#8B0000]/50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#8B0000]/10 text-[#8B0000]">
                        <FaHospitalAlt size={11} />
                        {col.badge}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        {col.openJobsCount} Open • {col.openVacancies}{" "}
                        {col.openVacancies === 1 ? "Post" : "Posts"}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 leading-snug">
                      {info.name}
                    </h3>
                    {info.lastDate && (
                      <p className="mt-1 text-xs font-bold text-[#8B0000]">
                        {isClosed
                          ? `Applications Closed (last date was ${info.lastDate})`
                          : `Last Date to Apply: ${info.lastDate}`}
                      </p>
                    )}
                    <ul className="mt-2 space-y-1 text-xs text-gray-600">
                      {col.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#8B0000]" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setPreviewCollege(col.key)}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                        isActive
                          ? "bg-gray-900 text-white border-gray-900"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {isActive ? "Viewing Positions" : "View Positions"}
                    </button>
                    {isClosed ? (
                      <span className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-semibold bg-gray-200 text-gray-600 rounded-lg">
                        Applications Closed
                      </span>
                    ) : (
                      <Link
                        to={`/careers?college=${col.key}`}
                        onClick={() => setIsOpen(false)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#8B0000] text-white rounded-lg hover:bg-red-900 transition-colors shadow-sm"
                      >
                        <span>Apply Now</span>
                        <FaArrowRight size={11} />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Preview of Selected College Positions */}
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#8B0000]">
                {COLLEGES[previewCollege].name} — Available Positions ({previewJobs.length})
              </h3>
              {!closedColleges[previewCollege] && (
                <Link
                  to={`/careers?college=${previewCollege}`}
                  onClick={() => setIsOpen(false)}
                  className="text-xs font-semibold text-[#8B0000] hover:underline inline-flex items-center gap-1"
                >
                  Open {previewCollege} Form <FaArrowRight size={10} />
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
              {previewJobs.map((pos) => {
                const posClosed = isJobClosed(previewCollege, pos);
                return (
                  <div
                    key={`${previewCollege}-${pos.srNo}`}
                    className={`border rounded-lg px-3 py-2 flex items-center justify-between gap-2 ${
                      posClosed
                        ? "bg-gray-100 border-gray-200 opacity-75"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <p className="text-xs font-semibold text-gray-900 leading-snug">
                      {pos.srNo}. {pos.title}
                    </p>
                    <div className="flex items-center gap-1.5 shrink-0 text-[11px]">
                      {posClosed && (
                        <span className="font-semibold px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                          Closed
                        </span>
                      )}
                      <span className="font-semibold px-2 py-0.5 rounded-full bg-[#8B0000]/10 text-[#8B0000]">
                        BPS-{pos.bps}
                      </span>
                      <span className="font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {pos.posts}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 space-y-1.5">
            <p className="flex items-start gap-2">
              <FaCheckCircle className="text-[#8B0000] mt-0.5 shrink-0" />
              <span>
                Candidates must be domiciled in any district of the Punjab.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <FaCheckCircle className="text-[#8B0000] mt-0.5 shrink-0" />
              <span>
                <strong>One CNIC = One Post per College:</strong> Each candidate may apply for only one position in a college using their CNIC.
              </span>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 shrink-0">
          <button
            onClick={() => setIsOpen(false)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Close
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {!closedColleges.SMC && (
              <Link
                to="/careers?college=SMC"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold border border-[#8B0000] text-[#8B0000] rounded-lg hover:bg-red-50 transition-colors"
              >
                <span>Apply: SMC Sargodha</span>
                <FaArrowRight size={11} />
              </Link>
            )}
            {!closedColleges.MNSMC && (
              <Link
                to="/careers?college=MNSMC"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#8B0000] text-white rounded-lg hover:bg-red-900 transition-all shadow-md"
              >
                <span>Apply: MNSMC Mianwali</span>
                <FaArrowRight size={11} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobsAnnouncementModal;
