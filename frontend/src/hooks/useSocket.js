import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { API } from "../context/AuthContext";

let socket = null;

export const useSocket = () => {
  const initialized = useRef(false);

  if (!socket) {
    socket = io(API, { transports: ["websocket"] });
  }

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
    }
    return () => {};
  }, []);

  return socket;
};
