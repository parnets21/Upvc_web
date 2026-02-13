import { useState, useEffect } from 'react';
import { sellerService } from '../../services/admin/sellerService';

const Sellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [cityStats, setCityStats] = useState([]);
  const [overallStats, setOverallStats] = useState({});
  
  // Advanced filters
  const [filters, setFilters] = useState({
    status: '',
    city: '',
    isVerified: '',
    dateFrom: '',
    dateTo: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  // Modal states
  const [editingSeller, setEditingSeller] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);
  const [selectedSellerDocs, setSelectedSellerDocs] = useState(null);
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);

  const [editForm, setEditForm] = useState({
    companyName: '',
    email: '',
    phoneNumber: '',
    address: '',
    city: '',
    pinCode: '',
    contactPerson: '',
    contactNumber: '',
    gstNumber: '',
    website: '',
    yearsInBusiness: '',
    brandOfProfileUsed: '',
  });

  useEffect(() => {
    fetchSellers();
  }, [page, limit, searchTerm, filters]);

  useEffect(() => {
    fetchCityStatistics();
  }, []);

  const fetchSellers = async () => {
    try {
      setLoading(true);
      
      // Filter out empty values from filters
      const cleanFilters = Object.entries(filters).reduce((acc, [key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          acc[key] = value;
        }
        return acc;
      }, {});
      
      const params = {
        page,
        limit,
        ...(searchTerm && { search: searchTerm }),
        ...cleanFilters
      };
      
      const response = await sellerService.getAll(params);
      
      const list = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.sellers)
        ? response.data.sellers
        : [];
      
      setSellers(list);
      const totalCount =
        (typeof response.data?.total === 'number' && response.data.total) ||
        (typeof response.data?.count === 'number' && response.data.count) ||
        0;
      setTotal(totalCount);
    } catch (error) {
      console.error('Error fetching sellers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCityStatistics = async () => {
    try {
      const response = await sellerService.getCityStatistics();
      setCityStats(response.data.cityStatistics || []);
      setOverallStats(response.data.overallStatistics || {});
    } catch (error) {
      console.error('Error fetching city statistics:', error);
    }
  };

  const handleExportToExcel = async () => {
    try {
      setExporting(true);
      const params = {
        ...(searchTerm && { search: searchTerm }),
        ...filters
      };
      const response = await sellerService.exportToExcel(params);
      
      // Create blob and download
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const timestamp = new Date().toISOString().split('T')[0];
      link.download = `sellers-export-${timestamp}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      alert('Excel file downloaded successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error exporting to Excel: ' + (error.response?.data?.message || error.message));
    } finally {
      setExporting(false);
    }
  };

  const handleViewDocuments = async (seller) => {
    try {
      const response = await sellerService.getDocuments(seller._id);
      setSelectedSellerDocs({
        seller: response.data.seller,
        documents: response.data.documents
      });
      setShowDocumentsModal(true);
    } catch (error) {
      console.error('Error fetching documents:', error);
      alert('Error fetching documents');
    }
  };

  const handleApproveDocument = async (sellerId, documentType) => {
    try {
      await sellerService.approveDocument(sellerId, documentType);
      alert('Document approved successfully');
      // Refresh the documents
      const seller = sellers.find(s => s._id === sellerId);
      if (seller) {
        await handleViewDocuments(seller);
      }
    } catch (error) {
      console.error('Error approving document:', error);
      alert('Error approving document: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleRejectDocument = async (sellerId, documentType) => {
    const reason = prompt('Please enter rejection reason for this document:');
    if (!reason || reason.trim() === '') {
      alert('Rejection reason is required');
      return;
    }
    
    try {
      await sellerService.rejectDocument(sellerId, documentType, { reason });
      alert('Document rejected successfully');
      // Refresh the documents
      const seller = sellers.find(s => s._id === sellerId);
      if (seller) {
        await handleViewDocuments(seller);
      }
    } catch (error) {
      console.error('Error rejecting document:', error);
      alert('Error rejecting document: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleApprove = async (sellerId) => {
    try {
      await sellerService.approve(sellerId);
      fetchSellers();
      alert('Seller approved successfully');
    } catch (error) {
      console.error('Error approving seller:', error);
      alert('Error approving seller');
    }
  };

  const handleReject = async (sellerId) => {
    const reason = prompt('Please enter rejection reason:');
    if (!reason) return;
    
    try {
      await sellerService.reject(sellerId, { reason });
      fetchSellers();
      alert('Seller rejected successfully');
    } catch (error) {
      console.error('Error rejecting seller:', error);
      alert('Error rejecting seller');
    }
  };

  const handleToggleStatus = async (sellerId) => {
    try {
      await sellerService.toggleStatus(sellerId);
      fetchSellers();
      alert('Seller status updated successfully');
    } catch (error) {
      console.error('Error toggling seller status:', error);
      alert('Error toggling seller status');
    }
  };

  const handleEdit = (seller) => {
    setEditingSeller(seller._id);
    setShowEditModal(true);
    setEditForm({
      companyName: seller.companyName || '',
      email: seller.email || '',
      phoneNumber: seller.phoneNumber || seller.contactNumber || '',
      address: seller.address || '',
      city: seller.city || '',
      pinCode: seller.pinCode || '',
      contactPerson: seller.contactPerson || '',
      contactNumber: seller.contactNumber || seller.phoneNumber || '',
      gstNumber: seller.gstNumber || '',
      website: seller.website || '',
      yearsInBusiness: seller.yearsInBusiness?.toString() || '',
      brandOfProfileUsed: seller.brandOfProfileUsed || '',
    });
  };

  const handleSaveEdit = async (sellerId) => {
    try {
      const updateData = {
        ...editForm,
        yearsInBusiness: editForm.yearsInBusiness ? parseInt(editForm.yearsInBusiness) : undefined,
      };
      await sellerService.update(sellerId, updateData);
      alert('Seller updated successfully');
      setShowEditModal(false);
      setEditingSeller(null);
      fetchSellers();
    } catch (error) {
      console.error('Error updating seller:', error);
      alert('Error updating seller: ' + (error.response?.data?.error || error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (sellerId) => {
    if (!confirm('Are you sure you want to delete this seller?')) return;
    try {
      await sellerService.delete(sellerId);
      alert('Seller deleted successfully');
      fetchSellers();
    } catch (error) {
      console.error('Error deleting seller:', error);
      alert('Error deleting seller: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      city: '',
      isVerified: '',
      dateFrom: '',
      dateTo: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
    setSearchTerm('');
    setPage(1);
  };

  const getStatusBadge = (status) => {
    const colors = {
      approved: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      rejected: 'bg-red-100 text-red-800',
      blocked: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const totalPages = Math.ceil(total / limit);

  if (loading && sellers.length === 0) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Sellers Management ({total})
        </h1>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowStatsModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            📊 Statistics
          </button>
          <button
            onClick={handleExportToExcel}
            disabled={exporting}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
          >
            {exporting ? '⏳ Exporting...' : '📥 Export Excel'}
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-64">
            <input
              type="text"
              placeholder="Search by name, email, phone, GST..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Quick Filters */}
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="blocked">Blocked</option>
          </select>

          <select
            value={filters.city}
            onChange={(e) => handleFilterChange('city', e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="">All Cities</option>
            {cityStats.map(city => (
              <option key={city._id} value={city._id}>
                {city._id} ({city.totalSellers})
              </option>
            ))}
          </select>

          <select
            value={filters.isVerified}
            onChange={(e) => handleFilterChange('isVerified', e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="">All Verification</option>
            <option value="true">Verified</option>
            <option value="false">Not Verified</option>
          </select>

          <button
            onClick={() => setShowFiltersModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            🔍 More Filters
          </button>

          {(Object.values(filters).some(v => v) || searchTerm) && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Sellers Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status & Metrics
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Documents
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sellers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-sm text-gray-500">
                    No sellers found
                  </td>
                </tr>
              ) : (
                sellers.map((seller) => (
                  <tr key={seller._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {seller.companyName || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {seller.contactPerson || 'N/A'}
                        </div>
                        <div className="text-xs text-gray-400">
                          GST: {seller.gstNumber || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm text-gray-900">{seller.email || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{seller.phoneNumber || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{seller.contactNumber || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm text-gray-900">{seller.city || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{seller.pinCode || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(seller.status)}`}>
                          {seller.status || 'pending'}
                        </span>
                        <div className="text-xs text-gray-500">
                          Verified: {seller.isVerified ? '✅' : '❌'}
                        </div>
                        <div className="text-xs text-gray-500">
                          Leads: {seller.totalLeads || 0}
                        </div>
                        <div className="text-xs text-gray-500">
                          Quota: {seller.quotaUtilization || 0}%
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-1">
                        <span className={`w-2 h-2 rounded-full ${seller.gstCertificate ? 'bg-green-400' : 'bg-red-400'}`} title="GST Certificate"></span>
                        <span className={`w-2 h-2 rounded-full ${seller.visitingCard ? 'bg-green-400' : 'bg-red-400'}`} title="Visiting Card"></span>
                        <span className={`w-2 h-2 rounded-full ${seller.businessProfileVideo ? 'bg-green-400' : 'bg-red-400'}`} title="Business Video"></span>
                        <button
                          onClick={() => handleViewDocuments(seller)}
                          className="ml-2 text-blue-600 hover:text-blue-900 text-xs"
                        >
                          View ({seller.documentCount || 0}/3)
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        <button
                          onClick={() => handleEdit(seller)}
                          className="text-xs text-blue-600 hover:text-blue-900 font-medium"
                        >
                          Edit
                        </button>
                        {seller.status !== 'approved' && (
                          <button
                            onClick={() => handleApprove(seller._id)}
                            className="text-xs text-green-600 hover:text-green-900 font-medium"
                          >
                            Approve
                          </button>
                        )}
                        {seller.status !== 'rejected' && (
                          <button
                            onClick={() => handleReject(seller._id)}
                            className="text-xs text-red-600 hover:text-red-900 font-medium"
                          >
                            Reject
                          </button>
                        )}
                        <button
                          onClick={() => handleToggleStatus(seller._id)}
                          className="text-xs text-purple-600 hover:text-purple-900 font-medium"
                        >
                          Toggle
                        </button>
                        <button
                          onClick={() => handleDelete(seller._id)}
                          className="text-xs text-red-600 hover:text-red-900 font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-700">
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} sellers
          </span>
          <select
            value={limit}
            onChange={(e) => {
              setPage(1);
              setLimit(Number(e.target.value));
            }}
            className="border rounded px-2 py-1 text-sm"
          >
            {[10, 20, 50, 100].map((v) => (
              <option key={v} value={v}>{v} per page</option>
            ))}
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className={`px-4 py-2 rounded ${
              page === 1
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            Previous
          </button>
          <div className="flex items-center space-x-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (page <= 3) {
                pageNum = i + 1;
              } else if (page >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = page - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`px-3 py-2 rounded ${
                    page === pageNum
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(p => p + 1)}
            className={`px-4 py-2 rounded ${
              page >= totalPages
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            Next
          </button>
        </div>
      </div>

      {/* Statistics Modal */}
      {showStatsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Seller Statistics</h2>
              <button
                onClick={() => setShowStatsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            {/* Overall Stats */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-800">{overallStats.totalSellers || 0}</div>
                <div className="text-blue-600">Total Sellers</div>
              </div>
              <div className="bg-green-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-800">{overallStats.approvedSellers || 0}</div>
                <div className="text-green-600">Approved</div>
              </div>
              <div className="bg-yellow-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-yellow-800">{overallStats.pendingSellers || 0}</div>
                <div className="text-yellow-600">Pending</div>
              </div>
              <div className="bg-purple-100 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-800">{overallStats.totalCities || 0}</div>
                <div className="text-purple-600">Cities</div>
              </div>
            </div>

            {/* City-wise Stats */}
            <h3 className="text-lg font-semibold mb-3">City-wise Distribution</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">City</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Approved</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Pending</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Rejected</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Verified</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {cityStats.map((city, index) => (
                    <tr key={city._id} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-4 py-2 text-sm font-medium text-gray-900">{city._id}</td>
                      <td className="px-4 py-2 text-sm text-gray-500">{city.totalSellers}</td>
                      <td className="px-4 py-2 text-sm text-green-600">{city.approvedSellers}</td>
                      <td className="px-4 py-2 text-sm text-yellow-600">{city.pendingSellers}</td>
                      <td className="px-4 py-2 text-sm text-red-600">{city.rejectedSellers}</td>
                      <td className="px-4 py-2 text-sm text-blue-600">{city.verifiedSellers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Filters Modal */}
      {showFiltersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Advanced Filters</h2>
              <button
                onClick={() => setShowFiltersModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="createdAt">Registration Date</option>
                  <option value="companyName">Company Name</option>
                  <option value="city">City</option>
                  <option value="status">Status</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                <select
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setShowFiltersModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Documents Modal */}
      {showDocumentsModal && selectedSellerDocs && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                Documents - {selectedSellerDocs.seller.companyName}
              </h2>
              <button
                onClick={() => setShowDocumentsModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              {Object.entries(selectedSellerDocs.documents).map(([key, doc]) => (
                <div key={key} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-2">{doc.type}</h3>
                      <div className="flex items-center gap-2 mb-2">
                        <p className={`text-sm font-medium ${doc.exists ? 'text-green-600' : 'text-red-600'}`}>
                          {doc.exists ? '✅ Document Uploaded' : '❌ Not Provided'}
                        </p>
                      </div>
                      
                      {doc.exists && (
                        <>
                          {/* Document Status */}
                          <div className="mb-3">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              doc.status === 'approved' ? 'bg-green-100 text-green-800' :
                              doc.status === 'rejected' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {doc.status === 'approved' ? '✓ Approved' :
                               doc.status === 'rejected' ? '✗ Rejected' :
                               '⏳ Pending Review'}
                            </span>
                          </div>
                          
                          {/* Rejection Reason */}
                          {doc.status === 'rejected' && doc.rejectionReason && (
                            <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded">
                              <p className="text-xs font-medium text-red-800">Rejection Reason:</p>
                              <p className="text-sm text-red-700">{doc.rejectionReason}</p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    
                    {/* Action Buttons */}
                    {doc.exists && (
                      <div className="flex flex-col gap-2">
                        <a
                          href={`http://localhost:9000${doc.path.startsWith('/') ? doc.path : `/uploads/${doc.path}`}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium text-center"
                        >
                          👁️ View
                        </a>
                        
                        {doc.status !== 'approved' && (
                          <button
                            onClick={() => handleApproveDocument(selectedSellerDocs.seller.id, key)}
                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-medium"
                          >
                            ✓ Approve
                          </button>
                        )}
                        
                        {doc.status !== 'rejected' && (
                          <button
                            onClick={() => handleRejectDocument(selectedSellerDocs.seller.id, key)}
                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium"
                          >
                            ✗ Reject
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowDocumentsModal(false)}
                className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editingSeller && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Edit Seller Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                <input
                  type="text"
                  value={editForm.companyName}
                  onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editForm.phoneNumber}
                  onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                <input
                  type="text"
                  value={editForm.contactNumber}
                  onChange={(e) => setEditForm({ ...editForm, contactNumber: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person</label>
                <input
                  type="text"
                  value={editForm.contactPerson}
                  onChange={(e) => setEditForm({ ...editForm, contactPerson: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">GST Number</label>
                <input
                  type="text"
                  value={editForm.gstNumber}
                  onChange={(e) => setEditForm({ ...editForm, gstNumber: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  value={editForm.city}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code</label>
                <input
                  type="text"
                  value={editForm.pinCode}
                  onChange={(e) => setEditForm({ ...editForm, pinCode: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                <input
                  type="text"
                  value={editForm.website}
                  onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Years in Business</label>
                <input
                  type="number"
                  value={editForm.yearsInBusiness}
                  onChange={(e) => setEditForm({ ...editForm, yearsInBusiness: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Brand of Profile Used</label>
                <input
                  type="text"
                  value={editForm.brandOfProfileUsed}
                  onChange={(e) => setEditForm({ ...editForm, brandOfProfileUsed: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveEdit(editingSeller)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sellers;

