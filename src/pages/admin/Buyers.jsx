import { useState, useEffect } from 'react';
import { buyerService } from '../../services/admin/buyerService';
import * as XLSX from 'xlsx';

const Buyers = () => {
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchBuyers();
  }, [page, limit]);

  const fetchBuyers = async () => {
    try {
      setLoading(true);
      const params = { 
        page, 
        limit,
        search: searchTerm
      };

      const response = await buyerService.getAllBuyers(params);
      const list = Array.isArray(response.data.buyers) ? response.data.buyers : [];
      setBuyers(list);
      setTotal(response.data.total || 0);
    } catch (error) {
      console.error('Error fetching buyers:', error);
      setBuyers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    fetchBuyers();
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setPage(1);
    fetchBuyers();
  };

  const exportToExcel = () => {
    const exportData = buyers.map((buyer, index) => ({
      'S.No': (page - 1) * limit + index + 1,
      'Name': buyer.name || 'Not Provided',
      'Mobile Number': buyer.mobileNumber || 'Not Provided',
      'City Selected': buyer.city || 'Not Provided',
      'Lead Count': buyer.leadCount || 0,
      'Registration Date': new Date(buyer.createdAt).toLocaleDateString(),
      'Status': 'Active'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Buyers');
    
    // Auto-size columns
    const colWidths = [
      { wch: 8 },  // S.No
      { wch: 20 }, // Name
      { wch: 15 }, // Mobile
      { wch: 18 }, // City Selected
      { wch: 12 }, // Lead Count
      { wch: 15 }, // Date
      { wch: 10 }  // Status
    ];
    ws['!cols'] = colWidths;
    
    XLSX.writeFile(wb, `Buyers_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Buyer Management</h1>
        <div className="flex items-center space-x-4">
          <button
            onClick={exportToExcel}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
          >
            <span>📊</span>
            <span>Export to Excel</span>
          </button>
          <div className="text-sm text-gray-600">
            Total: {total} buyers
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or mobile number..."
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          {/* Per Page */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Per Page</label>
            <select
              value={limit}
              onChange={(e) => { setPage(1); setLimit(Number(e.target.value)); }}
              className="w-full border rounded-lg px-3 py-2"
            >
              {[10, 20, 50, 100].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <button
            onClick={handleSearch}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Search
          </button>
          <button
            onClick={handleClearSearch}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Buyers Table */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  S.No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Buyer Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mobile Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  City Selected
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Leads
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registration Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {buyers.map((buyer, index) => (
                <tr key={buyer._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {(page - 1) * limit + index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {buyer.name ? buyer.name.charAt(0).toUpperCase() : 'B'}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {buyer.name || 'Not Provided'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {buyer.mobileNumber || 'Not Provided'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {buyer.city || 'Not Provided'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {buyer.leadCount || 0}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(buyer.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      className="text-blue-600 hover:text-blue-900 mr-3"
                      onClick={() => {/* Handle view details */}}
                    >
                      View
                    </button>
                    <button
                      className="text-red-600 hover:text-red-900"
                      onClick={() => {/* Handle delete */}}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <button
          disabled={page === 1}
          onClick={() => setPage(p => Math.max(1, p - 1))}
          className={`px-4 py-2 rounded ${page === 1 ? 'bg-gray-200 text-gray-500' : 'bg-gray-800 text-white'}`}
        >
          Previous
        </button>
        <div className="text-sm text-gray-700">
          Page {page} of {Math.ceil(total / limit)} ({total} total)
        </div>
        <button
          disabled={total && page * limit >= total}
          onClick={() => setPage(p => p + 1)}
          className={`px-4 py-2 rounded ${(total && page * limit >= total) ? 'bg-gray-200 text-gray-500' : 'bg-gray-800 text-white'}`}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Buyers;