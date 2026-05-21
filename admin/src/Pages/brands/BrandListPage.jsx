import { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Toast from '../../components/common/Toast';
import brandService from '../../services/brandService';
import productService from '../../services/productService';

const StatusBadge = ({ isActive }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
      isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
    }`}
  >
    {isActive ? 'Active' : 'Inactive'}
  </span>
);

const IconEdit = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.415.586H9v-2a2 2 0 01.586-1.414z" />
  </svg>
);

const IconView = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const IconDelete = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const BrandListPage = ({ onAddBrand, onEditBrand, onNavigate }) => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchDraft, setSearchDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [confirmState, setConfirmState] = useState({ open: false, ids: [] });
  const [viewBrand, setViewBrand] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, totalProducts: 0 });

  const itemsPerPage = 10;

  const fetchBrands = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const filters = {};
      if (searchQuery.trim()) filters.q = searchQuery.trim();
      // always fetch all so we can client-filter inactive
      filters.includeInactive = true;

      const response = await brandService.getBrands(currentPage, itemsPerPage, filters);
      if (response.success) {
        let items = response.data || [];
        if (statusFilter === 'inactive') items = items.filter((b) => !b.isActive);
        else if (statusFilter === 'active') items = items.filter((b) => b.isActive);

        // Fetch product count per brand
        const itemsWithCount = await Promise.all(
          items.map(async (brand) => {
            try {
              const res = await productService.getProducts(1, 1, { brandId: brand._id });
              return { ...brand, productCount: res.total ?? 0 };
            } catch {
              return { ...brand, productCount: 0 };
            }
          })
        );

        setBrands(itemsWithCount);
        setTotalItems(response.meta?.total || items.length);
        setSelectedIds(new Set());
      } else {
        setError(response.message || 'Failed to fetch brands');
      }
    } catch (err) {
      setError(err.message || 'Error fetching brands');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, statusFilter]);

  const fetchStats = useCallback(async () => {
    try {
      const [allRes, productRes] = await Promise.all([
        brandService.getBrands(1, 500, { includeInactive: true }),
        productService.getProducts(1, 1, {}),
      ]);
      if (allRes.success) {
        const all = allRes.data || [];
        const active = all.filter((b) => b.isActive).length;
        setStats({
          total: all.length,
          active,
          inactive: all.length - active,
          totalProducts: productRes.total ?? 0,
        });
      }
    } catch { /* non-critical */ }
  }, []);

  useEffect(() => { fetchBrands(); }, [fetchBrands]);
  useEffect(() => { fetchStats(); }, [fetchStats]);

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const visibleIds = brands.map((b) => b._id);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const selectedIdList = Array.from(selectedIds);

  const toggleSelectAll = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleDelete = async (ids) => {
    if (!ids.length) return;
    try {
      setProcessing(true);
      await Promise.all(ids.map((id) => brandService.deleteBrand(id)));
      setToast({ type: 'success', text: 'Brand deleted successfully.' });
      setConfirmState({ open: false, ids: [] });
      fetchBrands();
      fetchStats();
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Delete failed.' });
    } finally {
      setProcessing(false);
    }
  };

  const handleExportCsv = () => {
    if (!brands.length) { setToast({ type: 'error', text: 'No brands to export.' }); return; }
    const headers = ['Name', 'Slug', 'Description', 'Website', 'Status', 'Created Date'];
    const rows = brands.map((b) => [
      b.name || '', b.slug || '', b.description || '', b.website || '',
      b.isActive ? 'Active' : 'Inactive',
      b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '',
    ]);
    const escape = (v) => { const s = String(v ?? ''); return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s; };
    const csv = [headers, ...rows].map((r) => r.map(escape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `brands_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
  };

  const applyFilters = () => { setSearchQuery(searchDraft); setStatusFilter(statusDraft); setCurrentPage(1); };
  const resetFilters = () => { setSearchDraft(''); setStatusDraft('all'); setSearchQuery(''); setStatusFilter('all'); setCurrentPage(1); };

  return (
    <DashboardLayout onNavigate={onNavigate} activeView="brand">
      <div className="p-8">
        <Toast toast={toast} onClose={() => setToast(null)} />

        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-gray-900">Brand Management</h2>
          <p className="text-sm text-gray-500 mt-2">Organize and Manage brands efficiently.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">Error: {error}</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {[
            { title: 'Total Brands', value: String(stats.total).padStart(2, '0'), card: 'bg-sky-100', val: 'text-sky-700', accent: 'bg-sky-500' },
            { title: 'Active Brands', value: String(stats.active).padStart(2, '0'), card: 'bg-emerald-100', val: 'text-emerald-700', accent: 'bg-emerald-500' },
            { title: 'Inactive Brands', value: String(stats.inactive).padStart(2, '0'), card: 'bg-amber-100', val: 'text-amber-700', accent: 'bg-amber-500' },
            { title: 'Total Products', value: String(stats.totalProducts), card: 'bg-indigo-100', val: 'text-indigo-700', accent: 'bg-indigo-500' },
          ].map((s) => (
            <div key={s.title} className={`${s.card} rounded-xl p-5 relative overflow-hidden`}>
              <div className={`absolute top-0 left-0 w-1 h-full ${s.accent} rounded-l-xl`} />
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide pl-3">{s.title}</p>
              <p className={`text-4xl font-bold mt-1 pl-3 ${s.val}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Table card */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm mb-5">
          {/* Top bar */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-base font-semibold text-gray-800">All Brands</h3>
            <div className="flex gap-2">
              <button type="button" onClick={handleExportCsv} className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-600 hover:bg-gray-200">Export CSV</button>
              <button type="button" onClick={onAddBrand} className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500 shadow-sm">+ Add New Brand</button>
            </div>
          </div>

          {/* Filters */}
          <div className="px-5 py-3 border-b border-gray-100 flex flex-wrap gap-3 items-center">
            <input
              type="text" placeholder="Search by name, SKU, or category..."
              value={searchDraft} onChange={(e) => setSearchDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
              className="flex-1 min-w-64 px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-blue-500"
            />
            <select value={statusDraft} onChange={(e) => setStatusDraft(e.target.value)} className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-medium text-gray-700">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button type="button" onClick={applyFilters} className="px-3.5 py-2 bg-blue-600 rounded-md text-xs font-semibold text-white hover:bg-blue-700">Filter</button>
            <button type="button" onClick={resetFilters} className="px-3.5 py-2 bg-white border border-gray-300 rounded-md text-xs font-medium text-gray-600 hover:bg-gray-100">Reset</button>
          </div>

          {/* Bulk actions */}
          <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700">
              <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} className="cursor-pointer" />
              <span>Select All</span>
            </label>
            {selectedIdList.length > 0 && (
              <button type="button" onClick={() => setConfirmState({ open: true, ids: selectedIdList })} disabled={processing}
                className="ml-auto px-3 py-1.5 bg-red-50 border border-red-200 rounded-md text-xs font-semibold text-red-600 hover:bg-red-100">
                Delete ({selectedIdList.length})
              </button>
            )}
          </div>

          {/* Table */}
          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">Loading brands...</div>
          ) : brands.length === 0 ? (
            <div className="p-12 text-center text-sm text-gray-500">No brands found.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="w-10 px-5 py-3 text-left"><input type="checkbox" checked={allSelected} onChange={toggleSelectAll} /></th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Image</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Brand Name</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Product Count</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Created Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {brands.map((brand) => (
                  <tr key={brand._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <input type="checkbox" checked={selectedIds.has(brand._id)} onChange={() => toggleSelectOne(brand._id)} />
                    </td>
                    <td className="px-4 py-4">
                      {brand.logo ? (
                        <img src={brand.logo} alt={brand.name} className="w-12 h-10 rounded-md object-contain border border-gray-200 bg-white p-1" />
                      ) : (
                        <div className="w-12 h-10 rounded-md bg-gray-100 flex items-center justify-center text-gray-400 text-xs">No img</div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-semibold text-gray-800">{brand.name}</p>
                      {brand.description && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-48">{brand.description}</p>}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">{brand.productCount ?? 0}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">
                      {brand.createdAt ? new Date(brand.createdAt).toLocaleDateString('en-GB').replace(/\//g, '-') : '—'}
                    </td>
                    <td className="px-4 py-4"><StatusBadge isActive={brand.isActive} /></td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2 items-center">
                        <button type="button" onClick={() => onEditBrand(brand._id)} title="Edit"
                          className="p-1.5 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors">
                          <IconEdit />
                        </button>
                        <button type="button" onClick={() => setViewBrand(brand)} title="View"
                          className="p-1.5 rounded text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                          <IconView />
                        </button>
                        <button type="button" onClick={() => setConfirmState({ open: true, ids: [brand._id] })} title="Delete"
                          className="p-1.5 rounded text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors">
                          <IconDelete />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          {!loading && brands.length > 0 && (
            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between">
              <p className="text-xs text-gray-500">
                Showing {(currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} brands
              </p>
              <div className="flex gap-1">
                <button type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}
                  className="px-3 py-1.5 border border-gray-300 rounded-md text-xs text-gray-600 disabled:opacity-40 hover:bg-gray-100">‹</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                  <button key={page} type="button" onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${currentPage === page ? 'bg-yellow-400 border-yellow-400 text-black' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}>
                    {page}
                  </button>
                ))}
                <button type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                  className="px-3 py-1.5 border border-gray-300 rounded-md text-xs text-gray-600 disabled:opacity-40 hover:bg-gray-100">›</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirm Modal */}
      {confirmState.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-lg">
            <h3 className="text-base font-semibold text-gray-800">Confirm Delete</h3>
            <p className="mt-2 text-sm text-gray-600">Are you sure you want to delete the selected brand?</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmState({ open: false, ids: [] })}
                className="px-3 py-2 text-xs font-semibold text-gray-600 border border-gray-300 rounded-md">Cancel</button>
              <button type="button" onClick={() => handleDelete(confirmState.ids)} disabled={processing}
                className="px-3 py-2 text-xs font-semibold text-white bg-red-600 rounded-md disabled:opacity-60">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewBrand && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-800">Brand Details</h3>
              <button type="button" onClick={() => setViewBrand(null)} className="text-sm text-gray-500 hover:text-gray-700">Close</button>
            </div>
            <div className="flex gap-4 mb-4">
              {viewBrand.logo ? (
                <img src={viewBrand.logo} alt="" className="w-20 h-16 rounded-lg object-contain border border-gray-200 bg-white p-2" />
              ) : (
                <div className="w-20 h-16 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">No logo</div>
              )}
              <div>
                <p className="text-lg font-semibold text-gray-800">{viewBrand.name}</p>
                <p className="text-xs text-gray-500 mt-1">Slug: {viewBrand.slug}</p>
                <StatusBadge isActive={viewBrand.isActive} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-gray-500">Website</p><p className="font-medium">{viewBrand.website || '—'}</p></div>
              <div><p className="text-xs text-gray-500">Created</p><p className="font-medium">{viewBrand.createdAt ? new Date(viewBrand.createdAt).toLocaleDateString() : '—'}</p></div>
              {viewBrand.description && (
                <div className="col-span-2"><p className="text-xs text-gray-500">Description</p><p className="font-medium">{viewBrand.description}</p></div>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setViewBrand(null)} className="px-3 py-2 text-xs font-semibold text-gray-600 border border-gray-300 rounded-md">Close</button>
              <button type="button" onClick={() => { setViewBrand(null); onEditBrand(viewBrand._id); }}
                className="px-3 py-2 text-xs font-semibold text-white bg-blue-600 rounded-md">Edit Brand</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default BrandListPage;