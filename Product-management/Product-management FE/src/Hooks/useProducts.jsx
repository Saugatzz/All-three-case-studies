import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const useProducts = (initialParams = {}) => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [params, setParams] = useState({
    page: 1,
    limit: 8,
    search: '',
    category: '',
    sort: '',
    ...initialParams,
  });

  const fetchProducts = useCallback(async (queryParams) => {
    setLoading(true);
    setError(null);
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(queryParams).filter(([, v]) => v !== '' && v !== null && v !== undefined)
      );
      const { data } = await api.get('/api/products', { params: cleanParams });
      setProducts(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(params);
  }, [params, fetchProducts]);

  const updateParams = useCallback((newParams) => {
    setParams((prev) => ({ ...prev, ...newParams, page: newParams.page ?? 1 }));
  }, []);

  const goToPage = useCallback((page) => {
    setParams((prev) => ({ ...prev, page }));
  }, []);

  const refetch = useCallback(() => {
    fetchProducts(params);
  }, [params, fetchProducts]);

  return { products, pagination, loading, error, params, updateParams, goToPage, refetch };
};

export default useProducts;