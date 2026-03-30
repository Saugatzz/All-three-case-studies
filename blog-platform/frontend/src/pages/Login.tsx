import { useState } from 'react';
import { TextInput, PasswordInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: { email: '', password: '' },
    validate: {
      email:    (v) => (/^\S+@\S+$/.test(v) ? null : 'Invalid email'),
      password: (v) => (v.length < 6 ? 'Min 6 characters' : null),
    },
  });



  const handleSubmit = async (values: typeof form.values) => {
      console.log('submitting', values); // add this

  setLoading(true);
  try {
    const res = await login(values);
        console.log('full response:', res); // add this

    const rawUser = res.data.user;

    // normalize name → username
    const user = {
      id: rawUser.id,
      username: rawUser.username || rawUser.name,
      email: rawUser.email,
      role: rawUser.role,
    };

    authLogin(res.data.token, user);
    notifications.show({ message: 'Welcome back!', color: 'green' });

    // redirect admin to /admin, others to /
    if (user.role.toLowerCase() === 'admin') {
      navigate('/admin');
    } else {
      navigate('/');
    }
  } catch (err: any) {
    notifications.show({
      message: err.response?.data?.message || 'Login failed',
      color: 'red',
    });
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 bg-cream relative overflow-hidden">
      
      {/* subtle background glow */}
      <div className="absolute w-[400px] h-[400px] bg-ink-200/40 blur-3xl rounded-full top-[-100px] left-[-100px]"></div>
      <div className="absolute w-[300px] h-[300px] bg-ink-100/40 blur-3xl rounded-full bottom-[-80px] right-[-80px]"></div>

      <div className="w-full max-w-sm animate-fade-up relative">

        {/* Heading */}
        <div className="mb-10 text-center">
          <h1 className="font-display text-4xl font-bold text-ink-900 mb-2">
            Welcome back
          </h1>
          <p className="text-sm text-ink-400 font-body">
            No account?{' '}
            <Link 
              to="/register" 
              className="text-ink-900 font-semibold hover:underline"
            >
              Register
            </Link>
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/80 backdrop-blur-md border border-ink-200 rounded-xl p-8 shadow-md hover:shadow-lg transition-all">
          
          <form onSubmit={form.onSubmit(handleSubmit)} className="flex flex-col gap-5">
            
            <TextInput
              label="Email"
              placeholder="you@example.com"
              {...form.getInputProps('email')}
            />

            <PasswordInput
              label="Password"
              placeholder="Your password"
              {...form.getInputProps('password')}
            />

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}