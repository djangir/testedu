interface Student {
  id: number;
  firstName: string;
  lastName: string;
  profileImage: string;
  gradeLevel: string;
  section: string;
}

interface StudentPerformance {
  student: Student;
  subject: string;
  progress: number;
}

interface StudentPerformanceTableProps {
  performances: StudentPerformance[];
}

const StudentPerformanceTable = ({ performances }: StudentPerformanceTableProps) => {
  return (
    <div className="bg-white rounded-lg shadow-card p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-roboto font-bold text-neutral-900">Student Performance</h3>
        <select className="text-sm border border-neutral-300 rounded-md py-1 px-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option>All Grades</option>
          <option>Grade 9</option>
          <option>Grade 10</option>
          <option>Grade 11</option>
          <option>Grade 12</option>
        </select>
      </div>
      <div className="overflow-hidden">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Student</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Subject</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Progress</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-neutral-200">
            {performances.map((performance, index) => (
              <tr key={`${performance.student.id}-${performance.subject}`}>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center">
                    <img 
                      className="h-8 w-8 rounded-full" 
                      src={performance.student.profileImage} 
                      alt={`${performance.student.firstName} ${performance.student.lastName}`}
                    />
                    <div className="ml-3">
                      <div className="text-sm font-medium text-neutral-900">
                        {performance.student.firstName} {performance.student.lastName}
                      </div>
                      <div className="text-xs text-neutral-500">
                        Grade {performance.student.gradeLevel}{performance.student.section}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-neutral-900">{performance.subject}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-full bg-neutral-200 rounded-full h-2.5">
                      <div 
                        className={`${getProgressColor(performance.progress)} h-2.5 rounded-full`} 
                        style={{ width: `${performance.progress}%` }}
                      ></div>
                    </div>
                    <span className="ml-2 text-sm text-neutral-900">{performance.progress}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 text-center">
        <a href="#" className="text-primary-500 hover:text-primary-700 text-sm font-medium">View Full Report</a>
      </div>
    </div>
  );
};

// Helper function to determine progress bar color based on performance
const getProgressColor = (progress: number) => {
  if (progress >= 90) {
    return 'bg-secondary-500';
  } else if (progress >= 70) {
    return 'bg-primary-500';
  } else if (progress >= 50) {
    return 'bg-accent-500';
  } else {
    return 'bg-neutral-500';
  }
};

export default StudentPerformanceTable;
