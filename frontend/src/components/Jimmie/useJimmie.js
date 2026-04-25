import { useState, useCallback, useRef } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function useJimmie() {
  const { user } = useAuth();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [conversation, setConversation] = useState([]);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  const speak = useCallback((text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    // Try to pick a good voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel'));
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const processQuery = useCallback(async (text) => {
    setIsProcessing(true);
    setError(null);
    setConversation(prev => [...prev, { role: 'user', text, timestamp: new Date() }]);

    try {
      const res = await api.post('/jimmie', { text, userId: user?.id });
      const { response, intent, data } = res.data;
      setConversation(prev => [...prev, { role: 'jimmie', text: response, intent, data, timestamp: new Date() }]);
      speak(response);
    } catch (err) {
      const errMsg = "Sorry, I couldn't process that. Please try again.";
      setConversation(prev => [...prev, { role: 'jimmie', text: errMsg, timestamp: new Date() }]);
      setError(errMsg);
    } finally {
      setIsProcessing(false);
    }
  }, [user, speak]);

  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser. Please use Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      let final = '';
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += t;
        else interim += t;
      }
      setTranscript(final || interim);
      if (final) {
        // Remove wake word if present
        let cleanText = final.replace(/^(hey |ok |)jimmie[,.]?\s*/i, '').trim();
        if (cleanText) processQuery(cleanText);
      }
    };
    recognition.onerror = (e) => {
      setIsListening(false);
      if (e.error !== 'aborted') setError(`Speech error: ${e.error}`);
    };
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  }, [processQuery]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) stopListening();
    else startListening();
  }, [isListening, startListening, stopListening]);

  const clearConversation = useCallback(() => {
    setConversation([]);
    setTranscript('');
    setError(null);
  }, []);

  return {
    isListening, transcript, isProcessing, isSpeaking, conversation,
    error, toggleListening, processQuery, clearConversation, speak
  };
}
