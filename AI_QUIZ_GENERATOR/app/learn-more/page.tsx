'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Brain, Zap, Target, Award, Users, Clock, BookOpen, Code, Lightbulb, TrendingUp, Shield, Star, CheckCircle, Rocket } from 'lucide-react'
import SimpleNavbar from '../../components/SimpleNavbar'

export default function LearnMorePage() {
  const router = useRouter()

  const features = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: "AI-Powered Generation",
      description: "Our advanced AI creates personalized questions based on your topic and skill level, ensuring relevant and challenging content.",
      gradient: "from-primary to-secondary",
      delay: 0.1
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Adaptive Learning",
      description: "Questions adjust to your performance in real-time, providing the perfect balance of challenge and achievement.",
      gradient: "from-secondary to-accent",
      delay: 0.2
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Instant Feedback",
      description: "Get detailed explanations and personalized feedback to understand your strengths and areas for improvement.",
      gradient: "from-accent to-primary",
      delay: 0.3
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: "Multiple Topics",
      description: "From programming languages to academic subjects, explore a wide range of topics tailored to your interests.",
      gradient: "from-primary to-accent",
      delay: 0.4
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: "Modern Technology",
      description: "Built with Next.js, TypeScript, and cutting-edge AI integration for a seamless learning experience.",
      gradient: "from-secondary to-primary",
      delay: 0.5
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Privacy First",
      description: "Your data stays local with Ollama integration, ensuring complete privacy and security of your learning journey.",
      gradient: "from-accent to-secondary",
      delay: 0.6
    }
  ]

  const benefits = [
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Personalized Learning Path",
      description: "AI adapts to your learning style and pace"
    },
    {
      icon: <Lightbulb className="w-6 h-6" />,
      title: "Smart Question Generation",
      description: "Contextually relevant questions for better retention"
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Progress Tracking",
      description: "Monitor your improvement over time"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Flexible Learning",
      description: "Learn at your own pace, anytime, anywhere"
    }
  ]

  const howItWorks = [
    {
      step: "1",
      title: "Choose Your Topic",
      description: "Select from a wide range of subjects or enter your own custom topic",
      icon: <BookOpen className="w-5 h-5" />
    },
    {
      step: "2",
      title: "Set Your Level",
      description: "Pick your skill level: Beginner, Intermediate, or Advanced",
      icon: <Target className="w-5 h-5" />
    },
    {
      step: "3",
      title: "AI Generates Questions",
      description: "Our AI creates personalized questions just for you",
      icon: <Brain className="w-5 h-5" />
    },
    {
      step: "4",
      title: "Take the Quiz",
      description: "Answer questions and get instant feedback",
      icon: <CheckCircle className="w-5 h-5" />
    },
    {
      step: "5",
      title: "Review & Improve",
      description: "Get detailed feedback and suggestions for improvement",
      icon: <Star className="w-5 h-5" />
    }
  ]



  return (
    <div className="min-h-screen relative">
      {/* Enhanced Static Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-accent/30 to-primary/30 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-secondary/30 to-accent/30 rounded-full blur-3xl"></div>
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-gradient-to-r from-primary/20 to-accent/20 rounded-full blur-3xl"></div>
      </div>
      
      <SimpleNavbar 
        showBackButton={true} 
        onBackClick={() => router.push('/')}
        title="Learn More"
      />
      
      <main className="pt-32 px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Enhanced Hero Section */}
          <motion.div 
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-block mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-3xl flex items-center justify-center mx-auto mb-4">
                <Rocket className="w-10 h-10 text-white" />
              </div>
            </motion.div>
            
            <motion.h1 
              className="text-5xl md:text-7xl font-bold mb-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Discover the Future
              </span>
              <br />
              <span className="text-text-primary">
                of Learning
              </span>
            </motion.h1>
            
            <motion.p 
              className="text-xl md:text-2xl text-text-secondary mb-8 max-w-4xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Experience personalized learning powered by artificial intelligence. 
              Our AI Quiz Generator adapts to your needs, creating the perfect learning experience.
            </motion.p>

            <motion.div
              className="flex flex-wrap justify-center gap-4 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full">
                <Star className="w-5 h-5 text-primary" />
                <span className="text-text-primary font-medium">AI-Powered</span>
              </div>
              <div className="flex items-center gap-2 bg-secondary/10 px-4 py-2 rounded-full">
                <Shield className="w-5 h-5 text-secondary" />
                <span className="text-text-primary font-medium">Privacy First</span>
              </div>
              <div className="flex items-center gap-2 bg-accent/10 px-4 py-2 rounded-full">
                <Zap className="w-5 h-5 text-accent" />
                <span className="text-text-primary font-medium">Instant Results</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Enhanced Features Section */}
          <motion.div 
            className="mb-20"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <motion.h2 
              className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7 }}
            >
              Why Choose AI Quiz Generator?
            </motion.h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div 
                  key={index}
                  className="glass-card p-8 text-center group hover:scale-105 transition-transform duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 + feature.delay }}
                  whileHover={{ y: -5 }}
                >
                  <div className={`w-20 h-20 bg-gradient-to-br ${feature.gradient} rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <div className="text-white">
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold mb-4 text-text-primary">{feature.title}</h3>
                  <p className="text-text-secondary leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Enhanced How It Works Section */}
          <motion.div 
            className="mb-20"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
          >
            <motion.h2 
              className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.3 }}
            >
              How It Works
            </motion.h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
              {howItWorks.map((step, index) => (
                <motion.div 
                  key={index}
                  className="glass-card p-6 text-center group hover:scale-105 transition-transform duration-300"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 1.4 + index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                    <div className="text-white">
                      {step.icon}
                    </div>
                  </div>
                  <div className="w-8 h-8 bg-gradient-to-br from-accent to-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-sm">{step.step}</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-3 text-text-primary">{step.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Enhanced Benefits Section */}
          <motion.div 
            className="mb-20"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.8 }}
          >
            <motion.h2 
              className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.9 }}
            >
              Key Benefits
            </motion.h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              {benefits.map((benefit, index) => (
                <motion.div 
                  key={index}
                  className="glass-card p-8 flex items-start gap-6 group hover:scale-105 transition-transform duration-300"
                  initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 2.0 + index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <div className="text-white">
                      {benefit.icon}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-3 text-text-primary">{benefit.title}</h3>
                    <p className="text-text-secondary leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>



          {/* Enhanced Technology Stack */}
          <motion.div 
            className="mb-20"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.2 }}
          >
            <motion.h2 
              className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 2.3 }}
            >
              Built with Modern Technology
            </motion.h2>
            
            <div className="glass-card p-10">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                                 <motion.div
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.6, delay: 2.4 }}
                   whileHover={{ y: -5 }}
                 >
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Code className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-primary">Next.js 14</h3>
                  <p className="text-text-secondary text-sm">Latest App Router for optimal performance</p>
                </motion.div>
                                 <motion.div
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.6, delay: 2.5 }}
                   whileHover={{ y: -5 }}
                 >
                  <div className="w-16 h-16 bg-gradient-to-br from-secondary to-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-secondary">TypeScript</h3>
                  <p className="text-text-secondary text-sm">Type-safe development for reliability</p>
                </motion.div>
                                 <motion.div
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.6, delay: 2.6 }}
                   whileHover={{ y: -5 }}
                 >
                  <div className="w-16 h-16 bg-gradient-to-br from-accent to-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-accent">Ollama AI</h3>
                  <p className="text-text-secondary text-sm">Local AI processing for privacy</p>
                </motion.div>
                                 <motion.div
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.6, delay: 2.7 }}
                   whileHover={{ y: -5 }}
                 >
                  <div className="w-16 h-16 bg-gradient-to-br from-success to-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-success">Modern CSS</h3>
                  <p className="text-text-secondary text-sm">Glassmorphism and smooth animations</p>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Enhanced CTA Section */}
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.8 }}
          >
            <div className="glass-card p-12">
                             <motion.h2 
                 className="text-4xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ duration: 0.8, delay: 2.9 }}
               >
                Ready to Start Learning?
              </motion.h2>
                             <motion.p 
                 className="text-xl text-text-secondary mb-10 max-w-2xl mx-auto leading-relaxed"
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ duration: 0.8, delay: 3.0 }}
               >
                Join thousands of learners who are already using AI Quiz Generator to improve their skills.
              </motion.p>
                             <motion.button
                 onClick={() => router.push('/quiz-setup')}
                 className="btn btn-primary text-lg px-10 py-5 group hover:scale-105 transition-transform duration-300"
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ duration: 0.8, delay: 3.1 }}
                 whileHover={{ y: -3 }}
               >
                <Rocket className="w-6 h-6 mr-2 group-hover:rotate-12 transition-transform duration-300" />
                Start Your First Quiz
              </motion.button>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
