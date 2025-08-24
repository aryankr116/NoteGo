import React from 'react';
import { MessageSquareHeart } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import SupportForm from './components/SupportForm';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <MessageSquareHeart className="mx-auto h-12 w-12 text-blue-600" />
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Get in Touch
          </h1>
          <p className="mt-4 text-lg text-gray-500">
            We're here to help! Fill out the form below and we'll get back to you as soon as possible.
          </p>
        </div>

        <div className="bg-white shadow rounded-lg p-6 sm:p-8">
          <SupportForm />
        </div>
      </div>
    </div>
  );
}

export default App;