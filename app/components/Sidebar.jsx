
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const items = [
  {
    title: "خانه",
    href: "/",
    icon: "/icons/home.svg",
    desc: "صفحه اصلی",
  },
  {
    title: "تبدیل فایل",
    href: "/file",
    icon: "/icons/voice-square.svg",
    desc: "صوت و ویدیو",
  },
  {
    title: "دیکته زنده",
    href: "/microphone",
    icon: "/icons/microphone-2.svg",
    desc: "میکروفون",
  },
  {
    title: "زیرنویس ویدیو",
    href: "/subtitle",
    icon: "/icons/subtitle.svg",
    desc: "فرمت SRT",
  },
  {
    title: "تنظیمات",
    href: "/settings",
    icon: "/icons/setting-2.svg",
    desc: "مدل و ابزارها",
  },
];

function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      dir="rtl"
      className="
        hidden lg:block
        fixed right-5 top-1/2
        z-50
        -translate-y-1/2
        group
      "
    >
      <div
        className="
          w-20
          h-97.5
          p-3
          flex flex-col
          overflow-hidden
          rounded-4xl
          bg-white/30
          backdrop-blur-2xl
          border border-white/50
          shadow-[0_8px_32px_rgba(0,0,0,0.08)]
          group-hover:w-52
          xl:group-hover:w-56
          transition-[width]
          duration-500
          ease-in-out
        "
      >
        {/* Header */}
        <div
          className="
            relative
            h-12
            shrink-0
            flex items-center
            border-b border-white/40
          "
        >
          <span
            className="
              w-12
              h-full
              shrink-0
              flex items-center justify-center
              text-2xl
              font-bold
              text-gray-800 select-none pointer-events-none
            "
          >
            ✦
          </span>

          <span
            className="
              absolute right-17
              top-1/2
              -translate-y-1/2
              whitespace-nowrap
              text-sm
              font-bold
              text-gray-700
              opacity-0
              group-hover:opacity-100
              transition-opacity
              duration-200
              delay-0
              group-hover:delay-200 select-none pointer-events-none
            "
          >
            منوی اصلی
          </span>
        </div>

        {/* Navigation */}
        <nav
          aria-label="منوی اصلی"
          className="
            flex flex-1
            flex-col
            justify-center
            gap-2
          "
        >
          {items.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`
                  relative
                  h-14
                  shrink-0
                  w-full
                  flex items-center
                  rounded-xl
                  transition-all
                  duration-300
                  active:scale-[0.98]
                  cursor-pointer
                  ${
                    isActive
                      ? "bg-blue-100/20 text-blue-500 shadow-[inset_0_1px_2px_rgba(37,99,235,0.08)]"
                      : "text-gray-700 hover:bg-white/35 hover:shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_2px_8px_rgba(0,0,0,0.04)]"
                  }
                `}
              >
                {/* Icon */}
                <span
                  className="
                    w-12
                    h-full
                    shrink-0
                    flex items-center justify-center
                  "
                >
                  <Image
                  src={item.icon}
                  alt={item.title}
                  width={24}
                  height={24}
                  className={`w-6 h-6 object-contain shrink-0 ${
                    isActive ? "text-blue-500" : "text-gray-700"
                  }`}
                />
                </span>

                {/* Text */}
                <div
                  className="
                    absolute
                    right-17
                    top-1/2
                    -translate-y-1/2
                    w-28
                    xl:w-32
                    flex flex-col
                    whitespace-nowrap
                    overflow-hidden
                    opacity-0
                    group-hover:opacity-100
                    pointer-events-none
                    transition-opacity
                    duration-200
                    delay-0
                    group-hover:delay-200
                  "
                >
                  <span className="text-sm font-semibold pt-1">
                    {item.title}
                  </span>

                  <span
                    className={`text-xs py-1 ${
                      isActive ? "text-blue-500" : "text-gray-800"
                    }`}
                  >
                    {item.desc}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
