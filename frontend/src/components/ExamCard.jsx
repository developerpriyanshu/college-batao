import React from 'react';
import { Card, CardContent } from './ui/card';
import { FileText, Calendar, Users, Award } from 'lucide-react';

const ExamCard = ({ exam }) => {
  return (
    <Card className="hover:shadow-lg transition-shadow duration-300 h-full">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-xl mb-1 text-gray-900">{exam.name}</h3>
              <p className="text-sm text-gray-500">{exam.fullName}</p>
            </div>
            <FileText className="h-8 w-8 text-blue-900" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-start">
              <Award className="h-4 w-4 mr-2 text-blue-900 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Category</p>
                <p className="text-sm font-medium text-gray-900">{exam.category}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <Users className="h-4 w-4 mr-2 text-blue-900 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Conducted By</p>
                <p className="text-sm font-medium text-gray-900">{exam.conductedBy}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <Calendar className="h-4 w-4 mr-2 text-blue-900 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Exam Date</p>
                <p className="text-sm font-medium text-gray-900">{exam.examDate}</p>
              </div>
            </div>
          </div>
          
          <div className="pt-3 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-700 mb-1">Eligibility</p>
            <p className="text-xs text-gray-600">{exam.eligibility}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ExamCard;