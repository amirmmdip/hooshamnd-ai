
import React from "react";
import Image from "next/image";
import Link from "next/link";

function Page() {
  return (
    <div
      className="
        relative isolate min-h-screen w-full
        flex items-center justify-center
        overflow-hidden
        p-6
        bg-[#e5e7eb]
      "
    >
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">

        {/* Slate - Top Left */}
        <div
          className="
            gradient-blob gradient-blue
            absolute top-[12%] left-[15%]
            w-95 h-95
            rounded-full
            bg-slate-500/20
            blur-[110px]
          "
        />

        {/* Stone - Top Right */}
        <div
          className="
            gradient-blob gradient-purple
            absolute top-[10%] right-[15%]
            w-105 h-105
            rounded-full
            bg-stone-500/20
            blur-[115px]
          "
        />

        {/* Zinc - Bottom Left */}
        <div
          className="
            gradient-blob gradient-cyan
            absolute bottom-[10%] left-[18%]
            w-105 h-105
            rounded-full
            bg-zinc-500/20
            blur-[120px]
          "
        />

        {/* Neutral - Bottom Right */}
        <div
          className="
            gradient-blob gradient-pink
            absolute bottom-[10%] right-[18%]
            w-105 h-105
            rounded-full
            bg-neutral-500/20
            blur-[120px]
          "
        />

      </div>

      {/* Main Container */}
      <div
        className="
          relative z-10
          w-full max-w-2xl
          p-8
          flex flex-col items-center
        "
      >
        {/* SVG */}
        <div className="w-full max-w-sm">
          <Image
            src="/images/Group 1.svg"
            alt="Group 1"
            width={1200}
            height={800}
            className="w-full h-auto object-contain"
          />
        </div>

        {/* Glass Box */}
        <div className="w-full mt-8">
          <div
            dir="rtl"
            className="
              w-full
              max-w-full
              min-w-[70%]
              mx-auto
              flex items-center justify-between
              p-3
              rounded-full
              bg-white/40
              backdrop-blur-xl
              border border-white/70
              shadow-[0_8px_32px_rgba(0,0,0,0.06)]
              transition-all duration-300
            "
          >
            {/* Right Items */}
            <div className="flex items-center gap-3 px-3.5">
              <p>
                آفلاین <span className="font-black">.</span> Vosk
              </p>

              <div
                className="
                  rounded-xl p-2
                  flex items-center gap-1
                  text-gray-800
                  bg-white/5
                  backdrop-blur-xl
                  border border-white/60
                  shadow-[0_4px_16px_rgba(0,0,0,0.08)]
                "
              >
                <span>مدل:</span>
                <span className="font-semibold">Fa</span>
              </div>
            </div>

            {/* Left Items */}
            <div className="flex items-center gap-3 px-3.5">

              {/* Voice Box */}
              <div
                className="
                  group relative
                  w-12 h-12
                  flex items-center justify-center
                  rounded-2xl
                  bg-white/5
                  backdrop-blur-xl
                  border border-white/80
                  transition-all duration-300
                  cursor-pointer
                "
              >
                <Link href="/file" className="cursor-pointer">
                  <Image
                    src="/icons/voice-square.svg"
                    alt="Voice"
                    width={24}
                    height={24}
                    className="w-6 h-6"
                  />
              </Link>
              </div>

              {/* Settings Box */}
              <div
                className="
                  group relative
                  w-12 h-12
                  flex items-center justify-center
                  rounded-2xl
                  bg-white/5
                  backdrop-blur-xl
                  border border-white/80
                  transition-all duration-300
                  cursor-pointer
                "
              >
                <Link href="/settings" className="cursor-pointer">
                  <Image
                    src="/icons/setting-2.svg"
                    alt="Settings"
                    width={24}
                    height={24}
                    className="w-6 h-6"
                  />
                </Link>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Page;
