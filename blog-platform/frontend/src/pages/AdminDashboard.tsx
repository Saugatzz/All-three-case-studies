import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { notifications } from '@mantine/notifications';

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  postCount?: number; // new field
}

export default function AdminDashboard() {
  const { token, user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:3000/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err: any) {
      notifications.show({
        message: err?.response?.data?.message || 'Failed to fetch users',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-500">
          Welcome, {user?.name} ({user?.role})
        </p>
      </div>

      {/* Users Table */}
      <div className="bg-white border rounded shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">All Users</h2>

        {loading ? (
          <p>Loading users...</p>
        ) : users.length === 0 ? (
          <p>No users found</p>
        ) : (
          <table className="w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left p-2 border">ID</th>
                <th className="text-left p-2 border">Username</th>
                <th className="text-left p-2 border">Email</th>
                <th className="text-left p-2 border">Role</th>
                <th className="text-left p-2 border">Posts</th> {/* new column */}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-2 border">{u.id}</td>
                  <td className="p-2 border">{u.username}</td>
                  <td className="p-2 border">{u.email}</td>
                  <td className="p-2 border">{u.role}</td>
                  <td className="p-2 border">{u.postCount ?? 0}</td> {/* show number of posts */}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}