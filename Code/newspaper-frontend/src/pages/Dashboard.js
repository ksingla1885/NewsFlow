import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserCheck, 
  Newspaper, 
  CreditCard,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardAPI } from '../services/api';
import StatsCard from '../components/Dashboard/StatsCard';
import RevenueChart from '../components/Dashboard/RevenueChart';
import RecentActivity from '../components/Dashboard/RecentActivity';

const Dashboard = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalCustomers: 0,
    totalHawkers: 0,
    totalNewspapers: 0,
    totalSubscriptions: 0,
    totalBills: 0,
    unpaidBills: 0
  });

  // Fetch dashboard data from API
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardAPI.getStats();
      const data = response.data;
      
      setDashboardData(data);
      
      // Use actual revenue from backend
      setStats([
        {
          title: 'Total Customers',
          value: data.totalCustomers.toString(),
          change: '12%',
          changeType: 'positive',
          icon: Users,
          color: 'cyan'
        },
        {
          title: 'Active Hawkers',
          value: data.totalHawkers.toString(),
          change: '3%',
          changeType: 'positive',
          icon: UserCheck,
          color: 'purple'
        },
        {
          title: 'Newspapers',
          value: data.totalNewspapers.toString(),
          change: '1',
          changeType: 'positive',
          icon: Newspaper,
          color: 'blue'
        },
        {
          title: 'Monthly Revenue',
          value: `₹${(data.totalRevenue || 0).toLocaleString()}`,
          change: '18%',
          changeType: 'positive',
          icon: TrendingUp,
          color: 'green'
        }
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
      
      // Fallback to default stats if API fails
      setStats([
        {
          title: 'Total Customers',
          value: '0',
          change: '0%',
          changeType: 'neutral',
          icon: Users,
          color: 'cyan'
        },
        {
          title: 'Active Hawkers',
          value: '0',
          change: '0%',
          changeType: 'neutral',
          icon: UserCheck,
          color: 'purple'
        },
        {
          title: 'Newspapers',
          value: '0',
          change: '0',
          changeType: 'neutral',
          icon: Newspaper,
          color: 'blue'
        },
        {
          title: 'Monthly Revenue',
          value: '₹0',
          change: '0%',
          changeType: 'neutral',
          icon: TrendingUp,
          color: 'green'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome back! Here's what's happening with your newspaper business.
          </p>
        </div>
        
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-r from-neon-cyan to-neon-purple p-3 rounded-lg"
        >
          <TrendingUp className="w-6 h-6 text-white" />
        </motion.div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatsCard
            key={stat.title}
            {...stat}
            index={index}
          />
        ))}
      </div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div>
          <RecentActivity />
        </div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <motion.div
          whileHover={{ scale: 1.02, y: -2 }}
          className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white cursor-pointer"
        >
          <Users className="w-8 h-8 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Add New Customer</h3>
          <p className="text-blue-100">Register a new customer to the system</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02, y: -2 }}
          className="bg-gradient-to-r from-green-500 to-teal-600 rounded-xl p-6 text-white cursor-pointer"
        >
          <CreditCard className="w-8 h-8 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Generate Bills</h3>
          <p className="text-green-100">Create monthly bills for customers</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02, y: -2 }}
          className="bg-gradient-to-r from-orange-500 to-red-600 rounded-xl p-6 text-white cursor-pointer"
        >
          <AlertTriangle className="w-8 h-8 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Pending Payments</h3>
          <p className="text-orange-100">View and manage overdue payments</p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
