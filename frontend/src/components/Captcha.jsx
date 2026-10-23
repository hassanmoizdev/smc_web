import React, { useEffect, useRef, useState, useCallback } from "react";
import { FaSyncAlt, FaVolumeUp, FaCheckCircle } from "react-icons/fa";

/**
 * Visual Canvas CAPTCHA Component
 * Generates an anti-bot distorted canvas with noise lines, dots, character rotation,
 * refresh capability, audio pronunciation, and real-time validation indicator.
 */
const Captcha = ({
  code = "",
  onRefresh,
  userInput = "",
  onChange,
  error = "",
  id = "captcha-input",
}) => {
  const canvasRef = useRef(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Draw the captcha onto the canvas whenever code changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !code) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Use high DPI scale (2x) for razor sharp rendering on all displays
    const displayWidth = 190;
    const displayHeight = 48;
    canvas.width = displayWidth * 2;
    canvas.height = displayHeight * 2;

    const width = canvas.width;
    const height = canvas.height;

    // Background gradient with warm institutional tone
    const bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, "#f8fafc");
    bgGradient.addColorStop(0.5, "#f1f5f9");
    bgGradient.addColorStop(1, "#fef2f2");
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Subtle background mesh/grid noise
    ctx.strokeStyle = "rgba(203, 213, 225, 0.45)";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Random curved interference lines behind text
    const lineColors = [
      "rgba(139, 0, 0, 0.28)",
      "rgba(30, 58, 138, 0.28)",
      "rgba(5, 150, 105, 0.28)",
      "rgba(217, 119, 6, 0.28)",
      "rgba(100, 116, 139, 0.35)",
    ];

    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = lineColors[i % lineColors.length];
      ctx.lineWidth = Math.random() * 2 + 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.random() * 30, Math.random() * height);
      ctx.bezierCurveTo(
        Math.random() * width * 0.5,
        Math.random() * height,
        Math.random() * width * 0.8,
        Math.random() * height,
        width - Math.random() * 20,
        Math.random() * height
      );
      ctx.stroke();
    }

    // Noise dots
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = lineColors[i % lineColors.length];
      ctx.beginPath();
      ctx.arc(
        Math.random() * width,
        Math.random() * height,
        Math.random() * 2.5 + 0.8,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Font families for random character rendering
    const fonts = [
      '"Courier New", Courier, monospace',
      'Georgia, serif',
      'Arial, Helvetica, sans-serif',
      '"Trebuchet MS", sans-serif',
    ];

    // High contrast letter colors
    const charColors = [
      "#8b0000", // Deep crimson (SMC Primary)
      "#1e3a8a", // Classic Navy
      "#047857", // Deep Green
      "#b45309", // Deep Amber
      "#4c1d95", // Deep Purple
      "#111827", // Charcoal
      "#991b1b", // Red
    ];

    // Render characters with individual rotation and jitter
    const chars = code.split("");
    const charSpacing = (width - 40) / chars.length;

    chars.forEach((char, index) => {
      ctx.save();

      const x = 24 + index * charSpacing + (Math.random() * 6 - 3);
      const y = height / 2 + (Math.random() * 10 - 5);
      const angle = (Math.random() * 36 - 18) * (Math.PI / 180); // -18 to +18 deg
      const fontSize = Math.floor(Math.random() * 8 + 48); // 48-56px on 2x canvas
      const font = fonts[Math.floor(Math.random() * fonts.length)];

      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = `bold ${fontSize}px ${font}`;
      ctx.fillStyle = charColors[Math.floor(Math.random() * charColors.length)];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Subtle shadow for 3D distortion effect
      ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      ctx.fillText(char, 0, 0);
      ctx.restore();
    });

    // 2 subtle foreground wavy lines crossing the text
    for (let i = 0; i < 2; i++) {
      ctx.strokeStyle = "rgba(139, 0, 0, 0.35)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, height * (0.35 + i * 0.3));
      ctx.bezierCurveTo(
        width * 0.3,
        height * 0.2,
        width * 0.7,
        height * 0.8,
        width,
        height * (0.45 + i * 0.25)
      );
      ctx.stroke();
    }
  }, [code]);

  // Handle Refresh Click
  const handleRefresh = useCallback(() => {
    setIsSpinning(true);
    if (onRefresh) onRefresh();
    setTimeout(() => setIsSpinning(false), 500);
  }, [onRefresh]);

  // Audio accessibility readout
  const handleSpeak = useCallback(() => {
    if (!window.speechSynthesis || !code) return;

    window.speechSynthesis.cancel();
    // Read letters slowly with space
    const textToSpeak = `Security code: ${code.split("").join(", ")}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.85;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [code]);

  const isMatched =
    Boolean(code) &&
    Boolean(userInput) &&
    userInput.trim().toUpperCase() === code.toUpperCase();

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Canvas Display Card */}
        <div className="relative inline-flex items-center border border-gray-300 rounded-lg p-1 bg-white shadow-inner select-none">
          <canvas
            ref={canvasRef}
            className="rounded"
            style={{ width: "190px", height: "48px" }}
            aria-label="CAPTCHA Image"
            role="img"
          />

          {/* Action buttons (Refresh & Audio) */}
          <div className="flex flex-col gap-1 ml-2 border-l border-gray-200 pl-2">
            <button
              type="button"
              onClick={handleRefresh}
              title="Get a new verification code"
              aria-label="Get a new verification code"
              className="p-1.5 text-gray-500 hover:text-[#8b0000] hover:bg-gray-100 rounded-md transition-colors focus:outline-none focus:ring-1 focus:ring-[#8b0000]"
            >
              <FaSyncAlt
                className={`w-3.5 h-3.5 ${isSpinning ? "animate-spin" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={handleSpeak}
              title="Listen to verification code"
              aria-label="Listen to verification code"
              className={`p-1.5 rounded-md transition-colors focus:outline-none focus:ring-1 focus:ring-[#8b0000] ${
                isSpeaking
                  ? "text-[#8b0000] bg-red-50"
                  : "text-gray-500 hover:text-[#8b0000] hover:bg-gray-100"
              }`}
            >
              <FaVolumeUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Input Field */}
        <div className="flex-1 max-w-xs">
          <div className="relative">
            <input
              id={id}
              type="text"
              name="captcha"
              autoComplete="off"
              maxLength={6}
              value={userInput}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Enter 6 characters"
              className={`w-full border rounded-md p-2.5 font-mono text-base tracking-wider uppercase transition-colors focus:outline-none focus:ring-2 ${
                error
                  ? "border-red-400 bg-red-50 text-red-900 focus:ring-red-400 focus:border-red-400"
                  : isMatched
                  ? "border-emerald-400 bg-emerald-50/40 text-emerald-900 focus:ring-emerald-400 focus:border-emerald-400"
                  : "border-gray-300 focus:ring-[#8b0000] focus:border-[#8b0000]"
              }`}
              required
            />
            {isMatched && (
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600"
                title="Verified"
              >
                <FaCheckCircle className="w-5 h-5" />
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Helper text & validation status */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-500">
          Letters and numbers are case-insensitive.
        </p>
        {isMatched && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <FaCheckCircle className="w-3 h-3 text-emerald-600" />
            Verification Code Verified
          </span>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-xs text-red-600 font-medium mt-1.5 flex items-center gap-1">
          <span className="inline-block w-1 h-1 rounded-full bg-red-600"></span>
          {error}
        </p>
      )}
    </div>
  );
};

export default Captcha;
