"use client"

import { motion } from "framer-motion"
import { Pacifico } from "next/font/google"
import Image from "next/image"
import { cn } from "@/lib/utils"

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-pacifico",
})

function ElegantShape({
  className,
  delay = 0,
  width = 400,
  height = 100,
  rotate = 0,
  gradient = "from-white/[0.08]",
}: {
  className?: string
  delay?: number
  width?: number
  height?: number
  rotate?: number
  gradient?: string
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: -150,
        rotate: rotate - 15,
      }}
      animate={{
        opacity: 1,
        y: 0,
        rotate: rotate,
      }}
      transition={{
        duration: 2.4,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.2 },
      }}
      className={cn("absolute", className)}
    >
      <motion.div
        animate={{
          y: [0, 15, 0],
        }}
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        style={{
          width,
          height,
        }}
        className="relative"
      >
        <div
          className={cn(
            "absolute inset-0 rounded-full",
            "bg-gradient-to-r to-transparent",
            gradient,
            "backdrop-blur-[2px] border-2 border-white/[0.15]",
            "shadow-[0_8px_32px_0_rgba(255,255,255,0.1)]",
            "after:absolute after:inset-0 after:rounded-full",
            "after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2),transparent_70%)]",
          )}
        />
      </motion.div>
    </motion.div>
  )
}

import { useState, useEffect } from "react";
import CreateVault from "../CreateVault";
import PrefilledVault from "../PrefilledVault";

export default function HeroGeometric({
  badge = "LostDrop",
  title1 = "Drop Anything",
  title2 = "Unlock Anywhere",
}: {
  badge?: string
  title1?: string
  title2?: string
}) {
  const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 1,
        delay: 0.5 + i * 0.2,
        ease: [0.25, 0.4, 0.25, 1],
      },
    }),
  }

  const [showCreateVault, setShowCreateVault] = useState(false);
  const [showCodePopup, setShowCodePopup] = useState(false);
  const [enteredCode, setEnteredCode] = useState("");
  const [prefilledData, setPrefilledData] = useState<any | null>(null);
  const [codeError, setCodeError] = useState("");

  // Extracted code submit logic for both button and Enter key
  async function handleCodeSubmit() {
    setCodeError("");
    if (enteredCode.length !== 6) return;
    try {
      const res = await fetch(`/api/get-vault?code=${enteredCode}`);
      const found = await res.json();
      if (!res.ok) { setCodeError("No vault found for this code."); return; }
      if (found) {
        setShowCodePopup(false);
        setPrefilledData({
          ...found,
          imageFiles: found.imageFiles || found.imageFile ? (found.imageFiles || (found.imageFile ? [found.imageFile] : [])) : [],
          dataFiles: found.dataFiles || found.dataFile ? (found.dataFiles || (found.dataFile ? [found.dataFile] : [])) : [],
        });
        setEnteredCode("");
      } else {
        setCodeError("No vault found for this code.");
      }
    } catch (e) {
      setCodeError("Error reading vault data.");
    }
  }

  if (showCreateVault) {
    return <CreateVault onBack={() => setShowCreateVault(false)} />;
  }
  if (prefilledData) {
    return <PrefilledVault data={prefilledData} onBack={() => setPrefilledData(null)} />;
  }

  return (
    <>
      {showCodePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="relative bg-[#181b20] rounded-xl shadow-2xl px-8 py-8 flex flex-col items-center min-w-[320px]">
            <button
              className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/10 transition"
              onClick={() => { setShowCodePopup(false); setCodeError(""); setEnteredCode(""); }}
              aria-label="Close"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-white/70">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-xl font-bold text-white mb-2">Enter Vault Code</h3>
            <div className="w-full flex flex-col items-center gap-3">
              <div className="flex gap-2 justify-center">
                {[0,1,2,3,4,5].map((idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    className="w-10 h-12 md:w-12 md:h-14 text-center text-2xl md:text-3xl font-mono rounded-lg border border-white/20 bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
                    value={enteredCode[idx] || ""}
                    onChange={e => {
                      const val = e.target.value.replace(/\D/g, "");
                      if (!val) return;
                      const newCode = enteredCode.split("");
                      newCode[idx] = val;
                      setEnteredCode(newCode.join("").slice(0,6));
                      // Move focus
                      const next = document.getElementById(`otp-input-${idx+1}`);
                      if (next) (next as HTMLInputElement).focus();
                    }}
                    onKeyDown={async e => {
                      if (e.key === "Backspace") {
                        if (enteredCode[idx]) {
                          const newCode = enteredCode.split("");
                          newCode[idx] = "";
                          setEnteredCode(newCode.join("").slice(0,6));
                        } else {
                          const prev = document.getElementById(`otp-input-${idx-1}`);
                          if (prev) (prev as HTMLInputElement).focus();
                        }
                      } else if (e.key === "Enter") {
                        if (enteredCode.length === 6) {
                          await handleCodeSubmit();
                        }
                      }
                    }}
                    id={`otp-input-${idx}`}
                    autoFocus={idx === 0}
                  />
                ))}
              </div>
              <button
                className="mt-2 px-6 py-2 rounded-full bg-gradient-to-tr from-indigo-500 to-rose-500 text-white font-semibold text-lg shadow-lg hover:from-indigo-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all duration-200"
                onClick={handleCodeSubmit}
                disabled={enteredCode.length !== 6}
              >
                Submit
              </button>
              {codeError && <div className="text-red-400 text-sm mt-1">{codeError}</div>}
            </div>
          </div>
        </div>
      )}

      <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#030303]">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl" />

        <div className="absolute inset-0 overflow-hidden">
          <ElegantShape
            delay={0.3}
            width={600}
            height={140}
            rotate={12}
            gradient="from-indigo-500/[0.15]"
            className="left-[-10%] md:left-[-5%] top-[15%] md:top-[20%]"
          />

          <ElegantShape
            delay={0.5}
            width={500}
            height={120}
            rotate={-15}
            gradient="from-rose-500/[0.15]"
            className="right-[-5%] md:right-[0%] top-[70%] md:top-[75%]"
          />

          <ElegantShape
            delay={0.4}
            width={300}
            height={80}
            rotate={-8}
            gradient="from-violet-500/[0.15]"
            className="left-[5%] md:left-[10%] bottom-[5%] md:bottom-[10%]"
          />

          <ElegantShape
            delay={0.6}
            width={200}
            height={60}
            rotate={20}
            gradient="from-amber-500/[0.15]"
            className="right-[15%] md:right-[20%] top-[10%] md:top-[15%]"
          />

          <ElegantShape
            delay={0.7}
            width={150}
            height={40}
            rotate={-25}
            gradient="from-cyan-500/[0.15]"
            className="left-[20%] md:left-[25%] top-[5%] md:top-[10%]"
          />
        </div>

        <div className="relative z-10 container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              custom={0}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.08] mb-8 md:mb-12"
            >
              <Image src="https://kokonutui.com/logo.svg" alt="Kokonut UI" width={20} height={20} />
              <span className="text-sm text-white/60 tracking-wide">{badge}</span>
            </motion.div>

            <motion.div custom={1} variants={fadeUpVariants} initial="hidden" animate="visible">
              <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 md:mb-8 tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-white/80">{title1}</span>
                <br />
                <span
                  className={cn(
                    "bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-white/90 to-rose-300 ",
                    pacifico.className,
                  )}
                >
                  {title2}
                </span>
              </h1>
            </motion.div>

            <motion.div custom={2} variants={fadeUpVariants} initial="hidden" animate="visible">
              <p className="text-base sm:text-lg md:text-xl text-white/40 mb-8 leading-relaxed font-light tracking-wide max-w-xl mx-auto px-4">
              Share files, notes, or links without logins, links, or hassle. Just take your code and access from any device.
              </p>
            </motion.div>
            <motion.div custom={3} variants={fadeUpVariants} initial="hidden" animate="visible">
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
                <button
                  className="group px-8 py-3 rounded-lg bg-gradient-to-r from-indigo-500 to-rose-500 text-white font-semibold shadow-lg hover:from-indigo-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 text-base md:text-lg flex items-center gap-3 transform transition-all duration-200 hover:scale-105 active:scale-100 hover:shadow-2xl"
                  type="button"
                  onClick={() => setShowCodePopup(true)}
                >
                  <span className="inline-flex items-center">
                  {/* Enter/Arrow-into-box Icon */}
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2 transition-transform duration-200 group-hover:scale-125 transition-filter group-hover:filter group-hover:brightness-125 group-hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.7)]">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 2.25 0 005.25 5.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M19.5 12h-10m0 0l3.75-3.75M9.5 12l3.75 3.75" />
                  </svg>
                  Enter in Vault
                </span>
              </button>
              <button
                className="group px-8 py-3 rounded-lg bg-white/[0.08] border border-white/[0.12] text-white font-semibold shadow-lg hover:bg-white/[0.16] focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 text-base md:text-lg flex items-center gap-3 transform transition-all duration-200 hover:scale-105 active:scale-100 hover:shadow-2xl"
                type="button"
                onClick={() => setShowCreateVault(true)}
              >
                <span className="inline-flex items-center">
                  {/* Folder Plus Icon */}
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2 transition-transform duration-200 group-hover:scale-125 transition-filter group-hover:filter group-hover:brightness-125 group-hover:drop-shadow-[0_0_8px_rgba(244,63,94,0.7)]">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5A2.25 2.25 0 015.25 5.25h2.379a2.25 2.25 0 011.591.659l1.342 1.342a2.25 2.25 0 001.591.659h5.597A2.25 2.25 0 0121 10.5v7.25A2.25 2.25 0 0118.75 20H5.25A2.25 2.25 0 013 17.25V7.5zm9 4.25v3m0 0v3m0-3h3m-3 0H9" />
                  </svg>
                  Create Vault
                </span>
              </button>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-[#030303]/80 pointer-events-none" />
      </div>
    </>
  );
}
