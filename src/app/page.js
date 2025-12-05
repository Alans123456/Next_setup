"use client";
import { useState, useEffect } from "react";
import {
  Sun,
  Moon,
  Briefcase,
  Users,
  CheckCircle,
  MapPin,
  Building2,
  TrendingUp,
  Award,
  Clock,
  ArrowRight,
  Zap,
  Target,
  Star,
  Shield,
  Mail,
  Phone,
  Map,
  Send,
} from "lucide-react";
import Images from "next/image";

export default function Home() {
  const [darkMode, setDarkMode] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const stats = [
    { number: "10K+", label: "Active Jobs" },
    { number: "50K+", label: "Job Seekers" },
    { number: "2K+", label: "Companies" },
    { number: "95%", label: "Success Rate" },
  ];

  useEffect(() => {
    const isDarkMode = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    setDarkMode(isDarkMode);

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const handleContactChange = (e) => {
    setContactForm({
      ...contactForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the form data to your backend
    console.log("Contact form submitted:", contactForm);
    setFormSubmitted(true);
    setContactForm({ name: "", email: "", subject: "", message: "" });

    // Reset form status after 5 seconds
    setTimeout(() => setFormSubmitted(false), 5000);
  };

  const jobs = [
    {
      title: "Frontend Developer",
      company: "Tech Solutions Nepal",
      location: "Kathmandu",
      type: "Full-time",
      salary: "NPR 60K-80K",
      posted: "2 hours ago",
      urgent: true,
      logo: "💻",
    },
    {
      title: "Marketing Manager",
      company: "Global Brands",
      location: "Pokhara",
      type: "Full-time",
      salary: "NPR 50K-70K",
      posted: "5 hours ago",
      urgent: false,
      logo: "📈",
    },
    {
      title: "Accountant",
      company: "Finance Corp",
      location: "Lalitpur",
      type: "Full-time",
      salary: "NPR 40K-60K",
      posted: "1 day ago",
      urgent: false,
      logo: "💰",
    },
    {
      title: "UI/UX Designer",
      company: "Creative Studio",
      location: "Kathmandu",
      type: "Full-time",
      salary: "NPR 55K-75K",
      posted: "3 hours ago",
      urgent: true,
      logo: "🎨",
    },
    {
      title: "Sales Executive",
      company: "Tech Corp Nepal",
      location: "Pokhara",
      type: "Full-time",
      salary: "NPR 45K-65K",
      posted: "6 hours ago",
      urgent: false,
      logo: "🤝",
    },
    {
      title: "HR Manager",
      company: "Business Solutions",
      location: "Lalitpur",
      type: "Full-time",
      salary: "NPR 50K-70K",
      posted: "1 day ago",
      urgent: false,
      logo: "👥",
    },
  ];

  const features = [
    {
      title: "Smart Job Matching",
      description:
        "AI-powered algorithm matches you with jobs that fit your skills and experience.",
      icon: <Target className="w-8 h-8" />,
    },
    {
      title: "Top Employers",
      description:
        "Connect with Nepal's leading companies and discover exciting career opportunities.",
      icon: <Building2 className="w-8 h-8" />,
    },
    {
      title: "Career Growth",
      description:
        "Access resume builders, interview prep, and career guidance to accelerate your journey.",
      icon: <TrendingUp className="w-8 h-8" />,
    },
    {
      title: "Verified Companies",
      description:
        "All employers are verified to ensure safe and legitimate job opportunities for you.",
      icon: <Shield className="w-8 h-8" />,
    },
  ];

  const categories = [
    { name: "Technology", count: 1240, icon: "💻" },
    { name: "Finance", count: 856, icon: "💰" },
    { name: "Healthcare", count: 623, icon: "🏥" },
    { name: "Education", count: 445, icon: "📚" },
    { name: "Marketing", count: 789, icon: "📈" },
    { name: "Engineering", count: 934, icon: "⚙️" },
  ];

  // Nepali companies with their logos
  const companies = [
    {
      name: "Nepal Telecom",
      logo: "/NTC.png",
      description: "Telecommunications",
    },
    {
      name: "Nabil Bank",
      logo: "/nabil-bank.png",
      description: "Banking & Finance",
    },
    {
      name: "Chaudhary Group",
      logo: "/CG.svg",
      description: "Conglomerate",
    },
    {
      name: "Himalayan Bank",
      logo: "/HM.png",
      description: "Banking Services",
    },
    {
      name: "Yeti Airlines",
      logo: "/yeti.png",
      description: "Aviation",
    },
    { name: "Ncell", logo: "/NCL.png", description: "Telecom" },
    {
      name: "Siddhartha Bank",
      logo: "/siddhartha.png",
      description: "Financial Services",
    },
    { name: "Pathao", logo: "/pathao.png", description: "delivery system" },
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Software Engineer",
      company: "Tech Solutions",
      content:
        "Found my dream job within 2 weeks! The platform is easy to use and has great opportunities.",
      rating: 5,
      avatar: "👩‍💻",
    },
    {
      name: "Rajesh Kumar",
      role: "Marketing Manager",
      company: "Global Brands",
      content:
        "Rojgari helped me transition to a better role with higher pay. Highly recommend!",
      rating: 5,
      avatar: "👨‍💼",
    },
    {
      name: "Sita Thapa",
      role: "HR Specialist",
      company: "Finance Corp",
      content:
        "Best job portal in Nepal! Got multiple interview calls within days of creating my profile.",
      rating: 5,
      avatar: "👩‍🏫",
    },
  ];

  return (
    <div className={`min-h-screen ${darkMode ? "dark" : ""}`}>
      <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        {/* Header */}
        <header
          className={`fixed top-0 w-full z-50 transition-all duration-300 ${
            scrolled
              ? "bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg shadow-lg"
              : "bg-white/50 dark:bg-gray-900/50 backdrop-blur-md"
          }`}
        >
          <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16 ml-5">
              <div className="flex items-center group cursor-pointer">
                <span className="text-2xl font-bold text-red-600 dark:text-red-500 transition-transform group-hover:scale-110 duration-300">
                  Roj
                  <span className="text-gray-900 dark:text-gray-100">गारी</span>
                </span>
              </div>

              <div className="flex items-center space-x-4">
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all hover:scale-110 duration-300"
                  aria-label="Toggle theme"
                >
                  {darkMode ? (
                    <Sun className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <Moon className="w-5 h-5 text-indigo-600" />
                  )}
                </button>
                <a
                  href="/signup"
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all hover:scale-105 duration-300 font-medium shadow-lg hover:shadow-red-500/50"
                >
                  Register Now
                </a>
                <a
                  href="/login"
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all hover:scale-105 duration-300 font-medium shadow-lg hover:shadow-red-500/50"
                >
                  Log in
                </a>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="pt-32 pb-20 bg-gradient-to-br from-red-50 via-orange-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative overflow-hidden">
          {/* Background Circles */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-10 w-72 h-72 bg-red-500 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-orange-500 rounded-full blur-3xl animate-pulse delay-1000"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Two Columns : Left Text & Right Image */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              {/* LEFT CONTENT */}
              <div className="text-center md:text-left">
                <div className="inline-flex items-center space-x-2 bg-red-100 dark:bg-red-900/30 px-4 py-2 rounded-full mb-6 animate-bounce">
                  <Zap className="w-4 h-4 text-red-600 dark:text-red-500" />
                  <span className="text-sm font-medium text-red-600 dark:text-red-500">
                    12 New Jobs Posted Today
                  </span>
                </div>

                <h1 className="text-5xl md:text-6xl font-extrabold mb-6 animate-fade-in leading-tight">
                  Find Your Dream Job in{" "}
                  <span className="text-red-600 dark:text-red-500 inline-block hover:scale-110 transition-transform duration-300">
                    Nepal
                  </span>
                </h1>

                <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-lg">
                  Rojgari connects talented job seekers with top employers
                  across Nepal. Join thousands of professionals who found their
                  perfect career match with us.
                </p>

                <a
                  href="#register"
                  className="inline-flex items-center px-10 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all hover:scale-105 duration-300 font-semibold shadow-2xl hover:shadow-red-500/50 text-lg"
                >
                  Get Started - It's Free!
                  <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </div>

              {/* RIGHT IMAGE */}
              <div className="flex justify-center md:justify-end">
                <Images
                  src="/Employee.png" // your transparent PNG image
                  alt="Employee"
                  width={650}
                  height={650}
                  className="object-contain drop-shadow-2xl hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>

          {/* FULL-WIDTH STATS SECTION */}
          <div className="mt-20 w-full px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="text-center p-6 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl hover:scale-105 transition-transform duration-300 shadow-lg"
                  >
                    <div className="text-4xl font-bold text-red-600 dark:text-red-500 mb-2">
                      {stat.number}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400 font-medium">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Trusted Companies Section Updated */}
        <section className="py-16 bg-white dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Trusted by Top Nepali Companies
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Join leading organizations across Nepal
              </p>
            </div>

            {/* 2 rows layout like image */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10 justify-center-safe">
              {companies.map((company, index) => (
                <div
                  key={index}
                  className="relative flex flex-col items-center justify-center p-6 rounded-xl transition-all duration-300 group hover:bg-gray-100 dark:hover:bg-gray-800 hover:shadow-md"
                >
                  {/* Logo */}
                  <div className="relative w-24 h-24 mb-4 transition-transform duration-300 group-hover:scale-110">
                    <Images
                      src={company.logo}
                      alt={company.name}
                      fill
                      className="object-contain"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  </div>

                  {/* Hover reveal text */}
                  <div className="text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <h3 className="text-sm font-semibold">{company.name}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {company.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Job Categories
        <section className="py-16 bg-gray-50 dark:bg-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Browse by Category
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Explore opportunities across diverse industries
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((category, index) => (
                <div
                  key={index}
                  className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-red-500 dark:hover:border-red-500 transition-all hover:scale-105 duration-300 cursor-pointer bg-white dark:bg-gray-900 group hover:shadow-xl"
                >
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                    {category.icon}
                  </div>
                  <h3 className="font-semibold mb-1 group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {category.count} jobs
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section> */}

        {/* Latest Jobs Section */}
        <section className="py-16 bg-white dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Latest Job Openings
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Fresh opportunities posted by top companies
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job, index) => (
                <div
                  key={index}
                  className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-2xl transition-all duration-300 bg-white dark:bg-gray-800 group hover:scale-105 hover:border-red-500 dark:hover:border-red-500 relative overflow-hidden"
                >
                  {job.urgent && (
                    <div className="absolute top-4 right-4 bg-red-600 text-white text-xs px-3 py-1 rounded-full font-semibold animate-pulse">
                      URGENT
                    </div>
                  )}
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                      {job.logo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg mb-1 group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors">
                        {job.title}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <Building2 className="w-4 h-4 mr-1" />
                        <span className="truncate">{job.company}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-sm font-semibold text-red-600 dark:text-red-500">
                          {job.salary}
                        </span>
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="w-3 h-3 mr-1" />
                          {job.posted}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Want to see more jobs and apply?
              </p>
              <a
                href="#register"
                className="inline-block px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all hover:scale-105 duration-300 font-medium shadow-lg hover:shadow-red-500/50"
              >
                Register to View All Jobs
              </a>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-gray-50 dark:bg-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Why Choose Rojgari?
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                We provide the best platform for job seekers and employers in
                Nepal with our innovative features.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="text-center p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-red-500 dark:hover:border-red-500 transition-all duration-300 hover:scale-105 group bg-white dark:bg-gray-900 shadow-lg"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 text-white rounded-xl mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 bg-white dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Success Stories
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Hear from professionals who found their dream jobs
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <div
                  key={index}
                  className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-5 h-5 text-yellow-500 fill-yellow-500"
                      />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mb-4 italic">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-lg mr-3">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <h4 className="font-semibold">{testimonial.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {testimonial.role} at {testimonial.company}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Form Section */}
        <section id="contact" className="py-16 bg-gray-50 dark:bg-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Get In Touch
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Have questions? We're here to help!
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-12">
              {/* Contact Information */}
              <div className="space-y-8">
                <div>
                  <h3 className="text-2xl font-bold mb-4 text-red-600 dark:text-red-500">
                    Contact Information
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Reach out to us for any inquiries, support, or partnership
                    opportunities. We're always happy to help!
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="w-6 h-6 text-red-600 dark:text-red-500" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Email Us</h4>
                      <p className="text-gray-600 dark:text-gray-400">
                        info@rojgari.com
                      </p>
                      <p className="text-gray-600 dark:text-gray-400">
                        support@rojgari.com
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Phone className="w-6 h-6 text-red-600 dark:text-red-500" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Call Us</h4>
                      <p className="text-gray-600 dark:text-gray-400">
                        +977 1 4123456
                      </p>
                      <p className="text-gray-600 dark:text-gray-400">
                        +977 9801234567
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Map className="w-6 h-6 text-red-600 dark:text-red-500" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Visit Us</h4>
                      <p className="text-gray-600 dark:text-gray-400">
                        Rojgari Plaza
                        <br />
                        Kamaladi, Kathmandu
                        <br />
                        Nepal
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700">
                {formSubmitted ? (
                  <div className="text-center py-8">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold mb-2 text-green-600">
                      Message Sent!
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Thank you for contacting us. We'll get back to you within
                      24 hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label
                          htmlFor="name"
                          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                        >
                          Full Name *
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={contactForm.name}
                          onChange={handleContactChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white transition-colors"
                          placeholder="Your full name"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="email"
                          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                        >
                          Email Address *
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={contactForm.email}
                          onChange={handleContactChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white transition-colors"
                          placeholder="your.email@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="subject"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >
                        Subject *
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={contactForm.subject}
                        onChange={handleContactChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white transition-colors"
                        placeholder="What is this regarding?"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >
                        Message *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows="5"
                        value={contactForm.message}
                        onChange={handleContactChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white transition-colors resize-none"
                        placeholder="Tell us how we can help you..."
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full px-6 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all hover:scale-105 duration-300 font-semibold text-lg shadow-lg hover:shadow-red-500/50 flex items-center justify-center"
                    >
                      Send Message <Send className="w-5 h-5 ml-2" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Registration Section */}
        <section
          id="register"
          className="py-20 bg-gradient-to-br from-red-50 via-orange-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Ready to Start Your Journey?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Join thousands of professionals and find your perfect job today!
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              <div className="p-8 border-2 border-red-500 dark:border-red-500 rounded-2xl bg-white dark:bg-gray-800 transition-all duration-300 hover:scale-105 hover:shadow-2xl group">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4">
                  I'm Looking for a Job
                </h3>
                <ul className="space-y-3 mb-6">
                  {[
                    "Create a professional profile in minutes",
                    "Get matched with relevant jobs instantly",
                    "Apply to multiple jobs with one click",
                    "Receive job alerts tailored to you",
                    "Track your applications in one place",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-red-600 dark:text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-600 dark:text-gray-400">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
                <button className="w-full px-6 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all hover:scale-105 duration-300 font-semibold text-lg shadow-lg hover:shadow-red-500/50">
                  Register as Job Seeker
                </button>
              </div>

              <div className="p-8 border-2 border-orange-500 dark:border-orange-500 rounded-2xl bg-white dark:bg-gray-800 transition-all duration-300 hover:scale-105 hover:shadow-2xl group">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Briefcase className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4">I'm Hiring Talent</h3>
                <ul className="space-y-3 mb-6">
                  {[
                    "Post unlimited jobs and reach thousands",
                    "Access verified candidate profiles",
                    "Manage applications efficiently",
                    "Get priority support from our team",
                    "Build and promote your employer brand",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-orange-600 dark:text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-600 dark:text-gray-400">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
                <button className="w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg hover:from-orange-600 hover:to-red-700 transition-all hover:scale-105 duration-300 font-semibold text-lg shadow-lg">
                  Register as Employer
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 dark:bg-black text-gray-300 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-8">
              <div>
                <div className="text-2xl font-bold text-red-500 mb-4">
                  Roj<span className="text-white">गारी</span>
                </div>
                <p className="text-gray-400 text-sm mb-4">
                  Nepal's leading job portal connecting talented job seekers
                  with top employers.
                </p>
                <div className="flex items-center space-x-2">
                  <Award className="w-5 h-5 text-red-500" />
                  <span className="text-sm">Award-winning platform 2024</span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-4 text-white">
                  For Job Seekers
                </h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a
                      href="#register"
                      className="hover:text-red-500 transition-colors"
                    >
                      Register Now
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-red-500 transition-colors"
                    >
                      Browse Jobs
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-red-500 transition-colors"
                    >
                      Career Advice
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-red-500 transition-colors"
                    >
                      Success Stories
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-4 text-white">For Employers</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a
                      href="#register"
                      className="hover:text-red-500 transition-colors"
                    >
                      Post a Job
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-red-500 transition-colors"
                    >
                      Pricing Plans
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-red-500 transition-colors"
                    >
                      Employer Resources
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-red-500 transition-colors"
                    >
                      Contact Sales
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-4 text-white">Contact Us</h4>
                <ul className="space-y-2 text-sm">
                  <li>Kathmandu, Nepal</li>
                  <li className="hover:text-red-500 transition-colors cursor-pointer">
                    info@rojgari.com
                  </li>
                  <li>+977 1 4123456</li>
                </ul>
              </div>
            </div>

            <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
              © {new Date().getFullYear()} Rojgari. All rights reserved. Made
              with ❤️ in Nepal
            </div>
          </div>
        </footer>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
      `}</style>
    </div>
  );
}
