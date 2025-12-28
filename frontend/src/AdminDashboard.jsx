import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Modal } from './components';
import { adminApi } from './services/api';
import useAuth from './hooks/useAuth';

const EMPTY_EVENT = { title: '', date: '', description: '' };

export default function AdminDashboard() {
  const { user } = useAuth();
  const clubId = user?.id || user?.clubId;

  const [clubData, setClubData] = useState(null);
  const [events, setEvents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [newEvent, setNewEvent] = useState(EMPTY_EVENT);
  const [previewImage, setPreviewImage] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUserListModalOpen, setIsUserListModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isClubInfoModalOpen, setIsClubInfoModalOpen] = useState(false);
  const [selectedEventUsers, setSelectedEventUsers] = useState([]);
  const [profileData, setProfileData] = useState({ name: 'Admin User', role: 'Administrator' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.name) {
      setProfileData((prev) => ({ ...prev, name: user.name }));
    }
  }, [user]);

  useEffect(() => {
    if (!clubId) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const [clubRes, eventsRes, requestsRes] = await Promise.all([
          adminApi.getClub(clubId),
          adminApi.getEvents(clubId),
          adminApi.getRequests(clubId)
        ]);
        setClubData(clubRes.data);
        setEvents(eventsRes.data);
        setRequests(requestsRes.data);
      } catch (err) {
        console.error('Failed to load admin data', err);
        toast.error('Unable to load club dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [clubId]);

  const stats = useMemo(
    () => ({
      events: events.length,
      registrations: events.reduce((sum, event) => sum + (event.registered || 0), 0),
      likes: events.reduce((sum, event) => sum + (event.likes || 0), 0),
      members: clubData?.members || 0
    }),
    [clubData, events]
  );

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setUploadFile(null);
      setPreviewImage('');
      return;
    }
    setUploadFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImage(reader.result?.toString() || '');
    reader.readAsDataURL(file);
  };

  const handleCreateEvent = async () => {
    if (!clubId) return;
    if (!newEvent.title || !newEvent.date || !newEvent.description) {
      toast.error('Please complete all event fields');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('title', newEvent.title);
      formData.append('date', newEvent.date);
      formData.append('description', newEvent.description);
      if (uploadFile) {
        formData.append('image', uploadFile);
      }
      const res = await adminApi.createEvent(clubId, formData);
      setEvents((prev) => [res.data, ...prev]);
      setClubData((prev) => (prev ? { ...prev, eventsCount: prev.eventsCount + 1 } : prev));
      setNewEvent(EMPTY_EVENT);
      setUploadFile(null);
      setPreviewImage('');
      setIsCreateModalOpen(false);
      toast.success('Event created');
    } catch (err) {
      console.error('Create event failed', err);
      toast.error(err.response?.data?.message || 'Failed to create event');
    }
  };

  const generateDescription = () => {
    if (!newEvent.title || !newEvent.date) return;
    setNewEvent((prev) => ({
      ...prev,
      description: `Join us for an exciting ${prev.title} on ${prev.date}. Expect immersive sessions, networking and unforgettable takeaways.`
    }));
  };

  const viewRegisteredUsers = (eventId) => {
    const event = events.find((e) => e.id === eventId);
    setSelectedEventUsers(event?.registeredUsers || []);
    setIsUserListModalOpen(true);
  };

  const handleDeleteEvent = async (eventId) => {
    if (!clubId) {
      toast.error('Club ID is missing');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }
    try {
      console.log('Deleting event:', eventId, 'from club:', clubId);
      const response = await adminApi.deleteEvent(clubId, eventId);
      console.log('Delete response:', response);
      setEvents((prev) => prev.filter((event) => event.id !== eventId));
      setClubData((prev) => (prev ? { ...prev, eventsCount: Math.max((prev.eventsCount || 0) - 1, 0) } : prev));
      toast.success('Event deleted successfully');
    } catch (err) {
      console.error('Delete event failed', err);
      console.error('Error response:', err.response);
      toast.error(err.response?.data?.message || err.message || 'Failed to delete event');
    }
  };

  const handleRequestAction = async (requestId, action) => {
    if (!clubId) return;
    try {
      await adminApi.updateRequest(clubId, requestId, action);
      setRequests((prev) => prev.filter((request) => request.id !== requestId));
      if (action === 'approve') {
        setClubData((prev) => (prev ? { ...prev, members: prev.members + 1 } : prev));
      }
      toast.success(`Request ${action === 'approve' ? 'approved' : 'rejected'}`);
    } catch (err) {
      console.error(`Failed to ${action} request`, err);
      toast.error('Action failed');
    }
  };

  const handleSaveClubInfo = async () => {
    if (!clubId || !clubData) return;
    try {
      const response = await adminApi.updateClub(clubId, {
        name: clubData.name,
        description: clubData.description,
        members: clubData.members,
        image: clubData.image,
        activities: clubData.activities
      });
      setClubData(response.data);
      setIsClubInfoModalOpen(false);
      toast.success('Club info updated');
    } catch (err) {
      console.error('Update club failed', err);
      toast.error('Unable to update club info');
    }
  };

  const handleSaveProfile = () => {
    setIsProfileModalOpen(false);
    toast.success('Profile updated locally');
  };

  if (loading || !clubData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  const heroImage =
    clubData.image ||
    'https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=300&fit=crop';

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
              GLA
            </div>
            <div>
              <h1 className="text-xl font-bold">Admin Portal</h1>
              <p className="text-sm text-gray-600">Manage Events & Clubs</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setIsProfileModalOpen(true)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-300">
              <div className="text-right">
                <p className="text-sm font-semibold">{profileData.name}</p>
                <span className="text-xs text-gray-600">{profileData.role}</span>
              </div>
              <div
                className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold cursor-pointer"
                onClick={() => setIsProfileModalOpen(true)}
              >
                {profileData.name
                  .split(' ')
                  .map((part) => part.charAt(0))
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-3xl font-bold mb-8">Admin Dashboard</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center text-white mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </div>
            <div className="text-2xl font-bold mb-1">{stats.events}</div>
            <div className="text-sm text-gray-600">Total Events</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div className="text-2xl font-bold mb-1">{stats.registrations}</div>
            <div className="text-sm text-gray-600">Total Registrations</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center text-white mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </div>
            <div className="text-2xl font-bold mb-1">{stats.likes}</div>
            <div className="text-sm text-gray-600">Total Likes</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center text-white mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div className="text-2xl font-bold mb-1">{stats.members}</div>
            <div className="text-sm text-gray-600">Club Members</div>
          </div>
        </div>

        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold">Club Info</h3>
            <Button primary onClick={() => setIsClubInfoModalOpen(true)}>Edit Club Info</Button>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <img src={heroImage} alt={clubData.name} className="w-full h-48 object-cover rounded-lg mb-4" />
            <h4 className="text-xl font-bold mb-2">{clubData.name}</h4>
            <p className="text-gray-600 mb-4">{clubData.description}</p>
            <div className="flex justify-between text-sm text-gray-600 mb-4">
              <span>👥 {clubData.members} members</span>
              <span>📅 {clubData.eventsCount} events</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {clubData.activities?.map((activity, idx) => (
                <span key={idx} className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs">
                  {activity}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold">Your Club Events</h3>
            <Button primary onClick={() => setIsCreateModalOpen(true)}>Create Event</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div key={event.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <img
                  src={event.imagePath || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=200&fit=crop'}
                  alt={event.title}
                  className="w-full h-32 object-cover rounded-lg mb-4"
                />
                <h4 className="text-lg font-bold mb-2">{event.title}</h4>
                <p className="text-gray-600 mb-2 line-clamp-2">{event.description}</p>
                <p className="text-sm text-gray-600 mb-4">📅 {event.date}</p>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-gray-600">❤️ {event.likes}</span>
                  <span className="text-sm text-gray-600">👥 {event.registered}</span>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => viewRegisteredUsers(event.id)} className="flex-1">View Registered Users</Button>
                  <Button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteEvent(event.id);
                    }} 
                    className="bg-red-500 hover:bg-red-600 text-white"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <h3 className="text-2xl font-semibold mb-6">Club Joining Requests</h3>
          {requests.length === 0 ? (
            <p className="text-gray-600 text-lg">No pending requests.</p>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div key={request.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-lg font-bold">{request.name}</h4>
                      <p className="text-gray-600">{request.email} | Roll: {request.rollNumber}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button primary onClick={() => handleRequestAction(request.id, 'approve')}>Approve</Button>
                      <Button onClick={() => handleRequestAction(request.id, 'reject')} className="bg-red-500 hover:bg-red-600 text-white">Reject</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
        <h3 className="text-xl font-bold mb-4">Create New Event</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateEvent();
          }}
        >
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Event Title</label>
            <input
              type="text"
              value={newEvent.title}
              onChange={(e) => setNewEvent((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Event Date</label>
            <input
              type="date"
              value={newEvent.date}
              onChange={(e) => setNewEvent((prev) => ({ ...prev, date: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Event Poster</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {previewImage && (
              <img
                src={previewImage}
                alt="Preview"
                className="mt-2 max-h-40 w-full object-contain rounded-lg border border-gray-300"
              />
            )}
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Description</label>
            <textarea
              value={newEvent.description}
              onChange={(e) => setNewEvent((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              rows="4"
              required
            />
          </div>
          <div className="flex gap-4">
            <Button type="button" onClick={generateDescription} className="bg-blue-500 hover:bg-blue-600 flex-1">
              Generate with AI
            </Button>
            <Button primary type="submit" className="flex-1">
              Create Event
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isUserListModalOpen} onClose={() => setIsUserListModalOpen(false)}>
        <h3 className="text-xl font-bold mb-4">Registered Users</h3>
        {selectedEventUsers.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No users registered yet.</p>
        ) : (
          <ul className="space-y-2 max-h-64 overflow-y-auto">
            {selectedEventUsers.map((entry, idx) => (
              <li key={`${entry.userId}-${idx}`} className="p-4 bg-gray-50 rounded-lg border">
                <p className="font-semibold">{entry.name}</p>
                <p className="text-sm text-gray-600">{entry.email} | Roll: {entry.rollNumber}</p>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)}>
        <h3 className="text-xl font-bold mb-4">Edit Profile</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSaveProfile();
          }}
        >
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Full Name</label>
            <input
              type="text"
              value={profileData.name}
              onChange={(e) => setProfileData((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Role</label>
            <input
              type="text"
              value={profileData.role}
              onChange={(e) => setProfileData((prev) => ({ ...prev, role: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div className="flex gap-4">
            <Button primary type="submit">Save Changes</Button>
            <Button type="button" onClick={() => setIsProfileModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isClubInfoModalOpen} onClose={() => setIsClubInfoModalOpen(false)}>
        <h3 className="text-xl font-bold mb-4">Edit {clubData.name} Info</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSaveClubInfo();
          }}
        >
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Club Image URL</label>
            <input
              type="url"
              value={clubData.image}
              onChange={(e) => setClubData((prev) => ({ ...prev, image: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Description</label>
            <textarea
              value={clubData.description}
              onChange={(e) => setClubData((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              rows="4"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Total Members</label>
            <input
              type="number"
              value={clubData.members}
              onChange={(e) => {
                const value = Number(e.target.value);
                setClubData((prev) => ({
                  ...prev,
                  members: Number.isNaN(value) ? prev.members : value
                }));
              }}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Activities (comma-separated)</label>
            <input
              type="text"
              value={clubData.activities?.join(', ') || ''}
              onChange={(e) =>
                setClubData((prev) => ({
                  ...prev,
                  activities: e.target.value.split(',').map((item) => item.trim()).filter(Boolean)
                }))
              }
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Hackathons, Workshops, Seminars"
            />
          </div>
          <div className="flex gap-4">
            <Button primary type="submit">Save Club Info</Button>
            <Button type="button" onClick={() => setIsClubInfoModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
