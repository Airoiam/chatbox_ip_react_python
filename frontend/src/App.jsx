import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [ipInfo, setIpInfo] = useState(null);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsLoading(true);

    setTimeout(() => {
      const newMessage = {
        id: Date.now(),
        text: inputText,
        time: new Date().toLocaleTimeString("en-IR"),
        sender: "user",
      };

      setMessages([...messages, newMessage]);
      setInputText("");
      setIsLoading(false);
    }, 300);
  };

  const fetchIpInfo = async () => {
    try {
      setApiLoading(true);
      setApiError(null);

      const response = await fetch("http://localhost:8000/api/ip");

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setIpInfo(data);
    } catch (error) {
      setApiError(`Error receiving information: ${error.message}`);
      setIpInfo({
        success: false,
        ip: "example: 192.168.1.1",
        location: "Iran",
        code: "IR",
        message: "Test data (server not active)",
        timestamp: new Date().toLocaleString("en-IR"),
        source: "fallback",
      });
    } finally {
      setApiLoading(false);
    }
  };

  const testApi = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/test");
      const data = await response.json();
      alert(`API Test: ${data.message}`);
    } catch (error) {
      alert("API is not available ✗");
    }
  };

  useEffect(() => {
    fetchIpInfo();
  }, []);

  const deleteMessage = (id) => {
    setMessages(messages.filter((msg) => msg.id !== id));
  };

  return (
    <div className="app-wrapper">
      <div className="chat-app">
        <div className="header">
          <h1>💬Chatbox </h1>
          <button onClick={testApi} className="api-test-btn">
            API Test
          </button>
        </div>

        <div className="messages-box">
          {messages.length === 0 ? (
            <div className="empty-msg">
              <p>There is no message to display</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="message-bubble user">
                <p>{msg.text}</p>
                <small>{msg.time}</small>
                <button
                  onClick={() => deleteMessage(msg.id)}
                  className="delete-btn"
                >
                  ❌
                </button>
              </div>
            ))
          )}
        </div>

        <form onSubmit={sendMessage} className="chat-form">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Write a message"
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? "⏳" : "➤"}
          </button>
        </form>

        <div className="api-box">
          <h3>IP information</h3>

          {apiLoading ? (
            <div className="loading-box">
              <div className="spinner"></div>
              <p>Receiving information</p>
            </div>
          ) : apiError ? (
            <div className="error-box">
              <p>⚠️ {apiError}</p>
              <button onClick={fetchIpInfo} className="retry-btn">
                🔄 Try Again
              </button>
            </div>
          ) : (
            ipInfo && (
              <div className="info-card">
                <div className="info-row">
                  <span>IP Address:</span>
                  <strong className="ip-value">{ipInfo.ip}</strong>
                </div>

                <div className="info-row">
                  <span>Location:</span>
                  <span className="country">{ipInfo.location}</span>
                </div>

                <div className="info-row">
                  <span>Country Code:</span>
                  <p className="code">{ipInfo.code}</p>
                </div>

                <div className="info-row">
                  <span>Time:</span>
                  <small>{ipInfo.timestamp}</small>
                </div>

                <div className="status-row">
                  <span
                    className={`status ${ipInfo.success ? "success" : "error"}`}
                  >
                    {ipInfo.success ? "✅ Success" : "⚠️ Test"}
                  </span>
                  <small>
                    Source:{" "}
                    {ipInfo.source === "external_api"
                      ? "External API"
                      : "Client"}
                  </small>
                </div>

                <div className="endpoint-info">
                  <small>Endpoint: GET /api/ip</small>
                  <small>Server: Python FastAPI</small>
                </div>
              </div>
            )
          )}
        </div>

        <div className="footer">
          <div className="stats">
            <span>Message : {messages.length} / </span>
            <span>Status : {apiLoading ? "Loading" : "Ready"}</span>
          </div>
          <button onClick={fetchIpInfo} className="refresh-btn">
            Update information
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
