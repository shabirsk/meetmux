import React, { useEffect, useState, useCallback } from "react";
import { Avatar, Button, EmptyState, PageHeader, Skeleton, LoadingSpinner } from "../components";
import { connectionService, notificationService } from "../services/api";
import { soundEffects } from "../utils/sounds";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(new Set());

  const load = useCallback(async () => {
    try {
      const data = await notificationService.getNotifications();
      setItems(data.notifications || []);
      setUnread(data.unreadCount || 0);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    
    // Real-time polling every 3 seconds
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, [load]);

  const markRead = async () => {
    try {
      await notificationService.markRead();
      setUnread(0);
      setItems((current) => current.map((item) => ({ ...item, read: true })));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to mark as read");
    }
  };

  const accept = async (userId) => {
    if (processing.has(userId)) return;
    
    // Debug logging
    console.log('🔍 DEBUG: Accept function called');
    console.log('🔍 DEBUG: userId =', userId);
    console.log('🔍 DEBUG: typeof userId =', typeof userId);
    
    // Play click sound
    soundEffects.playClick();
    
    setProcessing((current) => new Set(current).add(userId));
    try {
      console.log('🔍 DEBUG: Calling connectionService.acceptConnection...');
      const result = await connectionService.acceptConnection(userId);
      console.log('🔍 DEBUG: Accept result =', result);
      
      // Play success sound
      soundEffects.playSuccess();
      
      // Add exit animation to the notification
      const notificationElement = document.querySelector(`[data-user-id="${userId}"]`);
      if (notificationElement) {
        notificationElement.classList.add('notification-exit');
      }
      
      // Optimistic update - remove the notification immediately with delay for animation
      setTimeout(() => {
        setItems((current) => current.filter((item) => item.actor?._id !== userId));
        setUnread((current) => Math.max(0, current - 1));
      }, 300);
      
      // Then refresh to ensure consistency
      setTimeout(load, 800);
    } catch (err) {
      console.log('🔍 DEBUG: Accept error =', err);
      console.log('🔍 DEBUG: Error response =', err.response?.data);
      
      // Play error sound
      soundEffects.playError();
      setError(err.response?.data?.message || "Failed to accept connection");
      // Reload on error to show correct state
      load();
    } finally {
      setTimeout(() => {
        setProcessing((current) => {
          const next = new Set(current);
          next.delete(userId);
          return next;
        });
      }, 300);
    }
  };

  const reject = async (userId) => {
    if (processing.has(userId)) return;
    
    // Play click sound
    soundEffects.playClick();
    
    setProcessing((current) => new Set(current).add(userId));
    try {
      await connectionService.rejectConnection(userId);
      
      // Play success sound (same as accept - it's a successful action)
      soundEffects.playSuccess();
      
      // Add exit animation to the notification
      const notificationElement = document.querySelector(`[data-user-id="${userId}"]`);
      if (notificationElement) {
        notificationElement.classList.add('notification-exit');
      }
      
      // Optimistic update - remove the notification immediately with delay for animation
      setTimeout(() => {
        setItems((current) => current.filter((item) => item.actor?._id !== userId));
        setUnread((current) => Math.max(0, current - 1));
      }, 300);
      
      // Then refresh to ensure consistency
      setTimeout(load, 800);
    } catch (err) {
      // Play error sound
      soundEffects.playError();
      setError(err.response?.data?.message || "Failed to reject connection");
      // Reload on error to show correct state
      load();
    } finally {
      setTimeout(() => {
        setProcessing((current) => {
          const next = new Set(current);
          next.delete(userId);
          return next;
        });
      }, 300);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Notifications"
        title={`${unread} unread updates`}
        actions={<Button variant="secondary" onClick={markRead}>Mark all read</Button>}
      />
      {error && (
        <div className="mb-5 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}
      {loading ? <Skeleton className="h-80" /> : items.length ? (
        <div className="space-y-3">
          {items.map((item) => (
            <article 
              key={item._id} 
              data-user-id={item.actor?._id}
              className={`rounded-lg border p-4 transition-all duration-300 hover-lift scale-in notification-enter ripple ${
                item.read 
                  ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" 
                  : "border-indigo-200 bg-indigo-50 dark:border-indigo-900 dark:bg-indigo-950"
              }`}
            >
              <div className="flex items-center gap-3">
                <Avatar name={item.actor?.name || "M"} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-700 dark:text-slate-200">
                    <b>{item.actor?.name || "Someone"}</b> {item.message}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {item.type === "connection_request" && item.actor?._id && (
                <div className="mt-3 flex gap-2 pl-12">
                  <Button 
                    onClick={() => {
                      console.log('🔍 DEBUG: Button clicked');
                      console.log('🔍 DEBUG: item.actor =', item.actor);
                      console.log('🔍 DEBUG: item.actor._id =', item.actor._id);
                      accept(item.actor._id);
                    }}
                    disabled={processing.has(item.actor._id)}
                    className="min-w-[80px] ripple bounce-in"
                  >
                    {processing.has(item.actor._id) ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Accepting...
                      </>
                    ) : (
                      "Accept"
                    )}
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => reject(item.actor._id)}
                    disabled={processing.has(item.actor._id)}
                    className="min-w-[80px] ripple bounce-in"
                  >
                    {processing.has(item.actor._id) ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Rejecting...
                      </>
                    ) : (
                      "Reject"
                    )}
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState 
          title="No notifications" 
          body="Connection requests, likes, comments, and job activity will appear here." 
        />
      )}
    </div>
  );
}
