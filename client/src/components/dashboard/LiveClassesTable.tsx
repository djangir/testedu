import { Link } from 'wouter';

interface Teacher {
  id: number;
  firstName: string;
  lastName: string;
  profileImage: string;
}

interface LiveClass {
  id: number;
  title: string;
  course: {
    name: string;
    gradeLevel: string;
    section: string;
  };
  teacher: Teacher;
  startTime: string;
  endTime: string;
  status: string;
}

interface LiveClassesTableProps {
  liveClasses: LiveClass[];
}

const LiveClassesTable = ({ liveClasses }: LiveClassesTableProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };
  
  const formatTime = (startTimeString: string, endTimeString: string) => {
    const startTime = new Date(startTimeString);
    const endTime = new Date(endTimeString);
    return `${startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} - ${endTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
  };
  
  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-roboto font-bold text-neutral-900">Upcoming Live Classes</h2>
        <Link href="/live-classes">
          <a className="text-primary-500 hover:text-primary-700 text-sm font-medium">View All</a>
        </Link>
      </div>
      <div className="bg-white rounded-lg shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200">
            <thead className="bg-neutral-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Class</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Teacher</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Time</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-neutral-200">
              {liveClasses.map((liveClass) => (
                <tr key={liveClass.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-neutral-900">{liveClass.title}</div>
                    <div className="text-sm text-neutral-500">
                      Grade {liveClass.course.gradeLevel} - Section {liveClass.course.section}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img 
                        className="h-8 w-8 rounded-full" 
                        src={liveClass.teacher.profileImage} 
                        alt={`${liveClass.teacher.firstName} ${liveClass.teacher.lastName}`}
                      />
                      <div className="ml-3">
                        <div className="text-sm font-medium text-neutral-900">
                          {liveClass.teacher.firstName} {liveClass.teacher.lastName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">
                    {formatDate(liveClass.startTime)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">
                    {formatTime(liveClass.startTime, liveClass.endTime)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      liveClass.status === 'scheduled' 
                        ? 'bg-secondary-100 text-secondary-800' 
                        : 'bg-neutral-100 text-neutral-800'
                    }`}>
                      {liveClass.status === 'scheduled' ? 'Scheduled' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">
                    {liveClass.status === 'scheduled' ? (
                      <Link href={`/live-classes/${liveClass.id}`}>
                        <a className="px-3 py-1 bg-primary-500 text-white rounded-md hover:bg-primary-600">Join</a>
                      </Link>
                    ) : (
                      <button className="px-3 py-1 bg-neutral-200 text-neutral-700 rounded-md hover:bg-neutral-300">
                        Remind
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LiveClassesTable;
