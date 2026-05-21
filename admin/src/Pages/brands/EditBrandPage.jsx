import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import brandService from '../../services/brandService';

const EditBrandPage = ({ brandId, onBack, onNavigate }) => {
  const [logo, setLogo] = useState(null);
  const [logoUrl, setLogoUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    website: '',
    isActive: 'true',
  });

  useEffect(() => {
    const loadBrand = async () => {
      if (!brandId) return;
      try {
        setLoading(true);
        const response = await brandService.getBrandById(brandId);
        if (response.success) {
          const b = response.data;
          setForm({
            name: b.name || '',
            slug: b.slug || '',
            description: b.description || '',
            website: b.website || '',
            isActive: b.isActive ? 'true' : 'false',
          });
          setLogoUrl(b.logo || '');
        } else {
          setMessage({ type: 'error', text: response.message || 'Brand not found.' });
        }
      } catch (err) {
        setMessage({ type: 'error', text: err.message || 'Failed to load brand.' });
      } finally {
        setLoading(false);
      }
    };
    loadBrand();
  }, [brandId]);

  const logoPreview = useMemo(() => (logo ? URL.createObjectURL(logo) : logoUrl), [logo, logoUrl]);
  useEffect(() => { return () => { if (logo) URL.revokeObjectURL(logoPreview); }; }, [logo, logoPreview]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setMessage(null);
    if (!form.name.trim() || !form.slug.trim()) {
      setMessage({ type: 'error', text: 'Brand name and slug are required.' });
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
      setSaving(true);
      const response = await brandService.updateBrand(brandId, formData);
      if (response.success) {
        setMessage({ type: 'success', text: 'Brand updated successfully.' });
        setLogoUrl(response.data?.logo || logoUrl);
        setLogo(null);
      } else {
        setMessage({ type: 'error', text: response.message || 'Failed to update brand.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to update brand.' });
    } finally {
      setSaving(false);
    }
  };

  if (!brandId) {
    return (
      <DashboardLayout onNavigate={onNavigate} activeView="brand">
        <div className="p-8">
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-sm text-gray-600">Select a brand to edit.</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onNavigate={onNavigate} activeView="brand">
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Edit Brand</h2>
            <p className="text-sm text-gray-500 mt-1">Update brand details and save your changes.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onBack} className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 hover:bg-gray-200">Back to List</button>
            <button type="button" onClick={handleSubmit} disabled={saving || loading} className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500 disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {message && (
          <div className={`mb-6 rounded-md border px-4 py-3 text-sm ${message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center text-sm text-gray-500">Loading brand...</div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-6">
            {/* Left */}
            <div className="space-y-6">
              <section className="bg-white border border-gray-200 rounded-lg p-5">
                <h3 className="text-sm font-semibold text-gray-800 mb-4">Basic Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Brand Name *</label>
                    <input name="name" value={form.name} onChange={handleFieldChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Slug *</label>
                    <input name="slug" value={form.slug} onChange={handleFieldChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                    <textarea name="description" value={form.description} onChange={handleFieldChange} rows={4}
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
                    Replace logo
                  </label>
                </div>
                {logo && (
                  <button type="button" onClick={() => setLogo(null)} className="mt-2 text-xs text-red-500 hover:text-red-700">Remove new logo</button>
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
        )}
      </div>
    </DashboardLayout>
  );
};

export default EditBrandPage;