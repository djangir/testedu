import { useState, useEffect, useRef } from 'react';

interface Message {
  id: number;
  userId: number;
  userName: string;
  userImage: string;
  text: string;
  timestamp: Date;
}

interface User {
  id: number;
  firstName: string;
  lastName: string;
  profileImage: string;
}

interface LiveClassInterfaceProps {
  liveClass: {
    id: number;
    title: string;
    course: {
      name: string;
      gradeLevel: string;
      section: string;
    };
    teacher: User;
    startTime: string;
    endTime: string;
    description: string;
  };
  currentUser: User;
}

const LiveClassInterface = ({ liveClass, currentUser }: LiveClassInterfaceProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isAudioMuted, setIsAudioMuted] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [participants, setParticipants] = useState<User[]>([]);
  const [remainingTime, setRemainingTime] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Mock WebSocket connection
  const wsRef = useRef<WebSocket | null>(null);
  
  useEffect(() => {
    // Initialize mock chat data
    const initialMessages: Message[] = [
      {
        id: 1,
        userId: liveClass.teacher.id,
        userName: `${liveClass.teacher.firstName} ${liveClass.teacher.lastName}`,
        userImage: liveClass.teacher.profileImage,
        text: liveClass.description,
        timestamp: new Date(Date.now() - 5 * 60000)
      },
      {
        id: 2,
        userId: 2,
        userName: "Emily Johnson",
        userImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
        text: "Will this be included in the final exam?",
        timestamp: new Date(Date.now() - 4 * 60000)
      },
      {
        id: 3,
        userId: liveClass.teacher.id,
        userName: `${liveClass.teacher.firstName} ${liveClass.teacher.lastName}`,
        userImage: liveClass.teacher.profileImage,
        text: "Yes, Emily. This is an important topic that will definitely be on the final exam.",
        timestamp: new Date(Date.now() - 3 * 60000)
      },
      {
        id: 4,
        userId: 3,
        userName: "Michael Lee",
        userImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
        text: "Could you explain the chain rule one more time? I'm still confused about when to use it.",
        timestamp: new Date(Date.now() - 1 * 60000)
      }
    ];
    
    setMessages(initialMessages);
    
    // Mock participants data
    const mockParticipants: User[] = [
      liveClass.teacher,
      {
        id: 2,
        firstName: "Emily",
        lastName: "Johnson",
        profileImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60"
      },
      {
        id: 3,
        firstName: "Michael",
        lastName: "Lee",
        profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60"
      },
      // Add current user to participants
      currentUser
    ];
    
    setParticipants(mockParticipants);
    
    // Set up WebSocket connection
    const wsUrl = window.location.origin.replace(/^http/, 'ws');
    wsRef.current = new WebSocket(`${wsUrl}`);
    
    wsRef.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'chat') {
        setMessages(prevMessages => [...prevMessages, message.data]);
      }
    };
    
    // Calculate remaining time
    updateRemainingTime();
    const timer = setInterval(updateRemainingTime, 1000);
    
    // Cleanup
    return () => {
      clearInterval(timer);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [liveClass, currentUser]);
  
  // Update remaining time
  const updateRemainingTime = () => {
    const now = new Date();
    const endTime = new Date(liveClass.endTime);
    const diff = endTime.getTime() - now.getTime();
    
    if (diff <= 0) {
      setRemainingTime('00:00');
      return;
    }
    
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    setRemainingTime(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
  };
  
  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Send message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;
    
    const message: Message = {
      id: messages.length + 1,
      userId: currentUser.id,
      userName: `${currentUser.firstName} ${currentUser.lastName}`,
      userImage: currentUser.profileImage,
      text: newMessage,
      timestamp: new Date()
    };
    
    setMessages([...messages, message]);
    setNewMessage('');
    
    // Send to WebSocket
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'chat',
        data: message
      }));
    }
  };
  
  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-roboto font-bold text-neutral-900">Live Class</h2>
        <button className="px-3 py-1 bg-accent-500 text-white rounded-md hover:bg-accent-600 flex items-center">
          <i className="fas fa-video mr-2"></i>
          <span>Start New Class</span>
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-card overflow-hidden">
        <div className="p-5 border-b border-neutral-200">
          <div className="flex flex-wrap items-start justify-between">
            <div className="mb-4 sm:mb-0">
              <h3 className="font-roboto font-bold text-lg text-neutral-900">{liveClass.title}</h3>
              <p className="text-neutral-600 text-sm">
                Grade {liveClass.course.gradeLevel} - Section {liveClass.course.section} | {liveClass.teacher.firstName} {liveClass.teacher.lastName}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-3 py-1 bg-primary-500 text-white rounded-md hover:bg-primary-600">
                <i className="fas fa-share-alt mr-1"></i>
                <span>Share</span>
              </button>
              <button className="px-3 py-1 bg-neutral-200 text-neutral-700 rounded-md hover:bg-neutral-300">
                <i className="fas fa-cog mr-1"></i>
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
          <div className="lg:col-span-2 bg-neutral-800 min-h-[400px] flex items-center justify-center relative">
            <img 
              src="https://images.unsplash.com/photo-1544531585-9847b68c8c86?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450&q=80" 
              alt="Live class session" 
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-5 left-5 flex space-x-4">
              <button 
                className={`h-10 w-10 ${isAudioMuted ? 'bg-white/20 hover:bg-white/30' : 'bg-secondary-500 hover:bg-secondary-600'} rounded-full flex items-center justify-center text-white`}
                onClick={() => setIsAudioMuted(!isAudioMuted)}
              >
                <i className={`fas ${isAudioMuted ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
              </button>
              <button 
                className={`h-10 w-10 ${isVideoOn ? 'bg-secondary-500 hover:bg-secondary-600' : 'bg-white/20 hover:bg-white/30'} rounded-full flex items-center justify-center text-white`}
                onClick={() => setIsVideoOn(!isVideoOn)}
              >
                <i className={`fas ${isVideoOn ? 'fa-video' : 'fa-video-slash'}`}></i>
              </button>
              <button 
                className={`h-10 w-10 ${isScreenSharing ? 'bg-secondary-500 hover:bg-secondary-600' : 'bg-white/20 hover:bg-white/30'} rounded-full flex items-center justify-center text-white`}
                onClick={() => setIsScreenSharing(!isScreenSharing)}
              >
                <i className="fas fa-desktop"></i>
              </button>
              <button className="h-10 w-10 bg-accent-500 hover:bg-accent-600 rounded-full flex items-center justify-center text-white">
                <i className="fas fa-phone-slash"></i>
              </button>
            </div>
          </div>
          <div className="p-4 bg-neutral-50 h-[400px] overflow-y-auto flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-medium text-neutral-900">Class Chat</h4>
              <div className="flex space-x-2">
                <button className="text-neutral-500 hover:text-neutral-700">
                  <i className="fas fa-ellipsis-v"></i>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3">
              {messages.map((message) => (
                <div key={message.id} className="flex items-start space-x-2">
                  <img 
                    className="h-8 w-8 rounded-full" 
                    src={message.userImage} 
                    alt={message.userName}
                  />
                  <div className="bg-white rounded-lg p-2 max-w-[80%] shadow-sm">
                    <p className="text-xs text-neutral-500">{message.userName}</p>
                    <p className="text-sm text-neutral-900">{message.text}</p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="border-t border-neutral-200 pt-3 mt-3">
              <form onSubmit={handleSendMessage} className="flex items-center">
                <input 
                  type="text" 
                  className="flex-1 py-2 px-3 border border-neutral-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-primary-500" 
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button 
                  type="submit"
                  className="bg-primary-500 text-white px-4 py-2 rounded-r-md hover:bg-primary-600"
                >
                  <i className="fas fa-paper-plane"></i>
                </button>
              </form>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-neutral-200 bg-white">
          <div className="flex flex-wrap items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <i className="fas fa-users text-neutral-700 mr-2"></i>
                <span className="text-sm text-neutral-900">{participants.length} Students</span>
              </div>
              <div className="flex items-center">
                <i className="fas fa-clock text-neutral-700 mr-2"></i>
                <span className="text-sm text-neutral-900">{remainingTime} Remaining</span>
              </div>
            </div>
            <div className="mt-3 sm:mt-0 flex items-center space-x-3">
              <button className="px-3 py-1 bg-white border border-neutral-300 text-neutral-700 rounded-md hover:bg-neutral-50">
                <i className="fas fa-hand-paper mr-1"></i>
                <span>Raise Hand</span>
              </button>
              <button className="px-3 py-1 bg-secondary-500 text-white rounded-md hover:bg-secondary-600">
                <i className="fas fa-poll mr-1"></i>
                <span>Poll</span>
              </button>
              <button className="px-3 py-1 bg-neutral-800 text-white rounded-md hover:bg-neutral-900">
                <i className="fas fa-record-vinyl mr-1"></i>
                <span>Record</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveClassInterface;
