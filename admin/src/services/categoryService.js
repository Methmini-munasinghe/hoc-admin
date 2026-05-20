import apiClient from './apiClient';

const categoryService = {
  getCategories: async (page = 1, limit = 10, filters = {}) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (filters.q) params.append('q', filters.q);
    if (filters.status === 'inactive') params.append('includeInactive', 'true');
    if (filters.parent) params.append('parent', filters.parent);
    const url = `/api/category/getAll?${params.toString()}`;
    return apiClient.get(url);
  },

  getCategoryById: async (id) => {
    return apiClient.get(`/api/category/${id}`);
  },

  createCategory: async (formData) => {
    return apiClient.postForm('/api/category', formData);
  },

  updateCategory: async (id, formData) => {
    return apiClient.putForm(`/api/category/${id}`, formData);
  },

  deleteCategory: async (id) => {
    return apiClient.delete(`/api/category/${id}`);
  },
};

export default categoryService;
