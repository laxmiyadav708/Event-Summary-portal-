import React, { useState, useEffect } from 'react';
import { staticClubs } from './staticData';
import { events as initialEvents, userData as initialUserData } from './mockData';
import { Button, EventCard, Modal } from './components';
import { Heart, Users, Calendar, Mail, User as UserIcon } from 'lucide-react';

const UserDashboard = ({ user }) => {
  const [selectedClub, setSelectedClub] = useState(null);
  const [allEvents, setAllEvents] = useState(initialEvents);
  const [likedEvents, setLikedEvents] = useState(new Set());
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [appliedClubs, setAppliedClubs] = useState([]);
  const [profileData, setProfileData] = useState(initialUserData);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);

  // Load user data from localStorage
  useEffect(() => {
    const savedUserData = localStorage.getItem('userData');
    const savedLikes = localStorage.getItem('likedEvents');
    const savedRegistrations = localStorage.getItem('registeredEvents');
    const savedApplications = localStorage.getItem('appliedClubs');
    
    if (savedUserData) setProfileData(JSON.parse(savedUserData));
    if (savedLikes) setLikedEvents(new Set(JSON.parse(savedLikes)));
    if (savedRegistrations) setRegisteredEvents(JSON.parse(savedRegistrations));
    if (savedApplications) setAppliedClubs(JSON.parse(savedApplications));
  }, []);

  // Save to localStorage
  const saveToLocalStorage = () => {
    localStorage.setItem('userData', JSON.stringify(profileData));
    localStorage.setItem('likedEvents', JSON.stringify(Array.from(likedEvents)));
    localStorage.setItem('registeredEvents', JSON.stringify(registeredEvents));
    localStorage.setItem('appliedClubs', JSON.stringify(appliedClubs));
  };

  const handleLike = (eventId) => {
    setLikedEvents((prev) => {
      const newSet = new Set(prev);
      const event = allEvents.find((e) => e.id === eventId);
      if (newSet.has(eventId)) {
        newSet.delete(eventId);
        event.likes = Math.max(0, event.likes - 1);
      } else {
        newSet.add(eventId);
        event.likes += 1;
      }
      saveToLocalStorage();
      return newSet;
    });
  };

  const handleRegister = (eventId) => {
    if (!registeredEvents.includes(eventId)) {
      setRegisteredEvents([...registeredEvents, eventId]);
      const event = allEvents.find((e) => e.id === eventId);
      event.registered += 1;
      event.registeredUsers.push({
        name: profileData.name,
        email: profileData.email,
        roll: profileData.rollNumber
      });
      saveToLocalStorage();
      alert('✅ Registered successfully for this event!');
    } else {
      alert('❌ Already registered for this event!');
    }
  };

  const handleApplyClub = (clubId) => {
    if (!appliedClubs.includes(clubId)) {
      setAppliedClubs([...appliedClubs, clubId]);
      saveToLocalStorage();
      alert(`📝 Applied to join ${staticClubs.find(c => c.id === clubId)?.name}!`);
    } else {
      alert('❌ Already applied to this club!');
    }
  };

  const handleSaveProfile = () => {
    saveToLocalStorage();
    setIsProfileModalOpen(false);
    alert('✅ Profile updated successfully!');
  };

  const clubEvents = selectedClub ? allEvents.filter((e) => e.clubId === selectedClub.id) : allEvents;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 font-sans">
      {/* Header - EXACT SAME UI */}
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
                  {profileData.rollNumber}
                </span>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-2xl flex items-center justify-center text-white font-semibold shadow-md cursor-pointer hover:scale-105 transition-transform">
                {profileData.firstName?.charAt(0)}{profileData.name?.split(' ').pop()?.charAt(0)}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/70 backdrop-blur-md rounded-2xl p-8 border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{likedEvents.size}</p>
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
                <p className="text-2xl font-bold text-gray-800">{registeredEvents.length}</p>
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
                <p className="text-2xl font-bold text-gray-800">{appliedClubs.length}</p>
                <span className="text-sm text-gray-600">Applied Clubs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Club Selection */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-8 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            Explore Clubs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {staticClubs.map((club) => (
              <div 
                key={club.id}
                className={`group bg-white/70 backdrop-blur-md rounded-2xl p-8 border-2 border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer hover:scale-[1.02] hover:border-emerald-200 ${
                  selectedClub?.id === club.id ? 'border-emerald-400 bg-emerald-50 ring-4 ring-emerald-100' : ''
                }`}
                onClick={() => setSelectedClub(club)}
              >
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-6 shadow-2xl group-hover:rotate-6 transition-transform">
                  {club.id}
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

        {/* Events Section */}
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
              />
            ))}
          </div>
        </div>
      </main>

      {/* Profile Modal */}
      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)}>
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <UserIcon className="w-8 h-8 text-emerald-500" />
            Edit Profile
          </h3>
          <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Full Name</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-200 focus:border-emerald-400 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Email</label>
              <input
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-200 focus:border-emerald-400 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Roll Number</label>
              <input
                type="text"
                value={profileData.rollNumber}
                onChange={(e) => setProfileData({ ...profileData, rollNumber: e.target.value })}
                className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-200 focus:border-emerald-400 transition-all"
                required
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

      {/* Club Info Modal */}
      <Modal isOpen={isClubModalOpen} onClose={() => setIsClubModalOpen(false)}>
        <h3 className="text-2xl font-bold mb-6">Club Information</h3>
        <div className="space-y-4">
          {staticClubs.map(club => (
            <div key={club.id} className="p-6 bg-gray-50 rounded-xl border-l-4 border-emerald-500">
              <h4 className="font-bold text-xl mb-2">{club.name}</h4>
              <p className="text-sm text-gray-600 mb-3">Admin ID: <span className="font-mono bg-white px-2 py-1 rounded text-xs">{club.adminId}</span></p>
              <div className="flex gap-4 text-sm">
                <span className={`px-3 py-1 rounded-full text-xs ${appliedClubs.includes(club.id) ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {appliedClubs.includes(club.id) ? '✅ Applied' : 'Apply Now'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default UserDashboard;
