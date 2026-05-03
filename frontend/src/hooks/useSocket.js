import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";

let socket;

export const useSocket = () => {
  const { user } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (user) {
      socket = io("http://localhost:8000");
      socketRef.current = socket;

      // Tell server this user is online
      socket.emit("user_online", user._id);

      return () => {
        socket.disconnect();
      };
    }
  }, [user]);

  return socketRef.current;
};

export { socket };
