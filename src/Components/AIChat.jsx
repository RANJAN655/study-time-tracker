import React, { useState } from "react";
import "./AIChat.css";

const AIChat = () => {

  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState("");

  const [listening, setListening] = useState(false);

  const [loading, setLoading] = useState(false);

  // Open / Close Chat
  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  // 🔊 AI Voice
  const speak = (text) => {

    speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    utterance.lang = "en-US";

    speechSynthesis.speak(utterance);
  };

  // 🎤 Voice Recognition
  const startListening = () => {

    if (loading) return;

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition not supported");
      return;
    }

    const recognition =
      new SpeechRecognition();

    recognition.lang = "en-US";

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onresult = (event) => {

      const transcript =
        event.results[0][0].transcript;

      setInput(transcript);

      sendMessage(transcript);
    };

    recognition.onerror = (err) => {
      console.log(err);
      setListening(false);
    };

    recognition.start();
  };

  // 🤖 Send Message
  const sendMessage = async (
    voiceText = ""
  ) => {

    if (loading) return;

    const msg = String(
      voiceText || input || ""
    ).trim();

    if (!msg) return;

    setLoading(true);

    const userMessage = {
      role: "user",
      text: msg,
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
    ]);

    setInput("");

    try {

      console.log("Sending:", msg);

      const res = await fetch("/api/chat", {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          message: msg,
        }),
      });

      console.log("Status:", res.status);

      const data = await res.json();

      console.log("Response:", data);

      const botReply =
        data.reply ||
        "No response from AI";

      const botMessage = {
        role: "bot",
        text: botReply,
      };

      setMessages((prev) => [
        ...prev,
        botMessage,
      ]);

      speak(botReply);

    } catch (err) {

      console.error(err);

      const errorText =
        "Error connecting server";

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: errorText,
        },
      ]);

      speak(errorText);

    } finally {

      setLoading(false);
    }
  };

  return (
    <>

      {/* Floating AI Button */}
      <div
        className="ai-button"
        onClick={toggleChat}
      >
        🤖
      </div>

      {/* Chat Window */}
      {isOpen && (

        <div className="ai-chat">

          {/* Header */}
          <div className="chat-header">

            AI Assistant

            <span
              onClick={toggleChat}
            >
              ✖
            </span>

          </div>

          {/* Messages */}
          <div className="chat-box">

            {messages.map((msg, i) => (

              <div
                key={i}
                className={`msg ${msg.role}`}
              >
                {msg.text}
              </div>

            ))}

            {loading && (

              <div className="msg bot">
                Thinking...
              </div>

            )}

          </div>

          {/* Input */}
          <div className="chat-input">

            <input
              type="text"

              value={input}

              placeholder="Ask something..."

              disabled={loading}

              onChange={(e) =>
                setInput(e.target.value)
              }

              onKeyDown={(e) => {

                if (
                  e.key === "Enter"
                ) {

                  e.preventDefault();

                  sendMessage();
                }
              }}
            />

            {/* Mic Button */}
            <button
              disabled={
                loading || listening
              }
              onClick={startListening}
            >
              {listening
                ? "🎙️"
                : "🎤"}
            </button>

            {/* Send Button */}
            <button
              disabled={loading}
              onClick={() =>
                sendMessage()
              }
            >
              {loading
                ? "..."
                : "Send"}
            </button>

          </div>
        </div>
      )}
    </>
  );
};

export default AIChat;