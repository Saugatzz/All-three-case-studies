import { useState } from 'react';
import { TextInput, PasswordInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },

    validate: {
      username: (v) => (v.length < 3 ? 'Min 3 characters' : null),
      email: (v) => (/^\S+@\S+$/.test(v) ? null : 'Invalid email'),
      password: (v) => (v.length < 6 ? 'Min 6 characters' : null),
      confirmPassword: (v, vals) =>
        v !== vals.password ? 'Passwords do not match' : null,
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      const res = await register({
        username: values.username,
        email: values.email,
        password: values.password,
      });

      // ✅ make sure backend sends role
      authLogin(res.data.token, res.data.user);

      notifications.show({
        message: 'Account created!',
        color: 'green',
      });

      navigate('/');
    } catch (err: any) {
      notifications.show({
        message:
          err?.response?.data?.message || 'Registration failed',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 bg-cream">
      <div className="w-full max-w-sm animate-fade-up">

        <div className="mb-8 text-center">
          <h1 className="font-display text-4xl font-bold text-ink-900 mb-2">
            Create account
          </h1>
          <p className="text-sm text-ink-400 font-body">
            Already have one?{' '}
            <Link
              to="/login"
              className="text-ink-900 font-semibold hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        <div className="bg-white border border-ink-200 rounded p-8 shadow-sm">
          <form
            onSubmit={form.onSubmit(handleSubmit)}
            className="flex flex-col gap-5"
          >
            <TextInput label="Username" {...form.getInputProps('username')} />
            <TextInput label="Email" {...form.getInputProps('email')} />
            <PasswordInput label="Password" {...form.getInputProps('password')} />
            <PasswordInput
              label="Confirm Password"
              {...form.getInputProps('confirmPassword')}
            />

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-1 flex justify-center"
            >
              {loading ? 'Creating…' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}