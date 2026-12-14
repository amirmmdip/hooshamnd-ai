
"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";

const sampleText = `در این بخش، متن استخراج شده از فایل صوتی یا ویدیویی نمایش داده می‌شود. سیستم تشخیص گفتار با استفاده از مدل انتخاب شده، محتوای صوتی را پردازش کرده و آن را به متن قابل ویرایش تبدیل می‌کند.

در طول فرایند تبدیل، جملات به ترتیب زمانی مرتب می‌شوند و زمان شروع هر بخش در کنار متن نمایش داده می‌شود. همچنین در صورت فعال بودن قابلیت تشخیص گویندگان، صدای افراد مختلف از یکدیگر تفکیک خواهد شد.

استفاده از نشانه‌گذاری خودکار باعث می‌شود متن نهایی خوانایی بیشتری داشته باشد و علائم نگارشی در محل مناسب قرار بگیرند. این قابلیت برای فایل‌های طولانی، جلسات، مصاحبه‌ها و محتوای آموزشی بسیار کاربردی است.

در نهایت، خروجی را می‌توانید در قالب‌های مختلف دریافت کنید یا متن استخراج‌شده را مستقیماً کپی کنید.
`;

const waveform = [
  18, 28, 42, 25, 55, 36, 68, 42, 30, 50, 75, 45, 25, 60, 38, 80, 48, 30, 55,
  70, 35, 22, 50, 65, 40, 75, 32, 55, 42, 68, 28, 48, 75, 38, 58, 30, 65, 45,
  80, 35, 55, 25, 48, 70, 40, 60, 32, 52,
];

function Page() {
  const fileInput = useRef<HTMLInputElement>(null);

  const outputScrollTimeout =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const [fileName, setFileName] = useState("meeting-recording.mp3");
  const [fileSize, setFileSize] = useState("12.8 MB");
  const [fileType, setFileType] = useState("MP3");
  const [selectedFile, setSelectedFile] = useState(true);

  const [language, setLanguage] = useState("فارسی");
  const [model, setModel] = useState("Vosk");

  const [speakers, setSpeakers] = useState(true);
  const [timestamps, setTimestamps] = useState(true);
  const [punctuation, setPunctuation] = useState(true);

  const [loading, setLoading] = useState(false);

  const [showOutputScrollbar, setShowOutputScrollbar] = useState(false);

  // File Functions
  const chooseFile = () => {
    fileInput.current?.click();
  };

  const handleFile = (file?: File) => {
    if (!file) return;

    setFileName(file.name);
    setFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    setFileType(file.name.split(".").pop()?.toUpperCase() || "FILE");
    setSelectedFile(true);
  };

  const removeFile = () => {
    setSelectedFile(false);
    setFileName("");
    setFileSize("");

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  };

  // Copy Text
  const copyText = async () => {
    await navigator.clipboard.writeText(sampleText);
  };

  // Download Text
  const downloadText = (extension: string) => {
    const blob = new Blob([sampleText], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `transcription.${extension}`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // Toggle Style
  const toggleClass = (active: boolean) =>
    `relative w-11 h-6 shrink-0 rounded-full transition-all duration-300 ${
      active ? "bg-blue-500" : "bg-gray-300"
    }`;

  // Output Scrollbar Auto Hide
  const handleOutputScroll = () => {
    setShowOutputScrollbar(true);

    if (outputScrollTimeout.current) {
      clearTimeout(outputScrollTimeout.current);
    }

    outputScrollTimeout.current = setTimeout(() => {
      setShowOutputScrollbar(false);
      outputScrollTimeout.current = null;
    }, 2000);
  };

  // Cleanup Timeout
  useEffect(() => {
    return () => {
      if (outputScrollTimeout.current) {
        clearTimeout(outputScrollTimeout.current);
      }
    };
  }, []);

  return (
    <main
      className="
        relative isolate min-h-screen w-full
        overflow-hidden
        bg-[#e5e7eb]

        p-4 sm:p-6

        lg:pr-57
        lg:pt-8
        lg:pb-8
        lg:pl-6

        xl:pr-61
        xl:pl-8
      "
    >
      {/* Gradient Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">

        <div className="gradient-blob gradient-blue absolute top-[8%] left-[10%] w-80 h-80 rounded-full bg-blue-400/35 blur-[110px]" />

        <div className="gradient-blob gradient-purple absolute top-[15%] right-[10%] w-96 h-96 rounded-full bg-slate-500/25 blur-[120px]" />

        <div className="gradient-blob gradient-cyan absolute bottom-[10%] left-[15%] w-96 h-96 rounded-full bg-slate-400/90 blur-[120px]" />

        <div className="gradient-blob gradient-pink absolute bottom-[5%] right-[15%] w-80 h-80 rounded-full bg-pink-900/10 blur-[110px]" />

      </div>

      {/* Main Content */}
      <div
        className="
          relative z-10
          w-full max-w-6xl
          mx-auto
          flex flex-col
          gap-7
        "
      >
        {/* Header */}
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
                تبدیل صوت و ویدیو به متن
              </h1>

              <p className="text-xs sm:text-sm text-gray-500 mt-1 pt-3">
                فایل خود را بارگذاری کنید و متن آن را با هوش مصنوعی استخراج
                کنید.
              </p>
            </div>
          </div>
        </header>

        {/* Upload Card */}
        <section
          className="
            w-full p-4 sm:p-6
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.06)]
          "
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files[0]);
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-gray-800">
                فایل ورودی
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                فایل صوتی یا ویدیویی خود را انتخاب کنید.
              </p>
            </div>
          </div>

          <input
            ref={fileInput}
            type="file"
            accept="audio/*,video/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          {selectedFile ? (
            <div className="rounded-2xl bg-white/45 border border-white/80 p-4 sm:p-5">

              {/* File Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 shrink-0 flex items-center justify-center rounded-2xl text-blue-600 text-2xl">
                    <Image
                      src="/icons/voice-cricle.svg"
                      alt="Audio File"
                      width={40}
                      height={40}
                      draggable={false}
                      className="w-10 h-10 filter-[invert(34%)_sepia(98%)_saturate(1800%)_hue-rotate(205deg)_brightness(95%)_contrast(100%)]"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-800 truncate">
                      {fileName}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-500">
                      <span>{fileType}</span>
                      <span>•</span>
                      <span>{fileSize}</span>
                      <span>•</span>
                      <span>08:42 دقیقه</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={chooseFile}
                    className="
                      px-4 py-2
                      rounded-xl
                      text-xs font-medium
                      bg-white/70
                      border border-white/80
                      hover:bg-white
                      transition
                      cursor-pointer
                    "
                  >
                    تغییر فایل
                  </button>

                  <button
                    onClick={removeFile}
                    className="
                      w-9 h-9
                      rounded-xl
                      bg-red-100/60
                      hover:bg-red-100
                      flex items-center justify-center
                      transition
                      cursor-pointer
                    "
                    title="حذف فایل"
                  >
                    <Image
                      src="/icons/trash.svg"
                      alt="حذف فایل"
                      draggable={false}
                      width={24}
                      height={24}
                      className="w-5 h-5 filter-[invert(35%)_sepia(91%)_saturate(1800%)_hue-rotate(340deg)_brightness(95%)_contrast(100%)]"
                    />
                  </button>
                </div>
              </div>

              {/* Waveform */}
              <div className="mt-6 flex items-center gap-1 h-16 overflow-hidden">
                {waveform.map((height, index) => (
                  <div
                    key={index}
                    className="flex-1 rounded-full bg-blue-400/70"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>

              <div className="flex flex-row-reverse justify-between text-[10px] text-gray-400 mt-2">
                <span>00:00</span>
                <span>08:42</span>
              </div>
            </div>
          ) : (
            <button
              onClick={chooseFile}
              className="
                w-full min-h-52
                flex flex-col items-center justify-center gap-3
                rounded-2xl
                border-2 border-dashed border-blue-300/70
                bg-white/25
                hover:bg-white/50
                transition-all duration-300
                cursor-pointer
              "
            >
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-2xl text-blue-600">
                <Image
                  src="/icons/frame.svg"
                  alt="Upload"
                  width={24}
                  height={24}
                  draggable={false}
                  className="w-6 h-6 filter-[invert(34%)_sepia(98%)_saturate(1800%)_hue-rotate(205deg)_brightness(95%)_contrast(100%)]"
                />
              </div>

              <p className="font-semibold text-gray-700 text-sm">
                فایل خود را اینجا رها کنید
              </p>

              <p className="text-xs text-gray-500">
                یا برای انتخاب فایل کلیک کنید
              </p>

              <span className="text-[10px] text-gray-400">
                MP3, WAV, MP4, M4A, WEBM
              </span>
            </button>
          )}
        </section>

        {/* Conversion Settings */}
        <section
          className="
            w-full p-4 sm:p-5
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.05)]
          "
        >
          <h2 className="font-bold text-gray-800 text-sm mb-5">
            تنظیمات تبدیل
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">

            {/* Language */}
            <div className="flex flex-col gap-2">
              <label className="text-xs text-gray-600 font-semibold">
                زبان تشخیص
              </label>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="
                  w-full min-w-0
                  rounded-xl
                  bg-white/60
                  border border-white/80
                  px-3 py-3
                  text-sm text-gray-700
                  outline-none
                  focus:border-blue-300
                  cursor-pointer
                "
              >
                <option>فارسی</option>
                <option>English</option>
              </select>
            </div>

            {/* Model */}
            <div className="flex flex-col gap-2">
              <label className="text-xs text-gray-600 font-semibold">
                مدل تشخیص
              </label>

              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="
                  w-full min-w-0
                  rounded-xl
                  bg-white/60
                  border border-white/80
                  px-3 py-3
                  text-sm text-gray-700
                  outline-none
                  focus:border-blue-300
                  cursor-pointer
                "
              >
                <option>Vosk</option>
                <option>Whisper</option>
                <option>Offline Model</option>
              </select>
            </div>

            {/* Speaker Diarization */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/40 border border-white/70 px-3 py-3">
              <div>
                <p className="text-xs font-semibold text-gray-700">
                  تشخیص گویندگان
                </p>

                <p className="text-[10px] text-gray-400 mt-1">
                  Speaker Diarization
                </p>
              </div>

              <button
                onClick={() => setSpeakers(!speakers)}
                className={toggleClass(speakers)}
                aria-label="تشخیص گویندگان"
                aria-pressed={speakers}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    speakers ? "right-1" : "right-6"
                  }`}
                />
              </button>
            </div>

            {/* Timestamp */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/40 border border-white/70 px-3 py-3">
              <div>
                <p className="text-xs font-semibold text-gray-700">
                  زمان‌بندی متن
                </p>

                <p className="text-[10px] text-gray-400 mt-1">
                  Timestamp
                </p>
              </div>

              <button
                onClick={() => setTimestamps(!timestamps)}
                className={toggleClass(timestamps)}
                aria-label="زمان‌بندی متن"
                aria-pressed={timestamps}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    timestamps ? "right-1" : "right-6"
                  }`}
                />
              </button>
            </div>

            {/* Auto Punctuation */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/40 border border-white/70 px-3 py-3">
              <div>
                <p className="text-xs font-semibold text-gray-700">
                  نشانه‌گذاری خودکار
                </p>

                <p className="text-[10px] text-gray-400 mt-1">
                  Auto Punctuation
                </p>
              </div>

              <button
                onClick={() => setPunctuation(!punctuation)}
                className={toggleClass(punctuation)}
                aria-label="نشانه‌گذاری خودکار"
                aria-pressed={punctuation}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    punctuation ? "right-1" : "right-6"
                  }`}
                />
              </button>
            </div>

          </div>
        </section>

        {/* Convert Button */}
        <section className="flex flex-col items-center gap-4">
          <button
            disabled={!selectedFile || loading}
            onClick={() => setLoading(true)}
            className="
              min-w-48
              px-8 py-3.5
              rounded-2xl
              flex items-center justify-center gap-3
              bg-blue-600 text-white
              font-semibold text-sm
              shadow-[0_8px_24px_rgba(37,99,235,0.25)]
              hover:bg-blue-700
              hover:shadow-[0_10px_30px_rgba(37,99,235,0.35)]
              disabled:bg-gray-400
              disabled:shadow-none
              transition-all duration-300
              cursor-pointer
              disabled:cursor-not-allowed
            "
          >
            {loading ? (
              <>
                <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                در حال پردازش...
              </>
            ) : (
              <>
                <Image
                  src="/icons/play.svg"
                  alt="ساخت زیرنویس"
                  width={24}
                  height={24}
                  draggable={false}
                  className="w-5 h-5 brightness-0 invert"
                />
                شروع تبدیل
              </>
            )}
          </button>

          <p className="text-[10px] text-gray-400">
            تبدیل فایل به صورت خودکار انجام می‌شود.
          </p>
        </section>

        {/* Progress */}
        <section
          className="
            w-full p-4 sm:p-5
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.05)]
          "
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-gray-700">
                وضعیت پردازش
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                {loading
                  ? "در حال آماده‌سازی پردازش..."
                  : "پردازش نمونه تکمیل شده است"}
              </p>
            </div>

            <span className="text-sm font-bold text-blue-600 tabular-nums">
              68%
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-gray-200/80 overflow-hidden">
            <div className="w-[68%] h-full rounded-full bg-linear-to-r from-blue-500 to-blue-500 transition-all duration-500" />
          </div>
        </section>

        {/* Output */}
        <section
          className="
            w-full
            rounded-3xl
            bg-white/45 backdrop-blur-xl
            border border-white/80
            shadow-[0_8px_32px_rgba(0,0,0,0.06)]
            overflow-hidden
          "
        >
          {/* Output Header */}
          <div className="p-4 sm:p-5 border-b border-white/70">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-gray-800">
                  متن استخراج‌شده
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  نتیجه تبدیل فایل صوتی به متن
                </p>
              </div>

              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={copyText}
                  className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs hover:bg-blue-700 transition cursor-pointer"
                >
                  کپی متن
                </button>

                <button
                  onClick={() => downloadText("txt")}
                  className="px-3 py-2 rounded-xl bg-white/70 border border-white/80 text-xs text-gray-700 hover:bg-white transition cursor-pointer"
                >
                  TXT
                </button>

                <button
                  onClick={() => downloadText("doc")}
                  className="px-3 py-2 rounded-xl bg-white/70 border border-white/80 text-xs text-gray-700 hover:bg-white transition cursor-pointer"
                >
                  Word
                </button>

                <button
                  onClick={() => downloadText("srt")}
                  className="px-3 py-2 rounded-xl bg-white/70 border border-white/80 text-xs text-gray-700 hover:bg-white transition cursor-pointer"
                >
                  SRT
                </button>

                <button
                  onClick={() => downloadText("txt")}
                  className="px-3 py-2 rounded-xl bg-white/70 border border-white/80 text-xs text-gray-700 hover:bg-white transition cursor-pointer"
                >
                  متن ساده
                </button>
              </div>
            </div>
          </div>

          {/* Output Stats */}
          <div className="grid grid-cols-3 gap-2 p-4 sm:px-5 border-b border-white/70">
            <div className="rounded-xl bg-white/40 p-3">
              <p className="text-[10px] text-gray-400">
                تعداد کلمات
              </p>

              <p className="text-sm font-bold text-gray-700 mt-1">
                ۲۸۴ کلمه
              </p>
            </div>

            <div className="rounded-xl bg-white/40 p-3">
              <p className="text-[10px] text-gray-400">
                مدت فایل
              </p>

              <p className="text-sm font-bold text-gray-700 mt-1">
                ۰۸:۴۲
              </p>
            </div>

            <div className="rounded-xl bg-white/40 p-3">
              <p className="text-[10px] text-gray-400">
                اطمینان تشخیص
              </p>

              <p className="text-sm font-bold text-green-600 mt-1">
                ۹۶٪
              </p>
            </div>
          </div>

          {/* Output Text */}
          <div className="p-4 sm:p-6">
            <div
              dir="rtl"
              onScroll={handleOutputScroll}
              style={{
                scrollbarWidth: "thin",
                scrollbarColor: showOutputScrollbar
                  ? "rgba(100, 116, 139, 0.6) transparent"
                  : "transparent transparent",
              }}
              className={`
                max-h-105
                overflow-y-auto
                overflow-x-hidden
                overscroll-contain
                pl-2
                space-y-5

                [&::-webkit-scrollbar]:w-1.5
                [&::-webkit-scrollbar-track]:bg-transparent
                [&::-webkit-scrollbar-thumb]:rounded-full
                [&::-webkit-scrollbar-thumb]:transition-colors
                [&::-webkit-scrollbar-thumb]:duration-300

                ${
                  showOutputScrollbar
                    ? "[&::-webkit-scrollbar-thumb]:bg-slate-400/60"
                    : "[&::-webkit-scrollbar-thumb]:bg-transparent"
                }
              `}
            >
              {/* Text 1 */}
              <div className="flex gap-3 sm:gap-5">
                {timestamps && (
                  <span className="shrink-0 text-[10px] text-blue-600 bg-blue-50 rounded-lg px-2 py-1 h-fit">
                    00:00
                  </span>
                )}

                <div className="min-w-0">
                  {speakers && (
                    <span className="inline-block text-[10px] text-purple-600 bg-purple-50 rounded-lg px-2 py-1 mb-2">
                      گوینده ۱
                    </span>
                  )}

                  <p className="text-sm leading-8 text-gray-700">
                    در این بخش، متن استخراج شده از فایل صوتی یا ویدیویی نمایش
                    داده می‌شود. سیستم تشخیص گفتار با استفاده از مدل انتخاب شده،
                    محتوای صوتی را پردازش کرده و آن را به متن قابل ویرایش تبدیل
                    می‌کند.
                  </p>
                </div>
              </div>

              {/* Text 2 */}
              <div className="flex gap-3 sm:gap-5">
                {timestamps && (
                  <span className="shrink-0 text-[10px] text-blue-600 bg-blue-50 rounded-lg px-2 py-1 h-fit">
                    02:15
                  </span>
                )}

                <div className="min-w-0">
                  {speakers && (
                    <span className="inline-block text-[10px] text-green-600 bg-green-50 rounded-lg px-2 py-1 mb-2">
                      گوینده ۲
                    </span>
                  )}

                  <p className="text-sm leading-8 text-gray-700">
                    در طول فرایند تبدیل، جملات به ترتیب زمانی مرتب می‌شوند و
                    زمان شروع هر بخش در کنار متن نمایش داده می‌شود. همچنین در
                    صورت فعال بودن قابلیت تشخیص گویندگان، صدای افراد مختلف از
                    یکدیگر تفکیک خواهد شد.
                  </p>
                </div>
              </div>

              {/* Text 3 */}
              <div className="flex gap-3 sm:gap-5">
                {timestamps && (
                  <span className="shrink-0 text-[10px] text-blue-600 bg-blue-50 rounded-lg px-2 py-1 h-fit">
                    05:30
                  </span>
                )}

                <div className="min-w-0">
                  {speakers && (
                    <span className="inline-block text-[10px] text-purple-600 bg-purple-50 rounded-lg px-2 py-1 mb-2">
                      گوینده ۱
                    </span>
                  )}

                  <p className="text-sm leading-8 text-gray-700">
                    استفاده از نشانه‌گذاری خودکار باعث می‌شود متن نهایی خوانایی
                    بیشتری داشته باشد و علائم نگارشی در محل مناسب قرار بگیرند.
                    این قابلیت برای فایل‌های طولانی، جلسات، مصاحبه‌ها و محتوای
                    آموزشی بسیار کاربردی است.
                  </p>
                </div>
              </div>

              {/* Text 4 */}
              <div className="flex gap-3 sm:gap-5">
                {timestamps && (
                  <span className="shrink-0 text-[10px] text-blue-600 bg-blue-50 rounded-lg px-2 py-1 h-fit">
                    07:10
                  </span>
                )}

                <div className="min-w-0">
                  {speakers && (
                    <span className="inline-block text-[10px] text-green-600 bg-green-50 rounded-lg px-2 py-1 mb-2">
                      گوینده ۲
                    </span>
                  )}

                  <p className="text-sm leading-8 text-gray-700">
                    در نهایت، خروجی را می‌توانید در قالب‌های مختلف دریافت کنید
                    یا متن استخراج‌شده را مستقیماً کپی کنید.
                    تست<br />
                    تست<br />
                    تست<br />
                    تست<br />
                    تست<br />
                    تست<br />
                  </p>
                </div>
              </div>

            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Page;
