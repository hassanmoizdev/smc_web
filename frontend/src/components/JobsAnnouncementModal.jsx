import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaTimes,
  FaBriefcase,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";

const OPEN_POSITIONS = [
  { title: "Professor of Orthopedics", bps: "BPS-20", posts: "1 Post" },
  { title: "Professor of Neurosurgery", bps: "BPS-20", posts: "1 Post" },
  { title: "Professor of Physiology", bps: "BPS-20", posts: "1 Post" },
  { title: "Associate Professor of Nephrology", bps: "BPS-19", posts: "1 Post" },
  { title: "Associate Professor of Obs & Gynae", bps: "BPS-19", posts: "2 Posts" },
  { title: "Associate Professor of Paediatric Medicine", bps: "BPS-19", posts: "1 Post" },
];

const JobsAnnouncementModal = () => {
  const [isOpen, setIsOpen] = useState(true);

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

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={() => setIsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mnmc-jobs-modal-title"
    >
      <div
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh] border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#8B0000] text-white px-5 py-4 flex justify-between items-start relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-red-950 via-[#8B0000] to-red-900 opacity-70" />
          <div className="relative z-10 pr-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-red-950 px-2.5 py-0.5 rounded-full mb-2">
              <FaBriefcase size={11} />
              Jobs Open Now
            </span>
            <h2
              id="mnmc-jobs-modal-title"
              className="text-lg sm:text-xl font-bold tracking-wide leading-snug"
            >
              Teaching Faculty Recruitment — Maryam Nawaz Medical College, Mianwali
            </h2>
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
        <div className="p-5 overflow-y-auto bg-gray-50 space-y-4">
          <div className="bg-white border border-red-100 rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-800 leading-relaxed">
              Applications are invited for{" "}
              <strong className="text-[#8B0000]">
                Teaching Faculty Positions
              </strong>{" "}
              at{" "}
              <strong className="text-[#8B0000]">
                Maryam Nawaz Medical College, Mianwali
              </strong>{" "}
              (institution-specific, non-transferable contract recruitment for 3
              years, extendable subject to satisfactory performance).
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Available Positions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {OPEN_POSITIONS.map((pos) => (
                <div
                  key={pos.title}
                  className="bg-white border border-gray-200 rounded-lg p-3 flex flex-col justify-between gap-1.5 shadow-sm"
                >
                  <p className="text-sm font-semibold text-gray-900 leading-snug">
                    {pos.title}
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold px-2 py-0.5 rounded-full bg-[#8B0000]/10 text-[#8B0000]">
                      {pos.bps}
                    </span>
                    <span className="font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {pos.posts}
                    </span>
                  </div>
                </div>
              ))}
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
                <strong>One CNIC = One Post:</strong> Each candidate may apply
                for only one position using their CNIC.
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

          <Link
            to="/careers"
            onClick={() => setIsOpen(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#8B0000] text-white rounded-lg hover:bg-red-900 transition-all shadow-md hover:shadow-lg"
          >
            <span>Apply Online Now</span>
            <FaArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default JobsAnnouncementModal;
