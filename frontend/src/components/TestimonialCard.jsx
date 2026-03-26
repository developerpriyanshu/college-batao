import React from 'react';
import { Card, CardContent } from './ui/card';
import { Quote, Star, CheckCircle2 } from 'lucide-react'; // Fix: Change material to react

const TestimonialCard = ({ testimonial }) => {
  const initial = testimonial.name?.charAt(0) || 'U';

  return (
    <Card className="group hover:shadow-xl transition-all duration-300 h-full border-gray-100 flex flex-col bg-white overflow-hidden">
      {/* Top Accent Line */}
      <div className="h-1 w-full bg-blue-900 opacity-0 group-hover:opacity-100 transition-opacity" />

      <CardContent className="p-7 flex flex-col h-full">
        {/* Quote & Stars Header */}
        <div className="flex justify-between items-start mb-6">
          <Quote className="h-8 w-8 text-blue-900 opacity-20 group-hover:opacity-40 transition-opacity" />
          <div className="flex items-center gap-0.5 bg-gray-50 px-2 py-1 rounded-full">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-3 w-3 ${i < testimonial.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-200'}`}
              />
            ))}
          </div>
        </div>

        {/* Testimonial Message */}
        <div className="flex-grow">
          <p className="text-gray-700 text-[0.95rem] leading-relaxed italic font-medium">
            "{testimonial.message}"
          </p>
        </div>

        {/* User Info Section */}
        <div className="mt-8 pt-5 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="h-11 w-11 rounded-full bg-gradient-to-tr from-blue-900 to-blue-700 flex items-center justify-center text-white font-bold text-sm shadow-md">
              {initial}
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <p className="font-bold text-gray-900 text-sm leading-none">{testimonial.name}</p>
                {/* Verified Badge */}
                <div className="flex items-center gap-1 bg-green-50 px-1.5 py-0.5 rounded text-[10px] font-bold text-green-700 border border-green-100">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  VERIFIED
                </div>
              </div>
              <div className="mt-1 flex flex-col">
                <span className="text-[11px] font-semibold text-blue-800 tracking-wide uppercase">
                  {testimonial.course}
                </span>
                <span className="text-[10px] text-gray-500 font-medium">
                  {testimonial.college}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TestimonialCard;