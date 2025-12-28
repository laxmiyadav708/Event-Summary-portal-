import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Trophy,
  Users,
  Award,
  MapPin,
  Phone,
  Mail,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Star,
  BookOpen,
  GraduationCap,
  Zap,
  ArrowRight,
} from 'lucide-react';

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const events = [
    {
      title: 'TechFest 2025',
      date: 'November 15-17, 2025',
      image:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=500&fit=crop',
      summary:
        'Annual technology festival featuring coding competitions, robotics showcases, and tech talks by industry leaders.',
    },
    {
      title: 'Cultural Carnival',
      date: 'December 5, 2025',
      image:
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=500&fit=crop',
      summary:
        'Celebrate diversity with music, dance, drama performances, and cultural exhibitions from students across India.',
    },
    {
      title: 'Startup Summit',
      date: 'November 28, 2025',
      image:
        'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=500&fit=crop',
      summary:
        'Connect with entrepreneurs, investors, and innovators. Pitch competitions with funding opportunities for students.',
    },
    {
      title: 'Sports Week',
      date: 'January 10-15, 2026',
      image:
        'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=500&fit=crop',
      summary:
        'Inter-department sports competitions including cricket, basketball, athletics, and more. Show your team spirit!',
    },
  ];

  const clubs = [
    { name: 'Tech Club', icon: '💻', desc: 'Coding, hackathons, and innovation' },
    { name: 'Cultural Society', icon: '🎭', desc: 'Arts, music, and performances' },
    { name: 'Sports Committee', icon: '⚽', desc: 'Athletics and team sports' },
    { name: 'Literary Club', icon: '📚', desc: 'Writing, debates, and literature' },
    { name: 'Entrepreneurship Cell', icon: '🚀', desc: 'Startups and business ideas' },
    { name: 'Social Service', icon: '🤝', desc: 'Community outreach programs' },
  ];

  const stats = [
    { icon: <MapPin className="w-8 h-8" />, value: '75+ Acres', label: 'Campus Area' },
    {
      icon: <GraduationCap className="w-8 h-8" />,
      value: '10,000+',
      label: 'Students',
    },
    { icon: <BookOpen className="w-8 h-8" />, value: '500+', label: 'Faculty Members' },
    { icon: <Award className="w-8 h-8" />, value: 'NAAC A+', label: 'Accreditation' },
    { icon: <Star className="w-8 h-8" />, value: 'Top 100', label: 'NIRF Ranking' },
    { icon: <Trophy className="w-8 h-8" />, value: '50+', label: 'Active Clubs' },
  ];

  const quickLinks = [
    {
      name: 'Events',
      icon: <Calendar className="w-6 h-6" />,
      desc: 'Campus festivals, workshops & seminars',
    },
    {
      name: 'Hackathons',
      icon: <Zap className="w-6 h-6" />,
      desc: '24-hour coding marathons & tech challenges',
    },
    { name: 'Competitions', icon: <Trophy className="w-6 h-6" />, desc: 'Academic & sports tournaments' },
    { name: 'Clubs', icon: <Users className="w-6 h-6" />, desc: 'Student organizations & communities' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % events.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [events.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % events.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + events.length) % events.length);
  const currentEvent = events[currentSlide];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-green-700 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg p-2">
                <img
                  src="https://images.unsplash.com/photo-1562774053-701939374585?w=200&h=200&fit=crop"
                  alt="GLA Logo"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">GLA University</h1>
                <p className="text-sm text-green-100">Mathura, Uttar Pradesh</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-6">
              {['Events', 'Hackathons', 'Competitions', 'Clubs', 'About Us', 'Contact'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase().replace(' ', '-')}`}
                  className="text-white hover:text-green-100 font-medium transition-colors duration-200"
                >
                  {item}
                </a>
              ))}
            </nav>

            <div className="hidden lg:flex space-x-3">
              <button
                onClick={() => navigate('/auth')}
                className="px-5 py-2 border-2 border-white text-white rounded-lg hover:bg-white hover:text-green-600 transition-all duration-200 font-medium"
              >
                User Login
              </button>
              <button
                onClick={() => navigate('/auth')}
                className="px-5 py-2 bg-white text-green-600 rounded-lg hover:bg-green-50 transition-all duration-200 shadow-md font-medium"
              >
                Admin Login
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden text-white">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="lg:hidden pb-4 space-y-2">
              {['Events', 'Hackathons', 'Competitions', 'Clubs', 'About Us', 'Contact'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase().replace(' ', '-')}`}
                  className="block py-2 text-white hover:text-green-100 font-medium"
                >
                  {item}
                </a>
              ))}
              <div className="flex flex-col space-y-2 pt-2">
                <button
                  onClick={() => navigate('/auth')}
                  className="px-4 py-2 border-2 border-white text-white rounded-lg"
                >
                  User Login
                </button>
                <button onClick={() => navigate('/auth')} className="px-4 py-2 bg-white text-green-600 rounded-lg">
                  Admin Login
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section with University Background */}
      <section className="relative overflow-hidden h-screen">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1562774053-701939374585?w=1920&h=1080&fit=crop"
            alt="GLA University Campus"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center relative z-10">
          <div className="text-center w-full space-y-8">
            <div className="inline-block px-6 py-2 bg-green-600/90 backdrop-blur-md rounded-full text-white font-semibold mb-4">
              Welcome to GLA University Event Portal
            </div>
            <h2 className="text-5xl md:text-7xl font-bold text-white leading-tight">
              Your Gateway to
              <span className="block text-green-400">Campus Excellence</span>
            </h2>
            <p className="text-xl text-gray-200 max-w-3xl mx-auto leading-relaxed">
              Discover events, hackathons, competitions, and clubs. Stay connected with the vibrant GLA community and make your mark on campus life.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <button className="px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 shadow-lg font-semibold flex items-center justify-center space-x-2">
                <span>Explore Events</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button className="px-8 py-4 border-2 border-white text-white rounded-lg hover:bg-white/10 backdrop-blur-sm transition-all duration-200 font-semibold">
                Join Community
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-4">
            {quickLinks.map((link, index) => (
              <a
                key={index}
                href={`#${link.name.toLowerCase()}`}
                className="group block bg-white border-2 border-gray-200 hover:border-green-600 rounded-xl p-6 transition-all duration-300 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-6">
                    <div className="w-14 h-14 bg-green-50 group-hover:bg-green-600 rounded-lg flex items-center justify-center transition-colors duration-300">
                      <div className="text-green-600 group-hover:text-white transition-colors duration-300">
                        {link.icon}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-300">
                        {link.name}
                      </h4>
                      <p className="text-gray-600 mt-1">{link.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-gray-400 group-hover:text-green-600 group-hover:translate-x-2 transition-all duration-300" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Event Carousel */}
      <section id="events" className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-10 items-center">
            <div className="relative w-full lg:w-1/2">
              <img src={currentEvent.image} alt={currentEvent.title} className="rounded-3xl shadow-2xl h-96 w-full object-cover" />
              <button
                onClick={prevSlide}
                className="absolute top-1/2 -left-5 transform -translate-y-1/2 bg-white p-3 rounded-full shadow hover:bg-green-600 hover:text-white transition"
                aria-label="Previous event"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute top-1/2 -right-5 transform -translate-y-1/2 bg-white p-3 rounded-full shadow hover:bg-green-600 hover:text-white transition"
                aria-label="Next event"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="w-full lg:w-1/2 space-y-6">
              <p className="inline-block px-4 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">Upcoming Spotlight</p>
              <h3 className="text-3xl font-bold text-gray-900">{currentEvent.title}</h3>
              <div className="flex items-center space-x-3 text-green-700 font-medium">
                <Calendar className="w-5 h-5" />
                <span>{currentEvent.date}</span>
              </div>
              <p className="text-gray-600 leading-relaxed">{currentEvent.summary}</p>
              <button
                onClick={() => navigate('/auth')}
                className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-xl shadow hover:bg-green-700 transition"
              >
                Register Now
                <ExternalLink className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="about-us" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="bg-gray-50 rounded-2xl p-8 text-center shadow hover:shadow-lg transition">
                <div className="flex justify-center mb-4 text-green-600">{stat.icon}</div>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-gray-500 mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clubs Section */}
      <section id="clubs" className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-green-600 font-semibold uppercase tracking-wide">Student Communities</p>
            <h3 className="text-3xl font-bold text-gray-900 mt-2">Discover Active Clubs</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {clubs.map((club, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-2xl p-6 hover:-translate-y-1 transition-all shadow-sm">
                <div className="text-4xl mb-4">{club.icon}</div>
                <h4 className="text-xl font-semibold text-gray-900">{club.name}</h4>
                <p className="text-gray-600 mt-2">{club.desc}</p>
                <button
                  onClick={() => navigate('/auth')}
                  className="mt-4 text-green-600 font-semibold flex items-center gap-2 hover:gap-3 transition-all"
                >
                  Join Now
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / CTA Section */}
      <section id="contact" className="py-16 bg-green-700 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h3 className="text-3xl font-bold">Need Help Getting Started?</h3>
          <p className="text-lg text-green-100">
            Our student relations team is here to guide you through event registrations, club selections, and portal support.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <a href="tel:+9118001024141" className="flex items-center justify-center gap-3 bg-white text-green-700 rounded-xl px-6 py-3 font-semibold hover:bg-green-50 transition">
              <Phone className="w-5 h-5" />
              +91 1800-102-4141
            </a>
            <a
              href="mailto:support@glauniversity.edu"
              className="flex items-center justify-center gap-3 border border-white rounded-xl px-6 py-3 font-semibold hover:bg-white/10 transition"
            >
              <Mail className="w-5 h-5" />
              support@glauniversity.edu
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
