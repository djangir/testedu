interface Activity {
  id: number;
  title: string;
  description: string;
  date: string;
  type: string;
}

interface ActivityFeedProps {
  activities: Activity[];
}

const ActivityFeed = ({ activities }: ActivityFeedProps) => {
  // Function to get relative time (e.g., "2 hours ago")
  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 172800) {
      return 'Yesterday';
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  };
  
  // Function to get icon based on activity type
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'student-enrollment':
        return 'fas fa-user-plus';
      case 'exam':
        return 'fas fa-file-alt';
      case 'event':
        return 'fas fa-calendar-check';
      case 'announcement':
        return 'fas fa-book';
      default:
        return 'fas fa-graduation-cap';
    }
  };
  
  // Function to get background color based on activity type
  const getActivityBgColor = (type: string) => {
    switch (type) {
      case 'student-enrollment':
        return 'bg-primary-100';
      case 'exam':
        return 'bg-secondary-100';
      case 'event':
        return 'bg-accent-100';
      case 'announcement':
        return 'bg-primary-100';
      default:
        return 'bg-neutral-100';
    }
  };
  
  // Function to get text color based on activity type
  const getActivityTextColor = (type: string) => {
    switch (type) {
      case 'student-enrollment':
        return 'text-primary-500';
      case 'exam':
        return 'text-secondary-500';
      case 'event':
        return 'text-accent-500';
      case 'announcement':
        return 'text-primary-500';
      default:
        return 'text-neutral-700';
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow-card p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-roboto font-bold text-neutral-900">Recent Activities</h3>
        <button className="text-primary-500 hover:text-primary-700">
          <i className="fas fa-sync-alt"></i>
        </button>
      </div>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start">
            <div className={`flex-shrink-0 h-10 w-10 rounded-full ${getActivityBgColor(activity.type)} flex items-center justify-center ${getActivityTextColor(activity.type)}`}>
              <i className={getActivityIcon(activity.type)}></i>
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm text-neutral-900" dangerouslySetInnerHTML={{ __html: activity.description }}></p>
              <p className="text-xs text-neutral-500">{getRelativeTime(activity.date)}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 text-center">
        <a href="#" className="text-primary-500 hover:text-primary-700 text-sm font-medium">View All Activities</a>
      </div>
    </div>
  );
};

export default ActivityFeed;
