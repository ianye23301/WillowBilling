"use client";
// import { SnackbarProvider } from "notistack";
import Link from "next/link";
import "@/app/globals.css";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import Image from "next/image";
import DiagnosisPic from "@/public/images/login/Diagnosis HQ.png";
import SynopsisPic from "@/public/images/login/Synopsis HQ 2.png";
import UserAuthForm from "./UserAuthForm";
import { useState, useEffect } from "react";
import Icon from "@/components/icon";
import { toast } from "sonner";
import * as React from 'react';


export default function LandingPage() {

  // Use effect for the typing effect
  useEffect(() => {
    const phrases = ["Reimbursement.", "Cash Flow.", "Billing Efficiency."];
    let currentPhraseIndex = 0;
    let isDeleting = false;
    let charIndex = 0;

    const typeEffect = () => {
      const currentPhrase = phrases[currentPhraseIndex];
      
      if (isDeleting) {
        setText(currentPhrase.substring(0, charIndex - 1));
        charIndex--;
      } else {
        setText(currentPhrase.substring(0, charIndex + 1));
        charIndex++;
      }

      if (!isDeleting && charIndex === currentPhrase.length) {
        setTimeout(() => {
          isDeleting = true;
        }, 1500);
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        currentPhraseIndex = (currentPhraseIndex + 1) % phrases.length;
      }

      const typingSpeed = isDeleting ? 75 : 75;
      setTimeout(typeEffect, typingSpeed);
    };

    typeEffect();

    // Cursor blinking effect
    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 530);

    return () => clearInterval(cursorInterval);
  }, []); // Including 'phrases' in the dependency array

  const [text, setText] = useState("Medicare Reimbursement");
  const [showCursor, setShowCursor] = useState(true);

  return (
    <div className="relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      {/* Left Hand Side */}
      <div className="relative hidden h-full flex-col bg-muted text-white dark:border-r lg:flex lg:col-span-1 border-r border-[#4437A1] ">
        <BackgroundGradientAnimation interactive={true}>
          {/* <div className="z-20 relative w-full h-screen flex items-start justify-center p-8 flex-col items-center justify-center">

            <div className="absolute top-0 left-0 p-4 text-white/40 font-normal text-xs">
              Willow v1.2
            </div>
            <div className="relative flex flex-row  xl:-translate-x-24 -translate-x-12">
              <Image
                src={DiagnosisPic}
                alt="Background"
                className="rounded-lg shadow-lg w-[300px] sm:w-[400px] xl:w-[400px]"
                width={500}
                height={200}
                style={{ objectFit: "cover" }}
              />
              <Image
                src={SynopsisPic}
                alt="Overlay"
                className="absolute top-0 right-0 rounded-lg shadow-lg"
                width={600}
                height={200}
                style={{
                  objectFit: "cover",
                  transform: "translate(60%, -60%)",
                }}
              />
            </div>

          </div> */}


          <div className="flex relative h-screen w-full justify-center items-center text-white font-bold px-4 pb-16 pointer-events-none text-center ">
          {/* <div className="absolute z-50 bottom-0 flex justify-center text-white font-bold px-4 pb-16 pointer-events-none text-center w-full"> */}
            <h2 className="text-2xl md:text-3xl lg:text-4xl bg-clip-text text-transparent drop-shadow-2xl bg-gradient-to-b from-white/100 to-purple-200/100 font-normal tracking-wide">
              Maximize Your {text}
              <span className={`${showCursor ? 'opacity-100' : 'opacity-0'} transition-opacity duration-100`}>|</span>
            </h2>
          </div>
        </BackgroundGradientAnimation>
      </div>

      <div className="flex h-full items-center p-4 lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-3xl font-semibold">
              Sign in to Willow
            </h1>
            <p className="text-sm text-muted-foreground">
              Supercharge your billing experience.
            </p>
          </div>
          <React.Suspense fallback={<div>Loading...</div>}>
          <UserAuthForm />
          </React.Suspense>
          <p className="px-8 text-center text-xs text-muted-foreground whitespace-nowrap">
            Interested, but don&apos;t have an account?{' '}
            <Link
              href="https://calendly.com/founders-seewillow/demo"
              className="underline underline-offset-4 hover:text-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Book a demo.
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
