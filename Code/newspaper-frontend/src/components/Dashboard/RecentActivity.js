import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  UserPlus, 
  CreditCard, 
  FileText, 
  AlertCircle,
  Clock
} from 'lucide-react';
import { dashboardAPI } from '../../services/api';
import Card from '../UI/Card';

const RecentActivity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentActivity();
  }, []);

  const fetchRecentActivity = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getRecentActivity();
      
      // Map the API response to include proper icons and colors
      const activitiesWithIcons = response.data.map(activity => ({
        ...activity,
        icon: getIconForType(activity.type),
        color: getColorForType(activity.type),
        bgColor: getBgColorForType(activity.type)
      }));
      
      setActivities(activitiesWithIcons);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      // Fallback to empty array if API fails
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const getIconForType = (type) => {
    switch (type) {
      case 'subscription': return FileText;
      case 'payment': return CreditCard;
      case 'customer': return UserPlus;
      case 'alert': return AlertCircle;
      default: return FileText;
    }
  };

  const getColorForType = (type) => {
    switch (type) {
      case 'subscription': return 'text-blue-500';
      case 'payment': return 'text-green-500';
      case 'customer': return 'text-purple-500';
      case 'alert': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getBgColorForType = (type) => {
    switch (type) {
      case 'subscription': return 'bg-blue-100 dark:bg-blue-900/20';
      case 'payment': return 'bg-green-100 dark:bg-green-900/20';
      case 'customer': return 'bg-purple-100 dark:bg-purple-900/20';
      case 'alert': return 'bg-red-100 dark:bg-red-900/20';
      default: return 'bg-gray-100 dark:bg-gray-900/20';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Activity
          </h3>
          <Clock className="w-5 h-5 text-gray-400" />
        </div>
        
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-neon-cyan"></div>
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No recent activity
            </div>
          ) : (
          activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <div className={`w-8 h-8 rounded-full ${activity.bgColor} flex items-center justify-center flex-shrink-0`}>
                <activity.icon className={`w-4 h-4 ${activity.color}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">
                  {activity.message}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {activity.time}
                </p>
              </div>
            </motion.div>
          ))
          )}
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-4 text-sm text-neon-cyan hover:text-neon-purple transition-colors font-medium"
        >
          View All Activity
        </motion.button>
      </Card>
    </motion.div>
  );
};

export default RecentActivity;
