import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, FileText, MessageCircle, Users, Scale, ArrowRight, Star } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: "PDF Document Analysis",
      description: "Upload and analyze legal PDF documents with AI-powered insights tailored to Indian law.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: <MessageCircle className="w-8 h-8" />,
      title: "Interactive Chat Interface",
      description: "Engage in natural conversations about legal matters with our specialized AI assistant.",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Indian Law Specialization",
      description: "Trained specifically on Indian legal frameworks, statutes, and judicial precedents.",
      color: "from-green-500 to-emerald-500"
    }
  ];

  const creators = [
    {
      name: "Aditya CP",
      role: "Frontend Developer",
      github: "VAMPIR4894",
      color: "from-blue-500 to-purple-600"
    },
    {
      name: "Ankit Arjunagi",
      role: "Full Stack Developer",
      github: "AnkitArjunag",
      color: "from-purple-500 to-pink-600"
    },
    {
      name: "Abhay Revankar",
      role: "Backend Developer",
      github: "AbhayRevankar25",
      color: "from-green-500 to-blue-600"
    },
    {
      name: "Akash Anand",
      role: "AI/ML Engineer",
      github: "akash-anand",
      color: "from-orange-500 to-red-600"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-900 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/30 rounded-full filter blur-xl animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-purple-500/30 rounded-full filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-pink-500/30 rounded-full filter blur-xl animate-blob animation-delay-4000"></div>
        <div className="absolute top-1/2 right-1/3 w-72 h-72 bg-indigo-500/30 rounded-full filter blur-xl animate-blob animation-delay-6000"></div>
        <div className="absolute bottom-1/3 right-1/2 w-72 h-72 bg-cyan-500/30 rounded-full filter blur-xl animate-blob animation-delay-8000"></div>
      </div>

      {/* Theme Toggle Button - Fixed Position */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle 
          size="md"
        />
      </div>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full blur opacity-75 animate-pulse"></div>
              <Scale className="relative h-16 w-16 text-blue-400" />
            </div>
          </div>
          <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">
            Legify AI
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
            Your intelligent legal assistant trained on Indian law. Get instant insights, 
            analyze documents, and navigate complex legal matters with confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => navigate('/auth')}
              className="group bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 flex items-center space-x-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* What is Legify AI */}
        <div className="mb-16 bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-500">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-6 text-center">
            What is Legify AI?
          </h2>
          <p className="text-lg text-gray-300 text-center max-w-4xl mx-auto leading-relaxed">
            Legify AI is an advanced artificial intelligence chatbot specifically designed and trained 
            on Indian legal systems. Our AI assistant helps legal professionals, students, and citizens 
            understand complex legal concepts, analyze documents, and get preliminary legal guidance 
            based on Indian statutes, case laws, and legal precedents.
          </p>
        </div>

        {/* Key Features */}
        <div className="mb-16">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-12 text-center">
            Key Features
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={feature.title} className="group bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl p-6 rounded-3xl shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-500 hover:scale-[1.02]">
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <div className="text-white">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
            
        {/* 
        <div className="mb-16">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-12 text-center">
            Technical Specifications
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20 hover:scale-105 transition-all duration-300 group">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Frontend Framework</h3>
              <p className="text-gray-300 mb-3">React 18 with TypeScript</p>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Modern component architecture</li>
                <li>• Type-safe development</li>
                <li>• Vite build system</li>
              </ul>
            </div>

            <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20 hover:scale-105 transition-all duration-300 group">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Backend API</h3>
              <p className="text-gray-300 mb-3">FastAPI with Python</p>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• High-performance async</li>
                <li>• Auto API documentation</li>
                <li>• RESTful endpoints</li>
              </ul>
            </div>

            <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20 hover:scale-105 transition-all duration-300 group">
              <div className="bg-gradient-to-r from-orange-500 to-red-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7c0-2.21-3.582-4-8-4S4 4.79 4 7zm0 5c0 2.21 3.582 4 8 4s8-1.79 8-4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Database</h3>
              <p className="text-gray-300 mb-3">MongoDB with GridFS</p>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• NoSQL flexibility</li>
                <li>• File storage support</li>
                <li>• Scalable architecture</li>
              </ul>
            </div>

            <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20 hover:scale-105 transition-all duration-300 group">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">AI Engine</h3>
              <p className="text-gray-300 mb-3">Google Gemini AI</p>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Advanced NLP processing</li>
                <li>• Legal context understanding</li>
                <li>• Multi-modal analysis</li>
              </ul>
            </div>

            <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20 hover:scale-105 transition-all duration-300 group">
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Authentication</h3>
              <p className="text-gray-300 mb-3">JWT Token Security</p>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Secure user sessions</li>
                <li>• Protected routes</li>
                <li>• Password encryption</li>
              </ul>
            </div>

            <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20 hover:scale-105 transition-all duration-300 group">
              <div className="bg-gradient-to-r from-teal-500 to-cyan-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Responsive Design</h3>
              <p className="text-gray-300 mb-3">Tailwind CSS Framework</p>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Mobile-first approach</li>
                <li>• Cross-device compatibility</li>
                <li>• Modern UI components</li>
              </ul>
            </div>
          </div>
        </div> */}
        
        {/* Team Section */}
        <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent mb-8 text-center">
            Meet Our Team
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {creators.map((creator, index) => (
              <div key={creator.name} className="text-center group">
                <div className={`bg-gradient-to-r ${creator.color} w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  <Users className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">
                  {creator.name}
                </h3>
                <a
                  href={`https://github.com/${creator.github}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition-colors group-hover:underline"
                >
                  <span className="text-sm">@{creator.github}</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
