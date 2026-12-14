
"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";

type DirectoryHandle = {
  name: string;
};

type DirectoryPickerWindow = Window & {
  showDirectoryPicker?: (options?: {
    mode?: "read" | "readwrite";
  }) => Promise<DirectoryHandle>;
};

const waveform = [
  18, 28, 42, 25, 55, 36, 68, 42, 30, 50, 75, 45, 25, 60, 38, 80, 48, 30, 55,
  70, 35, 22, 50, 65, 40, 75, 32, 55, 42, 68, 28, 48, 75, 38, 58, 30, 65, 45,
  80, 35, 55, 25, 48, 70, 40, 60, 32, 52,
];

const transcriptSegments = [
  {
    time: "00:00",
    text: "در این بخش، متن استخراج شده از فایل صوتی یا ویدیویی نمایش داده می‌شود. سیستم تشخیص گفتار با استفاده از مدل انتخاب شده، محتوای صوتی را پردازش کرده و آن را به متن قابل ویرایش تبدیل می‌کند.",
  },
  {
    time: "02:15",
    text: "در طول فرایند تبدیل، جملات به ترتیب زمانی مرتب می‌شوند و زمان شروع هر بخش در کنار متن نمایش داده می‌شود. همچنین در صورت فعال بودن قابلیت تشخیص گویندگان، صدای افراد مختلف از یکدیگر تفکیک خواهد شد.",
  },
  {
    time: "05:30",
    text: "استفاده از نشانه‌گذاری خودکار باعث می‌شود متن نهایی خوانایی بیشتری داشته باشد و علائم نگارشی در محل مناسب قرار بگیرند. این قابلیت برای فایل‌های طولانی، جلسات، مصاحبه‌ها و محتوای آموزشی بسیار کاربردی است.",
  },
  {
    time: "07:10",
    text: "در نهایت، خروجی را می‌توانید در قالب‌های مختلف دریافت کنید یا متن استخراج‌شده را مستقیماً استفاده کنید.",
  },
];

function Page() {
  const fileInput = useRef<HTMLInputElement>(null);

  const outputScrollTimeout =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const outputDirectoryRef = useRef<DirectoryHandle | null>(null);

  const [fileName, setFileName] = useState("meeting-recording.mp4");
  const [fileSize, setFileSize] = useState("12.8 MB");
  const [fileType, setFileType] = useState("MP4");
  const [selectedFile, setSelectedFile] = useState(true);

  const [loading, setLoading] = useState(false);
  const [showOutputScrollbar, setShowOutputScrollbar] = useState(false);

  const [outputFolder, setOutputFolder] = useState("");
  const [folderError, setFolderError] = useState("");

  const progress = loading ? 68 : 0;

  const progressText = loading
    ? "در حال آماده‌سازی پردازش..."
    : "آماده برای پردازش فایل";

  // Choose File
  const chooseFile = () => {
    fileInput.current?.click();
  };

  // Handle File
  const handleFile = (file?: File) => {
    if (!file) return;

    setFileName(file.name);
    setFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    setFileType(file.name.split(".").pop()?.toUpperCase() || "FILE");
    setSelectedFile(true);
  };

  // Remove File
  const removeFile = () => {
    setSelectedFile(false);
    setFileName("");
    setFileSize("");

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  };

  // Choose Output Folder
  const chooseOutputFolder = async () => {
    const pickerWindow = window as DirectoryPickerWindow;

    if (!pickerWindow.showDirectoryPicker) {
      setFolderError(
        "مرورگر شما از انتخاب مستقیم پوشه پشتیبانی نمی‌کند."
      );
      return;
    }

    try {
      const directory = await pickerWindow.showDirectoryPicker({
        mode: "readwrite",
      });

      outputDirectoryRef.current = directory;

      setOutputFolder(directory.name);
      setFolderError("");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      setFolderError("انتخاب پوشه انجام نشد. دوباره تلاش کنید.");
    }
  };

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

  // Cleanup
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

        {/* Blue */}
        <div className="
          gradient-blob gradient-blue
          absolute top-[8%] left-[10%]
          w-80 h-80
          rounded-full
          bg-blue-400/35
          blur-[110px]
        " />

        {/* Slate */}
        <div className="
          gradient-blob gradient-purple
          absolute top-[15%] right-[10%]
          w-96 h-96
          rounded-full
          bg-slate-500/25
          blur-[120px]
        " />

        {/* Gray */}
        <div className="
          gradient-blob gradient-cyan
          absolute bottom-[10%] left-[15%]
          w-96 h-96
          rounded-full
          bg-slate-400/90
          blur-[120px]
        " />

        {/* Pink */}
        <div className="
          gradient-blob gradient-pink
          absolute bottom-[5%] right-[15%]
          w-80 h-80
          rounded-full
          bg-pink-900/10
          blur-[110px]
        " />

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
                ساخت زیرنویس برای ویدیو
              </h1>

              <p className="text-xs sm:text-sm text-gray-500 mt-1 pt-3">
                ویدیوی خود را بارگذاری کنید و زیرنویس آن را استخراج کنید.
                خروجی را در قالب‌ SRT دریافت کنید.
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
            <div className="
              rounded-2xl
              bg-white/45
              border border-white/80
              p-4 sm:p-5
            ">

              {/* File Info */}
              <div className="
                flex flex-col
                sm:flex-row sm:items-center
                justify-between
                gap-4
              ">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="
                    w-12 h-12 shrink-0
                    flex items-center justify-center
                    rounded-2xl
                  ">
                    <Image
                      src="/icons/voice-cricle.svg"
                      alt="Audio File"
                      width={40}
                      height={40}
                      draggable={false}
                      className="
                        w-10 h-10
                        filter-[invert(34%)_sepia(98%)_saturate(1800%)_hue-rotate(205deg)_brightness(95%)_contrast(100%)]
                      "
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="
                      font-semibold text-sm
                      text-gray-800 truncate
                    ">
                      {fileName}
                    </p>

                    <div className="
                      flex flex-wrap items-center
                      gap-2 mt-1
                      text-xs text-gray-500
                    ">
                      <span>{fileType}</span>
                      <span>•</span>
                      <span>{fileSize}</span>
                      <span>•</span>
                      <span>08:42 دقیقه</span>
                    </div>
                  </div>
                </div>

                {/* File Actions */}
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
                      className="
                        w-5 h-5
                        filter-[invert(35%)_sepia(91%)_saturate(1800%)_hue-rotate(340deg)_brightness(95%)_contrast(100%)]
                      "
                    />
                  </button>
                </div>
              </div>

              {/* Waveform */}
              <div className="
                mt-6
                flex items-center gap-1
                h-16
                overflow-hidden
              ">
                {waveform.map((height, index) => (
                  <div
                    key={index}
                    className="flex-1 rounded-full bg-blue-400/70"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>

              <div className="
                flex flex-row-reverse
                justify-between
                text-[10px] text-gray-400
                mt-2
              ">
                <span>00:00</span>
                <span>08:42</span>
              </div>
            </div>
          ) : (
            <button
              onClick={chooseFile}
              className="
                w-full min-h-52
                flex flex-col
                items-center justify-center
                gap-3
                rounded-2xl
                border-2 border-dashed border-blue-300/70
                bg-white/25
                hover:bg-white/50
                transition-all duration-300
                cursor-pointer
              "
            >
              <div className="
                w-14 h-14
                rounded-2xl
                bg-blue-500/10
                flex items-center justify-center
              ">
                <Image
                  src="/icons/frame.svg"
                  alt="Upload"
                  width={24}
                  height={24}
                  draggable={false}
                  className="
                    w-6 h-6
                    filter-[invert(34%)_sepia(98%)_saturate(1800%)_hue-rotate(205deg)_brightness(95%)_contrast(100%)]
                  "
                />
              </div>

              <p className="font-semibold text-gray-700 text-sm">
                فایل خود را اینجا رها کنید
              </p>

              <p className="text-xs text-gray-500">
                یا برای انتخاب فایل کلیک کنید
              </p>

              <span className="text-[10px] text-gray-400">
                MP4, M4A, WEBM
              </span>
            </button>
          )}
        </section>

        {/* Output Folder */}
        <section
          className="
            w-full
            p-4 sm:p-5
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.05)]
          "
        >
          <div className="
            flex flex-col
            sm:flex-row
            sm:items-center
            justify-between
            gap-4
          ">

            {/* Folder Info */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="
                w-11 h-11 shrink-0
                flex items-center justify-center
                rounded-2xl
                bg-white/50
                backdrop-blur-xl
                border border-white/70
                shadow-[0_4px_16px_rgba(0,0,0,0.04)]
              ">

              <Image
                src="/icons/folder-2.svg"
                alt="پوشه خروجی"
                width={24}
                height={24}
                draggable={false}
                className="w-5 h-5 select-none pointer-events-none"
                style={{
                  filter: "brightness(0) saturate(100%) invert(48%) sepia(85%) saturate(1100%) hue-rotate(8deg) brightness(88%) contrast(95%)",
                }}
              />
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-bold text-gray-800">
                  محل ذخیره خروجی
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  پوشه موردنظر برای ذخیره فایل‌های خروجی را انتخاب کنید.
                </p>
              </div>
            </div>

            {/* Folder Selection */}
            <div className="
              flex items-center gap-2
              min-w-0
            ">
              <div
                className="
                  min-w-0 flex-1
                  px-3 py-2.5
                  rounded-xl
                  bg-white/45
                  border border-white/70
                  text-xs text-gray-600
                  truncate
                "
                dir="ltr"
              >
                {outputFolder || "No folder selected"}
              </div>

              <button
                onClick={chooseOutputFolder}
                className="
                  shrink-0
                  px-4 py-2.5
                  rounded-xl
                  bg-white/70
                  border border-white/80
                  text-xs font-semibold
                  text-gray-700
                  hover:bg-white
                  transition
                  cursor-pointer
                "
              >
                انتخاب پوشه
              </button>
            </div>
          </div>

          {folderError && (
            <p className="text-xs text-red-500 mt-3">
              {folderError}
            </p>
          )}

          {outputFolder && !folderError && (
            <p className="text-[10px] text-green-600 mt-3">
              پوشه خروجی انتخاب شد.
            </p>
          )}
        </section>

        {/* Convert Button */}
        <section className="
          flex flex-col
          items-center
          gap-4
        ">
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
                <span className="
                  w-4 h-4
                  rounded-full
                  border-2 border-white/40
                  border-t-white
                  animate-spin
                " />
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
                ساخت زیرنویس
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
                {progressText}
              </p>
            </div>

            <span className="text-sm font-bold text-blue-600 tabular-nums">
              {progress}%
            </span>
          </div>

          <div className="
            w-full h-2.5
            rounded-full
            bg-gray-200/80
            overflow-hidden
          ">
            <div
              className="
                h-full
                rounded-full
                bg-linear-to-r from-blue-500 to-blue-600
                transition-all duration-500
              "
              style={{ width: `${progress}%` }}
            />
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
            <h2 className="font-bold text-gray-800">
              متن استخراج‌شده
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              نتیجه تبدیل فایل صوتی به متن
            </p>
          </div>

          {/* Output Text */}
          <div className="p-4 sm:p-6">
            <div
              dir="rtl"
              onScroll={handleOutputScroll}
              style={{
                scrollbarWidth: "thin",
                scrollbarColor: showOutputScrollbar
                  ? "rgba(100,116,139,0.6) transparent"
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
              {transcriptSegments.map((segment, index) => (
                <div
                  key={index}
                  className="flex gap-3 sm:gap-5"
                >
                  {/* Timestamp */}
                  <span className="
                    shrink-0
                    text-[10px]
                    text-blue-600
                    bg-blue-50
                    rounded-lg
                    px-2 py-1
                    h-fit
                  ">
                    {segment.time}
                  </span>

                  {/* Text */}
                  <div className="min-w-0">
                    <p className="text-sm leading-8 text-gray-700">
                      {segment.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

export default Page;
