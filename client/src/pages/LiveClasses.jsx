import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth.jsx';
import { useToast } from '@/hooks/use-toast';
import { getQueryFn, apiRequest, queryClient } from '@/lib/queryClient.js';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Calendar,
  Clock,
  RefreshCw,
  Send,
  UserPlus,
  Video,
  Play,
  StopCircle,
  MessageCircle,
  Users,
  ThumbsUp,
  DownloadCloud
} from 'lucide-react';

// Sample data - would be replaced with API data
const LIVE_CLASSES = [
  {
    id: 1,
    title: "Advanced Mathematics",
    courseId: 101,
    courseName: "Mathematics 12",
    teacherId: 201,
    teacherName: "Dr. Richard Hughes",
    startTime: "2023-09-15T10:00:00Z",
    endTime: "2023-09-15T11:30:00Z",
    description: "Calculus and differentiation deep dive with practical examples",
    status: "scheduled",
    participants: 28,
    recordingUrl: null
  },
  {
    id: 2,
    title: "Physics Fundamentals",
    courseId: 102,
    courseName: "Physics 11",
    teacherId: 202,
    teacherName: "Prof. Jessica Miller",
    startTime: "2023-09-15T14:00:00Z",
    endTime: "2023-09-15T15:30:00Z",
    description: "Understanding Newton's Laws with experiments and demos",
    status: "scheduled",
    participants: 32,
    recordingUrl: null
  },
  {
    id: 3,
    title: "World History Overview",
    courseId: 103,
    courseName: "History 10",
    teacherId: 203,
    teacherName: "Mr. David Thompson",
    startTime: "2023-09-16T09:00:00Z",
    endTime: "2023-09-16T10:30:00Z",
    description: "The Renaissance Period and its impact on modern civilization",
    status: "scheduled",
    participants: 25,
    recordingUrl: null
  },
  {
    id: 4,
    title: "English Literature",
    courseId: 104,
    courseName: "English 12",
    teacherId: 204,
    teacherName: "Ms. Emily Parker",
    startTime: "2023-09-14T13:00:00Z",
    endTime: "2023-09-14T14:30:00Z",
    description: "Analysis of Shakespeare's Macbeth and its themes",
    status: "completed",
    participants: 30,
    recordingUrl: "https://example.com/recordings/english-literature-123"
  },
  {
    id: 5,
    title: "Biology Lab",
    courseId: 105,
    courseName: "Biology 11",
    teacherId: 205,
    teacherName: "Dr. Sarah Johnson",
    startTime: "2023-09-13T11:00:00Z",
    endTime: "2023-09-13T12:30:00Z",
    description: "Cell structure and function virtual lab session",
    status: "completed",
    participants: 27,
    recordingUrl: "https://example.com/recordings/biology-lab-456"
  }
];

// Sample courses for form
const COURSES = [
  { id: 101, name: "Mathematics 12" },
  { id: 102, name: "Physics 11" },
  { id: 103, name: "History 10" },
  { id: 104, name: "English 12" },
  { id: 105, name: "Biology 11" },
  { id: 106, name: "Chemistry 12" },
  { id: 107, name: "Computer Science 11" }
];

// Chat messages for live class
const CHAT_MESSAGES = [
  {
    id: 1,
    userId: 501,
    userName: "John Doe",
    userRole: "student",
    message: "Hello everyone!",
    timestamp: "2023-09-15T10:05:00Z"
  },
  {
    id: 2,
    userId: 201,
    userName: "Dr. Richard Hughes",
    userRole: "teacher",
    message: "Welcome to Advanced Mathematics class. Today we'll be covering differential equations.",
    timestamp: "2023-09-15T10:06:00Z"
  },
  {
    id: 3,
    userId: 502,
    userName: "Emily Johnson",
    userRole: "student",
    message: "Could you please explain more about partial derivatives?",
    timestamp: "2023-09-15T10:10:00Z"
  },
  {
    id: 4,
    userId: 201,
    userName: "Dr. Richard Hughes",
    userRole: "teacher",
    message: "Absolutely Emily, we'll cover that in detail during today's session.",
    timestamp: "2023-09-15T10:11:00Z"
  }
];

// Form schema for scheduling a live class
const liveClassSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters" }),
  courseId: z.string().min(1, { message: "Please select a course" }),
  date: z.string().min(1, { message: "Please select a date" }),
  startTime: z.string().min(1, { message: "Please select a start time" }),
  endTime: z.string().min(1, { message: "Please select an end time" }),
  description: z.string().optional()
});

// Get formatted date
const formatDate = (dateString) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

// Get formatted time
const formatTime = (dateString) => {
  const options = { hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleTimeString('en-US', options);
};

// Get time remaining before class starts
const getTimeRemaining = (startTime) => {
  const now = new Date();
  const start = new Date(startTime);
  const diff = start - now;
  
  if (diff <= 0) return "Starting now";
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) return `${days}d ${hours}h remaining`;
  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  return `${minutes}m remaining`;
};

// Get user initials for avatar
const getUserInitials = (userName) => {
  if (!userName) return 'U';
  const parts = userName.split(' ');
  if (parts.length === 1) return parts[0].charAt(0);
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`;
};

function LiveClasses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedClass, setSelectedClass] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const chatRef = useRef(null);
  const videoRef = useRef(null);
  const localVideoRef = useRef(null);
  
  // Fetch live classes
  const { data: liveClasses = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['/api/live-classes'],
    // Mock data for now
    queryFn: () => Promise.resolve(LIVE_CLASSES),
    onError: (error) => {
      toast({
        title: 'Error loading live classes',
        description: error.message,
        variant: 'destructive',
      });
    }
  });
  
  // Form for scheduling a new live class
  const form = useForm({
    resolver: zodResolver(liveClassSchema),
    defaultValues: {
      title: '',
      courseId: '',
      date: '',
      startTime: '',
      endTime: '',
      description: ''
    }
  });
  
  // Mock WebSocket connection for chat
  const [chatMessages, setChatMessages] = useState(CHAT_MESSAGES);
  
  // Scroll to bottom of chat when new messages arrive
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [chatMessages]);
  
  // WebSocket reference
  const socketRef = useRef(null);
  
  // Setup WebSocket for the selected class
  useEffect(() => {
    if (!selectedClass) return;
    
    // Set up WebSocket connection
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/edumanage/live`;
    
    console.log('Connecting to WebSocket at:', wsUrl);
    
    // Create WebSocket connection
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;
    
    let reconnectAttempts = 0;
    const MAX_RECONNECT_ATTEMPTS = 5;
    
    socket.addEventListener('open', () => {
      console.log('WebSocket connection established');
      reconnectAttempts = 0;
      
      // Prepare user information with fallbacks
      const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Guest' : 'Guest';
      const userId = user ? user.id : null;
      const userRole = user ? user.role : 'visitor';
      
      // Join the specific live class room
      socket.send(JSON.stringify({
        type: 'join',
        classId: selectedClass.id,
        userId: userId,
        userName: userName,
        userRole: userRole
      }));
      
      // Show connection toast
      toast({
        title: 'Connected',
        description: 'You are now connected to the live class.',
      });
    });
    
    socket.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('WebSocket message received:', data);
        
        switch (data.type) {
          case 'chat':
            // Add new chat message to state
            setChatMessages(prev => [...prev, data.message]);
            break;
            
          case 'userJoined':
            // Show notification that a user joined
            toast({
              title: 'User Joined',
              description: `${data.userName || 'Someone'} has joined the class.`,
            });
            break;
            
          case 'userLeft':
            // Show notification that a user left
            toast({
              title: 'User Left',
              description: `${data.userName || 'Someone'} has left the class.`,
            });
            break;
            
          case 'stream':
            // Handle incoming stream data
            if (videoRef.current && user && data.userId !== user.id) {
              // This would be a more complex WebRTC implementation in a real app
              console.log('Received stream data from user:', data.userId);
            }
            break;
            
          case 'roomState':
            // Initial room state
            toast({
              title: 'Class Room Joined',
              description: `${data.participantCount} participants in this class.`,
            });
            
            // Update chat with previous messages if any
            if (data.messages && data.messages.length > 0) {
              setChatMessages(data.messages);
            }
            break;
            
          case 'connection':
            // Initial connection message
            console.log('WebSocket connection message:', data.message);
            break;
            
          default:
            console.log('Unknown message type:', data.type);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    });
    
    socket.addEventListener('error', (error) => {
      console.error('WebSocket error:', error);
      toast({
        title: 'Connection Error',
        description: 'Failed to connect to the live class server.',
        variant: 'destructive'
      });
    });
    
    const attemptReconnect = () => {
      if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        reconnectAttempts++;
        setTimeout(() => {
          console.log(`Attempting to reconnect (${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})...`);
          // Create a new socket connection
          const newSocket = new WebSocket(wsUrl);
          socketRef.current = newSocket;
          
          // Setup event listeners for the new socket
          newSocket.addEventListener('open', socket.onopen);
          newSocket.addEventListener('message', socket.onmessage);
          newSocket.addEventListener('error', socket.onerror);
          newSocket.addEventListener('close', socket.onclose);
        }, 3000 * reconnectAttempts); // Increasing backoff
      }
    };
    
    socket.addEventListener('close', (event) => {
      console.log('WebSocket connection closed:', event.code, event.reason);
      
      if (event.code !== 1000) {
        // Not a normal closure, attempt to reconnect
        attemptReconnect();
      }
      
      toast({
        title: 'Disconnected',
        description: 'You have been disconnected from the live class.',
        variant: 'destructive'
      });
    });
    
    // Clean up the WebSocket connection
    return () => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        // Prepare user information with fallbacks for the leave message
        const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Guest' : 'Guest';
        const userId = user ? user.id : null;
        
        // Send a leave message
        socket.send(JSON.stringify({
          type: 'leave',
          classId: selectedClass.id,
          userId: userId,
          userName: userName,
        }));
        
        socket.close();
        socketRef.current = null;
      }
    };
  }, [selectedClass, user, toast]);
  
  // Handle sending chat messages
  const sendChatMessage = () => {
    if (!chatMessage.trim() || !socketRef.current || !selectedClass) return;
    
    // Prepare user information with fallbacks
    const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Guest' : 'Guest';
    const userId = user ? user.id : Date.now(); // Fallback with timestamp
    const userRole = user ? user.role : 'visitor';
    
    // Create message object
    const newMessage = {
      id: Date.now(),
      userId: userId,
      userName: userName,
      userRole: userRole,
      message: chatMessage,
      timestamp: new Date().toISOString()
    };
    
    // Only add to local state if WebSocket is not connected
    if (socketRef.current.readyState !== WebSocket.OPEN) {
      setChatMessages(prev => [...prev, newMessage]);
      setChatMessage('');
      
      toast({
        title: 'Warning',
        description: 'You are not connected to the live class server. Your message was not sent.',
        variant: 'destructive'
      });
      return;
    }
    
    // Send message through WebSocket
    try {
      socketRef.current.send(JSON.stringify({
        type: 'chat',
        classId: selectedClass.id,
        message: newMessage
      }));
    } catch (error) {
      console.error('Error sending chat message:', error);
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive'
      });
    }
    
    // Clear input field
    setChatMessage('');
  };
  
  // Handle form submission for scheduling a live class
  const onSubmit = (data) => {
    // Format data for API
    const formattedData = {
      title: data.title,
      courseId: parseInt(data.courseId),
      teacherId: user.id,
      startTime: `${data.date}T${data.startTime}:00Z`,
      endTime: `${data.date}T${data.endTime}:00Z`,
      description: data.description || '',
      status: 'scheduled'
    };
    
    // Mock API response
    const newLiveClass = {
      id: Date.now(),
      ...formattedData,
      teacherName: `${user.firstName} ${user.lastName}`,
      courseName: COURSES.find(course => course.id === parseInt(data.courseId))?.name,
      participants: 0,
      recordingUrl: null
    };
    
    // Add to local state
    queryClient.setQueryData(['/api/live-classes'], [...liveClasses, newLiveClass]);
    
    toast({
      title: 'Live Class Scheduled',
      description: `${newLiveClass.title} has been scheduled successfully.`,
    });
    
    setIsDialogOpen(false);
    form.reset();
  };
  
  // Start streaming class
  const startStreaming = () => {
    if (!selectedClass || !socketRef.current) return;
    
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          localVideoRef.current.play();
        }
        
        setIsStreaming(true);
        
        // Send stream started event through WebSocket
        socketRef.current.send(JSON.stringify({
          type: 'stream',
          classId: selectedClass.id,
          userId: user.id,
          stream: {
            id: stream.id,
            active: true
          }
        }));
        
        toast({
          title: 'Live Stream Started',
          description: 'Your live stream has started. Students can now join the class.',
        });
        
        // Setup periodic sending of stream data (simplified)
        // In a real app, this would use WebRTC
        const streamInterval = setInterval(() => {
          if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN && isStreaming) {
            socketRef.current.send(JSON.stringify({
              type: 'stream',
              classId: selectedClass.id,
              userId: user.id,
              stream: {
                id: stream.id,
                active: true,
                timestamp: Date.now()
              }
            }));
          } else {
            clearInterval(streamInterval);
          }
        }, 5000); // Send update every 5 seconds
        
        // Clear interval when component unmounts or stream stops
        return () => clearInterval(streamInterval);
      })
      .catch(error => {
        console.error('Error accessing media devices:', error);
        toast({
          title: 'Streaming Error',
          description: 'Failed to access camera or microphone. Please check permissions.',
          variant: 'destructive'
        });
      });
  };
  
  // Stop streaming class
  const stopStreaming = () => {
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      localVideoRef.current.srcObject = null;
      
      // Send stream ended message if WebSocket is open
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN && selectedClass) {
        socketRef.current.send(JSON.stringify({
          type: 'stream',
          classId: selectedClass.id,
          userId: user.id,
          stream: {
            id: stream.id,
            active: false,
            ended: true
          }
        }));
      }
    }
    
    setIsStreaming(false);
    
    toast({
      title: 'Live Stream Ended',
      description: 'Your live stream has ended.',
    });
  };
  
  // Filter classes based on tab
  const filteredClasses = liveClasses.filter(liveClass => {
    if (activeTab === 'upcoming') return liveClass.status === 'scheduled';
    if (activeTab === 'completed') return liveClass.status === 'completed';
    return true; // 'all' tab
  });
  
  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <RefreshCw className="h-12 w-12 animate-spin text-primary mb-4" />
        <h2 className="text-xl font-medium">Loading live classes...</h2>
      </div>
    );
  }
  
  return (
    <div>
      {selectedClass ? (
        // Live class view
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <Button 
                variant="outline" 
                onClick={() => {
                  if (isStreaming) stopStreaming();
                  setSelectedClass(null);
                }}
              >
                ← Back to Live Classes
              </Button>
            </div>
            
            {user.role === 'teacher' && (
              <div className="space-x-3">
                {!isStreaming ? (
                  <Button onClick={startStreaming}>
                    <Play className="h-4 w-4 mr-2" />
                    Start Stream
                  </Button>
                ) : (
                  <Button variant="destructive" onClick={stopStreaming}>
                    <StopCircle className="h-4 w-4 mr-2" />
                    End Stream
                  </Button>
                )}
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Main video and info */}
            <div className="lg:col-span-3 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{selectedClass.title}</CardTitle>
                  <CardDescription>
                    {selectedClass.courseName} with {selectedClass.teacherName}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative rounded-md overflow-hidden bg-black aspect-video">
                    {isStreaming ? (
                      <video 
                        ref={localVideoRef} 
                        className="w-full h-full object-cover"
                        autoPlay
                        muted
                      ></video>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                        <Video className="h-16 w-16 mb-4 opacity-30" />
                        <h3 className="text-xl font-medium">Stream not started yet</h3>
                        <p className="text-sm text-gray-400 mt-2">
                          {selectedClass.status === 'scheduled' ? (
                            <>Class begins {formatDate(selectedClass.startTime)} at {formatTime(selectedClass.startTime)}</>
                          ) : (
                            <>This class has ended</>
                          )}
                        </p>
                      </div>
                    )}
                    
                    {/* Teacher controls would go here */}
                    {isStreaming && user.role === 'teacher' && (
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 bg-black bg-opacity-50 rounded-full px-4 py-2">
                        <Button size="sm" variant="ghost" className="text-white hover:text-white hover:bg-red-500">
                          <Video className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-white hover:text-white hover:bg-red-500">
                          <Users className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-white hover:text-white hover:bg-red-500">
                          <MessageCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex flex-wrap justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{formatDate(selectedClass.startTime)}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{formatTime(selectedClass.startTime)} - {formatTime(selectedClass.endTime)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{selectedClass.participants} participants</span>
                  </div>
                </CardFooter>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Class Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{selectedClass.description || "No description provided."}</p>
                </CardContent>
              </Card>
            </div>
            
            {/* Chat section */}
            <div className="lg:col-span-1">
              <Card className="h-full flex flex-col">
                <CardHeader>
                  <CardTitle>Live Chat</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow overflow-hidden">
                  <ScrollArea className="h-[500px] pr-4" ref={chatRef}>
                    <div className="space-y-4">
                      {chatMessages.map(message => (
                        <div key={message.id} className="flex items-start space-x-3">
                          <Avatar>
                            <AvatarFallback className={message.userRole === 'teacher' ? 'bg-blue-500 text-white' : 'bg-gray-200'}>
                              {getUserInitials(message.userName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center">
                              <p className="font-medium text-sm">{message.userName}</p>
                              <span className="text-xs text-muted-foreground ml-2">
                                {new Date(message.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-sm mt-1">{message.message}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
                <CardFooter className="border-t p-3">
                  <div className="flex w-full items-center space-x-2">
                    <Input
                      placeholder="Type a message..."
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          sendChatMessage();
                        }
                      }}
                    />
                    <Button 
                      size="icon" 
                      onClick={sendChatMessage}
                      disabled={!chatMessage.trim()}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      ) : (
        // Live classes list view
        <>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Live Classes</h1>
              <p className="text-muted-foreground">
                Join and interact with live classes or view recordings.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  refetch();
                  toast({
                    title: 'Live Classes Refreshed',
                    description: 'The list of live classes has been updated.',
                  });
                }}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              
              {/* Only teachers can schedule classes */}
              {user.role === 'teacher' || user.role === 'admin' ? (
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Video className="h-4 w-4 mr-2" />
                      Schedule Class
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Schedule Live Class</DialogTitle>
                      <DialogDescription>
                        Create a new live class session for your students.
                      </DialogDescription>
                    </DialogHeader>
                    
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                        <FormField
                          control={form.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Title</FormLabel>
                              <FormControl>
                                <Input placeholder="Class Title" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="courseId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Course</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select Course" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {COURSES.map(course => (
                                    <SelectItem key={course.id} value={course.id.toString()}>
                                      {course.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="date"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="startTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Start Time</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="endTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>End Time</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Describe what the class will cover..." 
                                  className="resize-none"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <DialogFooter>
                          <Button type="submit">Schedule Class</Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              ) : null}
            </div>
          </div>
          
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="all">All Classes</TabsTrigger>
            </TabsList>
            
            {isError ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <div className="text-red-500 mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-medium mb-2">Failed to load live classes</h2>
                  <p className="text-muted-foreground mb-4">There was an error loading the live classes data.</p>
                  <Button onClick={() => refetch()}>Try Again</Button>
                </CardContent>
              </Card>
            ) : (
              filteredClasses.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-10">
                    <Video className="h-12 w-12 text-muted-foreground mb-4" />
                    <h2 className="text-xl font-medium mb-2">No live classes found</h2>
                    <p className="text-muted-foreground mb-4">
                      {activeTab === 'upcoming'
                        ? "There are no upcoming live classes scheduled."
                        : activeTab === 'completed'
                        ? "There are no completed live classes yet."
                        : "There are no live classes available."}
                    </p>
                    {user.role === 'teacher' && (
                      <Button onClick={() => setIsDialogOpen(true)}>Schedule a Class</Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredClasses.map(liveClass => (
                    <Card key={liveClass.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className={`border-b ${liveClass.status === 'completed' ? 'bg-gray-50' : 'bg-blue-50'}`}>
                        <CardTitle className="flex justify-between items-start">
                          <span className="text-lg">{liveClass.title}</span>
                          <div className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${
                            liveClass.status === 'scheduled' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {liveClass.status}
                          </div>
                        </CardTitle>
                        <CardDescription>{liveClass.courseName}</CardDescription>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="space-y-2">
                          <div className="flex items-center">
                            <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span className="text-sm">Teacher: {liveClass.teacherName}</span>
                          </div>
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span className="text-sm">{formatDate(liveClass.startTime)}</span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span className="text-sm">{formatTime(liveClass.startTime)} - {formatTime(liveClass.endTime)}</span>
                          </div>
                          {liveClass.status === 'scheduled' && (
                            <div className="flex items-center">
                              <RefreshCw className="h-4 w-4 mr-2 text-blue-500" />
                              <span className="text-sm text-blue-500 font-medium">
                                {getTimeRemaining(liveClass.startTime)}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <p className="text-sm mt-3 text-muted-foreground line-clamp-2">
                          {liveClass.description}
                        </p>
                      </CardContent>
                      <CardFooter className="flex justify-between border-t pt-4">
                        <span className="text-sm text-muted-foreground">{liveClass.participants} participants</span>
                        
                        {liveClass.status === 'scheduled' ? (
                          <Button onClick={() => setSelectedClass(liveClass)}>
                            Join Class
                          </Button>
                        ) : (
                          <Button variant="outline" onClick={() => setSelectedClass(liveClass)}>
                            <DownloadCloud className="h-4 w-4 mr-2" />
                            View Recording
                          </Button>
                        )}
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )
            )}
          </Tabs>
        </>
      )}
    </div>
  );
}

export default LiveClasses;