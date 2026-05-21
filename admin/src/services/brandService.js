import apiClient from './apiClient';

const brandService = {
  getBrands: async (page = 1, limit = 10, filters = {}) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (filters.q) params.append('q', filters.q);
    if (filters.includeInactive) params.append('includeInactive', 'true');
    return apiClient.get(`/api/brand/getAll?${params.toString()}`);
  },

  getBrandById: async (id) => {
    return apiClient.get(`/api/brand/${id}`);
  },

  createBrand: async (formData) => {
    return apiClient.postForm('/api/brand', formData);
  },

  updateBrand: async (id, formData) => {
    return apiClient.putForm(`/api/brand/${id}`, formData);
  },

  deleteBrand: async (id) => {
    return apiClient.delete(`/api/brand/${id}`);
  },
};

export default brandService;