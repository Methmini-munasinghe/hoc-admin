import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Toast from '../../components/common/Toast';
import brandService from '../../services/brandService';

const AddBrandPage = ({ onCancel, onNavigate }) => {
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    website: '',
    isActive: 'true',
  });

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'name') {
        updated.slug = value.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      }
      return updated;
    });
  };

  const logoPreview = useMemo(() => (logo ? URL.createObjectURL(logo) : ''), [logo]);
  useEffect(() => { return () => { if (logoPreview) URL.revokeObjectURL(logoPreview); }; }, [logoPreview]);

  const handleSubmit = async () => {
    setToast(null);
    if (!form.name.trim() || !form.slug.trim()) {
      setToast({ type: 'error', text: 'Brand name and slug are required.' });
      return;
    }

    const formData = new FormData();
    formData.append('name', form.name.trim());
    formData.append('slug', form.slug.trim());
    formData.append('description', form.description.trim());
    formData.append('website', form.website.trim());
    formData.append('isActive', form.isActive);
    if (logo) formData.append('logo', logo);

    try {
      setLoading(true);
      const response = await brandService.createBrand(formData);
      if (response.success) {
        setToast({ type: 'success', text: 'Brand created successfully.' });
        setForm({ name: '', slug: '', description: '', website: '', isActive: 'true' });
        setLogo(null);
      } else {
        setToast({ type: 'error', text: response.message || 'Failed to create brand.' });
      }
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Failed to create brand.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout onNavigate={onNavigate} activeView="brand">
      <div className="p-8">
        <Toast toast={toast} onClose={() => setToast(null)} />

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Add New Brand</h2>
            <p className="text-sm text-gray-500 mt-1">Fill in the details below to add a new brand.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 hover:bg-gray-200">Cancel</button>
            <button type="button" onClick={handleSubmit} disabled={loading} className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500 disabled:opacity-60">
              {loading ? 'Saving...' : 'Add Brand'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-6">
          {/* Left */}
          <div className="space-y-6">
            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Brand Name *</label>
                  <input name="name" value={form.name} onChange={handleFieldChange} placeholder="e.g. Johnson's Baby"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Slug *</label>
                  <input name="slug" value={form.slug} onChange={handleFieldChange} placeholder="auto-generated from name"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                  <p className="text-xs text-gray-400 mt-1">Auto-generated from name, can be edited.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                  <textarea name="description" value={form.description} onChange={handleFieldChange} rows={4} placeholder="Describe the brand..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Website URL</label>
                  <input name="website" value={form.website} onChange={handleFieldChange} placeholder="https://example.com"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>
            </section>
          </div>

          {/* Right */}
          <aside className="space-y-6">
            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Brand Logo</h3>
              <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center">
                {logoPreview ? (
                  <img src={logoPreview} alt="Preview" className="w-full h-32 object-contain rounded-md" />
                ) : (
                  <div className="text-xs text-gray-500 space-y-1 py-6">
                    <p>Drag & drop logo here</p>
                    <p>or click to browse (JPG, PNG, WEBP)</p>
                  </div>
                )}
                <label className="mt-3 inline-flex items-center gap-2 text-xs text-blue-600 cursor-pointer">
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                    onChange={(e) => setLogo(e.target.files?.[0] || null)} />
                  {logoPreview ? 'Replace logo' : 'Upload logo'}
                </label>
              </div>
              {logo && (
                <button type="button" onClick={() => setLogo(null)} className="mt-2 text-xs text-red-500 hover:text-red-700">Remove logo</button>
              )}
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Status</h3>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Brand Status</label>
                <select name="isActive" value={form.isActive} onChange={handleFieldChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </section>
          </aside>
        </div>

        <div className="flex justify-end gap-2 mt-8">
          <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 hover:bg-gray-200">Cancel</button>
          <button type="button" onClick={handleSubmit} disabled={loading} className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500 disabled:opacity-60">
            {loading ? 'Saving...' : 'Add Brand'}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AddBrandPage;