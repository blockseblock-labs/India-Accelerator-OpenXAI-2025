"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Mic, Square } from "lucide-react";

export default function VoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [analysis, setAnalysis] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chunks = useRef<Blob[]>([]);

  // start recording
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    setMediaRecorder(recorder);
    chunks.current = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunks.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks.current, { type: "audio/webm" });
      const url = URL.createObjectURL(blob);
      setAudioURL(url);
    };

    recorder.start();
    setIsRecording(true);
  };

  // stop recording
  const stopRecording = () => {
    mediaRecorder?.stop();
    setIsRecording(false);
  };

  // play audio
  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // pause audio
  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  // send audio to backend for transcription
  const sendToTranscribe = async () => {
    if (!audioURL) return;
    setLoading(true);
    setTranscript("");
    setAnalysis("");

    // fetch blob from audio URL
    const blob = await fetch(audioURL).then((r) => r.blob());
    const formData = new FormData();
    formData.append("file", blob, "recording.webm");

    const res = await fetch("/api/transcribe", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setTranscript(data.transcript || "No transcript");
    setAnalysis(data.summary || "No summary");
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center space-y-6 p-6">
      {/* record / stop button */}
      {!isRecording ? (
        <button
          onClick={startRecording}
          className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-full transition-colors"
        >
          <Mic size={20} />
          <span>Start Recording</span>
        </button>
      ) : (
        <button
          onClick={stopRecording}
          className="flex items-center space-x-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-full transition-colors"
        >
          <Square size={20} />
          <span>Stop Recording</span>
        </button>
      )}

      {/* playback + transcription */}
      {audioURL && (
        <div className="space-y-4 w-full max-w-lg">
          <audio
            ref={audioRef}
            src={audioURL}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />

          <div className="flex justify-center space-x-4">
            {!isPlaying ? (
              <button
                onClick={playAudio}
                className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-full transition-colors"
              >
                <Play size={20} />
                <span>Play Recording</span>
              </button>
            ) : (
              <button
                onClick={pauseAudio}
                className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-full transition-colors"
              >
                <Pause size={20} />
                <span>Pause</span>
              </button>
            )}
          </div>

          <div className="bg-black/20 rounded-lg p-4 text-center text-white">
            Recording saved! You can play it back, transcribe, or record again.
          </div>

          {/* transcribe button */}
          <button
            onClick={sendToTranscribe}
            disabled={loading}
            className="flex items-center justify-center w-full bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full transition-colors"
          >
            {loading ? "Transcribing..." : "Transcribe Recording"}
          </button>

          {/* results */}
          {(transcript || analysis) && (
            <div className="bg-black/30 rounded-lg p-4 text-white">
              <h3 className="font-bold">Transcript:</h3>
              <p>{transcript}</p>
              <h3 className="font-bold mt-2">Summary:</h3>
              <p>{analysis}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
