import React, { useEffect, useMemo, useState } from "react";
import MatchCard from "../components/MatchCard";
import { EmptyState, PageHeader, Skeleton } from "../components";
import { connectionService, swipeService, userService } from "../services/api";

const getScoreValue = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value && typeof value === "object" && typeof value.score === "number") return value.score;
  return 0;
};

export default function Nearby() {
  const [users, setUsers] = useState([]);
  const [bestMatch, setBestMatch] = useState(null);
  const [dismissed, setDismissed] = useState(new Set());
  const [liked, setLiked] = useState(new Set());
  const [swipeDirection, setSwipeDirection] = useState("");
  const [busyUserId, setBusyUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshMatches = async () => {
    const [dataResult, suggestedResult] = await Promise.allSettled([
      userService.getNearbyUsers(),
      userService.getSuggestedUsers()
    ]);

    const nearbyUsers = dataResult.status === "fulfilled" && Array.isArray(dataResult.value)
      ? dataResult.value
      : [];
    const suggested = suggestedResult.status === "fulfilled" ? suggestedResult.value : null;

    setBestMatch(suggested?.bestMatch || null);
    setUsers(
      [...nearbyUsers].sort(
        (a, b) => getScoreValue(b.matchScore) - getScoreValue(a.matchScore)
      )
    );

    if (dataResult.status === "rejected" && suggestedResult.status === "rejected") {
      const message =
        dataResult.reason?.response?.data?.message ||
        suggestedResult.reason?.response?.data?.message ||
        "Could not load nearby matches.";
      throw new Error(message);
    }
  };

  useEffect(() => {
    const loadMatches = async () => {
      try {
        setError("");
        await refreshMatches();
      } catch (err) {
        setError(err.message || "Could not load nearby matches.");
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  const visibleUsers = useMemo(
    () => users.filter((user) => !dismissed.has(user._id)),
    [users, dismissed]
  );
  const topCard = visibleUsers[0];

  const handleSwipe = async (id, direction) => {
    setSwipeDirection(direction);
    if (direction === "right") setLiked((current) => new Set(current).add(id));
    try {
      await swipeService.swipe(id, direction);
    } catch (err) {
      // keep UI responsive even if swipe save fails
    }
    setTimeout(() => {
      setDismissed((current) => new Set(current).add(id));
      setSwipeDirection("");
    }, 220);
  };

  const updateConnectionStatus = (id, status, direction) => {
    setUsers((current) =>
      current.map((user) =>
        user._id === id
          ? { ...user, connectionStatus: status, connectionDirection: direction }
          : user
      )
    );
  };

  const handleConnect = async (id) => {
    setBusyUserId(id);
    updateConnectionStatus(id, "pending", "outgoing");
    try {
      await connectionService.sendConnection(id);
    } catch (err) {
      await refreshMatches();
    } finally {
      setBusyUserId("");
    }
  };

  const handleAccept = async (id) => {
    setBusyUserId(id);
    updateConnectionStatus(id, "accepted", "incoming");
    try {
      await connectionService.acceptConnection(id);
    } catch (err) {
      await refreshMatches();
    } finally {
      setBusyUserId("");
    }
  };

  const handleReject = async (id) => {
    setBusyUserId(id);
    updateConnectionStatus(id, "none", "");
    try {
      await connectionService.rejectConnection(id);
    } catch (err) {
      await refreshMatches();
    } finally {
      setBusyUserId("");
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Smart matching" title="Nearby people with shared interests" />
      {error && <div className="mb-5 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      ) : users.length ? (
        <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
          <section>
            <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-slate-500">Swipe stack</h2>
            <div className="relative h-[460px]">
              {visibleUsers.slice(0, 3).reverse().map((user, index) => {
                const isTop = user._id === topCard?._id;
                return (
                  <div
                    key={user._id}
                    className={`absolute inset-0 transition duration-300 ${
                      isTop && swipeDirection === "right" ? "translate-x-24 rotate-6 opacity-0" : ""
                    } ${isTop && swipeDirection === "left" ? "-translate-x-24 -rotate-6 opacity-0" : ""}`}
                    style={{ transform: isTop ? undefined : `translateY(${(2 - index) * 14}px) scale(${1 - (2 - index) * 0.04})` }}
                  >
                    <MatchCard
                      user={user}
                      active={isTop}
                      liked={liked.has(user._id)}
                      busy={busyUserId === user._id}
                      showActions={isTop}
                      onPass={() => handleSwipe(user._id, "left")}
                      onLike={() => handleSwipe(user._id, "right")}
                      onConnect={handleConnect}
                      onAccept={handleAccept}
                      onReject={handleReject}
                    />
                  </div>
                );
              })}
              {!visibleUsers.length && (
                <EmptyState title="Stack cleared" body="You reviewed every nearby match. Liked profiles stay counted below." />
              )}
            </div>
          </section>

          <section>
            {bestMatch && (
              <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950">
                <p className="text-xs font-black uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Best Match</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {bestMatch.name} • {getScoreValue(bestMatch.matchScore)}%
                </p>
              </div>
            )}
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wide text-slate-500">All matches</h2>
              <span className="text-sm font-bold text-emerald-600">{liked.size} interested</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {users.map((user) => (
                <MatchCard
                  key={user._id}
                  user={user}
                  liked={liked.has(user._id)}
                  busy={busyUserId === user._id}
                  onPass={(id) => setDismissed((current) => new Set(current).add(id))}
                  onLike={(id) => setLiked((current) => new Set(current).add(id))}
                  onConnect={handleConnect}
                  onAccept={handleAccept}
                  onReject={handleReject}
                />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <EmptyState title="No nearby users yet" body="Matches appear when other registered users are near your saved location." />
      )}
    </div>
  );
}
