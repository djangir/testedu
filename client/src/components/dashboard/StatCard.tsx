interface StatCardProps {
  title: string;
  value: string | number;
  change: {
    value: number;
    isIncrease: boolean;
  };
  icon: string;
  iconBgColor: string;
  iconColor: string;
}

const StatCard = ({ title, value, change, icon, iconBgColor, iconColor }: StatCardProps) => {
  return (
    <div className="dashboard-card">
      <div className="flex justify-between">
        <div>
          <p className="text-neutral-600 text-sm font-semibold">{title}</p>
          <p className="text-neutral-900 text-2xl font-roboto font-bold mt-2">{value}</p>
          <p className={`text-sm font-medium mt-1 ${change.isIncrease ? 'text-secondary-500' : 'text-accent-500'}`}>
            <i className={`fas fa-arrow-${change.isIncrease ? 'up' : 'down'} mr-1`}></i>
            <span>{Math.abs(change.value)}% from last month</span>
          </p>
        </div>
        <div className={`h-12 w-12 ${iconBgColor} rounded-full flex items-center justify-center`}>
          <i className={`${icon} text-xl ${iconColor}`}></i>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
