import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  ExternalLink,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import api from '../services/api';

const PROPERTY_TYPES = ['hotel', 'apartment', 'resort', 'villa', 'hostel'];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('properties');
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    properties_count: 0,
    rooms_count: 0,
    bookings_count: 0,
    users_count: 0,
  });

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [banner, setBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Property modal state
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [propForm, setPropForm] = useState({
    title: '',
    property_type: 'hotel',
    city: '',
    country: 'Cambodia',
    address: '',
    google_maps_url: '',
    star_rating: 4,
    guest_rating: 8.8,
    description: '',
    free_cancellation: true,
    breakfast_included: true,
    is_featured: true,
    room_name: 'Deluxe Double Room',
    room_price_per_night: 65,
    room_total_inventory: 6,
  });

  // Room modal state
  const [roomModalProperty, setRoomModalProperty] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);
  const [roomForm, setRoomForm] = useState({
    name: 'Deluxe Room',
    bed_type: '1 King Bed',
    max_adults: 2,
    size_sqm: 32,
    price_per_night: 70,
    total_inventory: 6,
  });

  const loadAllData = async () => {
    setLoading(true);
    setErrorBanner('');
    try {
      const [statsRes, propsRes, bookingsRes, usersRes] = await Promise.all([
        api.get('/admin/stats').catch(() => ({ data: {} })),
        api.get('/admin/properties'),
        api.get('/admin/bookings').catch(() => ({ data: [] })),
        api.get('/admin/users').catch(() => ({ data: [] })),
      ]);

      const propList = Array.isArray(propsRes.data)
        ? propsRes.data
        : propsRes.data?.data || [];
      const bookingList = Array.isArray(bookingsRes.data)
        ? bookingsRes.data
        : bookingsRes.data?.data || [];
      const userList = Array.isArray(usersRes.data)
        ? usersRes.data
        : usersRes.data?.data || [];

      const totalRooms = propList.reduce(
        (acc, p) => acc + (Array.isArray(p.rooms) ? p.rooms.length : 0),
        0
      );

      setProperties(propList);
      setBookings(bookingList);
      setUsers(userList);
      setStats({
        properties_count: statsRes.data?.properties_count ?? propList.length,
        rooms_count: statsRes.data?.rooms_count ?? totalRooms,
        bookings_count: statsRes.data?.bookings_count ?? bookingList.length,
        users_count: statsRes.data?.users_count ?? userList.length,
      });
    } catch (err) {
      setErrorBanner(
        err.response?.data?.message ||
          'Could not load admin data. Make sure you are signed in as an admin account.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const showToast = (msg) => {
    setBanner(msg);
    setTimeout(() => setBanner(''), 3000);
  };

  const openCreateProperty = () => {
    setEditingProperty(null);
    setPropForm({
      title: '',
      property_type: 'hotel',
      city: '',
      country: 'Cambodia',
      address: '',
      google_maps_url: '',
      star_rating: 4,
      guest_rating: 8.8,
      description: '',
      free_cancellation: true,
      breakfast_included: true,
      is_featured: true,
      room_name: 'Deluxe Double Room',
      room_price_per_night: 65,
      room_total_inventory: 6,
    });
    setShowPropertyModal(true);
  };

  const openEditProperty = (prop) => {
    setEditingProperty(prop);
    setPropForm({
      title: prop.title || '',
      property_type: prop.property_type || 'hotel',
      city: prop.city || '',
      country: prop.country || '',
      address: prop.address || '',
      google_maps_url: prop.google_maps_url || '',
      star_rating: prop.star_rating || 4,
      guest_rating: prop.guest_rating || 8.5,
      description: prop.description || '',
      free_cancellation: Boolean(prop.free_cancellation),
      breakfast_included: Boolean(prop.breakfast_included),
      is_featured: Boolean(prop.is_featured),
      room_name: 'Deluxe Double Room',
      room_price_per_night: 65,
      room_total_inventory: 6,
    });
    setShowPropertyModal(true);
  };

  const handleSaveProperty = async (e) => {
    e.preventDefault();
    try {
      if (editingProperty) {
        await api.put(`/admin/properties/${editingProperty.id}`, propForm);
        showToast('Property updated.');
      } else {
        await api.post('/admin/properties', propForm);
        showToast('Property and initial room created.');
      }
      setShowPropertyModal(false);
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save property.');
    }
  };

  const handleDeleteProperty = async (prop) => {
    if (!window.confirm(`Delete "${prop.title}" and all its rooms?`)) return;
    try {
      await api.delete(`/admin/properties/${prop.id}`);
      showToast('Property deleted.');
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete property.');
    }
  };

  const openAddRoom = (prop) => {
    setRoomModalProperty(prop);
    setEditingRoom(null);
    setRoomForm({
      name: 'Deluxe King Room',
      bed_type: '1 King Bed',
      max_adults: 2,
      size_sqm: 34,
      price_per_night: 75,
      total_inventory: 6,
    });
  };

  const openEditRoom = (prop, room) => {
    setRoomModalProperty(prop);
    setEditingRoom(room);
    setRoomForm({
      name: room.name || 'Room',
      bed_type: room.bed_type || '1 King Bed',
      max_adults: room.max_adults || 2,
      size_sqm: room.size_sqm || 30,
      price_per_night: room.price_per_night || 60,
      total_inventory: room.total_inventory ?? room.total_rooms ?? 6,
    });
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    if (!roomModalProperty) return;
    try {
      if (editingRoom) {
        await api.put(`/admin/rooms/${editingRoom.id}`, roomForm);
        showToast('Room updated.');
      } else {
        await api.post(`/admin/properties/${roomModalProperty.id}/rooms`, roomForm);
        showToast('Room added and ready to book.');
      }
      setRoomModalProperty(null);
      setEditingRoom(null);
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save room.');
    }
  };

  const handleDeleteRoom = async (room) => {
    if (!window.confirm(`Delete room "${room.name}"?`)) return;
    try {
      await api.delete(`/admin/rooms/${room.id}`);
      showToast('Room removed.');
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete room.');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      showToast('User role updated.');
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role.');
    }
  };

  const filteredProperties = properties.filter((p) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      p.title?.toLowerCase().includes(q) ||
      p.city?.toLowerCase().includes(q) ||
      p.country?.toLowerCase().includes(q) ||
      p.property_type?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Admin CRUD Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage properties, rooms, bookings, and user roles in MySQL (
            <code className="bg-gray-100 px-1.5 py-0.5 rounded">booking_clone</code>).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadAllData}
            className="inline-flex items-center gap-1.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-semibold px-3.5 py-2.5 rounded-lg transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateProperty}
            className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-lg shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Add New Property
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
            <span>Properties</span>
            <Building2 className="w-4 h-4 text-brand-blue" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.properties_count}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
            <span>Bookable Rooms</span>
            <BedDouble className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.rooms_count}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
            <span>Bookings</span>
            <CalendarCheck className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.bookings_count}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
            <span>Users</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.users_count}</p>
        </div>
      </div>

      {banner && (
        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold rounded-xl">
          {banner}
        </div>
      )}

      {errorBanner && (
        <div className="mt-4 p-3.5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
          {errorBanner}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 mt-6">
        <button
          type="button"
          onClick={() => setActiveTab('properties')}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition ${
            activeTab === 'properties'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Properties & Rooms ({properties.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition ${
            activeTab === 'bookings'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Bookings ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition ${
            activeTab === 'users'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Users ({users.length})
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500">Loading database records...</div>
      ) : activeTab === 'properties' ? (
        <div className="mt-6 space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search property by title, city, or country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 bg-white rounded-lg pl-10 pr-4 py-2 text-sm focus:border-brand-blue focus:outline-none"
            />
          </div>

          {filteredProperties.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
              No properties found matching your filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProperties.map((prop) => (
                <div
                  key={prop.id}
                  className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono text-gray-400">#{prop.id}</span>
                        <span className="text-xs uppercase font-bold bg-blue-100 text-brand-navy px-2 py-0.5 rounded">
                          {prop.property_type}
                        </span>
                        <span className="text-xs font-semibold text-gray-600">
                          {prop.city}, {prop.country}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 mt-1">{prop.title}</h2>
                      <p className="text-xs text-gray-500 mt-0.5">{prop.address}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={`/properties/${prop.slug}`}
                        className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold px-3 py-2 rounded-lg transition"
                      >
                        Book Room
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openAddRoom(prop)}
                        className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-brand-blue border border-blue-200 text-xs font-bold px-3 py-2 rounded-lg transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Room
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditProperty(prop)}
                        className="inline-flex items-center gap-1 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-3 py-2 rounded-lg transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProperty(prop)}
                        className="inline-flex items-center gap-1 border border-red-200 hover:bg-red-50 text-red-600 text-xs font-semibold px-3 py-2 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Rooms under this property */}
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                      Rooms ({(prop.rooms || []).length})
                    </p>
                    {(prop.rooms || []).length === 0 ? (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                        No rooms added yet. Click <strong>Add Room</strong> to make rooms bookable.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {(prop.rooms || []).map((room) => (
                          <div
                            key={room.id}
                            className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/70 flex items-start justify-between gap-2"
                          >
                            <div>
                              <p className="font-bold text-sm text-gray-900">{room.name}</p>
                              <p className="text-xs text-gray-600 mt-0.5">
                                ${Number(room.price_per_night).toFixed(0)}/night •{' '}
                                <span className="font-semibold text-emerald-700">
                                  {room.total_inventory ?? room.total_rooms ?? 5} rooms available
                                </span>
                              </p>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                {room.bed_type} • Max {room.max_adults} adults
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditRoom(prop, room)}
                                title="Edit room"
                                className="p-1.5 text-gray-600 hover:bg-white rounded-lg border border-transparent hover:border-gray-200"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRoom(room)}
                                title="Delete room"
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'bookings' ? (
        <div className="mt-6 bg-white border border-gray-200 rounded-2xl overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b text-xs uppercase text-gray-500">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Guest</th>
                <th className="py-3 px-4">Property & Room</th>
                <th className="py-3 px-4">Dates</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono text-xs font-bold">{b.booking_code}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900">{b.guest_name}</p>
                    <p className="text-xs text-gray-500">{b.guest_email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900">{b.room?.property?.title || '—'}</p>
                    <p className="text-xs text-gray-500">
                      {b.room?.name} ({b.rooms_count} room)
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-700">
                    {b.check_in} → {b.check_out}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <span className="font-semibold uppercase">{b.payment_status || 'pay_at_property'}</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-gray-900">
                    ${Number(b.total_price).toFixed(0)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 bg-white border border-gray-200 rounded-2xl overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b text-xs uppercase text-gray-500">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono text-xs text-gray-500">#{u.id}</td>
                  <td className="py-3 px-4 font-semibold text-gray-900">{u.name}</td>
                  <td className="py-3 px-4 text-gray-600">{u.email}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="border border-gray-300 rounded-lg px-2.5 py-1 text-xs font-semibold bg-white"
                    >
                      <option value="guest">guest</option>
                      <option value="host">host</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Property Modal */}
      {showPropertyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl my-8">
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="text-xl font-bold text-gray-900">
                {editingProperty ? 'Edit Property' : 'Add New Property'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPropertyModal(false)}
                className="p-1 text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProperty} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700">Property Title</label>
                <input
                  type="text"
                  required
                  value={propForm.title}
                  onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700">Type</label>
                  <select
                    value={propForm.property_type}
                    onChange={(e) => setPropForm({ ...propForm, property_type: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                  >
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700">City</label>
                  <input
                    type="text"
                    required
                    value={propForm.city}
                    onChange={(e) => setPropForm({ ...propForm, city: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700">Country</label>
                  <input
                    type="text"
                    required
                    value={propForm.country}
                    onChange={(e) => setPropForm({ ...propForm, country: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700">Address</label>
                  <input
                    type="text"
                    required
                    value={propForm.address}
                    onChange={(e) => setPropForm({ ...propForm, address: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                  />
                </div>
              </div>

              {!editingProperty && (
                <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3 space-y-2.5">
                  <p className="text-xs font-bold text-brand-navy">
                    Initial Bookable Room (created automatically)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700">Room Name</label>
                      <input
                        type="text"
                        value={propForm.room_name}
                        onChange={(e) => setPropForm({ ...propForm, room_name: e.target.value })}
                        className="w-full border bg-white rounded-lg px-2.5 py-1.5 text-xs mt-0.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700">Price / Night ($)</label>
                      <input
                        type="number"
                        min="1"
                        value={propForm.room_price_per_night}
                        onChange={(e) =>
                          setPropForm({ ...propForm, room_price_per_night: Number(e.target.value) })
                        }
                        className="w-full border bg-white rounded-lg px-2.5 py-1.5 text-xs mt-0.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700">Rooms Available</label>
                      <input
                        type="number"
                        min="1"
                        value={propForm.room_total_inventory}
                        onChange={(e) =>
                          setPropForm({ ...propForm, room_total_inventory: Number(e.target.value) })
                        }
                        className="w-full border bg-white rounded-lg px-2.5 py-1.5 text-xs mt-0.5"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-gray-700">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={propForm.free_cancellation}
                    onChange={(e) => setPropForm({ ...propForm, free_cancellation: e.target.checked })}
                  />
                  Free Cancellation
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={propForm.breakfast_included}
                    onChange={(e) => setPropForm({ ...propForm, breakfast_included: e.target.checked })}
                  />
                  Breakfast Included
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={propForm.is_featured}
                    onChange={(e) => setPropForm({ ...propForm, is_featured: e.target.checked })}
                  />
                  Featured
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowPropertyModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-bold bg-brand-blue hover:bg-blue-700 text-white rounded-lg"
                >
                  Save Property
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Room Modal */}
      {roomModalProperty && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editingRoom ? 'Edit Room' : 'Add Bookable Room'}
                </h3>
                <p className="text-xs text-gray-500">{roomModalProperty.title}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRoomModalProperty(null);
                  setEditingRoom(null);
                }}
                className="p-1 text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700">Room Name</label>
                <input
                  type="text"
                  required
                  value={roomForm.name}
                  onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700">Price / Night ($)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={roomForm.price_per_night}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, price_per_night: Number(e.target.value) })
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700">Rooms Available</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={roomForm.total_inventory}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, total_inventory: Number(e.target.value) })
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700">Bed Type</label>
                  <input
                    type="text"
                    value={roomForm.bed_type}
                    onChange={(e) => setRoomForm({ ...roomForm, bed_type: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700">Max Adults</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={roomForm.max_adults}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, max_adults: Number(e.target.value) })
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setRoomModalProperty(null);
                    setEditingRoom(null);
                  }}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-bold bg-brand-blue hover:bg-blue-700 text-white rounded-lg"
                >
                  {editingRoom ? 'Update Room' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}