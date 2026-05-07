import React from "react";
import { Avatar, Button } from "./index";
import { MapPin, Users, Briefcase, GraduationCap } from "lucide-react";

export default function MatchCard({
  user,
  onLike,
  onPass,
  onConnect,
  onAccept,
  onReject,
  active = false,
  liked = false,
  busy = false,
  showActions = true
}) {
  const score =
    typeof user.matchScore === "number"
      ? user.matchScore
      : typeof user.matchScore?.score === "number"
        ? user.matchScore.score
        : 0;
  const best = score >= 80;
  const high = score >= 60;
  const status = user.connectionStatus || "none";
  const isIncoming = status === "pending" && user.connectionDirection === "incoming";

  // Remove match score restrictions - Connect button works for everyone
  const canConnect = true;
  const canApply = true;

  const connectionLabel = status === "accepted"
    ? "Connected"
    : isIncoming
      ? "Accept"
      : status === "pending"
        ? "Requested"
        : "Connect";

  const getMatchLabel = (score) => {
    if (score >= 80) return "Best Match";
    if (score >= 60) return "Good Match";
    return "Low Match";
  };

  const getMatchColor = (score) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 60) return "text-blue-600 bg-blue-50 border-blue-200";
    return "text-gray-600 bg-gray-50 border-gray-200";
  };

  return (
    <article className={`group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 ${
      best ? "ring-2 ring-green-500/20 border-green-200 dark:border-green-800" : "border-gray-200 dark:border-gray-700"
    } ${active ? "scale-[1.02] ring-2 ring-blue-500/20" : ""} border`}>
      {/* Gradient overlay for best matches */}
      {best && (
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/5 pointer-events-none" />
      )}
      
      <div className="relative p-6">
        {/* Header with Avatar and Match Score */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar name={user.name} size="lg" />
              {best && (
                <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg">
                  <span className="text-xs">✨</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${
              best 
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800" 
                : score >= 60 
                ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
            }`}>
              {score}% Match
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              best 
                ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                : score >= 60
                ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                : "bg-gray-50 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400"
            }`}>
              {getMatchLabel(score)}
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{user.name}</h3>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{user.headline || "Professional"}</p>
          
          {/* Meta Information */}
          <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
            {user.company && (
              <div className="flex items-center gap-1">
                <Briefcase className="h-3 w-3" />
                <span>{user.company}</span>
              </div>
            )}
            {user.role && (
              <div className="flex items-center gap-1">
                <GraduationCap className="h-3 w-3" />
                <span>{user.role}</span>
              </div>
            )}
            {typeof user.distanceKm === "number" && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>{user.distanceKm.toFixed(1)} km away</span>
              </div>
            )}
            {(user.connectionLevel || user.mutualConnections) && (
              <div className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                <span>
                  {user.connectionLevel || "Suggested"}
                  {user.mutualConnections && ` • ${user.mutualConnections} mutual`}
                </span>
              </div>
            )}
          </div>
        </div>
        
        {/* Skills Preview */}
        {user.skills && user.skills.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Top Skills</p>
            <div className="flex flex-wrap gap-1">
              {user.skills.slice(0, 3).map((skill, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300 rounded-lg">
                  {skill}
                </span>
              ))}
              {user.skills.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-500 dark:text-gray-400 rounded-lg">
                  +{user.skills.length - 3}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Interests Section */}
        {user.interests && user.interests.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Interests</p>
            <div className="flex flex-wrap gap-1">
              {user.interests.slice(0, 5).map((interest, index) => (
                <span key={index} className="px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-xs font-medium text-blue-700 dark:text-blue-300 rounded-lg border border-blue-200 dark:border-blue-800">
                  {interest}
                </span>
              ))}
              {user.interests.length > 5 && (
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-500 dark:text-gray-400 rounded-lg">
                  +{user.interests.length - 5}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Resume-based feedback */}
        {score > 0 && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              📄 This match is based on your resume and profile compatibility
            </p>
          </div>
        )}
      </div>

      {/* Single Action Section - All buttons consolidated */}
      {showActions && (
        <div className="px-6 pb-6 border-t border-gray-100 dark:border-gray-700">
        <div className="flex flex-col gap-3 pt-4">
          {/* Primary Action Buttons */}
          <div className="flex gap-3">
            <Button
              type="button"
              disabled={liked}
              className={`flex-1 transition-all duration-200 ${
                liked 
                  ? "bg-green-500 hover:bg-green-600 text-white" 
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300"
              }`}
              onClick={() => onLike?.(user._id)}
            >
              {liked ? "✓ Interested" : "Interested"}
            </Button>
            
            <Button
              type="button"
              variant={status === "accepted" ? "secondary" : "primary"}
              disabled={busy || status === "accepted"}
              onClick={() => isIncoming ? onAccept?.(user._id) : onConnect?.(user._id)}
              className={`flex-1 font-medium transition-all duration-200 ${
                status === "accepted" 
                  ? "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                  : isIncoming
                  ? "bg-green-500 hover:bg-green-600 text-white shadow-lg hover:shadow-xl"
                  : "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl"
              }`}
            >
              {busy ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </span>
              ) : (
                connectionLabel
              )}
            </Button>
          </div>
          
          {/* Secondary Action (Reject/Decline) */}
          {isIncoming && (
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => onReject?.(user._id)}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 transition-all duration-200"
            >
              Decline Request
            </Button>
          )}
        </div>
        </div>
      )}
    </article>
  );
}
