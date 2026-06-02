import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

export const useFirestore = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const execute = useCallback(async (asyncFunction, showToast = false, successMessage = 'Operation successful') => {
    setLoading(true);
    setError(null);
    try {
      const response = await asyncFunction;
      
      if (response.success) {
        setData(response.data);
        if (showToast) {
          toast.success(successMessage);
        }
        return response.data;
      } else {
        setError(response.error);
        if (showToast) {
          toast.error(response.error || 'An error occurred');
        }
        return null;
      }
    } catch (err) {
      setError(err.message);
      if (showToast) {
        toast.error(err.message || 'An unexpected error occurred');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { execute, loading, error, data };
};
