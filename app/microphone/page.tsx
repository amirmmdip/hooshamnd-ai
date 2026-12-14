
"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";

/* Speech Recognition Types */
type SpeechRecognitionResultLike = {
  isFinal: boolean;
  [index: number]: {
    transcript: string;
  };
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionErrorLike = {
  error: string;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

type AudioSetting = {
  title: string;
  description: string;
  enabled: boolean;
  onChange: React.Dispatch<React.SetStateAction<boolean>>;
};

const BAR_COUNT = 40;

const initialBars = Array.from(
  { length: BAR_COUNT },
  (_, index) => 10 + (index % 5) * 3
);

function Page() {
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const animationFrameRef = useRef<number | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const isListeningRef = useRef(false);

  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicId, setSelectedMicId] = useState("");

  const [isListening, setIsListening] = useState(false);
  const [micStatus, setMicStatus] = useState("میکروفون غیرفعال است");
  const [micError, setMicError] = useState(false);

  const [transcript, setTranscript] = useState("");
  const [interimText, setInterimText] = useState("");

  const [visualizerBars, setVisualizerBars] =
    useState<number[]>(initialBars);

  const [noiseReduction, setNoiseReduction] = useState(true);
  const [voiceBoost, setVoiceBoost] = useState(true);
  const [autoPunctuation, setAutoPunctuation] = useState(true);
  const [autoType, setAutoType] = useState(false);

  /* Refresh Microphones */
  const refreshMicrophones = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) {
        setMicStatus("دسترسی به دستگاه‌های ورودی امکان‌پذیر نیست");
        return;
      }

      const devices = await navigator.mediaDevices.enumerateDevices();

      const audioInputs = devices.filter(
        (device) => device.kind === "audioinput"
      );

      setMicrophones(audioInputs);

      setSelectedMicId((current) => {
        if (
          current &&
          audioInputs.some((device) => device.deviceId === current)
        ) {
          return current;
        }

        return audioInputs[0]?.deviceId || "";
      });
    } catch {
      setMicStatus("شناسایی میکروفون‌ها ناموفق بود");
    }
  }, []);

  /* Initial Device Detection */
  useEffect(() => {
    void refreshMicrophones();

    const handleDeviceChange = () => {
      void refreshMicrophones();
    };

    navigator.mediaDevices?.addEventListener(
      "devicechange",
      handleDeviceChange
    );

    return () => {
      navigator.mediaDevices?.removeEventListener(
        "devicechange",
        handleDeviceChange
      );
    };
  }, [refreshMicrophones]);

  /* Stop Audio Resources */
  const stopAudioResources = () => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    audioStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    audioStreamRef.current = null;
    analyserRef.current = null;

    if (audioContextRef.current) {
      if (audioContextRef.current.state !== "closed") {
        void audioContextRef.current.close();
      }

      audioContextRef.current = null;
    }

    setVisualizerBars(initialBars);
  };

  /* Audio Visualizer */
  const startVisualizer = async (stream: MediaStream) => {
    const audioContext = new AudioContext();

    await audioContext.resume();

    const analyser = audioContext.createAnalyser();

    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.82;

    const source = audioContext.createMediaStreamSource(stream);

    source.connect(analyser);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    let frameCount = 0;

    const animate = () => {
      if (!analyserRef.current) return;

      analyserRef.current.getByteFrequencyData(dataArray);

      frameCount++;

      // Limit React updates for smoother performance
      if (frameCount % 3 === 0) {
        const bars = Array.from({ length: BAR_COUNT }, (_, index) => {
          const dataIndex = Math.min(
            dataArray.length - 1,
            Math.floor((index / BAR_COUNT) * dataArray.length)
          );

          const value = dataArray[dataIndex] || 0;

          return Math.max(6, Math.min(100, (value / 255) * 160));
        });

        setVisualizerBars(bars);
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();
  };

  /* Start Dictation */
  const startDictation = async () => {
    const speechWindow =
      window as unknown as SpeechRecognitionWindow;

    const SpeechRecognitionConstructor =
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionConstructor) {
      setMicError(true);
      setMicStatus("مرورگر شما از تشخیص گفتار پشتیبانی نمی‌کند");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError(true);
      setMicStatus("دسترسی به میکروفون امکان‌پذیر نیست");
      return;
    }

    try {
      setMicError(false);
      setMicStatus("در حال اتصال به میکروفون...");

      const audioConstraints: MediaTrackConstraints = {
        echoCancellation: noiseReduction,
        noiseSuppression: noiseReduction,
        autoGainControl: voiceBoost,
        ...(selectedMicId
          ? { deviceId: { exact: selectedMicId } }
          : {}),
      };

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
      });

      audioStreamRef.current = stream;

      await refreshMicrophones();

      await startVisualizer(stream);

      const recognition = new SpeechRecognitionConstructor();

      recognition.lang = "fa-IR";
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let finalResult = "";
        let interimResult = "";

        for (
          let index = event.resultIndex;
          index < event.results.length;
          index++
        ) {
          const result = event.results[index];
          const text = result[0]?.transcript || "";

          if (result.isFinal) {
            finalResult += text;
          } else {
            interimResult += text;
          }
        }

        if (finalResult.trim()) {
          setTranscript((current) => {
            const separator =
              current && !current.endsWith(" ") ? " " : "";

            return current + separator + finalResult.trim();
          });
        }

        setInterimText(interimResult);
      };

      recognition.onerror = (event) => {
        if (event.error === "no-speech") {
          setMicStatus("صدایی دریافت نشد؛ صحبت کنید.");
          return;
        }

        isListeningRef.current = false;

        setIsListening(false);
        setMicError(true);

        setMicStatus(
          event.error === "not-allowed"
            ? "اجازه دسترسی به میکروفون داده نشد"
            : "تشخیص گفتار با خطا مواجه شد"
        );

        stopAudioResources();
      };

      recognition.onend = () => {
        if (isListeningRef.current) {
          try {
            recognition.start();
          } catch {
            // Recognition may already be running.
          }
        }
      };

      recognitionRef.current = recognition;

      isListeningRef.current = true;

      recognition.start();

      setIsListening(true);
      setMicError(false);
      setMicStatus("در حال شنیدن...");
    } catch (error) {
      isListeningRef.current = false;

      recognitionRef.current = null;

      stopAudioResources();

      setIsListening(false);
      setMicError(true);

      setMicStatus(
        error instanceof Error &&
          error.name === "NotAllowedError"
          ? "اجازه دسترسی به میکروفون داده نشد"
          : "اتصال به میکروفون ناموفق بود"
      );
    }
  };

  /* Stop Dictation */
  const stopDictation = () => {
    isListeningRef.current = false;

    try {
      recognitionRef.current?.stop();
    } catch {
      // Recognition might already be stopped.
    }

    recognitionRef.current = null;

    stopAudioResources();

    setIsListening(false);
    setInterimText("");
    setMicError(false);
    setMicStatus("میکروفون غیرفعال است");
  };

  /* Copy Text */
  const copyTranscript = async () => {
    const text = `${transcript} ${interimText}`.trim();

    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setMicStatus("کپی متن انجام نشد");
    }
  };

  /* Clear Text */
  const clearTranscript = () => {
    setTranscript("");
    setInterimText("");
  };

  /* Cleanup */
  useEffect(() => {
    return () => {
      isListeningRef.current = false;

      recognitionRef.current?.abort();

      audioStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (
        audioContextRef.current &&
        audioContextRef.current.state !== "closed"
      ) {
        void audioContextRef.current.close();
      }
    };
  }, []);

  /* Selected Microphone */
  const selectedMicrophone = microphones.find(
    (mic) => mic.deviceId === selectedMicId
  );

  const selectedMicrophoneName =
    selectedMicrophone?.label || "میکروفون پیش‌فرض";

  /* Settings */
  const audioSettings: AudioSetting[] = [
    {
      title: "حذف نویز و شفاف‌سازی صدا",
      description: "Noise Reduction",
      enabled: noiseReduction,
      onChange: setNoiseReduction,
    },
    {
      title: "تقویت صدای ضعیف",
      description: "Voice Enhancement",
      enabled: voiceBoost,
      onChange: setVoiceBoost,
    },
    {
      title: "علامت‌گذاری خودکار",
      description: "Auto Punctuation",
      enabled: autoPunctuation,
      onChange: setAutoPunctuation,
    },
    {
      title: "تایپ خودکار در پنجره فعال",
      description: "Auto Typing",
      enabled: autoType,
      onChange: setAutoType,
    },
  ];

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
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
                دیکته زنده با میکروفون
              </h1>

              <p className="text-xs sm:text-sm text-gray-500 mt-1 pt-3">
                صحبت کنید و کلمات خود را به‌صورت هم‌زمان به متن تبدیل کنید.
              </p>
            </div>
          </div>
        </header>

        {/* Microphone Selection */}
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
            {/* Microphone Info */}
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="
                  w-11 h-11 shrink-0
                  flex items-center justify-center
                  rounded-2xl
                  bg-white/50
                  backdrop-blur-xl
                  border border-white/70
                  shadow-[0_4px_16px_rgba(0,0,0,0.04)]
                "
              >
                <Image
                  src="/icons/microphone-2.svg"
                  alt="Microphone"
                  width={24}
                  height={24}
                  draggable={false}
                  className="w-6 h-6 select-none pointer-events-none"
                />
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-bold text-gray-800">
                  انتخاب میکروفون
                </h2>

                <p className="text-xs text-gray-500 mt-1 truncate">
                  دستگاه ورودی: {selectedMicrophoneName}
                </p>
              </div>
            </div>

            {/* Device Controls */}
            <div className="flex items-center gap-2 min-w-0">
              <select
                value={selectedMicId}
                onChange={(e) => setSelectedMicId(e.target.value)}
                disabled={isListening || microphones.length === 0}
                className="
                  flex-1 min-w-0
                  px-3 py-2.5
                  rounded-xl
                  bg-white/60
                  border border-white/80
                  text-xs text-gray-700
                  outline-none
                  focus:border-blue-300
                  disabled:opacity-60
                  cursor-pointer
                "
              >
                {microphones.length === 0 && (
                  <option value="">
                    میکروفون پیش‌فرض
                  </option>
                )}

                {microphones.map((mic, index) => (
                  <option
                    key={mic.deviceId || index}
                    value={mic.deviceId}
                  >
                    {mic.label || `میکروفون ${index + 1}`}
                  </option>
                ))}
              </select>

              <button
                onClick={refreshMicrophones}
                disabled={isListening}
                className="
                  shrink-0
                  px-3 py-2.5
                  rounded-xl
                  flex items-center gap-2
                  bg-white/70
                  border border-white/80
                  text-xs font-medium
                  text-gray-700
                  hover:bg-white
                  transition
                  disabled:opacity-50
                  cursor-pointer
                "
              >
                <Image
                  src="/icons/refresh-2.svg"
                  alt="update"
                  width={24}
                  height={24}
                  draggable={false}
                  className="w-4 h-4"
                />
                شناسایی مجدد
              </button>
            </div>
          </div>
        </section>

        {/* Audio Visualizer */}
        <section
          className="
            w-full
            p-4 sm:p-6
            rounded-3xl
            bg-white/40 backdrop-blur-xl
            border border-white/70
            shadow-[0_8px_32px_rgba(0,0,0,0.06)]
          "
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-bold text-gray-800">
                سطح صدای ورودی
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                Audio Visualizer
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`
                  w-2 h-2 rounded-full
                  ${
                    isListening
                      ? "bg-blue-500 animate-pulse"
                      : "bg-gray-300"
                  }
                `}
              />

              <span className="text-[10px] text-gray-500">
                {isListening ? "دریافت صدا" : "آماده"}
              </span>
            </div>
          </div>

          {/* Spotify Style Waveform */}
          <div
            className="
              relative
              w-full h-36 sm:h-44
              px-4 sm:px-8
              rounded-2xl
              bg-white/45
              border border-white/70
              flex items-center justify-center
              overflow-hidden
            "
          >
            {/* Center Line */}
            <div
              className="
                absolute
                inset-x-6 top-1/2
                h-px
                bg-linear-to-r
                from-transparent
                via-blue-500/20
                to-transparent
              "
            />

            {/* Wave Bars */}
            <div
              className="
                relative z-10
                w-full h-full
                flex items-center justify-center
                gap-0.75 sm:gap-1
              "
            >
              {visualizerBars.map((height, index) => {
                const normalizedHeight = isListening
                  ? Math.max(4, Math.min(100, height))
                  : 5 + (Math.sin(index * 0.65) + 1) * 2;

                return (
                  <div
                    key={index}
                    className="
                      relative
                      flex-1
                      max-w-1.75
                      min-w-0.5
                      rounded-full
                      transition-[height,opacity]
                      duration-150
                      ease-out
                    "
                    style={{
                      height: `${normalizedHeight}%`,
                      opacity: isListening ? 0.95 : 0.35,
                      background:
                        "linear-gradient(to top, #1d4ed8 0%, #3b82f6 35%, #60a5fa 75%, #dbeafe 100%)",
                    }}
                  />
                );
              })}
            </div>

            {/* Idle Overlay */}
            {!isListening && (
              <div
                className="
                  absolute inset-0
                  z-20
                  flex items-center justify-center
                  pointer-events-none
                "
              >
                <span
                  className="
                    text-[10px]
                    text-gray-500
                    bg-white/75
                    border border-white/80
                    px-4 py-2
                    rounded-full
                    backdrop-blur-md
                    shadow-sm
                  "
                >
                  برای شروع صحبت کنید
                </span>
              </div>
            )}
          </div>

          {/* Visualizer Footer */}
          <div className="flex items-center justify-between mt-3 text-[10px] text-gray-400">
            <span>Input Level</span>

            <span>
              {isListening
                ? "Microphone Active"
                : "Microphone Inactive"}
            </span>
          </div>
        </section>

        {/* Dictation Controls */}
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
          <div
            className="
              flex flex-col
              sm:flex-row
              items-center
              justify-between
              gap-4
            "
          >
            {/* Main Control */}
            <button
              onClick={isListening ? stopDictation : startDictation}
              className={`
                w-full sm:w-auto
                min-w-52
                px-8 py-4
                rounded-2xl
                flex items-center justify-center gap-3
                text-sm font-semibold
                text-white
                shadow-lg
                transition-all duration-300
                cursor-pointer
                ${
                  isListening
                    ? "bg-red-500 hover:bg-red-600 shadow-red-500/20"
                    : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/25"
                }
              `}
            >
              {isListening ? (
                <>
                  <span
                    className="
                      w-3.5 h-3.5
                      rounded-sm
                      bg-white
                    "
                  />
                  توقف دیکته
                </>
              ) : (
                <>
                  <Image
                    src="/icons/microphone-2.svg"
                    alt="Start Dictation"
                    width={24}
                    height={24}
                    draggable={false}
                    className="w-5 h-5 brightness-0 invert"
                  />
                  شروع دیکته
                </>
              )}
            </button>

            {/* Secondary Controls */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={copyTranscript}
                disabled={!transcript && !interimText}
                className="
                  flex-1 sm:flex-none
                  px-4 py-3
                  rounded-xl
                  flex items-center justify-center gap-2
                  bg-white/70
                  border border-white/80
                  text-xs font-medium
                  text-gray-700
                  hover:bg-white
                  transition
                  disabled:opacity-40
                  cursor-pointer
                  disabled:cursor-not-allowed
                "
              >
                <Image
                  src="/icons/copy.svg"
                  alt="Copy"
                  width={18}
                  height={18}
                  draggable={false}
                  className="w-4 h-4"
                />
                کپی متن
              </button>

              <button
                onClick={clearTranscript}
                disabled={!transcript && !interimText}
                className="
                  flex-1 sm:flex-none
                  px-4 py-3
                  rounded-xl
                  flex items-center justify-center gap-2
                  bg-red-50/70
                  border border-red-100/70
                  text-xs font-medium
                  text-red-500
                  hover:bg-red-100
                  transition
                  disabled:opacity-40
                  cursor-pointer
                  disabled:cursor-not-allowed
                "
              >
                <Image
                  src="/icons/trash.svg"
                  alt="Clear"
                  width={18}
                  height={18}
                  draggable={false}
                  className="
                    w-4 h-4
                    filter-[invert(35%)_sepia(91%)_saturate(1800%)_hue-rotate(340deg)_brightness(95%)_contrast(100%)]
                  "
                />
                پاک کردن متن
              </button>
            </div>
          </div>
        </section>

        {/* Audio Settings */}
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
          <h2 className="text-sm font-bold text-gray-800 mb-5">
            تنظیمات صوتی
          </h2>

          <div
            className="
              grid
              grid-cols-1
              sm:grid-cols-2
              xl:grid-cols-4
              gap-3
            "
          >
            {audioSettings.map((setting) => (
              <div
                key={setting.title}
                className="
                  min-w-0
                  flex items-center
                  justify-between gap-2
                  rounded-xl
                  bg-white/40
                  border border-white/70
                  px-3 py-3
                "
              >
                <div className="min-w-0">
                  <p
                    className="
                      text-xs
                      font-semibold
                      text-gray-700
                    "
                  >
                    {setting.title}
                  </p>

                  <p className="text-[10px] text-gray-400 mt-1">
                    {setting.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setting.onChange(!setting.enabled)}
                  role="switch"
                  aria-checked={setting.enabled}
                  aria-label={setting.title}
                  className={`
                    relative
                    w-11 h-6
                    shrink-0
                    rounded-full
                    transition-all duration-300
                    ${
                      setting.enabled
                        ? "bg-blue-500"
                        : "bg-gray-300"
                    }
                  `}
                >
                  <span
                    className={`
                      absolute top-1
                      w-4 h-4
                      rounded-full
                      bg-white
                      transition-all duration-300
                      ${
                        setting.enabled
                          ? "right-1"
                          : "right-6"
                      }
                    `}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Microphone Status */}
        <section
          className="
            w-full
            px-4 py-4 sm:px-5
            rounded-2xl
            bg-white/35 backdrop-blur-xl
            border border-white/60
            shadow-[0_4px_20px_rgba(0,0,0,0.03)]
          "
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`
                  w-2.5 h-2.5
                  shrink-0
                  rounded-full
                  ${
                    isListening
                      ? "bg-green-500 animate-pulse"
                      : micError
                        ? "bg-red-500"
                        : "bg-gray-400"
                  }
                `}
              />

              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-700">
                  وضعیت میکروفون
                </p>

                <p
                  className={`
                    text-[11px] mt-1
                    truncate
                    ${
                      micError
                        ? "text-red-500"
                        : isListening
                          ? "text-green-600"
                          : "text-gray-500"
                    }
                  `}
                >
                  {micStatus}
                </p>
              </div>
            </div>

            <span
              className="
                shrink-0
                text-[10px]
                text-gray-400
                hidden sm:block
              "
            >
              {selectedMicrophoneName}
            </span>
          </div>
        </section>

        {/* Output Text */}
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
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-gray-800">
                  متن تبدیل‌شده
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  متن تشخیص داده‌شده توسط میکروفون
                </p>
              </div>

              <span
                className="
                  text-[10px]
                  text-gray-400
                  shrink-0
                "
              >
                {transcript.trim()
                  ? `${transcript.trim().split(/\s+/).length} کلمه`
                  : "۰ کلمه"}
              </span>
            </div>
          </div>

          {/* Editable Output */}
          <div className="p-4 sm:p-6">
            <textarea
              dir="rtl"
              value={
                transcript +
                (interimText
                  ? `${transcript ? "\n" : ""}${interimText}`
                  : "")
              }
              onChange={(e) => {
                setTranscript(e.target.value);
                setInterimText("");
              }}
              placeholder="متن گفتار شما در این قسمت نمایش داده می‌شود...

برای شروع، روی دکمه «شروع دیکته» کلیک کنید و صحبت کنید."
              className="
                w-full
                min-h-65
                max-h-130
                resize-y
                rounded-2xl
                bg-white/40
                border border-white/70
                p-4 sm:p-5
                text-sm
                leading-8
                text-gray-700
                placeholder:text-gray-400
                outline-none
                focus:border-blue-300/70
                focus:bg-white/55
                transition-all duration-300
                overflow-y-auto
                custom-scrollbar
              "
            />
          </div>

          {/* Output Footer */}
          <div
            className="
              px-4 sm:px-6
              pb-4 sm:pb-5
              flex items-center
              justify-between
              gap-3
            "
          >
            <p className="text-[10px] text-gray-400">
              امکان ویرایش مستقیم متن وجود دارد.
            </p>

            <span
              className="
                text-[10px]
                text-gray-400
                shrink-0
              "
            >
              {isListening ? "Live Transcription" : "Ready"}
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Page;
