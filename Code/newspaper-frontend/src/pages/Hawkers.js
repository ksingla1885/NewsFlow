import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, UserCheck, Phone, MapPin, CheckCircle, XCircle, PauseCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { customerAPI, hawkerAPI } from '../services/api';
import Button from '../components/UI/Button';
import DataTable from '../components/UI/DataTable';
import Modal from '../components/UI/Modal';
import Input from '../components/UI/Input';
import Card from '../components/UI/Card';

const Hawkers = () => {
  const [hawkers, setHawkers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [editingHawker, setEditingHawker] = useState(null);
  const [reassigningHawker, setReassigningHawker] = useState(null);
  const [targetHawker, setTargetHawker] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    area: ''
  });

  // Fetch hawkers from API
  useEffect(() => {
    fetchHawkers();
  }, []);

  const fetchHawkers = async () => {
    try {
      const response = await hawkerAPI.getAll();
      // Use only real data from Oracle database
      const hawkersWithRealData = response.data.map(hawker => ({
        ...hawker,
        customers: hawker.customers || 0, // Use real customer count from database
        status: hawker.status || 'Active' // Use real status from database
      }));
      setHawkers(hawkersWithRealData);
    } catch (error) {
      console.error('Error fetching hawkers:', error);
      toast.error('Failed to load hawkers. Please ensure the backend server is running on port 8090.');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (value, item) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full flex items-center justify-center">
            <UserCheck className="w-4 h-4 text-white" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">{value}</span>
        </div>
      )
    },
    {
      key: 'phone',
      label: 'Phone',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Phone className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 dark:text-white">{value}</span>
        </div>
      )
    },
    {
      key: 'area',
      label: 'Area/Route',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 dark:text-white">{value}</span>
        </div>
      )
    },
    {
      key: 'customers',
      label: 'Customers',
      sortable: true,
      render: (value) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
          {value} customers
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value, item) => (
        <div className="relative group">
          <div className="flex items-center space-x-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity ${
                value === 'Active'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                  : value === 'Suspended'
                  ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                  : value === 'Leave'
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                const newStatus = value === 'Active' ? 'Suspended' : value === 'Suspended' ? 'Leave' : 'Active';
                handleStatusChange(item.id, newStatus);
              }}
            >
              {value}
            </span>
            {/* Show customer indicator if hawker has customers */}
            {item.customers > 0 && (
              <div className="flex items-center" title={`${item.customers} customers assigned`}>
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="ml-1 text-xs text-blue-600 dark:text-blue-400 font-medium">
                  {item.customers}
                </span>
              </div>
            )}
          </div>

          {/* Quick status change options */}
          <div className="absolute top-full left-0 mt-1 bg-white dark:bg-dark-card rounded-lg shadow-lg border border-gray-200 dark:border-dark-border z-10 min-w-[120px] opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200">
            <div className="p-2 space-y-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusChange(item.id, 'Active');
                }}
                className={`flex items-center space-x-2 w-full px-2 py-1 text-xs rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                  value === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <CheckCircle className="w-3 h-3" />
                <span>Active</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusChange(item.id, 'Suspended');
                }}
                className={`flex items-center space-x-2 w-full px-2 py-1 text-xs rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                  value === 'Suspended' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <XCircle className="w-3 h-3" />
                <span>Suspended</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusChange(item.id, 'Leave');
                }}
                className={`flex items-center space-x-2 w-full px-2 py-1 text-xs rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                  value === 'Leave' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <PauseCircle className="w-3 h-3" />
                <span>Leave</span>
              </button>
            </div>
          </div>
        </div>
      )
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingHawker) {
        // Update hawker
        await hawkerAPI.update(editingHawker.id, formData);
        toast.success('Hawker updated successfully!');
      } else {
        // Add new hawker
        await hawkerAPI.create(formData);
        toast.success('Hawker added successfully!');
      }

      // Refresh the list
      await fetchHawkers();
      setIsModalOpen(false);
      setEditingHawker(null);
      setFormData({ name: '', phone: '', area: '' });
    } catch (error) {
      console.error('Error saving hawker:', error);
      toast.error('Failed to save hawker');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (hawker) => {
    setEditingHawker(hawker);
    setFormData({
      name: hawker.name,
      phone: hawker.phone,
      area: hawker.area
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (hawker) => {
    if (window.confirm(`Are you sure you want to delete ${hawker.name}?`)) {
      try {
        await hawkerAPI.delete(hawker.id);
        toast.success('Hawker deleted successfully!');
        // Refresh the list
        await fetchHawkers();
      } catch (error) {
        console.error('Error deleting hawker:', error);
        toast.error('Failed to delete hawker!');
      }
    }
  };

  const handleStatusChange = async (hawkerId, newStatus) => {
    try {
      // Find the hawker to check if they have customers
      const hawker = hawkers.find(h => h.id === hawkerId);

      // If changing to Suspended or Leave and hawker has customers, show reassignment dialog
      if ((newStatus === 'Suspended' || newStatus === 'Leave') && hawker.customers > 0) {
        setReassigningHawker(hawker);
        setIsReassignModalOpen(true);
        return; // Don't proceed with status change yet
      }

      // If no customers or changing to Active, proceed normally
      await hawkerAPI.updateStatus(hawkerId, newStatus);
      toast.success(`Hawker status updated to ${newStatus}!`);
      // Refresh the list
      await fetchHawkers();
    } catch (error) {
      console.error('Error updating hawker status:', error);
      toast.error('Failed to update hawker status');
    }
  };

  const handleReassignCustomers = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const newStatus = reassigningHawker.status === 'Active' ? 'Suspended' : reassigningHawker.status === 'Suspended' ? 'Leave' : 'Suspended';

      if (targetHawker) {
        // Reassign customers to target hawker first
        const customersResponse = await customerAPI.getAll();
        const customersToReassign = customersResponse.data.filter(customer =>
          customer.hawker && customer.hawker.id === reassigningHawker.id
        );

        for (const customer of customersToReassign) {
          await customerAPI.assignHawker(customer.id, parseInt(targetHawker));
        }

        toast.success(`Reassigned ${customersToReassign.length} customers to ${hawkers.find(h => h.id === parseInt(targetHawker)).name}`);
      }

      // Then change the hawker status
      await hawkerAPI.updateStatus(reassigningHawker.id, newStatus);
      toast.success(`Hawker status updated to ${newStatus}!`);

      // Refresh the list
      await fetchHawkers();
      setIsReassignModalOpen(false);
      setReassigningHawker(null);
      setTargetHawker('');
    } catch (error) {
      console.error('Error reassigning customers:', error);
      toast.error('Failed to reassign customers');
    } finally {
      setLoading(false);
    }
  };

  const handleUnassignCustomers = async () => {
    setLoading(true);

    try {
      const newStatus = reassigningHawker.status === 'Active' ? 'Suspended' : reassigningHawker.status === 'Suspended' ? 'Leave' : 'Suspended';

      // Change the hawker status (this will automatically unassign customers)
      await hawkerAPI.updateStatus(reassigningHawker.id, newStatus);
      toast.success(`Hawker status updated to ${newStatus} and customers unassigned!`);

      // Refresh the list
      await fetchHawkers();
      setIsReassignModalOpen(false);
      setReassigningHawker(null);
    } catch (error) {
      console.error('Error unassigning customers:', error);
      toast.error('Failed to unassign customers');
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
            Hawkers Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your newspaper delivery hawkers and their routes.
          </p>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          icon={Plus}
          glow
        >
          Add Hawker
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Hawkers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{hawkers.length}</p>
            </div>
            <UserCheck className="w-8 h-8 text-neon-cyan" />
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Hawkers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {hawkers.filter(h => h.status === 'Active').length}
              </p>
            </div>
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {hawkers.reduce((sum, h) => sum + h.customers, 0)}
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Coverage Areas</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {new Set(hawkers.map(h => h.area)).size}
              </p>
            </div>
            <MapPin className="w-8 h-8 text-neon-purple" />
          </div>
        </Card>
      </div>

      {/* Data Table */}
      <DataTable
        data={hawkers}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchable={true}
        filterable={false}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingHawker(null);
          setFormData({ name: '', phone: '', area: '' });
        }}
        title={editingHawker ? 'Edit Hawker' : 'Add New Hawker'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter hawker name"
            required
          />
          
          <Input
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="Enter phone number"
            required
          />
          
          <Input
            label="Area/Route"
            value={formData.area}
            onChange={(e) => setFormData({ ...formData, area: e.target.value })}
            placeholder="Enter coverage area"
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
              {editingHawker ? 'Update' : 'Add'} Hawker
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reassign Customers Modal */}
      <Modal
        isOpen={isReassignModalOpen}
        onClose={() => {
          setIsReassignModalOpen(false);
          setReassigningHawker(null);
          setTargetHawker('');
        }}
        title="Reassign Customers"
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              <strong>{reassigningHawker?.name}</strong> has {reassigningHawker?.customers} customer(s) assigned.
              Choose how to handle these customers when changing status to{' '}
              <span className={`font-medium ${
                (reassigningHawker?.status === 'Active' ? 'Suspended' : reassigningHawker?.status === 'Suspended' ? 'Leave' : 'Suspended') === 'Suspended'
                  ? 'text-red-600'
                  : 'text-yellow-600'
              }`}>
                {(reassigningHawker?.status === 'Active' ? 'Suspended' : reassigningHawker?.status === 'Suspended' ? 'Leave' : 'Suspended')}
              </span>:
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-start space-x-3 p-3 border border-blue-200 dark:border-blue-800 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <input
                type="radio"
                name="reassignment"
                value="reassign"
                checked={targetHawker !== ''}
                onChange={(e) => setTargetHawker(e.target.value)}
                className="mt-1"
              />
              <div>
                <div className="font-medium text-blue-900 dark:text-blue-100">Reassign to another hawker</div>
                <div className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  Customers will be moved to an active hawker of your choice
                </div>
              </div>
            </label>

            <label className="flex items-start space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
              <input
                type="radio"
                name="reassignment"
                value="unassign"
                checked={targetHawker === ''}
                onChange={(e) => setTargetHawker('')}
                className="mt-1"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">Unassign customers</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Customers will be unassigned and marked as pending
                </div>
              </div>
            </label>
          </div>

          {targetHawker !== '' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Target Hawker
              </label>
              <select
                value={targetHawker}
                onChange={(e) => setTargetHawker(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-neon-cyan focus:border-transparent transition-all duration-300"
                required
              >
                <option value="">Choose a hawker...</option>
                {hawkers
                  .filter(hawker => hawker.status === 'Active' && hawker.id !== reassigningHawker?.id)
                  .map(hawker => (
                    <option key={hawker.id} value={hawker.id}>
                      {hawker.name} - {hawker.area} ({hawker.customers} customers)
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsReassignModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              onClick={targetHawker === '' ? handleUnassignCustomers : handleReassignCustomers}
              className="flex-1"
            >
              {targetHawker === '' ? 'Unassign Customers' : 'Reassign & Update'}
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Hawkers;
