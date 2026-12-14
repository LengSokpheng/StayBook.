import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Compass,
  Loader2,
  MapPin,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import api from '../services/api';

const STARTER_PROMPTS = [
  {
    text: 'Hotels near me & fun places to enjoy tonight',
    useLocation: true,
  },
  {
    text: 'Best vibe stays in Siem Reap under $120',
    useLocation: false,
  },
  {
    text: 'Chill beachfront resorts in Bali or Kep',
    useLocation: false,
  },
  {
    text: 'Nightlife, cafes & central hotels in Phnom Penh',
    useLocation: false,
  },
];

export default function AiConciergeWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [nearestHub, setNearestHub] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, loading]);

  const requestBrowserLocation = () =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        setError('Location is not supported by your browser. Mention your city in chat instead.');
        resolve(null);
        return;
      }

      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextCoords = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          setCoords(nextCoords);
          setLocating(false);
          setError('');
          resolve(nextCoords);
        },
        () => {
          setLocating(false);
          setError('Location permission denied — you can still type your city or neighborhood.');
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 }
      );
    });

  const handleToggleLocation = async () => {
    if (coords) {
      setCoords(null);
      setNearestHub(null);
      return;
    }
    await requestBrowserLocation();
  };

  const sendMessage = async (rawText, options = { autoLocate: false }) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setError('');
    let activeCoords = coords;
    if (options.autoLocate && !activeCoords) {
      activeCoords = await requestBrowserLocation();
    }

    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = messages.slice(-8).map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        text: m.text,
      }));

      const { data } = await api.post('/ai/chat', {
        message: trimmed,
        history: historyPayload,
        ...(activeCoords ? activeCoords : {}),
      });

      if (data.location_context?.nearest_city) {
        setNearestHub(data.location_context);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          recommendedProperties: data.recommended_properties || [],
          nearbyPlaces: data.nearby_places || [],
          followUpPrompts: data.follow_up_prompts || [],
        },
      ]);
    } catch (err) {
      const apiMsg =
        err.response?.data?.message ||
        'Could not connect to Gemini AI right now. Please try again in a moment.';
      setError(apiMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages([]);
    setError('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          className={`mb-3 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-200 ${
            isExpanded
              ? 'w-[540px] sm:w-[600px] h-[650px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-6.5rem)]'
              : 'w-[380px] sm:w-[400px] h-[560px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-6.5rem)]'
          }`}
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-brand-navy via-blue-900 to-brand-blue text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-xl bg-brand-navy border-2 border-brand-yellow text-white font-black text-xs tracking-tighter flex items-center justify-center shadow-sm shrink-0">
                SB
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-brand-navy absolute -bottom-1 -right-1" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-white leading-tight tracking-tight">
                  SB AI support
                </h2>
                <p className="text-[11.5px] text-blue-100 leading-tight mt-0.5">
                  24/7 Live Stay &amp; Vibe Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="New chat"
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                title={isExpanded ? 'Compact view' : 'Expand view'}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-4 py-5 bg-slate-50">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center text-center h-full justify-between">
                <div className="pt-1 flex flex-col items-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-light border border-blue-200 text-brand-navy text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-brand-blue" />
                    <span>Gemini Stay Finder</span>
                  </div>

                  <h3 className="text-xl font-extrabold text-gray-900 mt-3.5 tracking-tight">
                    How can we help your stay?
                  </h3>

                  <p className="text-[13px] text-gray-600 mt-1.5 max-w-[300px] leading-relaxed">
                    Ask about nearby hotels, local vibes, places to enjoy, or nightly prices across StayBook.
                  </p>
                </div>

                <div className="w-full space-y-2 mt-4">
                  {STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.text}
                      type="button"
                      onClick={() => sendMessage(item.text, { autoLocate: item.useLocation })}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white hover:bg-brand-light border border-gray-200 hover:border-brand-blue/50 text-left text-[13px] font-medium text-gray-800 hover:text-brand-navy shadow-sm transition group"
                    >
                      <span className="leading-snug">{item.text}</span>
                      <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-brand-blue shrink-0 transition" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                {messages.map((msg, idx) => {
                  const isLastAssistant =
                    msg.role === 'assistant' && idx === messages.length - 1;

                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="bg-brand-navy text-white rounded-2xl rounded-br-sm px-3.5 py-2.5 text-[13px] leading-relaxed max-w-[85%] shadow-sm">
                          {msg.text}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div className="bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-bl-sm px-3.5 py-3 text-[13px] leading-relaxed max-w-[95%] shadow-sm space-y-3">
                        <p className="whitespace-pre-line">{msg.text}</p>

                        {msg.nearbyPlaces?.length > 0 && (
                          <div className="pt-2 border-t border-gray-100">
                            <p className="text-[10.5px] uppercase tracking-wider font-bold text-brand-navy mb-1.5 flex items-center gap-1">
                              <Compass className="w-3 h-3 text-brand-blue" /> Places to enjoy &amp; vibe
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.nearbyPlaces.map((place, pIdx) => (
                                <span
                                  key={`${place.name}-${pIdx}`}
                                  className="inline-flex flex-col bg-brand-light border border-blue-100 rounded-lg px-2.5 py-1.5 text-[11px]"
                                >
                                  <span className="font-semibold text-brand-navy">{place.name}</span>
                                  <span className="text-gray-600">
                                    {place.vibe}
                                    {place.distance_hint ? ` · ${place.distance_hint}` : ''}
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {msg.recommendedProperties?.length > 0 && (
                          <div className="pt-2 border-t border-gray-100 space-y-2">
                            <p className="text-[10.5px] uppercase tracking-wider font-bold text-brand-navy">
                              Recommended stays
                            </p>
                            {msg.recommendedProperties.map((prop) => (
                              <Link
                                key={prop.id}
                                to={`/properties/${prop.slug}`}
                                className="flex items-center gap-3 p-2 rounded-xl bg-gray-50 hover:bg-brand-light/70 border border-gray-200 hover:border-brand-blue/50 transition group"
                              >
                                <img
                                  src={
                                    prop.image ||
                                    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80'
                                  }
                                  alt={prop.title}
                                  className="w-14 h-14 rounded-lg object-cover shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[12.5px] font-bold text-brand-blue group-hover:underline truncate">
                                    {prop.title}
                                  </p>
                                  <p className="text-[11px] text-gray-500 truncate">
                                    {prop.city}, {prop.country} · {prop.distance_from_center_km} km from center
                                  </p>
                                  <div className="flex items-center justify-between mt-1">
                                    <span className="bg-brand-navy text-white font-bold text-[10.5px] px-1.5 py-0.5 rounded-t rounded-br">
                                      {Number(prop.guest_rating).toFixed(1)}
                                    </span>
                                    <span className="text-[12.5px] font-bold text-gray-900">
                                      ${Number(prop.starting_price || 0).toFixed(0)}
                                      <span className="font-normal text-[10.5px] text-gray-500">/night</span>
                                    </span>
                                  </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-brand-blue shrink-0" />
                              </Link>
                            ))}
                          </div>
                        )}

                        {isLastAssistant && msg.followUpPrompts?.length > 0 && (
                          <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-1.5">
                            {msg.followUpPrompts.map((promptText) => (
                              <button
                                key={promptText}
                                type="button"
                                onClick={() => sendMessage(promptText)}
                                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-brand-light hover:bg-blue-100 border border-blue-200 text-brand-navy transition text-left"
                              >
                                {promptText}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-[12.5px] text-gray-600 flex items-center gap-2 shadow-sm">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-blue" />
                      <span>Finding nearby stays, vibes &amp; prices...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Footer Input */}
          <div className="px-4 pt-2.5 pb-3 bg-white border-t border-gray-200 shrink-0">
            {(coords || error) && (
              <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                {error ? (
                  <span className="text-red-600 font-medium leading-snug">{error}</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <MapPin className="w-3 h-3" />
                    {nearestHub
                      ? `Location active · Nearest hub: ${nearestHub.nearest_city} (${nearestHub.distance_km} km)`
                      : 'Location active for nearby hotel picks'}
                  </span>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 rounded-full bg-gray-50 border border-gray-300 focus-within:border-brand-blue focus-within:bg-white pl-2.5 pr-3.5 py-1.5 transition">
                <button
                  type="button"
                  onClick={handleToggleLocation}
                  disabled={locating}
                  title={coords ? 'Disable location sharing' : 'Share my location for nearby hotels'}
                  className={`p-1.5 rounded-full transition shrink-0 ${
                    coords
                      ? 'text-emerald-700 bg-emerald-100'
                      : 'text-gray-400 hover:text-brand-blue hover:bg-blue-50'
                  }`}
                >
                  {locating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5" />
                  )}
                </button>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about stays, vibes, or prices..."
                  className="bg-transparent text-[13px] text-gray-900 placeholder-gray-400 focus:outline-none flex-1 min-w-0"
                />
              </div>

              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-10 h-10 rounded-full bg-brand-blue hover:bg-blue-700 disabled:opacity-40 disabled:hover:bg-brand-blue text-white flex items-center justify-center shadow-sm transition shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <p className="text-center text-[11px] text-gray-400 mt-2">
              Powered by Gemini AI · Live StayBook inventory
            </p>
          </div>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close SB AI support' : 'Open SB AI support'}
        className="w-14 h-14 rounded-full bg-brand-navy hover:bg-blue-900 text-white border-2 border-brand-yellow shadow-xl flex items-center justify-center transition transform hover:scale-105 active:scale-95 relative"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <>
            <Sparkles className="w-6 h-6 text-brand-yellow" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-brand-navy absolute top-1 right-1" />
          </>
        )}
      </button>
    </div>
  );
}
