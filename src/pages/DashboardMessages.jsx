import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import ChatMessage from '../components/dashboard/ChatMessage';
import { useDispatch, useSelector } from 'react-redux';
import { connectSocket, fetchChatRooms, fetchMessages, sendMessageSocket, setActiveRoom, pinMessage, fetchCourseRooms, fetchMoreMessages, removeCourseParticipant, clearNotification } from '../redux/slices/chat';

const DashboardMessages = () => {
    const [activeTab, setActiveTab] = useState('chats');
    const [filterTab, setFilterTab] = useState('all'); // 'all' or 'unread'
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedChat, setSelectedChat] = useState(null);
    const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
    const [messageInput, setMessageInput] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [attachments, setAttachments] = useState([]);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [volumes, setVolumes] = useState(new Array(30).fill(2));
    const [messages, setMessages] = useState({
        support: [
            { id: 1, text: "👋 Welcome to Edrilla! How can we help you today?", sender: "Support Agent", time: "10:30 AM", isSent: false },
            { id: 2, text: "I'm having some trouble with the course module.", sender: "You", time: "10:32 AM", isSent: true },
            { id: 3, text: "Sure, could you send a screenshot of the issue?", sender: "Support Agent", time: "10:35 AM", isSent: false }
        ]
    });

    const fileInputRef = useRef(null);
    const scrollRef = useRef(null);
    const containerRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const animationFrameRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const isTypingRef = useRef(false);
    const prevScrollHeightRef = useRef(0);
    const prevLengthRef = useRef(0);
    // socketService is imported dynamically when needed to avoid early evaluation

    const dispatch = useDispatch();
    const chatState = useSelector((s) => s.chat || {});
    const authUser = useSelector((s) => s.auth?.user || null) || JSON.parse(localStorage.getItem('edrilla_user') || 'null');
    const rooms = chatState.rooms || [];
    const courseRooms = chatState.courseRooms || [];
    const messagePagination = chatState.messagePagination || {};
    const selectedRoom = [...rooms, ...courseRooms].find(r => r._id === selectedChat);
    const isCourseGroup = courseRooms.some(r => r._id === selectedChat);
    // debug: inspect rooms coming from Redux
    console.debug('DashboardMessages rooms count:', rooms.length, rooms);

    const chats = [
        { id: 'prasad-1', initials: 'PH', name: 'Prasad Hol', lastMsg: 'You: hi', status: 'online' },
        { id: 'sahil-1', initials: 'SK', name: 'Sahil Khanna', lastMsg: 'No messages yet', status: 'offline' },
        { id: 'prasad-2', initials: 'PH', name: 'Prasad Hol', lastMsg: 'You: @Prasad Hol hii', status: 'online', unread: 3 },
        { id: 'jondon', initials: 'JD', name: 'Jon Don', lastMsg: 'Jon Don: Socket chal rha hai', status: 'online' },
        { id: 'support', initials: '🛠️', name: 'Support Team', lastMsg: '👋 Welcome! How can we help you?', status: 'online', unread: 1, isSupport: true, desc: '24/7 Available • Instant Response' }
    ];

    // Helper to get time of room's last message or updated time
    const getRoomTime = (room) => {
        if (!room) return 0;
        if (room.lastMessage?.createdAt) return new Date(room.lastMessage.createdAt).getTime();
        if (room.updatedAt) return new Date(room.updatedAt).getTime();
        if (room.createdAt) return new Date(room.createdAt).getTime();
        return 0;
    };

    // Prefer rooms from redux store when available. Ensure Support chat is always at top.
    let sidebarChats = [];
    const activeRooms = activeTab === 'groups' ? (chatState.courseRooms || []) : (chatState.rooms || []);

    if (activeRooms && activeRooms.length > 0) {
        console.debug('DashboardMessages: Processing', activeRooms.length, 'rooms for tab', activeTab);

        // Map backend rooms to sidebar items
        const mapped = activeRooms.map(r => {
            // Find the other participant (not the current user)
            const participants = r.participants || [];
            const other = participants.find(p => p._id !== authUser?._id)
                || participants.find(p => p.email !== authUser?.email)
                || participants[0]
                || { fullName: 'Conversation' };

            const isSupportParticipant = other.role === 'admin' || other.role === 'super_admin';
            const isSupportRoom = !!r.isSupport || /support/i.test(r.name || '') || isSupportParticipant;

            // If it's a group/course room, use the course title
            let displayName = r.courseId?.title || r.name || other.fullName || other.email || 'Conversation';
            if (isSupportRoom && !r.name) displayName = 'Support Team';

            // Create initials
            const initialsBase = other.fullName || displayName || '??';
            const initials = isSupportRoom ? '🛠️' : (initialsBase || '??')
                .split(' ')
                .map(n => n[0] || '')
                .join('')
                .slice(0, 2)
                .toUpperCase() || '??';

            return {
                id: r._id,
                initials,
                name: displayName,
                lastMsg: r.lastMessage?.message || 'No messages yet',
                status: r.online ? 'online' : 'offline',
                unread: r.unreadCount || 0,
                isSupport: isSupportRoom,
                rawRoom: r
            };
        });

        // 1. Sort by date and time (most recent first)
        let sorted = [...mapped].sort((a, b) => {
            const timeA = getRoomTime(a.rawRoom);
            const timeB = getRoomTime(b.rawRoom);
            return timeB - timeA;
        });

        // 2. If filterTab is 'unread', bring rooms with unreadCount > 0 to the top
        if (filterTab === 'unread') {
            sorted.sort((a, b) => {
                const aUnread = a.unread > 0 ? 1 : 0;
                const bUnread = b.unread > 0 ? 1 : 0;
                if (aUnread !== bUnread) {
                    return bUnread - aUnread; // unread first
                }
                const timeA = getRoomTime(a.rawRoom);
                const timeB = getRoomTime(b.rawRoom);
                return timeB - timeA;
            });
        }

        if (activeTab === 'chats') {
            // Find a support room if it exists in the backend list
            const supportRoom = sorted.find(m => m.isSupport);
            const supportRoomId = supportRoom?.id;

            if (supportRoomId) {
                const withoutSupport = sorted.filter(m => m.id !== supportRoomId);
                sidebarChats = [supportRoom, ...withoutSupport];
            } else {
                // No backend support room found; add the synthetic support chat at the top
                const syntheticSupport = {
                    id: 'support',
                    initials: '🛠️',
                    name: 'Support Team',
                    lastMsg: '👋 Welcome! How can we help you?',
                    status: 'online',
                    unread: 0,
                    isSupport: true
                };
                sidebarChats = [syntheticSupport, ...sorted];
            }
        } else {
            // For groups, just use the sorted list
            sidebarChats = sorted;
        }
    } else if (!chatState.hasFetched && activeTab === 'chats') {
        console.debug('DashboardMessages: Rooms not yet fetched, showing static fallback chats');

        let sortedChats = [...chats];
        if (filterTab === 'unread') {
            sortedChats.sort((a, b) => {
                const aUnread = (a.unread || 0) > 0 ? 1 : 0;
                const bUnread = (b.unread || 0) > 0 ? 1 : 0;
                return bUnread - aUnread;
            });
        }
        sidebarChats = sortedChats;
    } else {
        sidebarChats = [];
    }

    // Apply searchQuery filter to sidebarChats
    const filteredChats = sidebarChats.filter(chat => {
        const query = searchQuery.toLowerCase();
        return chat.name.toLowerCase().includes(query) ||
            chat.lastMsg.toLowerCase().includes(query);
    });

    const messagesFromStore = chatState.messages || {};
    const rawMessages = messagesFromStore[selectedChat] || messages[selectedChat] || [];
    // Sort oldest → newest so most recent appears at the bottom
    const messagesForSelected = [...rawMessages].sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : (a.id || 0);
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : (b.id || 0);
        return ta - tb;
    });

    const emojis = [
        '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐', '😕', '😟', '🙁', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖', '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦵', '🦿', '🦶', '👂', '🦻', '👃', '🧠', '🦷', '🦴', '👀', '👁️', '👅', '👄', '💋', '🩸', '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟'
    ];

    useEffect(() => {
        if (activeTab === 'groups') {
            dispatch(fetchCourseRooms());
        }
    }, [activeTab, dispatch]);

    // Auto-dismiss notification
    useEffect(() => {
        if (chatState.notification) {
            const t = setTimeout(() => dispatch(clearNotification()), 3000);
            return () => clearTimeout(t);
        }
    }, [chatState.notification, dispatch]);

    useEffect(() => {
        window.scrollTo(0, 0);
        // debug: show token presence when mounting
        console.debug('DashboardMessages mount, edrilla_token present?', !!localStorage.getItem('edrilla_token'));
        // ensure socket is connected and rooms are fetched
        dispatch(connectSocket());
        dispatch(fetchChatRooms());
        const ctx = gsap.context(() => {
            gsap.fromTo('.chat-reveal',
                { x: -10, opacity: 1 },
                { x: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out' }
            );
        }, containerRef);
        return () => {
            ctx.revert();
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        };
    }, [dispatch]);

    // When backend rooms arrive, pick the first real room (or support if it's a backend room)
    useEffect(() => {
        const isStaticSelection = !selectedChat || !/^[0-9a-fA-F]{24}$/.test(selectedChat);
        const hasBackendRooms = sidebarChats && sidebarChats.some(c => /^[0-9a-fA-F]{24}$/.test(c.id));

        if (isStaticSelection && hasBackendRooms) {
            // Find first chat that is a real backend room (has an ObjectId)
            const firstReal = sidebarChats.find(c => /^[0-9a-fA-F]{24}$/.test(c.id));
            if (firstReal) {
                console.debug('DashboardMessages: Switching from static to real room ->', firstReal.id);
                setSelectedChat(firstReal.id);
                dispatch(setActiveRoom(firstReal.id));
                dispatch(fetchMessages(firstReal.id));
            }
        } else if (!selectedChat && sidebarChats && sidebarChats.length > 0) {
            // Initial fallback for mount
            const target = sidebarChats[0];
            setSelectedChat(target.id);
            dispatch(setActiveRoom(target.id));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sidebarChats]);

    useEffect(() => {
        let interval;
        if (isRecording) {
            interval = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        } else {
            setRecordingTime(0);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    const [replyingTo, setReplyingTo] = useState(null);
    const [showParticipants, setShowParticipants] = useState(false);
    const [participantSearch, setParticipantSearch] = useState('');
    const [showAllParticipants, setShowAllParticipants] = useState(false);

    // ... (keep useEffects)

    const performSendMessage = async (text = '', files = []) => {
        if (!text.trim() && files.length === 0) return;

        const payload = {
            roomId: selectedChat,
            message: text,
            files: files,
            replyTo: replyingTo?._id
        };

        const roomsFromStore = chatState.rooms || [];
        const courseRoomsFromStore = chatState.courseRooms || [];
        const allRooms = [...roomsFromStore, ...courseRoomsFromStore];
        let resolvedRoom = null;

        if (selectedChat === 'support') {
            resolvedRoom = roomsFromStore.find(r =>
                r.isSupport ||
                /support/i.test(r.name || '') ||
                (r.participants && r.participants.some(p => p.role === 'admin' || p.role === 'super_admin'))
            );
        } else {
            resolvedRoom = allRooms.find(r => r._id === selectedChat);
        }

        if (resolvedRoom) {
            payload.roomId = resolvedRoom._id;
            const myId = authUser?._id;
            const other = (resolvedRoom.participants || []).find(p => p._id !== myId);
            if (other?._id) {
                payload.receiverId = other._id;
            }
        }

        console.debug('[SEND_DEBUG] Dispatching with payload:', { ...payload, filesCount: payload.files?.length });
        dispatch(sendMessageSocket(payload));

        setMessageInput('');
        setAttachments([]);
        setReplyingTo(null);
        setShowEmojiPicker(false);

        try {
            const { default: socketService } = await import('../services/socketService');
            if (socketService.socket) {
                socketService.socket.emit('typing_stop', { roomId: payload.roomId });
            }
        } catch (e) { }
    };

    const handleSendMessage = () => {
        performSendMessage(messageInput, attachments.map(a => a.file).filter(Boolean));
    };

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        const newAttachments = files.map(file => {
            const fileName = file.name.toLowerCase();
            const isImage = file.type.startsWith('image/') ||
                /\.(jpg|jpeg|png|gif|webp|jfif|bmp|svg)$/.test(fileName);
            const isAudio = file.type.startsWith('audio/') || file.type === 'voice' ||
                /\.(mp3|wav|ogg|m4a|webm)$/.test(fileName);
            const previewUrl = (isImage || isAudio) ? URL.createObjectURL(file) : null;

            return {
                file: file,
                name: file.name,
                size: (file.size / 1024).toFixed(1) + ' KB',
                type: file.type,
                preview: previewUrl // Local blob URL for instant preview
            };
        });
        setAttachments(prev => [...prev, ...newAttachments]);
    };

    const insertEmoji = (emoji) => {
        setMessageInput(prev => prev + emoji);
        setShowEmojiPicker(false);
    };

    // Typing event handlers
    const handleInputChange = (e) => {
        const val = e.target.value;
        setMessageInput(val);

        // emit typing_start when user begins typing
        if (!isTypingRef.current) {
            isTypingRef.current = true;
            import('../services/socketService').then(mod => {
                try { mod.default.socket && mod.default.socket.emit('typing_start', { roomId: selectedChat }); } catch (e) { }
            }).catch(() => { });
        }

        // reset stop-typing timeout
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            isTypingRef.current = false;
            import('../services/socketService').then(mod => {
                try { mod.default.socket && mod.default.socket.emit('typing_stop', { roomId: selectedChat }); } catch (e) { }
            }).catch(() => { });
        }, 2000);
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Audio setup for waveform
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const source = audioCtx.createMediaStreamSource(stream);
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64;
            source.connect(analyser);

            audioContextRef.current = audioCtx;
            analyserRef.current = analyser;

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const updateWaveform = () => {
                analyser.getByteFrequencyData(dataArray);
                // Map frequency data to heights for 30 bars
                const newVolumes = Array.from(dataArray).slice(0, 30).map(v => Math.max(2, v / 4));
                setVolumes(newVolumes);
                animationFrameRef.current = requestAnimationFrame(updateWaveform);
            };
            updateWaveform();

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

                // Create a File object for the multipart upload
                const audioFile = new File([audioBlob], `voice_recording_${Date.now()}.webm`, { type: 'audio/webm' });

                // Send the voice message immediately
                performSendMessage('', [audioFile]);

                stream.getTracks().forEach(track => track.stop());
                if (audioContextRef.current) audioContextRef.current.close();
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Microphone access denied:", err);
            alert("Microphone access is required to record audio.");
        }
    };

    const stopRecording = (save = true) => {
        if (!mediaRecorderRef.current) return;

        if (save) {
            mediaRecorderRef.current.stop();
        } else {
            // Cancel recording
            mediaRecorderRef.current.onstop = null; // Prevent sending
            mediaRecorderRef.current.stop();
            const stream = mediaRecorderRef.current.stream;
            stream.getTracks().forEach(track => track.stop());
            if (audioContextRef.current) audioContextRef.current.close();
        }

        setIsRecording(false);
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        setVolumes(new Array(30).fill(2));
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const selectChat = (id) => {
        setSelectedChat(id);
        setIsMobileChatOpen(true);
        // resolve to backend room _id when possible and fetch messages for backend rooms
        const roomsFromStore = chatState.rooms || [];
        const courseRoomsFromStore = chatState.courseRooms || [];
        const allRooms = [...roomsFromStore, ...courseRoomsFromStore];
        let realRoomId = id;
        let foundRoom = null;

        if (allRooms && allRooms.length) {
            foundRoom = allRooms.find(r => r._id === id || r.slug === id || r.name === id || (r.participants && r.participants.some(p => p._id === id)));
            if (foundRoom) {
                realRoomId = foundRoom._id;
            } else if (id === 'support') {
                const supportRoom = roomsFromStore.find(r => r.isSupport || /support/i.test(r.name || ''));
                if (supportRoom) {
                    foundRoom = supportRoom;
                    realRoomId = supportRoom._id;
                }
            }
        }

        dispatch(setActiveRoom(realRoomId));

        // Only fetch messages if we resolved a backend room OR if it looks like an ObjectId.
        // This prevents hitting /chat/messages/support (which fails) when no real support room exists.
        const looksLikeObjectId = typeof realRoomId === 'string' && /^[0-9a-fA-F]{24}$/.test(realRoomId);

        if (foundRoom || looksLikeObjectId) {
            console.debug('DashboardMessages: Fetching messages for resolved ID ->', realRoomId);
            dispatch(fetchMessages(realRoomId));
        } else {
            console.debug('DashboardMessages: Skipping fetchMessages for non-backend ID ->', id);
        }
    };

    // Scroll handler: load more messages when user reaches the top
    const handleMessagesScroll = (e) => {
        const container = e.currentTarget;
        if (container.scrollTop > 80) return; // only near the top
        const looksLikeObjectId = typeof selectedChat === 'string' && /^[0-9a-fA-F]{24}$/.test(selectedChat);
        if (!looksLikeObjectId) return;
        const pagination = messagePagination[selectedChat];
        if (!pagination) return;
        if (!pagination.hasMore || pagination.loadingMore) return;

        const nextPage = pagination.page + 1;
        // Remember current scroll height to restore position after prepend
        prevScrollHeightRef.current = container.scrollHeight;
        dispatch(fetchMoreMessages({ roomId: selectedChat, page: nextPage }));
    };

    // After prepending old messages, keep the scroll position stable
    useEffect(() => {
        if (!scrollRef.current) return;
        const pagination = messagePagination[selectedChat];
        if (!pagination || !pagination.loadingMore === false) return;
        const prevHeight = prevScrollHeightRef.current;
        if (prevHeight > 0) {
            const newHeight = scrollRef.current.scrollHeight;
            scrollRef.current.scrollTop = newHeight - prevHeight;
            prevScrollHeightRef.current = 0;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatState.messages]);

    // Auto-scroll to bottom on new messages or chat room changes
    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        // Skip auto-scrolling if we are currently prepending/loading older messages
        const pagination = messagePagination[selectedChat];
        if (pagination?.loadingMore) return;

        const currentLength = messagesForSelected.length;
        if (currentLength === 0) {
            prevLengthRef.current = 0;
            return;
        }

        // Determine scroll behavior: 'auto' (instant) for initial load/room changes, 'smooth' for new messages
        const isRoomSwitch = prevLengthRef.current === 0;
        const lastMsg = messagesForSelected[currentLength - 1];
        const isMe = lastMsg && (
            lastMsg.sender === 'me' || 
            lastMsg.senderId === authUser?._id || 
            (typeof lastMsg.sender === 'object' && lastMsg.sender?._id === authUser?._id)
        );
        const isNearBottom = container.scrollHeight - container.clientHeight - container.scrollTop < 250;

        if (isRoomSwitch || isMe || isNearBottom || currentLength <= 10) {
            setTimeout(() => {
                container.scrollTo({
                    top: container.scrollHeight,
                    behavior: isRoomSwitch ? 'auto' : 'smooth'
                });
            }, 50);
        }

        prevLengthRef.current = currentLength;
    }, [messagesForSelected, selectedChat, authUser]);


    return (
        <div ref={containerRef} className="h-screen bg-[#0d0d0d] text-white flex flex-col overflow-hidden">
            <DashboardHeader />

            <div className="flex-1 pt-20 flex overflow-hidden relative">

                {/* Sidebar (Responsive Toggle) */}
                <aside className={`absolute inset-0 z-20 md:relative md:flex md:inset-auto w-full md:w-80 border-r border-white/5 flex-col bg-[#0d0d0d] transition-transform duration-500 ease-out-quint
                    ${isMobileChatOpen ? '-translate-x-full md:translate-x-0' : 'translate-x-0'}`}>

                    <div className="p-6 space-y-6">
                        <div className="flex items-center justify-between">
                            <h1 className="font-montserrat font-bold text-lg text-normal">Messages</h1>
                            <div className="text-[10px] text-white/60">Active chats: {rooms.length}</div>
                            <button className="w-8 h-8 bg-accent/20 text-accent rounded-none flex items-center justify-center hover:bg-accent hover:text-dark transition-all">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex bg-white/[0.07] p-1 rounded-none border border-white/5">
                            <button
                                onClick={() => setActiveTab('chats')}
                                className={`flex-1 py-2 rounded-none font-montserrat text-xs uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'chats' ? 'bg-accent text-dark font-black' : 'text-white/60 hover:text-white hover:bg-white/[0.03]'}`}
                            >
                                Chats
                            </button>
                            <button
                                onClick={() => setActiveTab('groups')}
                                className={`flex-1 py-2 rounded-none font-montserrat text-xs uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'groups' ? 'bg-accent text-dark font-black' : 'text-white/60 hover:text-white hover:bg-white/[0.03]'}`}
                            >
                                Groups
                            </button>
                        </div>

                        {/* Search */}
                        <div className="relative">
                            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                            <input
                                type="text"
                                placeholder="Search messages..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/[0.05] border border-white/10 rounded-none py-2.5 pl-10 pr-4 outline-none focus:border-accent/40 transition-all font-montserrat text-xs text-white placeholder:text-white/40"
                            />
                        </div>

                        {/* Sub-tabs: All / Unread */}
                        <div className="flex border-b border-white/15 mt-2">
                            <button
                                onClick={() => setFilterTab('all')}
                                className={`flex-1 pb-3 text-center font-montserrat text-[11px] uppercase tracking-wider transition-all border-b-2 cursor-pointer ${filterTab === 'all' ? 'border-accent text-accent font-black' : 'border-transparent text-white/60 hover:text-white'}`}
                            >
                                All
                            </button>
                            <button
                                onClick={() => setFilterTab('unread')}
                                className={`flex-1 pb-3 text-center font-montserrat text-[11px] uppercase tracking-wider transition-all border-b-2 cursor-pointer ${filterTab === 'unread' ? 'border-accent text-accent font-black' : 'border-transparent text-white/60 hover:text-white'}`}
                            >
                                Unread {sidebarChats.filter(c => c.unread > 0).length > 0 && `(${sidebarChats.filter(c => c.unread > 0).length})`}
                            </button>
                        </div>
                    </div>

                    {/* Chat List */}
                    <div className="flex-1 overflow-y-auto no-scrollbar px-3 space-y-1 pb-10" data-lenis-prevent>
                        {chatState.loading && (
                            <div className="flex flex-col items-center justify-center py-10 gap-3 opacity-50">
                                <div className="w-8 h-8 border-2 border-accent/20 border-t-accent rounded-none animate-spin" />
                                <span className="font-montserrat text-xs tracking-wider">Loading chats...</span>
                            </div>
                        )}

                        {chatState.error && !chatState.loading && (
                            <div className="p-5 bg-red-500/5 border border-red-500/10 rounded-none mb-4">
                                <p className="font-montserrat text-xs text-red-500 font-bold mb-2">Connection Error</p>
                                <p className="font-montserrat text-xs text-red-500/60 leading-relaxed mb-4">{chatState.error}</p>
                                <button
                                    onClick={() => dispatch(fetchChatRooms())}
                                    className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-none font-montserrat text-xs uppercase tracking-wider transition-all"
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {chatState.socketError && !chatState.socketLoading && (
                            <div className="p-5 bg-orange-500/5 border border-orange-500/10 rounded-none mb-4">
                                <p className="font-montserrat text-xs text-orange-500 font-bold mb-2">Connection Error</p>
                                <p className="font-montserrat text-xs text-orange-500/60 leading-relaxed mb-4">{chatState.socketError}</p>
                                <button
                                    onClick={() => dispatch(connectSocket())}
                                    className="w-full py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 rounded-none font-montserrat text-xs uppercase tracking-wider transition-all"
                                >
                                    Reconnect
                                </button>
                            </div>
                        )}

                        {filteredChats.length === 0 && !chatState.loading && (
                            <div className="flex flex-col items-center justify-center py-10 opacity-30">
                                <p className="font-montserrat text-sm">No messages found</p>
                            </div>
                        )}

                        {filteredChats.map((chat) => (
                            <button
                                key={chat.id}
                                onClick={() => selectChat(chat.id)}
                                className={`w-full p-3.5 rounded-none flex items-center gap-3.5 transition-all group ${selectedChat === chat.id ? 'bg-accent/[0.03] border border-white/5' : 'hover:bg-white/[0.02]'}`}
                            >
                                <div className="relative shrink-0">
                                    <div className={`w-10 h-10 rounded-none flex items-center justify-center font-montserrat text-xs font-bold shrink-0 ${chat.isSupport ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-accent/10 text-accent border-accent/20'} border`}>
                                        {chat.initials}
                                    </div>
                                    {chat.status === 'online' && (
                                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-none border-[2px] border-[#0d0d0d]" />
                                    )}
                                </div>
                                <div className="flex-1 text-left min-w-0">
                                    <h4 className="font-montserrat text-xs font-bold text-normal truncate">{chat.name}</h4>
                                    <p className="font-montserrat text-[11px] text-white/60 truncate mt-0.5">{chat.lastMsg}</p>
                                </div>
                                {chat.unread > 0 && (
                                    <div className="w-5 h-5 bg-accent text-dark text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-[#0d0d0d] shrink-0">
                                        {chat.unread}
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </aside>

                {/* Main Chat Area */}
                <main className={`absolute md:relative inset-0 flex-1 flex flex-col bg-[#0d0d0d] transition-transform duration-500 ease-out-quint z-30 overflow-x-hidden max-w-full
                    ${isMobileChatOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}>

                    {/* Notification Toast */}
                    {chatState.notification && (
                        <div className={`absolute top-0 left-0 right-0 z-50 px-4 py-3 font-montserrat text-xs font-bold uppercase tracking-wider flex items-center justify-between animate-in slide-in-from-top-2 duration-300 ${chatState.notification.type === 'success' ? 'bg-accent text-dark' : 'bg-red-500 text-white'}`}>
                            <span>{chatState.notification.message}</span>
                            <button onClick={() => dispatch(clearNotification())} className="p-1 hover:opacity-70 transition-opacity">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>
                            </button>
                        </div>
                    )}
                    {/* Header Terminal (Always visible top layer) */}
                    <div className="sticky top-0 z-40 p-4 md:p-5 border-b border-white/10 flex items-center justify-between bg-[#0d0d0d] backdrop-blur-2xl">
                        <div className="flex items-center gap-4">
                            {/* Mobile Back Button */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsMobileChatOpen(false);
                                }}
                                className="md:hidden w-11 h-11 rounded-none bg-white/5 border border-white/5 flex items-center justify-center text-accent hover:bg-accent hover:text-dark transition-all active:scale-90"
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6" /></svg>
                            </button>

                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 md:w-10 md:h-10 rounded-none bg-accent/10 flex items-center justify-center text-accent border border-accent/20 text-base shadow-[0_0_15px_rgba(177,227,70,0.1)]">
                                    {sidebarChats.find(c => c.id === selectedChat)?.initials || '🛠️'}
                                </div>
                                <div>
                                    <h3 className="font-montserrat font-bold text-sm md:text-base text-normal leading-none mb-1">
                                        {sidebarChats.find(c => c.id === selectedChat)?.name || 'Support Team'}
                                    </h3>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-1.5 h-1.5 rounded-none animate-pulse ${chatState.socketConnected ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' :
                                            chatState.socketLoading ? 'bg-orange-500 animate-bounce' : 'bg-red-500'
                                            }`} />
                                        <span className={`font-montserrat text-[9px] uppercase tracking-wider font-bold ${chatState.socketConnected ? 'text-accent/60' :
                                            chatState.socketLoading ? 'text-orange-500/60' : 'text-red-500/60'
                                            }`}>
                                            {chatState.socketConnected ? 'Online' :
                                                chatState.socketLoading ? 'Connecting...' : 'Offline'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {isCourseGroup && (
                                <div className="relative">
                                    <button
                                        onClick={() => setShowParticipants(!showParticipants)}
                                        className="flex items-center gap-2 text-white/40 hover:text-accent transition-colors px-4 py-2 hover:bg-white/5 rounded-none border border-white/5"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                                        <span className="font-montserrat text-xs uppercase font-bold tracking-wider">Participants</span>
                                    </button>
                                    {showParticipants && (
                                        <>
                                            <div className="fixed inset-0 z-40" onClick={() => { setShowParticipants(false); setParticipantSearch(''); setShowAllParticipants(false); }} />
                                            <div className="absolute right-0 top-full mt-2 w-72 bg-[#151515] border border-white/10 shadow-2xl z-50">
                                                <div className="p-3 border-b border-white/5 space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-montserrat text-xs text-accent uppercase tracking-wider font-bold">Participants ({(selectedRoom?.participants || []).length})</span>
                                                    </div>
                                                    <div className="relative">
                                                        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/30" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                                                        <input
                                                            type="text"
                                                            value={participantSearch}
                                                            onChange={(e) => { setParticipantSearch(e.target.value); setShowAllParticipants(true); }}
                                                            placeholder="Search participants..."
                                                            className="w-full bg-white/[0.05] border border-white/10 rounded-none py-1.5 pl-8 pr-2 outline-none font-montserrat text-[11px] text-white placeholder:text-white/30"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="max-h-64 overflow-y-auto overflow-x-hidden scrollbar-thin">
                                                    {(selectedRoom?.participants || [])
                                                        .filter(p => {
                                                            const q = participantSearch.toLowerCase();
                                                            if (!q) return true;
                                                            return (p.fullName || p.name || p.email || '').toLowerCase().includes(q);
                                                        })
                                                        .filter((_, i) => showAllParticipants || i < 5)
                                                        .map(p => (
                                                            <div key={p._id} className="flex items-center justify-between px-3 py-2.5 hover:bg-white/[0.02] group">
                                                                <div className="flex items-center gap-3 min-w-0">
                                                                    <div className="w-8 h-8 rounded-none bg-accent/10 flex items-center justify-center text-accent border border-accent/20 text-xs font-bold shrink-0">
                                                                        {(p.fullName || p.name || '?').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                                                    </div>
                                                                    <span className="font-montserrat text-xs text-white/80 truncate">{p.fullName || p.name || p.email || 'Unknown'}</span>
                                                                </div>
                                                                {p._id !== authUser?._id && (
                                                                    <button
                                                                        onClick={() => {
                                                                            dispatch(removeCourseParticipant({ roomId: selectedChat, participantId: p._id }));
                                                                            setShowParticipants(false);
                                                                            setParticipantSearch('');
                                                                            setShowAllParticipants(false);
                                                                        }}
                                                                        className="p-1.5 text-red-500/40 hover:text-red-500 hover:bg-red-500/10 rounded-none opacity-0 group-hover:opacity-100 transition-all"
                                                                        title="Remove participant"
                                                                    >
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /></svg>
                                                                    </button>
                                                                )}
                                                            </div>
                                                        ))}
                                                    {!showAllParticipants && (selectedRoom?.participants || []).length > 5 && (
                                                        <button
                                                            onClick={() => setShowAllParticipants(true)}
                                                            className="w-full py-2.5 text-center font-montserrat text-[11px] text-accent hover:bg-white/[0.02] uppercase tracking-wider transition-all border-t border-white/5"
                                                        >
                                                            Show all ({(selectedRoom?.participants || []).length})
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                            <button className="hidden md:flex items-center gap-2 text-red-500/30 hover:text-red-500 transition-colors group px-4 py-2 hover:bg-red-500/5 rounded-none border border-white/5">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                <span className="font-montserrat text-xs uppercase font-bold tracking-wider">Clear Chat</span>
                            </button>
                        </div>
                    </div>

                    {/* Messages Window */}
                    <div
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto no-scrollbar px-3 pb-3 md:px-4 md:pb-4 pt-0 space-y-2 relative"
                        data-lenis-prevent
                        onScroll={handleMessagesScroll}
                    >
                        {/* Load-more spinner at top */}
                        {messagePagination[selectedChat]?.loadingMore && (
                            <div className="flex justify-center py-3">
                                <div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                            </div>
                        )}
                        {/* WhatsApp Style Pinned Bar */}
                        {messagesForSelected.filter(m => m.isPinned).length > 0 && (
                            <div className="sticky top-0 left-0 right-0 z-30 mb-2 -mt-4 animate-in slide-in-from-top-2 duration-300">
                                <div
                                    className="bg-black/80 backdrop-blur-xl border-b border-white/10 flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-white/[0.02] transition-all"
                                    onClick={() => {
                                        const pinned = messagesForSelected.filter(m => m.isPinned).pop();
                                        console.debug('Navigate to pinned:', pinned._id);
                                    }}
                                >
                                    <div className="text-accent shrink-0">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16 9V4l1 1V2H7v3l1-1v5L6 12v2h5v7l1 1 1-1v-7h5v-2l-2-3z" /></svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-montserrat text-xs text-white/80 truncate">
                                            {messagesForSelected.filter(m => m.isPinned).pop().message || 'Pinned Message'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const latest = messagesForSelected.filter(m => m.isPinned).pop();
                                            dispatch(pinMessage({ messageId: latest._id, isPinned: false }));
                                        }}
                                        className="p-1 hover:bg-white/10 rounded-none text-white/40 hover:text-white transition-all"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="absolute top-10 left-1/2 -translate-x-1/2 opacity-10 pointer-events-none">
                            <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                        </div>

                        {(messagesForSelected || []).length > 0 ? (
                            <div className="pt-3 md:pt-4 space-y-2">
                                {messagesForSelected.map((msg, idx) => {
                                    const getSenderId = (m) => {
                                        if (!m) return null;
                                        const s = m.sender;
                                        if (typeof s === 'object' && s !== null) {
                                            return s._id || s.id;
                                        }
                                        return s || m.senderId;
                                    };
                                    const getAuthUserId = (u) => {
                                        if (!u) return null;
                                        return u._id || u.id;
                                    };
                                    const senderId = getSenderId(msg);
                                    const currentUserId = getAuthUserId(authUser);
                                    const isSent = !!(
                                        msg.isSent === true ||
                                        (currentUserId && senderId && String(senderId) === String(currentUserId)) ||
                                        senderId === 'me' ||
                                        (typeof senderId === 'string' && senderId.toLowerCase() === 'you')
                                    );
                                    console.debug(`[CHAT_DEBUG] Rendering Message #${idx}:`, { text: msg.message || msg.text, isSent, senderId, currentUserId, id: msg._id });
                                    return (
                                        <ChatMessage
                                            key={msg._id || msg.id || idx}
                                            msg={msg}
                                            isSent={isSent}
                                            onReply={(m) => setReplyingTo(m)}
                                        />
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center opacity-70">
                                <div className="w-16 h-16 bg-white/5 rounded-none flex items-center justify-center mb-4 border border-white/5">
                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                                </div>
                                <p className="font-montserrat text-sm text-normal">Select a conversation to start messaging</p>
                                <p className="font-montserrat text-[11px] text-white/50 mt-1.5">Your messages are secure</p>
                            </div>
                        )}
                    </div>

                    {/* Typing Indicator */}
                    <div className="px-6 md:px-10">
                        {(chatState.typingUsers && chatState.typingUsers[selectedChat] && chatState.typingUsers[selectedChat].length > 0) && (
                            <div className="text-[11px] text-accent font-montserrat italic mb-2">{
                                (() => {
                                    const ids = chatState.typingUsers[selectedChat];
                                    const room = rooms.find(r => r._id === selectedChat) || {};
                                    const names = (room.participants || []).filter(p => ids.includes(p._id)).map(p => p.name).filter(Boolean);
                                    if (names.length === 0) return 'Someone is typing...';
                                    if (names.length === 1) return `${names[0]} is typing...`;
                                    return `${names.slice(0, 2).join(', ')} are typing...`;
                                })()
                            }</div>
                        )}
                    </div>

                    {/* Input Field */}
                    <div className="p-3 md:p-4 border-t border-white/5 bg-[#0d0d0d] relative">
                        {/* Reply Preview */}
                        {replyingTo && (
                            <div className="absolute -top-12 left-0 right-0 p-2.5 bg-accent/10 border-t border-accent/20 backdrop-blur-md flex items-center justify-between animate-reveal-message z-20">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className="w-1 bg-accent h-6 rounded-none" />
                                    <div className="min-w-0">
                                        <p className="text-[10px] text-accent font-bold uppercase">Replying to {replyingTo.senderName || 'Message'}</p>
                                        <p className="text-[11px] text-white/60 truncate font-montserrat">{replyingTo.message || replyingTo.text || 'Attachment'}</p>
                                    </div>
                                </div>
                                <button onClick={() => setReplyingTo(null)} className="p-2.5 hover:bg-white/10 rounded-full text-white/40 hover:text-white transition-all">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
                                </button>
                            </div>
                        )}
                        {/* Attachments Preview */}
                        {attachments.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3 animate-reveal-message">
                                {attachments.map((file, i) => (
                                    <div key={i} className="bg-accent/10 border border-accent/30 rounded-lg px-3 py-1.5 flex items-center gap-2">
                                        <span className="font-montserrat text-[11px] text-accent font-bold uppercase truncate max-w-[100px]">{file.name}</span>
                                        <button onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))} className="text-accent/60 hover:text-[#ff5f5f] transition-colors">
                                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="relative">
                            {/* Emoji Picker Overlay */}
                            {showEmojiPicker && (
                                <div className="absolute bottom-full mb-4 left-0 bg-[#151515] border border-white/10 rounded-xl p-3 shadow-2xl w-72 md:w-85 z-50">
                                    <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
                                        <span className="font-montserrat text-[11px] text-accent uppercase tracking-wider font-bold">Select Emoji</span>
                                        <button onClick={() => setShowEmojiPicker(false)} className="text-description/80 hover:text-accent transition-colors">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-6 md:grid-cols-8 gap-1 max-h-48 overflow-y-auto no-scrollbar pr-2" data-lenis-prevent>
                                        {emojis.map((emoji, i) => (
                                            <button
                                                key={i}
                                                onClick={() => insertEmoji(emoji)}
                                                className="text-lg hover:scale-125 transition-transform duration-200 p-1.5 bg-white/[0.02] hover:bg-white/[0.05] rounded-lg"
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {isRecording ? (
                                <div className="bg-[#151515] border border-accent/20 rounded-full p-1.5 flex items-center gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] animate-reveal-message h-11 px-4">
                                    <button
                                        onClick={() => stopRecording(false)}
                                        className="text-description/80 hover:text-red-500 transition-colors"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                    </button>

                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                                        <span className="font-montserrat text-xs font-bold text-normal min-w-[35px]">{formatTime(recordingTime)}</span>
                                    </div>

                                    {/* Waveform Visualization */}
                                    <div className="flex-1 flex justify-center items-center gap-[2px] h-8 overflow-hidden">
                                        {volumes.map((h, i) => (
                                            <div
                                                key={i}
                                                className="w-[2px] bg-accent/40 rounded-full transition-all duration-75"
                                                style={{ height: `${h * 0.7}px`, opacity: 0.3 + (h / 60) }}
                                            />
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => stopRecording(true)}
                                            className="w-9 h-9 bg-accent text-dark rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(177,227,70,0.2)]"
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white/[0.04] border border-white/10 rounded-full p-1 pl-2 flex items-center gap-2 md:gap-3 focus-within:border-accent/40 shadow-2xl transition-all duration-300 h-11">
                                    <div className="flex items-center gap-0.5 pl-1">
                                        <button
                                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                            className={`w-8 h-8 flex items-center justify-center transition-colors duration-200 ${showEmojiPicker ? 'text-accent' : 'text-white/50 hover:text-accent'}`}
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" /></svg>
                                        </button>
                                        <input
                                            type="file"
                                            multiple
                                            ref={fileInputRef}
                                            onChange={handleFileSelect}
                                            className="hidden"
                                        />
                                        <button
                                            onClick={() => fileInputRef.current.click()}
                                            className="w-8 h-8 flex items-center justify-center text-white/50 hover:text-accent transition-colors duration-200"
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                        </button>
                                    </div>

                                    <input
                                        type="text"
                                        value={messageInput}
                                        onChange={handleInputChange}
                                        onKeyPress={(e) => e.key === 'Enter' && (handleSendMessage(), (() => { clearTimeout(typingTimeoutRef.current); import('../services/socketService').then(m => { try { m.default.socket && m.default.socket.emit('typing_stop', { roomId: selectedChat }) } catch (e) { } }).catch(() => { }); })())}
                                        placeholder="Type a message..."
                                        className="flex-1 bg-transparent py-2 outline-none font-montserrat text-xs text-normal placeholder:text-white/35"
                                    />

                                    <div className="flex items-center gap-1 md:gap-1.5 pr-1">
                                        <button
                                            onClick={startRecording}
                                            className="w-8 h-8 flex items-center justify-center text-white/50 hover:text-accent transition-colors duration-200"
                                        >
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" /></svg>
                                        </button>
                                        <button
                                            onClick={handleSendMessage}
                                            className="w-9 h-9 bg-accent text-dark rounded-full flex items-center justify-center hover:scale-105 active:scale-90 transition-all duration-300 shadow-[0_4px_12px_rgba(177,227,70,0.2)] ml-1"
                                        >
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardMessages;
