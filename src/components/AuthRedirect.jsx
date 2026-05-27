import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider';

export default function AuthRedirect() {
  const { isAuthenticated, getAccessToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        if (isAuthenticated && isAuthenticated()) {
          if (mounted) navigate('/sessions', { replace: true });
          return;
        }

        const token = await getAccessToken();
        if (token) {
          if (mounted) navigate('/sessions', { replace: true });
        } else {
          if (mounted) navigate('/login', { replace: true });
        }
      } catch (e) {
        if (mounted) navigate('/login', { replace: true });
      }
    };
    check();
    return () => { mounted = false; };
  }, [isAuthenticated, getAccessToken, navigate]);

  return null;
}
