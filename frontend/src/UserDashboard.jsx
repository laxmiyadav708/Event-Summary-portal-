import React, { useEffect, useMemo, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { Heart, Users, Calendar, User as UserIcon } from 'lucide-react';
import { Button, EventCard, Modal } from './components';
import useAuth from './hooks/useAuth';
import { publicApi, userApi } from './services/api';

export default function UserDashboard() {
  const { user } = useAuth();
  const userId = user?.id;

  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedClub, setSelectedClub] = useState(null);
  const [likedEvents, setLikedEvents] = useState(new Set());
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [appliedClubs, setAppliedClubs] = useState([]);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    rollNumber: user?.rollNumber || ''
  });
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [selectedClubDetails, setSelectedClubDetails] = useState(null);
  const [selectedClubEvents, setSelectedClubEvents] = useState([]);
  const processedNotificationsRef = useRef(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [clubsRes, eventsRes] = await Promise.all([publicApi.getClubs(), publicApi.getEvents()]);
        setClubs(clubsRes.data);
        setEvents(eventsRes.data);
        if (userId) {
          const [profileRes, requestsRes] = await Promise.all([
            userApi.getProfile(userId),
            userApi.getRequests(userId).catch(() => ({ data: [] }))
          ]);
          setProfileData(profileRes.data);
          setLikedEvents(new Set(profileRes.data.likedEvents || []));
          setRegisteredEvents(profileRes.data.registeredEvents || []);
          setAppliedClubs(profileRes.data.appliedClubs || []);
          
          // Check for new notifications
          const requests = requestsRes.data || [];
          const newNotifications = requests.filter(
            (req) => req.status !== 'pending' && !processedNotificationsRef.current.has(req.id)
          );
          
          newNotifications.forEach((req) => {
            processedNotificationsRef.current.add(req.id);
            if (req.status === 'approved') {
              toast.success(`🎉 Your request to join ${req.clubName} has been approved!`, {
                duration: 5000
              });
            } else if (req.status === 'rejected') {
              toast.error(`Your request to join ${req.clubName} was rejected.`, {
                duration: 5000
              });
            }
          });
        }
      } catch (err) {
        console.error('Failed to load dashboard', err);
        toast.error('Unable to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
    // Check for notifications every 10 seconds
    const interval = setInterval(loadDashboard, 10000);
    return () => clearInterval(interval);
  }, [userId]);

  const clubEvents = useMemo(() => {
    if (!selectedClub) return events;
    return events.filter((event) => event.clubId === selectedClub.id);
  }, [events, selectedClub]);

  const handleLike = async (eventId) => {
    try {
      const res = await userApi.likeEvent(eventId);
      setLikedEvents(new Set(res.data.user.likedEvents || []));
      setEvents((prev) =>
        prev.map((event) =>
          event.id === eventId ? { ...event, likes: res.data.likes } : event
        )
      );
    } catch (err) {
      console.error('Like failed', err);
      toast.error(err.response?.data?.message || 'Unable to like event');
    }
  };

  const handleRegister = async (eventId) => {
    try {
      const res = await userApi.registerEvent(eventId);
      setRegisteredEvents(res.data.user.registeredEvents || []);
      setEvents((prev) =>
        prev.map((event) =>
          event.id === eventId ? { ...event, ...res.data.event } : event
        )
      );
      toast.success('Registered successfully!');
    } catch (err) {
      console.error('Register failed', err);
      toast.error(err.response?.data?.message || 'Unable to register');
    }
  };

  const handleViewClubDetails = async (club) => {
    try {
      setSelectedClubDetails(club);
      const [clubRes, eventsRes] = await Promise.all([
        publicApi.getClub(club.id),
        publicApi.getEvents({ clubId: club.id })
      ]);
      setSelectedClubDetails(clubRes.data);
      setSelectedClubEvents(eventsRes.data || []);
      setIsClubModalOpen(true);
    } catch (err) {
      console.error('Failed to load club details', err);
      toast.error('Unable to load club details');
    }
  };

  const handleApplyClub = async (clubId) => {
    try {
      const res = await userApi.applyClub(clubId);
      setAppliedClubs(res.data.user.appliedClubs || []);
      toast.success('Club request submitted');
    } catch (err) {
      console.error('Apply club failed', err);
      toast.error(err.response?.data?.message || 'Unable to apply');
    }
  };

  const handleSaveProfile = async () => {
    if (!userId) return;
    try {
      const res = await userApi.updateProfile(userId, {
        name: profileData.name,
        rollNumber: profileData.rollNumber
      });
      setProfileData(res.data);
      setIsProfileModalOpen(false);
      toast.success('Profile updated!');
    } catch (err) {
      console.error('Update profile failed', err);
      toast.error(err.response?.data?.message || 'Unable to update profile');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  const likedCount = likedEvents.size;
  const stats = {
    liked: likedCount,
    registered: registeredEvents.length,
    applied: appliedClubs.length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 font-sans">
      <header className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
              GLA
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Student Portal
              </h1>
              <p className="text-sm text-gray-600">Discover Events & Clubs</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              className="p-2 rounded-xl hover:bg-emerald-50 transition-all duration-200"
              onClick={() => setIsProfileModalOpen(true)}
            >
              <UserIcon className="w-6 h-6 text-emerald-600" />
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
              <div className="text-right">
                <p className="text-sm font-bold text-gray-800">{profileData.name}</p>
                <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  {profileData.rollNumber || 'GLA'}
                </span>
              </div>
              <div
                className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-2xl flex items-center justify-center text-white font-semibold shadow-md cursor-pointer hover:scale-105 transition-transform"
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

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/70 backdrop-blur-md rounded-2xl p-8 border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats.liked}</p>
                <span className="text-sm text-gray-600">Liked Events</span>
              </div>
            </div>
          </div>
          <div className="bg-white/70 backdrop-blur-md rounded-2xl p-8 border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats.registered}</p>
                <span className="text-sm text-gray-600">Registered Events</span>
              </div>
            </div>
          </div>
          <div className="bg-white/70 backdrop-blur-md rounded-2xl p-8 border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-purple-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats.applied}</p>
                <span className="text-sm text-gray-600">Applied Clubs</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Explore Clubs
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {clubs.map((club) => (
              <div
                key={club.id}
                className={`group bg-white/70 backdrop-blur-md rounded-2xl p-8 border-2 border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer hover:scale-[1.02] hover:border-emerald-200 ${
                  selectedClub?.id === club.id ? 'border-emerald-400 bg-emerald-50 ring-4 ring-emerald-100' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedClub(club);
                  handleViewClubDetails(club);
                }}
              >
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-6 shadow-2xl group-hover:rotate-6 transition-transform">
                  {club.adminId}
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">{club.name}</h3>
                <div className="flex items-center justify-center gap-4 mb-6 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <Button
                    primary
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApplyClub(club.id);
                    }}
                    disabled={appliedClubs.includes(club.id)}
                    className="px-6 py-2.5 text-sm"
                  >
                    {appliedClubs.includes(club.id) ? '✅ Applied' : 'Join Club'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Upcoming Events {selectedClub && `- ${selectedClub.name}`}
            </h2>
            <Button
              primary
              onClick={() => setSelectedClub(null)}
              className="w-full sm:w-auto px-8 py-3 text-lg"
            >
              {selectedClub ? 'View All Events' : 'Clear Filter'}
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {clubEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onLike={handleLike}
                onRegister={handleRegister}
                liked={likedEvents.has(event.id)}
                registered={registeredEvents.includes(event.id)}
                applied={appliedClubs.includes(event.clubId)}
                onApply={handleApplyClub}
              />
            ))}
          </div>
        </div>
      </main>

      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)}>
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <UserIcon className="w-8 h-8 text-emerald-500" />
            Edit Profile
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveProfile();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Full Name</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-200 focus:border-emerald-400 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Email</label>
              <input
                type="email"
                value={profileData.email}
                disabled
                className="w-full p-4 border border-gray-300 rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Roll Number</label>
              <input
                type="text"
                value={profileData.rollNumber}
                onChange={(e) => setProfileData((prev) => ({ ...prev, rollNumber: e.target.value }))}
                className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-200 focus:border-emerald-400 transition-all"
              />
            </div>
            <div className="flex gap-4 pt-4">
              <Button primary type="submit" className="flex-1 py-3 text-lg font-semibold">
                Save Profile
              </Button>
              <Button onClick={() => setIsProfileModalOpen(false)} className="flex-1 py-3 text-lg">
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal isOpen={isClubModalOpen} onClose={() => setIsClubModalOpen(false)}>
        {selectedClubDetails && (
          <div className="space-y-6">
            <div>
              <h3 className="text-3xl font-bold mb-4 text-gray-800">{selectedClubDetails.name}</h3>
              {selectedClubDetails.image && (
                <img
                  src={selectedClubDetails.image}
                  alt={selectedClubDetails.name}
                  className="w-full h-48 object-cover rounded-xl mb-4"
                />
              )}
              <p className="text-gray-600 mb-4">{selectedClubDetails.description}</p>
              <div className="flex flex-wrap gap-4 mb-4 text-sm">
                <span className="text-gray-600">
                  <span className="font-semibold">Admin ID:</span> {selectedClubDetails.adminId}
                </span>
                <span className="text-gray-600">
                  <span className="font-semibold">Members:</span> {selectedClubDetails.members}
                </span>
                <span className="text-gray-600">
                  <span className="font-semibold">Events:</span> {selectedClubDetails.eventsCount || 0}
                </span>
              </div>
              {selectedClubDetails.activities && selectedClubDetails.activities.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedClubDetails.activities.map((activity, idx) => (
                    <span key={idx} className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs">
                      {activity}
                    </span>
                  ))}
                </div>
              )}
              <Button
                primary
                onClick={(e) => {
                  e.stopPropagation();
                  handleApplyClub(selectedClubDetails.id);
                  setIsClubModalOpen(false);
                }}
                disabled={appliedClubs.includes(selectedClubDetails.id)}
                className="w-full"
              >
                {appliedClubs.includes(selectedClubDetails.id) ? '✅ Applied to Club' : 'Join Club'}
              </Button>
            </div>

            <div className="border-t pt-6">
              <h4 className="text-2xl font-bold mb-4 text-gray-800">Club Events</h4>
              {selectedClubEvents.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No events available for this club yet.</p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {selectedClubEvents.map((event) => (
                    <div key={event.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      {event.imagePath && (
                        <img
                          src={event.imagePath}
                          alt={event.title}
                          className="w-full h-32 object-cover rounded-lg mb-3"
                        />
                      )}
                      <h5 className="font-bold text-lg mb-2">{event.title}</h5>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">{event.description}</p>
                      <p className="text-sm text-gray-600 mb-2">📅 {event.date || 'TBD'}</p>
                      <div className="flex justify-between items-center text-sm text-gray-600">
                        <span>❤️ {event.likes || 0} likes</span>
                        <span>👥 {event.registered || 0} registered</span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleLike(event.id)}
                          className={`flex-1 px-3 py-2 rounded-lg transition-colors ${
                            likedEvents.has(event.id)
                              ? 'bg-red-100 text-red-600'
                              : 'bg-gray-100 text-gray-600 hover:bg-red-50'
                          }`}
                        >
                          ❤️ {likedEvents.has(event.id) ? 'Liked' : 'Like'}
                        </button>
                        <Button
                          onClick={() => handleRegister(event.id)}
                          disabled={registeredEvents.includes(event.id)}
                          className="flex-1"
                        >
                          {registeredEvents.includes(event.id) ? 'Registered' : 'Register'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
