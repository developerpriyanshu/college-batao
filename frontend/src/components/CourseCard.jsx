import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, ArrowRight } from 'lucide-react';
import { Card, CardContent } from './ui/card';

const CourseCard = ({ course }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    // Navigate to colleges filtered by course type
    if (course.collegeType) {
      navigate(`/colleges?type=${encodeURIComponent(course.collegeType)}`);
    } else {
      navigate('/colleges');
    }
  };

  return (
    <Card
      onClick={handleClick}
      className="hover:shadow-lg transition-all duration-300 group cursor-pointer hover:border-blue-200 hover:-translate-y-0.5"
    >
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-xl mb-1 text-gray-900 group-hover:text-blue-900 transition-colors duration-300">
                {course.name}
              </h3>
              <span className="inline-block px-3 py-1 bg-blue-50 text-blue-900 text-xs font-semibold rounded-full">
                {course.category}
              </span>
            </div>
            <BookOpen className="h-8 w-8 text-blue-900 group-hover:scale-110 transition-transform" />
          </div>

          <p className="text-sm text-gray-600">{course.description}</p>

          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-4 w-4 mr-2 text-blue-900" />
            <span>{course.duration}</span>
          </div>

          <div className="pt-3 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-700 mb-2">Popular Streams:</p>
            <div className="flex flex-wrap gap-2">
              {course.streams.slice(0, 3).map((stream, index) => (
                <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                  {stream}
                </span>
              ))}
              {course.streams.length > 3 && (
                <span className="text-xs text-blue-900 font-medium px-2 py-1">
                  +{course.streams.length - 3} more
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs text-blue-600 font-semibold group-hover:gap-2 transition-all">
            <span>View Colleges</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CourseCard;