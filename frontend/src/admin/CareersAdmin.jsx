import React, { useEffect, useMemo, useState, useCallback } from "react";
import { CONTENT_API, REQUEST_CONFIG, resolveMediaUrl, isPdfUrl } from "../api";
import { COLLEGES, CLOSED_28_DEC_SMC_POSTS, DEC_28_CLOSES_AT } from "../data/careerJobs";
import { exportCareersToExcel } from "../utils/exportCareersExcel";
import {
  Briefcase,
  Eye,
  X,
  Search,
  Loader2,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  FileText,
  FileSpreadsheet,
} from "lucide-react";

const statusOptions = ["pending", "reviewed", "shortlisted", "rejected"];

const statusBadge = (status) => {
  const map = {
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    reviewed: "bg-blue-100 text-blue-700 border-blue-200",
    shortlisted: "bg-emerald-100 text-emerald-700 border-emerald-200",
    rejected: "bg-red-100 text-red-700 border-red-200",
  };
  return (
    <span
      className={`inline-flex text-xs font-bold px-2.5 py-1 rounded-full border capitalize ${map[status] || map.pending
        }`}
    >
      {status}
    </span>
  );
};

const AttachmentLink = ({ url, label }) => {
  if (!url) return <span className="text-gray-400 text-sm italic">Not uploaded</span>;
  const src = resolveMediaUrl(url);
  return (
    <a
      href={src}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-[#800000] font-semibold text-sm hover:underline"
    >
      <FileText size={14} />
      {isPdfUrl(url) ? `${label} (PDF)` : label}
    </a>
  );
};

function CareersAdmin() {
  const [activeCollege, setActiveCollege] = useState("SMC");
  const [recordsByCollege, setRecordsByCollege] = useState({ SMC: [], MNSMC: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const [smcRes, mnsmcRes] = await Promise.all([
        fetch(`${CONTENT_API.CAREERS}?college=SMC`),
        fetch(`${CONTENT_API.CAREERS}?college=MNSMC`),
      ]);
      const [smcData, mnsmcData] = await Promise.all([
        smcRes.json(),
        mnsmcRes.json(),
      ]);
      setRecordsByCollege({
        SMC: Array.isArray(smcData) ? smcData : [],
        MNSMC: Array.isArray(mnsmcData) ? mnsmcData : [],
      });
    } catch (err) {
      console.error(err);
      setRecordsByCollege({ SMC: [], MNSMC: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const records = useMemo(
    () => recordsByCollege[activeCollege] || [],
    [recordsByCollege, activeCollege]
  );

  const closed28DecRecords = useMemo(() => {
    const cutoffMs = Date.parse(DEC_28_CLOSES_AT);
    return (recordsByCollege.SMC || []).filter((r) => {
      if (r.appliedPost && CLOSED_28_DEC_SMC_POSTS.includes(r.appliedPost)) {
        return true;
      }
      if (!r.appliedPost && r.createdAt) {
        return new Date(r.createdAt).getTime() < cutoffMs;
      }
      return false;
    });
  }, [recordsByCollege]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.name?.toLowerCase().includes(q) ||
        r.appliedPost?.toLowerCase().includes(q) ||
        r.cnic?.toLowerCase().includes(q) ||
        r.contactNo?.toLowerCase().includes(q) ||
        r.status?.toLowerCase().includes(q)
    );
  }, [records, search]);

  const updateStatus = async (id, status) => {
    setUpdating(true);
    try {
      const collegeParam = selected?.college || activeCollege;
      const res = await fetch(
        `${CONTENT_API.CAREERS}/${id}/status?college=${collegeParam}`,
        {
          ...REQUEST_CONFIG.PATCH({ status }),
        }
      );
      if (res.ok) {
        const result = await res.json();
        setRecordsByCollege((prev) => ({
          ...prev,
          [collegeParam]: prev[collegeParam].map((r) =>
            r._id === id ? result.record : r
          ),
        }));
        setSelected((prev) =>
          prev?._id === id ? result.record : prev
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const deleteRecord = async (id, recordCollege = activeCollege) => {
    if (!window.confirm("Delete this application?")) return;
    try {
      const res = await fetch(
        `${CONTENT_API.CAREERS}/${id}?college=${recordCollege}`,
        REQUEST_CONFIG.DELETE
      );
      if (res.ok) {
        setRecordsByCollege((prev) => ({
          ...prev,
          [recordCollege]: prev[recordCollege].filter((r) => r._id !== id),
        }));
        if (selected?._id === id) setSelected(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Briefcase className="text-[#800000]" /> Career Applications
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {COLLEGES[activeCollege].name} — {records.length} application
            {records.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading || closed28DecRecords.length === 0}
            onClick={() =>
              exportCareersToExcel(
                closed28DecRecords,
                "SMC_Closed_Posts_28Dec2026.xlsx"
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            title="Download all applications for the 6 SMC posts that closed on 28 December 2026"
          >
            <FileSpreadsheet size={16} />
            <span>
              Download 28-Dec Closed Posts ({closed28DecRecords.length})
            </span>
          </button>
          <button
            type="button"
            disabled={loading || filtered.length === 0}
            onClick={() =>
              exportCareersToExcel(
                filtered,
                `${activeCollege}_Applications.xlsx`
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet size={16} />
            <span>Export Current Tab</span>
          </button>
          <button
            onClick={fetchRecords}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold hover:bg-gray-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {/* Separate College Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        {["SMC", "MNSMC"].map((key) => {
          const isTabActive = activeCollege === key;
          const count = (recordsByCollege[key] || []).length;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveCollege(key);
                setSelected(null);
              }}
              className={`text-left px-4 py-3.5 rounded-xl border-2 transition-all flex items-center justify-between gap-3 ${
                isTabActive
                  ? "border-[#800000] bg-[#800000] text-white shadow-sm"
                  : "border-gray-200 bg-white text-gray-800 hover:border-[#800000]/50"
              }`}
            >
              <div>
                <p className="text-sm font-bold">{COLLEGES[key].name}</p>
                <p
                  className={`text-xs mt-0.5 ${
                    isTabActive ? "text-red-100" : "text-gray-500"
                  }`}
                >
                  {key === "SMC" ? "Sargodha Campus Record" : "Mianwali Campus Record"}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  isTabActive
                    ? "bg-white text-[#800000]"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative mb-4 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, post, CNIC, contact, status..."
          className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-[#800000] focus:border-[#800000]"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-400 gap-2">
            <Loader2 className="animate-spin" /> Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-gray-400">No applications found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Applied Post</th>
                  <th className="px-4 py-3 font-semibold">CNIC</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Govt Emp</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r._id} className="border-t border-gray-100 hover:bg-gray-50/80">
                    <td className="px-4 py-3 font-medium text-gray-900">{r.name}</td>
                    <td className="px-4 py-3 text-gray-700 font-medium">{r.appliedPost || "—"}</td>
                    <td className="px-4 py-3 text-gray-600">{r.cnic}</td>
                    <td className="px-4 py-3 text-gray-600">{r.contactNo}</td>
                    <td className="px-4 py-3">
                      {r.governmentEmployee === "Yes" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                          <CheckCircle2 size={12} /> Yes
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500">
                          <XCircle size={12} /> No
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{statusBadge(r.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelected(r)}
                          className="p-2 rounded-lg hover:bg-[#800000]/10 text-[#800000]"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => deleteRecord(r._id, r.college || activeCollege)}
                          className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {selected.profilePicture ? (
                  <img
                    src={resolveMediaUrl(selected.profilePicture)}
                    alt={selected.name}
                    className="w-14 h-14 rounded-lg object-cover border border-gray-200"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-xs text-gray-400">
                    No Photo
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selected.name}</h2>
                  <p className="text-sm text-gray-500">{selected.fatherName}</p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <p className="text-gray-500">Institution</p>
                  <p className="font-semibold text-gray-900">
                    {COLLEGES[selected.college === "MNSMC" ? "MNSMC" : "SMC"].name}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-gray-500">Applied Post</p>
                  <p className="font-semibold text-[#800000]">{selected.appliedPost || "—"}</p>
                </div>
                <div>
                  <p className="text-gray-500">CNIC</p>
                  <p className="font-semibold">{selected.cnic}</p>
                </div>
                <div>
                  <p className="text-gray-500">Contact</p>
                  <p className="font-semibold">{selected.contactNo}</p>
                </div>
                <div>
                  <p className="text-gray-500">Date of Birth</p>
                  <p className="font-semibold">{selected.dateOfBirth}</p>
                </div>
                <div>
                  <p className="text-gray-500">Mailing Address</p>
                  <p className="font-semibold">{selected.mailingAddress}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 mb-1">NOC Attachment</p>
                  <AttachmentLink url={selected.nocAttachment} label="View NOC" />
                </div>
                <div>
                  <p className="text-gray-500 mb-1">PM&DC Certificate</p>
                  <AttachmentLink url={selected.pmdcAttachment} label="View Certificate" />
                </div>
              </div>

              <div>
                <p className="font-semibold text-[#800000] mb-2">Education</p>
                <div className="space-y-1 text-gray-700">
                  {["matric", "intermediate"].map((key) => {
                    const m = selected.education?.[key];
                    if (!m) return null;
                    return (
                      <p key={key}>
                        <span className="capitalize font-medium">{key}:</span>{" "}
                        {m.marksObtained || "—"} / {m.totalMarks || "—"} ({m.division || "—"})
                      </p>
                    );
                  })}
                  {selected.education?.mbbs && (
                    <div>
                      <p>
                        <span className="font-medium">MBBS:</span>{" "}
                        {selected.education.mbbs.marksObtained || "—"} /{" "}
                        {selected.education.mbbs.totalMarks || "—"} (
                        {selected.education.mbbs.division || "—"})
                      </p>
                      {(selected.education.mbbs.years || []).length > 0 && (
                        <ul className="mt-1 ml-3 space-y-0.5 text-gray-600">
                          {selected.education.mbbs.years.map((y, i) => (
                            <li key={i}>
                              {y.yearLabel}: {y.marksObtained || "—"} / {y.totalMarks || "—"}{" "}
                              ({y.percentage || "—"}%)
                              {y.isPositionHolder
                                ? ` — Position: ${y.position || "Yes"}`
                                : ""}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                  {(selected.education?.otherEducation || []).map((edu, i) => (
                    <p key={`other-edu-${i}`}>
                      <span className="font-medium">{edu.degreeName || "Other"}:</span>{" "}
                      {edu.passingYear || "—"}
                    </p>
                  ))}
                  {(selected.education?.postgraduate || []).length > 0 && (
                    <div>
                      <span className="font-medium">Postgraduate:</span>
                      <ul className="mt-1 space-y-0.5">
                        {selected.education.postgraduate.map((pg, i) => (
                          <li key={i}>
                            {pg.pgType === "other" ? "Other" : pg.pgType}
                            {pg.degreeName ? ` — ${pg.degreeName}` : ""}
                            {pg.passingYear ? ` (${pg.passingYear})` : ""}
                            {pg.institute ? ` @ ${pg.institute}` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold text-[#800000] mb-2">Teaching Experience</p>
                  {(selected.teachingExperience || []).length === 0 ? (
                    <p className="text-gray-400 italic">None</p>
                  ) : (
                    selected.teachingExperience.map((e, i) => (
                      <p key={i} className="text-gray-700">
                        {e.designation}
                        {e.departmentInstitute ? ` — ${e.departmentInstitute}` : ""} (
                        {e.from} → {e.to})
                      </p>
                    ))
                  )}
                </div>
                <div>
                  <p className="font-semibold text-[#800000] mb-2">Practical Experience</p>
                  {(selected.practicalExperience || []).length === 0 ? (
                    <p className="text-gray-400 italic">None</p>
                  ) : (
                    selected.practicalExperience.map((e, i) => (
                      <p key={i} className="text-gray-700">
                        {e.designation}
                        {e.departmentInstitute ? ` — ${e.departmentInstitute}` : ""} (
                        {e.from} → {e.to})
                      </p>
                    ))
                  )}
                </div>
              </div>

              <div>
                <p className="font-semibold text-[#800000] mb-2">Research Papers</p>
                {(selected.researchPapers || []).length === 0 ? (
                  <p className="text-gray-400 italic">None</p>
                ) : (
                  selected.researchPapers.map((p, i) => (
                    <p key={i} className="text-gray-700">
                      {p.title} — <span className="text-gray-500">{p.journalName}</span>
                    </p>
                  ))
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-gray-700">
                <p>
                  Hafiz-e-Quran: <strong>{selected.hifzEQuran ? "Yes" : "No"}</strong>
                </p>
                <p>
                  Ex-Service Man: <strong>{selected.exServiceMan}</strong>
                  {selected.exServiceMan === "Yes" &&
                    ` (${selected.exServiceFrom} → ${selected.exServiceTo})`}
                </p>
              </div>

              <div className="border-t pt-4">
                <p className="text-gray-500 mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {statusOptions.map((s) => (
                    <button
                      key={s}
                      disabled={updating || selected.status === s}
                      onClick={() => updateStatus(selected._id, s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize border ${selected.status === s
                          ? "bg-[#800000] text-white border-[#800000]"
                          : "bg-white text-gray-700 border-gray-200 hover:border-[#800000]"
                        } disabled:opacity-50`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CareersAdmin;
