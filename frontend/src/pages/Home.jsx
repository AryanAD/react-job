import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import CategoryButtons from "../components/CategoryButtons";
import { Link } from "react-router-dom";
import {
  FaBriefcase,
  FaMapMarkerAlt,
  FaRegClock,
  FaUsers,
} from "react-icons/fa";

const Home = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetch("http://localhost:9000/api/jobs")
      .then((res) => res.json())
      .then((data) => {
        // Filter only open jobs and sort by creation date
        const openJobs = data.jobs.filter((job) => job.status === "Open");
        const sortedJobs = openJobs.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setJobs(sortedJobs.slice(0, 6)); // Get only the latest 6 jobs
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch jobs", err);
        setIsLoading(false);
      });
  }, []);

  const handleJobClick = (id) => {
    navigate(`/job-details/${id}`);
  };

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.companyAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.category?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Format date to be more readable
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <div className="relative overflow-hidden text-white bg-gradient-to-r from-blue-900 to-indigo-800">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <div className="container px-4 py-20 mx-auto text-center md:py-32">
          <div className="inline-block px-4 py-2 mb-4 text-sm font-medium tracking-wider text-blue-100 bg-blue-800 rounded-full bg-opacity-30">
            YOUR CAREER JOURNEY STARTS HERE
          </div>
          <h1 className="mb-6 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
            Search, Apply & <br className="hidden sm:block" />
            <span className="text-blue-300">Get Your Dream Jobs</span>
          </h1>
          <p className="max-w-2xl mx-auto mb-10 text-lg text-blue-100">
            Join thousands of professionals finding new opportunities every day.
            The perfect career move is just a search away.
          </p>

          {/* Search component with shadow effect */}
          <div className="max-w-3xl mx-auto transform translate-y-8">
            <SearchBar onSearch={setSearchTerm} />
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="container px-4 pt-20 pb-12 mx-auto">
        <h2 className="mb-6 text-xl font-semibold text-center text-gray-800">
          Explore by Category
        </h2>
        <CategoryButtons />
      </div>

      {/* Latest Jobs Section */}
      <div className="container px-4 py-12 mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-800">
            Latest Job Openings
          </h2>
          <Link
            to="/jobs"
            className="font-medium text-blue-600 hover:text-blue-800"
          >
            View All Jobs →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="p-6 bg-white rounded-lg shadow-sm animate-pulse"
              >
                <div className="w-3/4 h-6 mb-2 bg-gray-200 rounded"></div>
                <div className="w-1/2 h-4 mb-4 bg-gray-200 rounded"></div>
                <div className="h-20 mb-4 bg-gray-200 rounded"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <div
                  key={job._id}
                  className="relative overflow-hidden transition-all duration-300 bg-white border border-gray-100 shadow-sm cursor-pointer rounded-xl hover:shadow-md hover:border-blue-200 group"
                  onClick={() => handleJobClick(job._id)}
                >
                  <div className="p-6">
                    {/* Company Logo with improved positioning */}
                    {job.companyLogo && (
                      <div className="absolute top-6 right-6">
                        <div className="flex items-center justify-center overflow-hidden bg-white border border-gray-200 rounded-lg shadow-sm w-14 h-14">
                          <img
                            src={`http://localhost:9000${job.companyLogo}`}
                            alt="Company Logo"
                            className="object-cover rounded-lg w-14 h-14"
                          />
                        </div>
                      </div>
                    )}

                    {/* Job Title with hover effect */}
                    <h3 className="pr-16 text-xl font-semibold text-gray-900 group-hover:text-blue-700">
                      {job.title}
                    </h3>

                    {/* Category */}
                    {job.category?.name && (
                      <p className="mt-1 text-sm text-gray-600">
                        {job.category.name}
                      </p>
                    )}

                    {/* Location with icon */}
                    <div className="flex items-center mt-2 text-sm text-gray-600">
                      <FaMapMarkerAlt className="mr-2 text-gray-400" />
                      {job.companyAddress}
                    </div>

                    {/* About Job with better formatting */}
                    <div className="pt-4 mt-4 mb-4 border-t border-gray-100">
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {job.aboutJob?.substring(0, 100)}...
                      </p>
                    </div>

                    {/* Job Details */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="flex items-center px-3 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full">
                        <FaBriefcase className="mr-1" /> {job.jobType}
                      </span>
                      <span className="flex items-center px-3 py-1 text-xs font-medium text-purple-800 bg-purple-100 rounded-full">
                        <FaRegClock className="mr-1" /> {job.workType}
                      </span>
                      {job.positions && (
                        <span className="flex items-center px-3 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">
                          <FaUsers className="mr-1" /> {job.positions} Position
                          {job.positions > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>

                    {/* Bottom section with date and button */}
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                      <span className="text-xs text-gray-500">
                        {formatDate(job.createdAt)}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate("/signup", { state: { job } });
                        }}
                        className="px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-700 rounded-full hover:bg-blue-800"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 p-10 text-center">
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <p className="text-lg text-gray-500">
                    No job openings match your search criteria
                  </p>
                  <button
                    onClick={() => setSearchTerm("")}
                    className="px-4 py-2 mt-4 text-sm font-medium text-blue-700 border border-blue-700 rounded-full hover:bg-blue-50"
                  >
                    Clear Search
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Statistics Section */}
      <div className="py-16 bg-gradient-to-r from-gray-100 to-gray-200">
        <div className="container px-4 py-12 mx-auto max-w-7xl">
          <h2 className="mb-12 text-3xl font-bold text-center text-gray-800">
            Why Choose CareerMarg
          </h2>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="p-6 text-center bg-white rounded-lg shadow-sm">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4 text-blue-600 bg-blue-100 rounded-full">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path
                    fillRule="evenodd"
                    d="M3 5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm12 0H5v10h10V5z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h3 className="mb-2 text-xl font-semibold">10K+</h3>
              <p className="text-gray-600">Active Job Listings</p>
            </div>

            <div className="p-6 text-center bg-white rounded-lg shadow-sm">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4 text-green-600 bg-green-100 rounded-full">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                </svg>
              </div>
              <h3 className="mb-2 text-xl font-semibold">2M+</h3>
              <p className="text-gray-600">Users Worldwide</p>
            </div>

            <div className="p-6 text-center bg-white rounded-lg shadow-sm">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4 text-purple-600 bg-purple-100 rounded-full">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z"
                    clipRule="evenodd"
                  />
                  <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
                </svg>
              </div>
              <h3 className="mb-2 text-xl font-semibold">5K+</h3>
              <p className="text-gray-600">Partner Companies</p>
            </div>

            <div className="p-6 text-center bg-white rounded-lg shadow-sm">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4 text-red-600 bg-red-100 rounded-full">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h3 className="mb-2 text-xl font-semibold">90%</h3>
              <p className="text-gray-600">Successful Placements</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Banner */}
      <div className="relative py-20 text-white bg-gradient-to-r from-blue-800 to-indigo-900">
        <div className="container px-4 mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="mb-6 text-3xl font-bold md:text-4xl">
              Join your colleagues, classmates,{" "}
              <br className="hidden sm:block" />
              and friends on <span className="text-blue-300">CareerMarg</span>
            </h2>
            <p className="mb-8 text-blue-200">
              Take the next step in your career journey and connect with top
              employers today.
            </p>
            <div className="flex flex-col justify-center space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => navigate("/signup")}
                className="px-8 py-3 text-lg font-medium text-white transition-colors bg-blue-600 rounded-full shadow-lg hover:bg-blue-700"
              >
                Sign Up for Free
              </button>
              <button
                onClick={() => navigate("/login")}
                className="px-8 py-3 text-lg font-medium text-blue-200 transition-colors border border-blue-400 rounded-full hover:bg-blue-800 hover:text-white"
              >
                Login
              </button>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 bg-blue-500 rounded-full w-96 h-96 opacity-10"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 transform -translate-x-1/2 translate-y-1/2 bg-indigo-600 rounded-full opacity-10"></div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-gray-400 bg-gray-900">
        <div className="container px-4 py-12 mx-auto">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            {/* Logo */}
            <div className="col-span-2 mb-8 md:col-span-1">
              <h2 className="mb-4 text-2xl font-bold text-blue-400">
                Career<span className="text-white">Marg</span>
              </h2>
              <p className="mb-4 text-sm">
                Your trusted job search partner connecting talented
                professionals with leading companies worldwide.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Facebook</span>
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Twitter</span>
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">LinkedIn</span>
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </div>
            </div>

            {/* General */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-white uppercase">
                General
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    to="/signup"
                    className="transition-colors hover:text-white"
                  >
                    Sign Up
                  </Link>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Careers
                  </a>
                </li>
              </ul>
            </div>

            {/* Browse */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-white uppercase">
                Browse
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Jobs
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Learning
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Companies
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Top Categories
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Remote Jobs
                  </a>
                </li>
              </ul>
            </div>

            {/* Business */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-white uppercase">
                Business
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Post a Job
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Recruiter Login
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Plans & Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Success Stories
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="py-6 bg-gray-950">
          <div className="container px-4 mx-auto">
            <div className="flex flex-col items-center justify-between md:flex-row">
              <p className="text-sm">
                © {new Date().getFullYear()} CareerMarg. All rights reserved.
              </p>
              <div className="flex gap-6 mt-4 md:mt-0">
                <a
                  href="#"
                  className="text-sm transition-colors hover:text-white"
                >
                  Privacy Policy
                </a>
                <a
                  href="#"
                  className="text-sm transition-colors hover:text-white"
                >
                  Terms of Service
                </a>
                <a
                  href="#"
                  className="text-sm transition-colors hover:text-white"
                >
                  Cookie Settings
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
