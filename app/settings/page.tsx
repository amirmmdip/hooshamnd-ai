"use client";

import React, { useState } from "react";
import Image from "next/image";

type IconName =
  | "folder"
  | "check"
  | "settings"
  | "cpu"
  | "file"
  | "mic"
  | "python"
  | "app"
  | "database"
  | "language"

type PathFieldProps = {
  title: string;
  subtitle: string;
  value: string;
  icon: IconName;
};

type InfoItemProps = {
  title: string;
  value: string;
  icon: IconName;
};

const iconSources: Record<IconName, string> = {
  folder: "/icons/folder-2.svg",
  check: "/icons/refresh-2.svg",
  settings: "/icons/setting-2.svg",
  cpu: "/icons/cpu.svg",
  file: "/icons/folder-2.svg",
  mic: "/icons/microphone-2.svg",
  python: "/icons/code.svg",
  app: "/icons/simcard.svg",
  database: "/icons/driver-2.svg",
  language: "/icons/language-square.svg",
};

function Icon({
  name,
  className = "w-5 h-5",
  light = false,
}: {
  name: IconName;
  className?: string;
  light?: boolean;
}) {
  return (
    <Image
      src={iconSources[name]}
      alt={name}
      width={24}
      height={24}
      draggable={false}
      className={`${className} shrink-0 object-contain ${
        light ? "brightness-0 invert" : ""
      }`}
    />
  );
}

/* Reusable Path Field */
function PathField({
  title,
  subtitle,
  value,
  icon,
}: PathFieldProps) {
  const [path, setPath] = useState(value);

  return (
    <div
      className="
        flex flex-col
        lg:flex-row
        lg:items-center
        gap-2.5 lg:gap-5
        p-3
        rounded-2xl
        bg-white/35
        border border-white/70
        backdrop-blur-lg
        hover:bg-white/50
        transition-all duration-300
      "
    >
      {/* Label */}
      <div className="flex items-center gap-3 lg:w-48 shrink-0">
        <div
          className="
            w-9 h-9
            shrink-0
            flex items-center justify-center
            rounded-xl
            bg-white/65
            backdrop-blur-md
            border border-white/80
            shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_3px_10px_rgba(0,0,0,0.04)]
          "
        >
          <Icon name={icon} className="w-4.25 h-4.25" />
        </div>

        <div>
          <h3 className="text-xs font-bold text-gray-800">
            {title}
          </h3>

          <p className="text-[10px] text-gray-400 mt-1">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Input + Browse */}
      <div
        className="
          flex flex-col
          sm:flex-row
          gap-2
          flex-1
          min-w-0
        "
      >
        <input
          dir="ltr"
          type="text"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          className="
            w-full min-w-0
            px-3.5 py-2.5
            rounded-xl
            bg-white/50
            backdrop-blur-md
            border border-white/80
            text-[11px]
            text-gray-600
            text-left
            outline-none
            placeholder:text-gray-400
            shadow-[inset_0_1px_3px_rgba(0,0,0,0.025)]
            focus:bg-white/80
            focus:border-blue-400/60
            focus:ring-2 focus:ring-blue-400/10
            transition-all duration-300
          "
        />

        <button
          type="button"
          className="
            shrink-0
            flex items-center justify-center gap-2
            px-3.5 py-2.5
            rounded-xl
            bg-white/55
            backdrop-blur-md
            border border-white/80
            text-[11px] font-semibold
            text-gray-600
            shadow-[0_2px_8px_rgba(0,0,0,0.025)]
            hover:bg-blue-50/80
            hover:border-blue-200/80
            active:scale-[0.98]
            transition-all duration-300
            cursor-pointer
          "
        >
          <Image
            src="/icons/folder-add.svg"
            alt="Direction"
            width={24}
            height={24}
            draggable={false}
            className="w-4 h-4"
          />
          انتخاب مسیر
        </button>
      </div>
    </div>
  );
}

/* Reusable System Information Item */
function InfoItem({
  title,
  value,
  icon,
}: InfoItemProps) {
  return (
    <div
      className="
        flex items-start gap-3
        py-2.5
        border-b border-white/50
        last:border-0
      "
    >
      <div
        className="
          w-8 h-8
          shrink-0
          flex items-center justify-center
          rounded-xl
          bg-white/55
          backdrop-blur-md
          border border-white/80
          shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)]
        "
      >
        <Icon name={icon} className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-gray-400 mb-1">
          {title}
        </p>

        <p
          dir="ltr"
          className="
            text-[11px]
            font-semibold
            text-gray-700
            text-right
            break-all
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function Page() {
  const [maxWords, setMaxWords] = useState(12);
  const [isChecking, setIsChecking] = useState(false);
  const [checkCompleted, setCheckCompleted] = useState(false);

  const handleEnvironmentCheck = () => {
    if (isChecking) return;

    setIsChecking(true);
    setCheckCompleted(false);

    // Demo loading state only. No real environment check.
    window.setTimeout(() => {
      setIsChecking(false);
      setCheckCompleted(true);
    }, 1500);
  };

  const pathFields: PathFieldProps[] = [
    {
      title: "مسیر مدل فارسی",
      subtitle: "Persian Model",
      value: "C:/Program Files/App/models/vosk-fa",
      icon: "language",
    },
    {
      title: "مسیر مدل انگلیسی",
      subtitle: "English Model",
      value: "C:/Program Files/App/models/vosk-en",
      icon: "language",
    },
    {
      title: "مسیر فایل اجرایی FFmpeg",
      subtitle: "FFmpeg Executable",
      value: "C:/ffmpeg/bin/ffmpeg.exe",
      icon: "file",
    },
    {
      title: "مسیر پوشه خروجی",
      subtitle: "Output Directory",
      value: "C:/Users/User/Documents/Transcriptions",
      icon: "folder",
    },
  ];

  const leftInfo: InfoItemProps[] = [
    {
      title: "نسخه Vosk",
      value: "0.3.45",
      icon: "database",
    },
    {
      title: "مسیر FFmpeg",
      value: "C:/ffmpeg",
      icon: "folder",
    },
    {
      title: "فایل اجرایی وابسته",
      value: "C:/ffmpeg/bin/ffmpeg.exe",
      icon: "file",
    },
    {
      title: "دستگاه ورودی صوتی",
      value: "Default Microphone",
      icon: "mic",
    },
  ];

  const rightInfo: InfoItemProps[] = [
    {
      title: "نسخه برنامه",
      value: "1.0.0",
      icon: "app",
    },
    {
      title: "نسخه Python",
      value: "3.12.4",
      icon: "python",
    },
    {
      title: "پوشه مدل‌های ذخیره‌شده",
      value: "C:/Program Files/App/models",
      icon: "folder",
    },
    {
      title: "وضعیت فایل‌ها و تنظیمات",
      value: "همه موارد آماده هستند",
      icon: "check",
    },
  ];

  return (
    <main
      dir="rtl"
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
        <div
          className="
            gradient-blob gradient-blue
            absolute top-[8%] left-[10%]
            w-80 h-80
            rounded-full
            bg-blue-400/35
            blur-[110px]
          "
        />

        {/* Slate */}
        <div
          className="
            gradient-blob gradient-purple
            absolute top-[15%] right-[10%]
            w-96 h-96
            rounded-full
            bg-slate-500/25
            blur-[120px]
          "
        />

        {/* Gray */}
        <div
          className="
            gradient-blob gradient-cyan
            absolute bottom-[10%] left-[15%]
            w-96 h-96
            rounded-full
            bg-slate-400/90
            blur-[120px]
          "
        />

        {/* Pink */}
        <div
          className="
            gradient-blob gradient-pink
            absolute bottom-[5%] right-[15%]
            w-80 h-80
            rounded-full
            bg-pink-900/10
            blur-[110px]
          "
        />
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
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
                تنظیمات
              </h1>

              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                مدیریت مسیر مدل‌ها و ابزارها و تنظیمات عمومی دستگاه.
              </p>
            </div>
          </div>

          <div
            className="
              hidden sm:flex
              items-center gap-2
              px-3 py-2
              rounded-xl
              bg-white/45
              backdrop-blur-lg
              border border-white/70
              text-[10px] text-gray-500
            "
          >
            <span className="w-2 h-2 rounded-full bg-green-500" />
            نسخه 1.0.0
          </div>
        </header>

        {/* Software Paths */}
        <section
          className="
            w-full
            p-4 sm:p-5
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.06)]
          "
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-800">
                مسیرهای نرم‌افزاری
              </h2>

              <p className="text-[11px] text-gray-500 mt-1">
                مسیر فایل‌ها و ابزارهای موردنیاز برنامه را مدیریت کنید.
              </p>
            </div>

            <div
              className="
                w-9 h-9
                hidden sm:flex
                items-center justify-center
                rounded-xl
                bg-white/60
                backdrop-blur-md
                border border-white/80
                shadow-[0_3px_10px_rgba(0,0,0,0.03)]
              "
            >
              <Icon name="folder" className="w-4.25 h-4.25" />
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {pathFields.map((field) => (
              <PathField
                key={field.title}
                {...field}
              />
            ))}
          </div>
        </section>

        {/* Word Limit */}
        <section
          className="
            w-full
            p-4 sm:p-5
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.06)]
          "
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-sm font-bold text-gray-800">
                حداکثر طول متن Word
              </h2>

              <p className="text-[11px] text-gray-500 mt-1">
                حداکثر تعداد کلمات مجاز در هر متن خروجی را مشخص کنید.
              </p>
            </div>

            <div
              className="
                flex items-center gap-2
                px-3.5 py-2
                rounded-xl
                bg-blue-50/70
                backdrop-blur-md
                border border-blue-100/80
                shadow-[0_3px_10px_rgba(37,99,235,0.04)]
              "
            >
              <span className="text-[10px] text-blue-700">
                تعداد کلمات
              </span>

              <span className="text-base font-bold text-blue-600 tabular-nums">
                {maxWords.toLocaleString("fa-IR")}
              </span>
            </div>
          </div>

          <div className="px-1">
            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={maxWords}
              onChange={(e) => setMaxWords(Number(e.target.value))}
              className="
                w-full
                h-1.5
                rounded-full
                appearance-none
                cursor-pointer
                accent-blue-600
                bg-blue-100
              "
              style={{
                background: `linear-gradient(to left, #2563eb ${
                  ((maxWords - 1) / 19) * 100
                }%, #e5e7eb ${((maxWords - 1) / 19) * 100}%)`,
              }}
            />

            <div className="flex items-center justify-between mt-3">
              <span className="text-[10px] text-gray-400">
                ۱ کلمه
              </span>

              <span className="text-[10px] text-gray-400">
                ۲۰ کلمه
              </span>
            </div>
          </div>

          <div
            className="
              flex items-center gap-2
              mt-4
              px-3 py-2.5
              rounded-xl
              bg-blue-50/40
              backdrop-blur-md
              border border-blue-100/60
            "
          >
            <Icon name="settings" className="w-4 h-4" />

            <p className="text-[10px] text-gray-500">
              این مقدار برای محدود کردن طول متن تولیدشده استفاده می‌شود.
            </p>
          </div>
        </section>

        {/* Environment Check */}
        <section
          className="
            w-full
            p-4 sm:p-5
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.06)]
          "
        >
          <div
            className="
              flex flex-col
              sm:flex-row
              sm:items-center
              justify-between
              gap-4
            "
          >
            <div>
              <h2 className="text-sm font-bold text-gray-800">
                بررسی وضعیت محیط
              </h2>

              <p className="text-[11px] text-gray-500 mt-1">
                وضعیت مسیرها، مدل‌ها و ابزارهای موردنیاز را بررسی کنید.
              </p>
            </div>

            <button
              type="button"
              onClick={handleEnvironmentCheck}
              disabled={isChecking}
              className="
                w-full sm:w-auto
                min-w-40
                px-5 py-2.5
                rounded-xl
                flex items-center justify-center gap-2
                bg-linear-to-r
                from-blue-600/90
                to-blue-500/90
                backdrop-blur-xl
                border border-white/30
                text-white
                text-xs font-semibold
                shadow-[0_5px_18px_rgba(37,99,235,0.20),inset_0_1px_1px_rgba(255,255,255,0.25)]
                hover:from-blue-700
                hover:to-blue-600
                hover:shadow-[0_7px_22px_rgba(37,99,235,0.26)]
                active:scale-[0.98]
                transition-all duration-300
                disabled:opacity-70
                cursor-pointer
                disabled:cursor-wait
              "
            >
              {isChecking ? (
                <>
                  <span
                    className="
                      w-3.5 h-3.5
                      rounded-full
                      border-2 border-white/40
                      border-t-white
                      animate-spin
                    "
                  />
                  در حال بررسی...
                </>
              ) : (
                <>
                  <Icon
                    name="check"
                    className="w-4 h-4"
                    light
                  />
                  بررسی محیط
                </>
              )}
            </button>
          </div>

          {checkCompleted && (
            <div
              className="
                flex items-center gap-2
                mt-4 p-3
                rounded-xl
                bg-green-50/70
                backdrop-blur-md
                border border-green-200/70
                text-green-700
                text-xs
              "
            >
              <Icon
                name="check"
                className="w-4 h-4 filter-[invert(31%)_sepia(91%)_saturate(500%)_hue-rotate(91deg)_brightness(90%)_contrast(90%)]"/>
              بررسی نمایشی با موفقیت به پایان رسید.
            </div>
          )}
        </section>

        {/* System Information */}
        <section
          className="
            w-full
            p-4 sm:p-5
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.06)]
          "
        >
          {/* Section Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-800">
                اطلاعات سیستم و وضعیت
              </h2>

              <p className="text-[11px] text-gray-500 mt-1">
                مشخصات نسخه‌ها، مسیرها و وضعیت ابزارهای نصب‌شده.
              </p>
            </div>

            <div
              className="
                w-9 h-9
                hidden sm:flex
                items-center justify-center
                rounded-xl
                bg-white/60
                backdrop-blur-md
                border border-white/80
              "
            >
              <Icon name="cpu" className="w-4.25 h-4.25" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Left Information */}
            <div
              className="
                p-3.5
                rounded-2xl
                bg-white/30
                backdrop-blur-lg
                border border-white/70
              "
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="
                    w-8 h-8
                    flex items-center justify-center
                    rounded-lg
                    bg-white/60
                    backdrop-blur-md
                    border border-white/80
                  "
                >
                  <Icon name="cpu" className="w-4 h-4" />
                </div>

                <h3 className="text-xs font-bold text-gray-700">
                  اطلاعات ابزارها
                </h3>
              </div>

              {leftInfo.map((item) => (
                <InfoItem
                  key={item.title}
                  {...item}
                />
              ))}
            </div>

            {/* Right Information */}
            <div
              className="
                p-3.5
                rounded-2xl
                bg-white/30
                backdrop-blur-lg
                border border-white/70
              "
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="
                    w-8 h-8
                    flex items-center justify-center
                    rounded-lg
                    bg-white/60
                    backdrop-blur-md
                    border border-white/80
                  "
                >
                  <Icon name="app" className="w-4 h-4" />
                </div>

                <h3 className="text-xs font-bold text-gray-700">
                  اطلاعات برنامه
                </h3>
              </div>

              {rightInfo.map((item) => (
                <InfoItem
                  key={item.title}
                  {...item}
                />
              ))}
            </div>
          </div>

          {/* Bottom Status */}
          <div
            className="
              flex flex-col
              sm:flex-row
              sm:items-center
              justify-between
              gap-3
              mt-4
              px-3.5 py-2.5
              rounded-xl
              bg-white/40
              backdrop-blur-lg
              border border-white/70
            "
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />

              <span className="text-[11px] font-medium text-gray-600">
                وضعیت کلی سیستم
              </span>
            </div>

            <span className="text-[10px] text-green-600 font-semibold">
              آماده به کار
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Page;
