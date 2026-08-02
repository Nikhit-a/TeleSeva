import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import SimplePeer from 'simple-peer';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export default function VideoCall() {
  const { t } = useTranslation();
  const { roomId } = useParams();
  const { firebaseUser } = useAuth();

  const localVideoRef = useRef();
  const remoteVideoRef = useRef();
  const socketRef = useRef();
  const peerRef = useRef();
  const localStreamRef = useRef();

  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    let active = true;

    async function start() {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (!active) return;
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const socket = io(SOCKET_URL);
      socketRef.current = socket;
      socket.emit('join-room', roomId, firebaseUser?.uid);

      socket.on('user-connected', () => initiatePeer(stream, socket, true));
      socket.on('signal', ({ signalData }) => {
        if (peerRef.current) {
          peerRef.current.signal(signalData);
        } else {
          initiatePeer(stream, socket, false, signalData);
        }
      });
      socket.on('user-disconnected', () => {
        setConnected(false);
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      });
      socket.on('chat-message', (msg) => setMessages((prev) => [...prev, msg]));
    }

    function initiatePeer(stream, socket, initiator, incomingSignal) {
      const peer = new SimplePeer({ initiator, trickle: false, stream });

      peer.on('signal', (signalData) => {
        socket.emit('signal', { roomId, signalData });
      });

      peer.on('stream', (remoteStream) => {
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
        setConnected(true);
      });

      if (incomingSignal) peer.signal(incomingSignal);
      peerRef.current = peer;
    }

    start();

    return () => {
      active = false;
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      peerRef.current?.destroy();
      socketRef.current?.disconnect();
    };
  }, [roomId, firebaseUser]);

  function toggleMute() {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMuted(!audioTrack.enabled);
    }
  }

  function sendMessage() {
    if (!chatInput.trim()) return;
    socketRef.current.emit('chat-message', {
      roomId,
      message: chatInput,
      sender: firebaseUser?.email || 'You'
    });
    setChatInput('');
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-brand-700 mb-4">{t('videoCall.title')}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 grid grid-cols-2 gap-3">
          <div className="bg-black rounded-lg overflow-hidden aspect-video">
            <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          </div>
          <div className="bg-black rounded-lg overflow-hidden aspect-video flex items-center justify-center text-white text-sm">
            {connected ? (
              <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
            ) : (
              'Waiting for the other participant…'
            )}
          </div>

          <div className="col-span-2 flex justify-center gap-3 mt-2">
            <button
              onClick={toggleMute}
              className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg text-sm font-medium"
            >
              {muted ? t('videoCall.unmute') : t('videoCall.mute')}
            </button>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-lg p-4 flex flex-col h-80">
          <div className="flex-1 overflow-y-auto space-y-2 mb-3 text-sm">
            {messages.map((m, i) => (
              <div key={i}>
                <span className="font-medium text-brand-700">{m.sender}: </span>
                <span>{m.message}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              className="flex-1 border rounded-lg px-2 py-1 text-sm"
              placeholder="Message…"
            />
            <button onClick={sendMessage} className="bg-brand-600 text-white px-3 py-1 rounded-lg text-sm">
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
