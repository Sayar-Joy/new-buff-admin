"use client";

import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  deleteDoc,
  Timestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, User } from "firebase/auth";
import { Bell, Copy, Save, Trash2, Send, LogOut } from "lucide-react";

type Notification = {
  id: string;
  title: string;
  body: string;
  createdAt: any;
};

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [viberLink, setViberLink] = useState("");
  const [telegramLink, setTelegramLink] = useState("");
  const [savingLinks, setSavingLinks] = useState(false);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [newNotifTitle, setNewNotifTitle] = useState("");
  const [newNotifBody, setNewNotifBody] = useState("");
  const [sendingNotif, setSendingNotif] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
      if (currentUser) {
        fetchLinks();
        fetchNotifications();
      }
    });
    return () => unsub();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
    } catch (error) {
      alert("Invalid email or password");
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const requirePassword = async () => {
    if (!user || !user.email) return false;
    const pwd = window.prompt("Enter admin password to confirm changes:");
    if (!pwd) return false;
    try {
      await signInWithEmailAndPassword(auth, user.email, pwd);
      return true;
    } catch (e) {
      alert("Incorrect password!");
      return false;
    }
  };

  const fetchLinks = async () => {
    try {
      const docRef = doc(db, "settings", "support");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setViberLink(docSnap.data().viber || "");
        setTelegramLink(docSnap.data().telegram || "");
      }
    } catch (e) {
      console.error("Error fetching links:", e);
    }
  };

  const saveLinks = async () => {
    const isVerified = await requirePassword();
    if (!isVerified) return;

    setSavingLinks(true);
    try {
      await setDoc(
        doc(db, "settings", "support"),
        { viber: viberLink, telegram: telegramLink },
        { merge: true },
      );
      alert("Support links updated successfully!");
    } catch (e) {
      console.error("Failed to save links:", e);
      alert("Error saving links.");
    } finally {
      setSavingLinks(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const q = query(
        collection(db, "global_notifications"),
        orderBy("createdAt", "desc"),
      );
      const querySnapshot = await getDocs(q);
      const data: Notification[] = [];
      querySnapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() } as Notification);
      });
      setNotifications(data);
    } catch (e) {
      console.error("Error fetching notifications", e);
    }
  };

  const sendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotifTitle || !newNotifBody) return;
    
    const isVerified = await requirePassword();
    if (!isVerified) return;

    setSendingNotif(true);
    try {
      await addDoc(collection(db, "global_notifications"), {
        title: newNotifTitle,
        body: newNotifBody,
        createdAt: Timestamp.now(),
      });
      setNewNotifTitle("");
      setNewNotifBody("");
      fetchNotifications();
      alert("Notification Sent!");
    } catch (e) {
      console.error("Error sending notification:", e);
      alert("Error sending notification.");
    } finally {
      setSendingNotif(false);
    }
  };

  const deleteNotification = async (id: string) => {
    if (!confirm("Are you sure you want to delete this?")) return;
    
    const isVerified = await requirePassword();
    if (!isVerified) return;

    try {
      await deleteDoc(doc(db, "global_notifications", id));
      fetchNotifications();
    } catch (e) {
      console.error("Error deleting notification:", e);
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-100">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-100 font-sans p-6 md:p-12">
        <form onSubmit={handleLogin} className="bg-slate-800 rounded-2xl border border-slate-700 p-8 shadow-xl max-w-sm w-full">
          <h2 className="text-2xl font-bold text-white mb-6 text-center text-yellow-500">
            Admin Login
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-yellow-600 hover:bg-yellow-500 text-white font-bold rounded-xl shadow-lg transition-all mt-6"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="border-b border-yellow-600/30 pb-6 mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white flex items-center">
              <span className="text-yellow-500 mr-3">Buffalo Gaming</span> Admin
              Panel
            </h1>
            <p className="text-slate-400 mt-2">
              Manage your app links and notifications natively.
            </p>
          </div>
          <button onClick={handleLogout} className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </header>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Section: Support Links */}
          <section className="bg-slate-800 rounded-2xl border border-slate-700 p-6 shadow-xl relative overflow-hidden">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl">
                <Copy size={24} />
              </div>
              <h2 className="text-2xl font-bold text-white">
                Social Support Links
              </h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Viber (Phone Number or Bot URI)
                </label>
                <input
                  type="text"
                  value={viberLink}
                  onChange={(e) => setViberLink(e.target.value)}
                  placeholder="+959123456789 or buffalogamingbot"
                  className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-100 placeholder-slate-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Telegram (Username or Number)
                </label>
                <input
                  type="text"
                  value={telegramLink}
                  onChange={(e) => setTelegramLink(e.target.value)}
                  placeholder="@buffalogaming"
                  className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-100 placeholder-slate-600"
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={saveLinks}
                  disabled={savingLinks}
                  className="w-full flex justify-center items-center py-3.5 px-4 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-yellow-600/20 transition-all cursor-pointer"
                >
                  <Save size={20} className="mr-2" />
                  {savingLinks ? "Saving changes..." : "Save Links"}
                </button>
              </div>
            </div>
          </section>

          {/* Section: Notifications Form */}
          <section className="bg-slate-800 rounded-2xl border border-slate-700 p-6 shadow-xl relative overflow-hidden">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-fuchsia-500/20 text-fuchsia-400 rounded-xl">
                <Send size={24} />
              </div>
              <h2 className="text-2xl font-bold text-white">
                Send New Push Alert
              </h2>
            </div>

            <form onSubmit={sendNotification} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={newNotifTitle}
                  onChange={(e) => setNewNotifTitle(e.target.value)}
                  placeholder="e.g. Welcome to Buffalo Gaming!"
                  className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all text-slate-100 placeholder-slate-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Body Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={newNotifBody}
                  onChange={(e) => setNewNotifBody(e.target.value)}
                  placeholder="Type your alert message here..."
                  className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all text-slate-100 placeholder-slate-600"
                />
              </div>
              <button
                type="submit"
                disabled={sendingNotif}
                className="w-full flex justify-center items-center py-3.5 px-4 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-600/20 transition-all cursor-pointer"
              >
                <Bell size={20} className="mr-2" />
                {sendingNotif ? "Broadcasting..." : "Broadcast Notification"}
              </button>
            </form>
          </section>

          {/* Section: Recent Notifications List */}
          <section className="bg-slate-800 rounded-2xl border border-slate-700 p-6 shadow-xl md:col-span-2">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <span className="bg-yellow-500/20 text-yellow-400 p-2 rounded-lg mr-3">
                <Bell size={20} />
              </span>
              Notification History
            </h2>

            {notifications.length === 0 ? (
              <div className="text-center py-10 bg-slate-900/50 rounded-xl border border-slate-700/50">
                <p className="text-slate-400">No past notifications found.</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="bg-slate-900 border border-slate-700 rounded-xl p-5 hover:border-yellow-600/50 transition-colors group relative"
                  >
                    <button
                      onClick={() => deleteNotification(notif.id)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-red-400 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 size={18} />
                    </button>
                    <h3 className="text-lg font-semibold text-yellow-400 pr-6">
                      {notif.title}
                    </h3>
                    <p className="text-slate-300 text-sm mt-2">{notif.body}</p>
                    <p className="text-xs text-slate-500 mt-4">
                      {notif.createdAt?.toDate().toLocaleString() || "Just now"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
