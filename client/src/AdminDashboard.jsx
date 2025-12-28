import React, { useState, useEffect } from 'react';
import { staticClubs } from './staticData';
import { events as initialEvents } from './mockData';
import { Button, Modal } from './components';

const AdminDashboard = ({ user }) => {
  const [clubData, setClubData] = useState({
    description: 'Club description can be edited by admin',
    members: 120,
    eventsCount: 15,
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=300&fit=crop',
    activities: ['Hackathons', 'Coding Workshops', 'Guest Lectures']
  });
  
  const [events, setEvents] = useState(initialEvents);
  const [newEvent, setNewEvent] = useState({ title: '', date: '', description: '', image: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUserListModalOpen, setIsUserListModalOpen] = useState(false);
  const [selectedEventUsers, setSelectedEventUsers] = useState([]);
  const [appliedClubs, setAppliedClubs] = useState([
    { id: 1, userName: 'Arjun Sharma', email: 'arjun@gla.ac.in', roll: '1234567890', clubId: 1 },
    { id: 2, userName: 'Priya Mehta', email: 'priya@gla.ac.in', roll: '0987654321', clubId: 1 },
  ]);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isClubInfoModalOpen, setIsClubInfoModalOpen] = useState(false);
  const [profileData, setProfileData] = useState({ name: 'Admin User', role: 'Administrator' });

  const adminClub = staticClubs.find(club => club.id === user.clubId);
  const clubEvents = events.filter(e => e.clubId === user.clubId);

  useEffect(() => {
    // Load saved club data from localStorage
    const savedClubData = localStorage.getItem(`club_${user.clubId}`);
    if (savedClubData) {
      setClubData(JSON.parse(savedClubData));
    }
  }, [user.clubId]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewEvent(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateEvent = () => {
    const event = {
      id: Date.now(),
      clubId: user.clubId,
      ...newEvent,
      likes: 0,
      registered: 0,
      registeredUsers: [],
    };
    setEvents(prev => [...prev, event]);
    setClubData(prev => ({ ...prev, eventsCount: prev.eventsCount + 1 }));
    setIsCreateModalOpen(false);
    setNewEvent({ title: '', date: '', description: '', image: '' });
    setSelectedFile(null);
    alert('Event created successfully!');
  };

  const generateDescription = () => {
    setNewEvent({
      ...newEvent,
      description: `Join us for an exciting ${newEvent.title} on ${newEvent.date}. This event promises to be an unforgettable experience with engaging activities and opportunities to connect with fellow students.`,
    });
  };

  const viewRegisteredUsers = (eventId) => {
    const event = events.find(e => e.id === eventId);
    setSelectedEventUsers(event.registeredUsers || []);
    setIsUserListModalOpen(true);
  };

  const handleApproveRequest = (requestId) => {
    const request = appliedClubs.find(r => r.id === requestId);
    if (request) {
      setClubData(prev => ({ ...prev, members: prev.members + 1 }));
      setAppliedClubs(prev => prev.filter(r => r.id !== requestId));
      alert(`${request.userName} approved and added to the club!`);
    }
  };

  const handleRejectRequest = (requestId) => {
    setAppliedClubs(prev => prev.filter(r => r.id !== requestId));
    alert('Request rejected.');
  };

  const handleSaveProfile = () => {
    setIsProfileModalOpen(false);
    alert('Profile updated successfully!');
  };

  const handleSaveClubInfo = () => {
    localStorage.setItem(`club_${user.clubId}`, JSON.stringify(clubData));
    setIsClubInfoModalOpen(false);
    alert('Club info updated successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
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
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold cursor-pointer" onClick={() => setIsProfileModalOpen(true)}>
                AU
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-3xl font-bold mb-8">Admin Dashboard</h2>

        {/* Stats Grid */}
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
            <div className="text-2xl font-bold mb-1">{clubEvents.length}</div>
            <div className="text-sm text-gray-600">Total Events</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                ircle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div className="text-2xl font-bold mb-1">{clubEvents.reduce((sum, e) => sum + e.registered, 0)}</div>
            <div className="text-sm text-gray-600">Total Registrations</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center text-white mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </div>
            <div className="text-2xl font-bold mb-1">{clubEvents.reduce((sum, e) => sum + e.likes, 0)}</div>
            <div className="text-sm text-gray-600">Total Likes</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center text-white mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                ircle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div className="text-2xl font-bold mb-1">{clubData.members}</div>
            <div className="text-sm text-gray-600">Club Members</div>
          </div>
        </div>

        {/* Club Info Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold">Club Info</h3>
            <Button primary onClick={() => setIsClubInfoModalOpen(true)}>Edit Club Info</Button>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <img src={clubData.image} alt={adminClub?.name} className="w-full h-48 object-cover rounded-lg mb-4" />
            <h4 className="text-xl font-bold mb-2">{adminClub?.name}</h4>
            <p className="text-gray-600 mb-4">{clubData.description}</p>
            <div className="flex justify-between text-sm text-gray-600 mb-4">
              <span>👥 {clubData.members} members</span>
              <span>📅 {clubData.eventsCount} events</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {clubData.activities.map((activity, idx) => (
                <span key={idx} className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs">
                  {activity}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Events Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold">Your Club Events</h3>
            <Button primary onClick={() => setIsCreateModalOpen(true)}>Create Event</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clubEvents.map((event) => (
              <div key={event.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <img 
                  src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=200&fit=crop'} 
                  alt={event.title} 
                  className="w-full h-32 object-cover rounded-lg mb-4" 
                />
                <h4 className="text-lg font-bold mb-2">{event.title}</h4>
                <p className="text-gray-600 mb-2 line-clamp-2">{event.description}</p>
                <p className="text-sm text-gray-600 mb-4">📅 {event.date}</p>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-gray-600">❤️ {event.likes} likes</span>
                  <span className="text-sm text-gray-600">👥 {event.registered} registered</span>
                </div>
                <Button onClick={() => viewRegisteredUsers(event.id)}>View Registered Users</Button>
              </div>
            ))}
          </div>
        </div>

        {/* Club Joining Requests Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold mb-6">Club Joining Requests</h3>
          {appliedClubs.length === 0 ? (
            <p className="text-gray-600 text-lg">No pending requests.</p>
          ) : (
            <div className="space-y-4">
              {appliedClubs.map((request) => (
                <div key={request.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-lg font-bold">{request.userName}</h4>
                      <p className="text-gray-600">{request.email} | Roll: {request.roll}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button primary onClick={() => handleApproveRequest(request.id)}>Approve</Button>
                      <Button onClick={() => handleRejectRequest(request.id)} className="bg-red-500 hover:bg-red-600 text-white">Reject</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create Event Modal WITH IMAGE UPLOAD */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
        <h3 className="text-xl font-bold mb-4">Create New Event</h3>
        <form onSubmit={(e) => { e.preventDefault(); handleCreateEvent(); }}>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Event Title</label>
            <input
              type="text"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Event Date</label>
            <input
              type="date"
              value={newEvent.date}
              onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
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
            {newEvent.image && (
              <img 
                src={newEvent.image} 
                alt="Preview" 
                className="mt-2 max-h-40 w-full object-contain rounded-lg border border-gray-300" 
              />
            )}
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Description</label>
            <textarea
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              rows="4"
              required
            />
          </div>
          <div className="flex gap-4">
            <Button 
              type="button"
              onClick={generateDescription} 
              className="bg-blue-500 hover:bg-blue-600 flex-1"
            >
              Generate with AI
            </Button>
            <Button primary type="submit" className="flex-1">Create Event</Button>
          </div>
        </form>
      </Modal>

      {/* Registered Users Modal */}
      <Modal isOpen={isUserListModalOpen} onClose={() => setIsUserListModalOpen(false)}>
        <h3 className="text-xl font-bold mb-4">Registered Users</h3>
        {selectedEventUsers.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No users registered yet.</p>
        ) : (
          <ul className="space-y-2 max-h-64 overflow-y-auto">
            {selectedEventUsers.map((user, idx) => (
              <li key={idx} className="p-4 bg-gray-50 rounded-lg border">
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-gray-600">{user.email} | Roll: {user.roll}</p>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      {/* Profile Edit Modal */}
      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)}>
        <h3 className="text-xl font-bold mb-4">Edit Profile</h3>
        <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }}>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Full Name</label>
            <input
              type="text"
              value={profileData.name}
              onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Role</label>
            <input
              type="text"
              value={profileData.role}
              onChange={(e) => setProfileData({ ...profileData, role: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div className="flex gap-4">
            <Button primary type="submit">Save Changes</Button>
            <Button type="button" onClick={() => setIsProfileModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Club Info Edit Modal */}
      <Modal isOpen={isClubInfoModalOpen} onClose={() => setIsClubInfoModalOpen(false)}>
        <h3 className="text-xl font-bold mb-4">Edit {adminClub?.name} Info</h3>
        <form onSubmit={(e) => { e.preventDefault(); handleSaveClubInfo(); }}>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Club Image URL</label>
            <input
              type="url"
              value={clubData.image}
              onChange={(e) => setClubData({ ...clubData, image: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Description</label>
            <textarea
              value={clubData.description}
              onChange={(e) => setClubData({ ...clubData, description: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              rows="4"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Total Members</label>
            <input
              type="number"
              value={clubData.members}
              onChange={(e) => setClubData({ ...clubData, members: parseInt(e.target.value) || 0 })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Activities (comma-separated)</label>
            <input
              type="text"
              value={clubData.activities.join(', ')}
              onChange={(e) => setClubData({ ...clubData, activities: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Hackathons, Workshops, Seminars"
            />
          </div>
          <div className="flex gap-4">
            <Button primary type="submit">Save Club Info</Button>
            <Button type="button" onClick={() => setIsClubInfoModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
