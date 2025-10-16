import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Newspaper, DollarSign, Users, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { newspaperAPI, subscriptionAPI } from '../services/api';
import Button from '../components/UI/Button';
import DataTable from '../components/UI/DataTable';
import Modal from '../components/UI/Modal';
import Input from '../components/UI/Input';
import Card from '../components/UI/Card';

const Newspapers = () => {
  const [newspapers, setNewspapers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNewspaper, setEditingNewspaper] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    pricePerDay: ''
  });

  // Fetch newspapers from API
  useEffect(() => {
    fetchNewspapers();
  }, []);

  const fetchNewspapers = async () => {
    try {
      console.log('=== DEBUG: Starting fetchNewspapers ===');

      // Fetch all required data
      const [newspapersResponse, subscriptionsResponse] = await Promise.all([
        newspaperAPI.getAll(),
        subscriptionAPI.getAll()
      ]);

      console.log('Newspapers Response:', newspapersResponse);
      console.log('Subscriptions Response:', subscriptionsResponse);

      // Validate API responses
      if (!newspapersResponse?.data || !Array.isArray(newspapersResponse.data)) {
        console.error('Newspapers API did not return valid data');
        toast.error('Failed to load newspapers data');
        return;
      }

      // Check if subscriptions data is available
      let subscriptionsData = [];
      if (subscriptionsResponse?.data && Array.isArray(subscriptionsResponse.data)) {
        subscriptionsData = subscriptionsResponse.data;
        console.log('Subscriptions data available, count:', subscriptionsData.length);
      } else {
        console.warn('No subscriptions data available, using newspaper data only');
        // Don't show error toast for missing subscription data, just log it
        console.warn('Subscription API may not be available or returning unexpected format');
      }

      // Calculate real subscriber counts and revenue based on actual subscription data
      const newspapersWithRealData = newspapersResponse.data.map(newspaper => {
        console.log('=== DEBUG: Processing newspaper ===');
        console.log('Newspaper:', newspaper);
        console.log('Newspaper ID:', newspaper.id);
        console.log('Newspaper pricePerDay:', newspaper.pricePerDay);
        console.log('Newspaper price_per_day:', newspaper.price_per_day);
        console.log('Newspaper price:', newspaper.price);

        // Default values
        let subscribers = 0;
        let revenue = 0;

        if (subscriptionsData.length > 0) {
          console.log('Total subscriptions in API:', subscriptionsData.length);

          // Log first few subscriptions to understand structure
          subscriptionsData.slice(0, 3).forEach((sub, index) => {
            console.log(`Subscription ${index + 1}:`, sub);
          });

          // Count active subscriptions for this newspaper
          const newspaperSubscriptions = subscriptionsData.filter(subscription => {
            console.log('=== Checking subscription for newspaper match ===');
            console.log('Current subscription:', subscription);

            // Extract newspaper ID from subscription
            let newspaperId = null;
            if (subscription.newspaperId !== undefined) {
              newspaperId = subscription.newspaperId;
            } else if (subscription.newspaper && typeof subscription.newspaper === 'object' && subscription.newspaper.id !== undefined) {
              newspaperId = subscription.newspaper.id;
            } else if (subscription.newspaper_id !== undefined) {
              newspaperId = subscription.newspaper_id;
            }

            // Check if subscription is active - handle different status field names
            let isActive = false;
            if (subscription.status === 'Active' || subscription.status === 'active') {
              isActive = true;
            } else if (subscription.isActive === true || subscription.active === true) {
              isActive = true;
            } else {
              // Calculate status based on dates (same logic as Subscriptions page)
              const today = new Date();
              const startDate = subscription.startDate ? new Date(subscription.startDate) : null;
              const endDate = subscription.endDate ? new Date(subscription.endDate) : null;

              console.log('Date calculation - Today:', today, 'Start:', startDate, 'End:', endDate);

              if (startDate && !isNaN(startDate.getTime())) {
                if (startDate <= today) {
                  if (!endDate || (endDate && !isNaN(endDate.getTime()) && endDate >= today)) {
                    isActive = true; // Started and not ended, or end date is in future
                  }
                }
              }

              console.log('Date-based status calculation result:', isActive);
            }

            console.log('Extracted newspaper ID:', newspaperId);
            console.log('Target newspaper ID:', newspaper.id);
            console.log('Subscription status:', subscription.status, 'Calculated active:', isActive);
            console.log('ID Match:', newspaperId === newspaper.id);

            // Check if this subscription belongs to current newspaper and is active
            const belongsToNewspaper = newspaperId === newspaper.id;

            console.log('Belongs to newspaper:', belongsToNewspaper, 'Is active:', isActive);

            return belongsToNewspaper && isActive;
          });

          subscribers = newspaperSubscriptions.length;
          console.log(`Found ${subscribers} active subscriptions for ${newspaper.name}`);

          // Calculate revenue from active subscriptions
          revenue = newspaperSubscriptions.reduce((total, subscription) => {
            let subscriptionPrice = 0;

            // Get price from newspaper object first
            if (newspaper.pricePerDay && newspaper.pricePerDay > 0) {
              subscriptionPrice = newspaper.pricePerDay;
            } else if (newspaper.price_per_day && newspaper.price_per_day > 0) {
              subscriptionPrice = newspaper.price_per_day;
            } else if (newspaper.price && newspaper.price > 0) {
              subscriptionPrice = newspaper.price;
            } else {
              // Fallback to subscription data
              if (subscription.newspaperPrice && subscription.newspaperPrice > 0) {
                subscriptionPrice = subscription.newspaperPrice;
              } else if (subscription.pricePerDay && subscription.pricePerDay > 0) {
                subscriptionPrice = subscription.pricePerDay;
              } else if (subscription.price && subscription.price > 0) {
                subscriptionPrice = subscription.price;
              }
            }

            return total + subscriptionPrice;
          }, 0);

          console.log(`Calculated revenue for ${newspaper.name}: ₹${revenue.toFixed(2)}`);
        } else {
          console.log('No subscription data available, using newspaper price as fallback');
          // If no subscription data, use newspaper price as estimated daily revenue
          if (newspaper.pricePerDay && newspaper.pricePerDay > 0) {
            revenue = newspaper.pricePerDay; // Assume at least 1 subscriber at this price
            subscribers = 1;
            console.log(`Using newspaper price as fallback: ₹${revenue} for ${newspaper.name}`);
          } else {
            revenue = 0;
            subscribers = 0;
            console.log(`No price available for ${newspaper.name}, setting revenue to 0`);
          }
        }

        return {
          ...newspaper,
          subscribers,
          revenue,
          status: 'Active'
        };
      });

      console.log('Final newspapers with real data:', newspapersWithRealData);

      // Log summary statistics
      const totalCalculatedSubscribers = newspapersWithRealData.reduce((sum, n) => sum + (n.subscribers || 0), 0);
      const totalCalculatedRevenue = newspapersWithRealData.reduce((sum, n) => sum + (n.revenue || 0), 0);

      console.log('=== SUMMARY STATISTICS ===');
      console.log('Total calculated subscribers:', totalCalculatedSubscribers);
      console.log('Total calculated daily revenue: ₹' + totalCalculatedRevenue.toFixed(2));
      console.log('Number of newspapers processed:', newspapersWithRealData.length);

      setNewspapers(newspapersWithRealData);

    } catch (error) {
      console.error('Error fetching newspapers:', error);
      toast.error('Failed to load newspapers. Please ensure the backend server is running on port 8090.');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Newspaper',
      sortable: true,
      render: (value, item) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
            <Newspaper className="w-4 h-4 text-white" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">{value}</span>
        </div>
      )
    },
    {
      key: 'pricePerDay',
      label: 'Price per Day',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <DollarSign className="w-4 h-4 text-green-500" />
          <span className="font-medium text-gray-900 dark:text-white">₹{value.toFixed(2)}</span>
        </div>
      )
    },
    {
      key: 'subscribers',
      label: 'Subscribers',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4 text-blue-500" />
          <span className="text-gray-900 dark:text-white">{value}</span>
        </div>
      )
    },
    {
      key: 'revenue',
      label: 'Daily Revenue',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <TrendingUp className="w-4 h-4 text-green-500" />
          <span className="font-medium text-green-600 dark:text-green-400">₹{value.toFixed(2)}</span>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'Active' 
            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
            : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
        }`}>
          {value}
        </span>
      )
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate form data
      if (!formData.name || !formData.name.trim()) {
        toast.error('Please enter a newspaper name');
        setLoading(false);
        return;
      }

      if (!formData.pricePerDay || isNaN(parseFloat(formData.pricePerDay)) || parseFloat(formData.pricePerDay) <= 0) {
        toast.error('Please enter a valid price per day (greater than 0)');
        setLoading(false);
        return;
      }

      const requestData = {
        name: formData.name.trim(),
        pricePerDay: parseFloat(formData.pricePerDay)
      };

      console.log('Submitting newspaper data:', requestData);

      if (editingNewspaper) {
        await newspaperAPI.update(editingNewspaper.id, requestData);
        toast.success('Newspaper updated successfully!');
      } else {
        await newspaperAPI.create(requestData);
        toast.success('Newspaper added successfully!');
      }

      // Refresh the list
      await fetchNewspapers();
      setIsModalOpen(false);
      setEditingNewspaper(null);
      setFormData({ name: '', pricePerDay: '' });
    } catch (error) {
      console.error('Error saving newspaper:', error);
      toast.error('Failed to save newspaper. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (newspaper) => {
    setEditingNewspaper(newspaper);
    setFormData({
      name: newspaper.name,
      pricePerDay: newspaper.pricePerDay.toString()
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (newspaper) => {
    if (!newspaper || !newspaper.id) {
      toast.error('Invalid newspaper selected for deletion');
      return;
    }

    if (window.confirm(`Are you sure you want to delete "${newspaper.name}"? This action cannot be undone.`)) {
      try {
        await newspaperAPI.delete(newspaper.id);
        toast.success('Newspaper deleted successfully!');
        // Refresh the list
        await fetchNewspapers();
      } catch (error) {
        console.error('Error deleting newspaper:', error);
        toast.error('Failed to delete newspaper. It may have active subscriptions.');
      }
    }
  };

  const handleView = (newspaper) => {
    toast.success(`Viewing details for ${newspaper.name}`);
  };

  const safeReduce = (array, callback, initialValue = 0) => {
    return Array.isArray(array) ? array.reduce(callback, initialValue) : initialValue;
  };

  const totalRevenue = safeReduce(newspapers, (sum, n) => sum + (n.revenue || 0), 0);
  const totalSubscribers = safeReduce(newspapers, (sum, n) => sum + (n.subscribers || 0), 0);
  const activeNewspapers = safeReduce(newspapers, (count, n) => count + (n.status === 'Active' ? 1 : 0), 0);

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
            Newspapers Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your newspaper publications and pricing.
          </p>
        </div>
        
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={Plus}
          glow
        >
          Add Newspaper
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Newspapers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{newspapers.length}</p>
            </div>
            <Newspaper className="w-8 h-8 text-neon-cyan" />
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Publications</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeNewspapers}</p>
            </div>
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Subscribers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalSubscribers}</p>
            </div>
            <Users className="w-8 h-8 text-neon-purple" />
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Daily Revenue</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">₹{totalRevenue.toFixed(2)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </Card>
      </div>

      {/* Data Table */}
      <DataTable
        data={newspapers}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingNewspaper(null);
          setFormData({ name: '', pricePerDay: '' });
        }}
        title={editingNewspaper ? 'Edit Newspaper' : 'Add New Newspaper'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Newspaper Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter newspaper name (e.g., The Times of India)"
            required
          />
          
          <Input
            label="Price per Day (₹)"
            type="number"
            step="0.01"
            min="0"
            max="1000"
            value={formData.pricePerDay}
            onChange={(e) => setFormData({ ...formData, pricePerDay: e.target.value })}
            placeholder="Enter price per day (e.g., 5.00)"
            required
          />
          
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="flex-1"
            >
              {editingNewspaper ? 'Update' : 'Add'} Newspaper
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default Newspapers;
