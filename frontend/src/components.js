import React from 'react';

export const Button = ({ children, onClick, className = '', primary = false, ...props }) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
      primary
        ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700'
        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
    } ${className}`}
    {...props}
  >
    {children}
  </button>
);

export const Modal = ({ isOpen, onClose, children }) => (
  isOpen && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <button onClick={onClose} className="float-right text-gray-500 hover:text-gray-700">✕</button>
          {children}
        </div>
      </div>
    </div>
  )
);

export const EventCard = ({
  event,
  onLike,
  onRegister,
  onApply,
  isUser = true,
  liked = false,
  registered = false,
  applied = false
}) => (
  <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
    {(event.imagePath || event.image) && (
      <img
        src={event.imagePath || event.image}
        alt={event.title}
        className="w-full h-32 object-cover rounded-lg mb-4"
      />
    )}
    <h4 className="text-lg font-bold mb-2">{event.title}</h4>
    <p className="text-gray-600 mb-2">{event.description}</p>
    <p className="text-sm text-gray-600 mb-4">
      📅 {event.date || 'TBD'}
      {event.time ? ` at ${event.time}` : ''}
      {event.clubName ? ` | 🏷 ${event.clubName}` : ''}
    </p>
    <div className="flex justify-between items-center mb-4">
      <span className="text-sm text-gray-600">❤️ {event.likes}</span>
      <span className="text-sm text-gray-600">👥 {event.registered}</span>
    </div>
    {isUser && (
      <div className="flex gap-2">
        <button
          onClick={() => onLike(event.id)}
          className={`flex items-center gap-1 px-3 py-1 rounded-lg transition-colors ${
            liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
          }`}
        >
          ❤️ {event.likes}
        </button>
        <Button onClick={() => onRegister(event.id)} disabled={registered}>
          {registered ? 'Registered' : 'Register'}
        </Button>
        <Button onClick={() => onApply(event.clubId)} disabled={applied}>
          {applied ? 'Applied' : 'Apply to Club'}
        </Button>
      </div>
    )}
  </div>
);
