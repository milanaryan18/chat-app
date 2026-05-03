import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("chatToken") || null);
  const [loading, setLoading] = useState(true);

  // Set axios default header
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get("http://localhost:8000/api/users/profile");
      setUser(data);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await axios.post("http://localhost:8000/api/auth/login", {
      email,
      password,
    });
    localStorage.setItem("chatToken", data.token);
    setToken(data.token);
    setUser(data.user);
    axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
  };

  const register = async (username, email, password) => {
    const { data } = await axios.post("http://localhost:8000/api/auth/register", {
      username,
      email,
      password,
    });
    localStorage.setItem("chatToken", data.token);
    setToken(data.token);
    setUser(data.user);
    axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
  };

  const logout = () => {
    localStorage.removeItem("chatToken");
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common["Authorization"];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
