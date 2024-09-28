import React from 'react';
import Link from 'next/link';

const BlockedPage = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center">
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-lg w-full">
        <div className="flex flex-col items-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-24 w-24 text-blue-600 mb-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M18.364 5.636l-1.414 1.414M6.343 17.657l-1.414-1.414M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Account Blocked</h1>
          <p className="text-gray-600 text-center mb-6">
            Your account has been blocked. Please contact our support team for further assistance.
          </p>
          <Link href="../ContactUs" className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-all duration-300">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BlockedPage;
