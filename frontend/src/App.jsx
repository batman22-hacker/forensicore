import { useState, useEffect } from "react";
import API from "./api";

import toast from "react-hot-toast";

import {
  Shield,
  FolderOpen,
  FileText,
  CheckCircle,
  Copy,
  PlusCircle,
  Search,
  Upload
} from "lucide-react";

export default function App() {

  // ================= STATES =================

  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");

  const [cases, setCases] = useState([]);

  const [selectedCase, setSelectedCase] = useState("");

  // FILE STATES
  const [evidenceFile, setEvidenceFile] = useState(null);

  const [evidenceId, setEvidenceId] = useState("");

  const [verifyFile, setVerifyFile] = useState(null);

  const [verificationResult, setVerificationResult] = useState(null);

  const [evidences, setEvidences] = useState([]);

  // ================= LOAD CASES =================

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {

      const res = await API.get("/cases");

      setCases(res.data);

    } catch (error) {

      console.log(error);

      toast.error("Failed to load investigations");
    }
  };

  // ================= SHORT IDS =================

  const shortId = (id) => {
    return `CASE-${id.slice(-5).toUpperCase()}`;
  };

  const shortEvidenceId = (id) => {
    return `EVD-${id.slice(-5).toUpperCase()}`;
  };

  // ================= COPY =================

  const copyText = async (text) => {

    try {

      await navigator.clipboard.writeText(text);

      toast.success("Copied successfully");

    } catch (error) {

      toast.error("Copy failed");
    }
  };

  // ================= CREATE CASE =================

  const createCase = async () => {

    try {

      if (!title.trim()) {
        return toast.error("Investigation title required");
      }

      const res = await API.post("/cases", {
        title
      });

      setCases([res.data, ...cases]);

      setTitle("");

      toast.success("Investigation created");

    } catch (error) {

      console.log(error);

      toast.error("Error creating investigation");
    }
  };

  // ================= SELECT EVIDENCE =================

  const selectEvidence = (evidence) => {

    setEvidenceId(evidence.id);

    toast.success("Evidence loaded");
  };

  // ================= UPLOAD EVIDENCE =================

  const uploadEvidence = async () => {

    try {

      if (!selectedCase) {
        return toast.error("Select an investigation");
      }

      if (!evidenceFile) {
        return toast.error("Select evidence file");
      }

      // ================= FORMDATA =================

      const formData = new FormData();

      formData.append("caseId", selectedCase);

      formData.append("file", evidenceFile);

      // ================= API =================

      const res = await API.post(
        "/cases/evidence",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      // ================= HISTORY =================

      const newEvidence = {
        id: res.data.evidenceId,
        fileName: res.data.fileName,
        caseId: selectedCase,
        uploadedAt: new Date().toLocaleString(),
        hash: res.data.hash,
        status: "VERIFIED"
      };

      setEvidences([newEvidence, ...evidences]);

      setEvidenceId(res.data.evidenceId);

      setEvidenceFile(null);

      toast.success("Evidence uploaded successfully");

    } catch (error) {

      console.log(error);

      toast.error("Upload failed");
    }
  };

  // ================= VERIFY =================

  const verifyEvidence = async () => {

    try {

      if (!evidenceId.trim()) {
        return toast.error("Evidence ID required");
      }

      if (!verifyFile) {
        return toast.error("Select verification file");
      }

      // ================= FORMDATA =================

      const formData = new FormData();

      formData.append("evidenceId", evidenceId);

      formData.append("file", verifyFile);

      // ================= API =================

      const res = await API.post(
        "/cases/verify",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setVerificationResult(res.data);

      if (res.data.isValid) {

        toast.success("Evidence integrity verified");

      } else {

        toast.error("Tampering detected");
      }

    } catch (error) {

      console.log(error);

      toast.error("Verification failed");
    }
  };

  // ================= SEARCH =================

  const filteredCases = cases.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#07111f] text-gray-200">

      {/* ================= HEADER ================= */}

      <header className="border-b border-slate-800 bg-[#0b1727] px-6 py-4 sticky top-0 z-50 backdrop-blur">

        <div className="max-w-7xl mx-auto flex items-center justify-between">

          <div className="flex items-center gap-4">

            <div className="bg-blue-500/10 p-3 rounded-2xl border border-blue-500/20 shadow-lg">
              <Shield className="text-blue-400" size={34} />
            </div>

            <div>

              <h1 className="text-3xl font-bold tracking-wide">
                ForensiCore
              </h1>

              <p className="text-sm text-slate-400">
                Preserving Digital Truth Through Cryptographic Integrity
              </p>

            </div>

          </div>

          <div className="hidden md:flex items-center gap-3">

            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>

            <span className="text-green-400 font-semibold">
              System Active
            </span>

          </div>

        </div>

      </header>

      {/* ================= MAIN ================= */}

      <main className="max-w-7xl mx-auto p-6">

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* ================= CASES ================= */}

          <section className="bg-[#101b2d] border border-slate-800 rounded-3xl p-5 shadow-2xl">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-blue-500/10 p-2 rounded-xl">
                <FolderOpen className="text-blue-400" size={22} />
              </div>

              <h2 className="text-2xl font-semibold">
                Investigation Cases
              </h2>

            </div>

            {/* SEARCH */}
            <div className="relative mb-4">

              <Search
                className="absolute left-3 top-3 text-slate-500"
                size={18}
              />

              <input
                type="text"
                placeholder="Search cases..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#162235] border border-slate-700 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-blue-500"
              />

            </div>

            {/* CREATE */}
            <div className="mb-6">

              <input
                type="text"
                placeholder="Enter investigation title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#162235] border border-slate-700 rounded-xl px-4 py-3 mb-3 focus:outline-none focus:border-blue-500"
              />

              <button
                onClick={createCase}
                className="w-full bg-blue-600 hover:bg-blue-500 transition py-3 rounded-xl font-medium flex items-center justify-center gap-2 shadow-lg"
              >
                <PlusCircle size={18} />
                Create Investigation
              </button>

            </div>

            {/* CASE LIST */}
            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">

              {filteredCases.map((item) => (

                <div
                  key={item._id}
                  className="bg-[#162235] border border-slate-700 rounded-2xl p-4 hover:border-blue-500 transition"
                >

                  <div className="flex items-center justify-between mb-3">

                    <span className="text-xs text-blue-400 font-bold tracking-widest">
                      {shortId(item._id)}
                    </span>

                    <button
                      onClick={() => copyText(item._id)}
                      className="text-slate-400 hover:text-white transition"
                    >
                      <Copy size={16} />
                    </button>

                  </div>

                  <h3 className="text-xl font-semibold mb-4">
                    {item.title}
                  </h3>

                  <div className="flex items-center justify-between">

                    <p className="text-sm text-slate-400">
                      Active Investigation
                    </p>

                    <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1 rounded-full text-xs font-semibold">
                      SECURE
                    </span>

                  </div>

                </div>

              ))}

            </div>

          </section>

          {/* ================= EVIDENCE ================= */}

          <section className="bg-[#101b2d] border border-slate-800 rounded-3xl p-5 shadow-2xl">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-cyan-500/10 p-2 rounded-xl">
                <FileText className="text-cyan-400" size={22} />
              </div>

              <h2 className="text-2xl font-semibold">
                Evidence Vault
              </h2>

            </div>

            <div className="bg-[#162235] border border-slate-700 rounded-2xl p-4">

              {/* SELECT CASE */}
              <select
                value={selectedCase}
                onChange={(e) => setSelectedCase(e.target.value)}
                className="w-full bg-[#0f172a] border border-slate-700 rounded-xl px-4 py-3 mb-4"
              >

                <option value="">
                  Select Investigation
                </option>

                {cases.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title}
                  </option>
                ))}

              </select>

              {/* FILE INPUT */}
              <input
                type="file"
                onChange={(e) => setEvidenceFile(e.target.files[0])}
                className="w-full bg-[#0f172a] border border-slate-700 rounded-xl px-4 py-3 mb-4 file:bg-cyan-600 file:border-0 file:text-white file:px-4 file:py-2 file:rounded-lg file:mr-4"
              />

              {/* BUTTON */}
              <button
                onClick={uploadEvidence}
                className="w-full bg-cyan-600 hover:bg-cyan-500 transition py-3 rounded-xl font-medium flex items-center justify-center gap-2"
              >
                <Upload size={18} />
                Upload Evidence
              </button>

            </div>

            {/* ================= HISTORY ================= */}

            <div className="mt-6">

              <h3 className="text-lg font-semibold mb-4 text-slate-300">
                Evidence History
              </h3>

              <div className="space-y-3 max-h-[250px] overflow-y-auto">

                {evidences.length === 0 ? (

                  <div className="text-sm text-slate-500">
                    No evidence uploaded
                  </div>

                ) : (

                  evidences.map((evidence) => (

                    <div
                      key={evidence.id}
                      onClick={() => selectEvidence(evidence)}
                      className="bg-[#0f172a] border border-slate-700 rounded-xl p-4 cursor-pointer hover:border-cyan-500 transition"
                    >

                      <div className="flex items-center justify-between mb-2">

                        <span className="text-xs text-cyan-400 font-bold">
                          {shortEvidenceId(evidence.id)}
                        </span>

                        <span className="text-xs bg-green-500/10 text-green-400 px-2 py-1 rounded-full">
                          {evidence.status}
                        </span>

                      </div>

                      <h4 className="font-medium text-sm mb-2">
                        {evidence.fileName}
                      </h4>

                      <p className="text-xs text-slate-500 mb-1">
                        Uploaded: {evidence.uploadedAt}
                      </p>

                      <p className="text-xs text-slate-500 truncate">
                        Hash: {evidence.hash}
                      </p>

                    </div>

                  ))
                )}

              </div>

            </div>

          </section>

          {/* ================= VERIFY ================= */}

          <section className="bg-[#101b2d] border border-slate-800 rounded-3xl p-5 shadow-2xl">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-green-500/10 p-2 rounded-xl">
                <CheckCircle className="text-green-400" size={22} />
              </div>

              <h2 className="text-2xl font-semibold">
                Integrity Verification
              </h2>

            </div>

            {/* EVIDENCE ID */}
            <input
              type="text"
              placeholder="Evidence ID..."
              value={evidenceId}
              onChange={(e) => setEvidenceId(e.target.value)}
              className="w-full bg-[#162235] border border-slate-700 rounded-xl px-4 py-3 mb-4"
            />

            {/* VERIFY FILE */}
            <input
              type="file"
              onChange={(e) => setVerifyFile(e.target.files[0])}
              className="w-full bg-[#162235] border border-slate-700 rounded-xl px-4 py-3 mb-4 file:bg-green-600 file:border-0 file:text-white file:px-4 file:py-2 file:rounded-lg file:mr-4"
            />

            {/* BUTTON */}
            <button
              onClick={verifyEvidence}
              className="w-full bg-green-600 hover:bg-green-500 transition py-3 rounded-xl font-medium mb-4"
            >
              Verify Evidence
            </button>

            {/* RESULT */}
            {verificationResult && (

              <div
                className={`rounded-2xl p-5 border ${
                  verificationResult.isValid
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-red-500/10 border-red-500/30"
                }`}
              >

                <h3
                  className={`font-bold text-lg mb-3 ${
                    verificationResult.isValid
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {verificationResult.message}
                </h3>

                <p className="text-xs break-all text-slate-300 mb-3">

                  <span className="font-semibold">
                    Original Hash:
                  </span>

                  <br />

                  {verificationResult.originalHash}

                </p>

                <p className="text-xs break-all text-slate-300">

                  <span className="font-semibold">
                    New Hash:
                  </span>

                  <br />

                  {verificationResult.newHash}

                </p>

              </div>

            )}

          </section>

        </div>

      </main>

    </div>
  );
}