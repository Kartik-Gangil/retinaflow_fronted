import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

// One shared socket to the patient service. The backend emits
// 'dataChanged' { resource: 'appointments' | 'patients', ... } whenever a list changes.
const socketURL = import.meta.env.VITE_socketURL || "http://localhost:8001/";
let socket = null;
let users = 0;

function getSocket() {
  if (!socket) {
    socket = io(socketURL, {
      withCredentials: true,
      transports: ["websocket"],
      secure: socketURL.startsWith("https"),
      auth: { token: localStorage.getItem("token") || "" },
    });
    socket.on("connect_error", (err) => {
      console.error("Socket Error:", err.message);
      if (/unauthorized|invalid or expired token/i.test(err?.message || "")) {
        ["token", "doctorId", "designation", "branch", "hospitalId", "hospitalName", "permissions"].forEach((k) => localStorage.removeItem(k));
        if (window.location.pathname !== "/") {
          window.location.assign("/");
        }
      }
    });
  }
  users += 1;
  return socket;
}

function releaseSocket() {
  users -= 1;
  if (users <= 0 && socket) {
    socket.disconnect();
    socket = null;
    users = 0;
  }
}

/**
 * Keep a list current without a manual refresh.
 * Calls reload() when the backend reports a change to one of `resources`,
 * when the socket reconnects, and when the tab regains focus (covers lists,
 * like staff, whose service does not push changes).
 */
export default function useLiveData(resources, reload, { socket: useSocket = true } = {}) {
  const reloadRef = useRef(reload);
  reloadRef.current = reload;
  const key = [].concat(resources).join(",");

  useEffect(() => {
    const wanted = key.split(",");
    let timer = null;
    // several changes in a burst -> one reload
    const trigger = () => {
      clearTimeout(timer);
      timer = setTimeout(() => reloadRef.current?.(), 250);
    };

    const onFocus = () => trigger();
    const onVisible = () => { if (document.visibilityState === "visible") trigger(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);

    let s = null;
    const onChange = (data) => { if (!data?.resource || wanted.includes(data.resource)) trigger(); };
    const onReconnect = () => trigger();
    if (useSocket) {
      s = getSocket();
      s.on("dataChanged", onChange);
      s.io.on("reconnect", onReconnect);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      if (s) {
        s.off("dataChanged", onChange);
        s.io.off("reconnect", onReconnect);
        releaseSocket();
      }
    };
  }, [key, useSocket]);
}
