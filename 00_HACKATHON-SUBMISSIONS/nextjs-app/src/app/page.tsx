'use client';

import { createUser } from "@/db/queries";
import { SignInButton, useUser } from "@clerk/nextjs";
import Link from "next/link";

export default function Home() {
  const { isSignedIn, user } = useUser();

  if(isSignedIn) {
    createUser({ email: user.primaryEmailAddress?.emailAddress ?? "example@gmail.com", id: user.id, name: user.fullName ?? "username"})
  }

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <video className="absolute inset-0 w-full h-full object-cover z-0" autoPlay muted loop playsInline>
        <source
          src="https://res.cloudinary.com/doevp9obh/video/upload/v1751630378/social_u7865913127_httpss.mj.runfy9I6hP3bjY_A_serene_cinematic_anima_3732f431-944f-4ee3-9b66-c82c1462de47_1_vjttzg.mp4"
          type="video/mp4"
        />
      </video>

      <div className="absolute inset-0 bg-black/20 z-0" />

      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/10 backdrop-blur-sm py-4 px-6">
        <div className="flex justify-between items-center">
          <div className="text-white font-serif text-xl">Reaver</div>

        </div>
      </nav>
      <div className="relative z-10 flex items-center h-screen">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl fade-in">
            <h1 className="font-serif text-white text-4xl lg:text-6xl font-normal tracking-tight mb-8">
              <em>Silence</em>
            </h1>

            <p className="font-sans text-gray-200 text-lg lg:text-xl font-light leading-relaxed mb-12 max-w-xl">
              Discover tranquility through mindful meditation and embrace the profound stillness that exists between
              thoughts and breath.
            </p>
            {isSignedIn ?
              <button className="bg-white text-gray-900 font-sans font-medium px-6 py-3 rounded-lg text-base hover:bg-gray-100 hover:scale-105 hover:shadow-lg transition-all duration-300">
                <Link href={'/dashboard/prompt'}>
                  Visit Dashboard
                </Link>
              </button> :
              <SignInButton>
                <button className="bg-white text-gray-900 font-sans font-medium px-6 py-3 rounded-lg text-base hover:bg-gray-100 hover:scale-105 hover:shadow-lg transition-all duration-300">
                  Begin Your Journey
                </button>
              </SignInButton>
            }
          </div>
        </div>
      </div>

    </div>
  )
}
