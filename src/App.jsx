import React, { useRef, useState } from "react";

const App = () => {
  const localVideo = useRef(null);
  const remoteVideo = useRef(null);
  const [inCall, setInCall] = useState(false);
  const [muted, setMuted] = useState(false);
  const [pc, setPc] = useState(null);
  const [localStream, setLocalStream] = useState(null);

  const startCall = async () => {
    const peerConnection = new RTCPeerConnection();

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    stream.getTracks().forEach(track => peerConnection.addTrack(track, stream));
    setLocalStream(stream);

    if (localVideo.current) {
      localVideo.current.srcObject = stream;
    }

    peerConnection.ontrack = event => {
      if (remoteVideo.current) {
        remoteVideo.current.srcObject = event.streams[0];
      }
    };

    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    // Simulate answering
    const answerPc = new RTCPeerConnection();
    answerPc.ontrack = event => {
      if (remoteVideo.current) {
        remoteVideo.current.srcObject = event.streams[0];
      }
    };

    const answerStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    answerStream.getTracks().forEach(track => answerPc.addTrack(track, answerStream));
    await answerPc.setRemoteDescription(offer);
    const answer = await answerPc.createAnswer();
    await answerPc.setLocalDescription(answer);
    await peerConnection.setRemoteDescription(answer);

    setPc(peerConnection);
    setInCall(true);
  };

  const endCall = () => {
    if (pc) pc.close();
    if (localStream) localStream.getTracks().forEach(t => t.stop());
    setPc(null);
    setLocalStream(null);
    setInCall(false);
  };

  const toggleMute = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setMuted(!muted);
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <h1>ConnectLive - Video Chat</h1>
      <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '1rem' }}>
        <video ref={localVideo} autoPlay muted playsInline style={{ width: '45%', border: '2px solid black' }} />
        <video ref={remoteVideo} autoPlay playsInline style={{ width: '45%', border: '2px solid black' }} />
      </div>
      {!inCall ? (
        <button onClick={startCall}>Join Room</button>
      ) : (
        <>
          <button onClick={toggleMute}>{muted ? 'Unmute' : 'Mute'}</button>
          <button onClick={endCall} style={{ marginLeft: '10px' }}>End Call</button>
        </>
      )}
    </div>
  );
};

export default App;
