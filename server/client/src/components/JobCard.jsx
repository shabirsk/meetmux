import React from "react";
import { Button, Tag } from "./index";

export default function JobCard({ job, currentUserId, role, onApply }) {
  const applied = job.applicants?.some((item) => (item.user?._id || item.user)?.toString() === currentUserId);
  const score = Number(job.matchScore || 0);
  const canApply = score >= 60;
  const instantApply = score >= 80;
  
  // Check connection status with recruiter
  const connectionStatus = job.connectionStatus || "none";
  const isConnected = connectionStatus === "accepted";
  const isPending = connectionStatus === "pending";
  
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
    <article className="card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{job.title}</h3>
          <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>{job.company}</p>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{job.location} • {job.type}</p>
        </div>
        <div className="flex flex-col items-end gap-3">
          {score > 0 && (
            <div className="mt-3 text-xs space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <p>📄 This opportunity is based on your resume</p>
              {score < 60 && (
                <p className="font-semibold" style={{ color: 'var(--warning, #f59e0b)' }}>💡 Increase your skills to unlock more matches</p>
              )}
            </div>
          )}
          {score > 0 && (
            <>
              <div className={`badge ${getMatchColor(score)}`}>
                🔥 {score}% Match
              </div>
              <span className={`badge ${getMatchColor(score)}`}>
                {getMatchLabel(score)}
              </span>
            </>
          )}
          <span className="badge badge-accent">
            {job.applicants?.length || 0} applicants
          </span>
        </div>
      </div>
      <p className="mt-4 line-clamp-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{job.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills?.map((skill) => <Tag key={skill}>{skill}</Tag>)}
      </div>
      <div className="mt-6 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Posted by {job.recruiter?.name || "Recruiter"}</p>
            {isConnected && (
              <p className="text-xs text-green-600 font-medium">✓ Connected • Chat enabled</p>
            )}
            {isPending && (
              <p className="text-xs text-yellow-600 font-medium">⏳ Connection pending</p>
            )}
          </div>
          {role === "student" && (
            <div className="relative">
              <Button 
                disabled={applied || !canApply} 
                onClick={() => onApply(job._id)}
                title={!canApply ? (score > 0 ? "Match score must be at least 60%" : "Upload resume to apply") : ""}
                className={instantApply ? "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg" : ""}
              >
                {applied ? "✓ Applied" : instantApply ? "⚡ Instant Apply" : "Apply Now"}
              </Button>
              {!canApply && (
                <div className="absolute -top-10 left-0 right-0 bg-[#334155] text-[#f8fafc] text-xs rounded-lg px-3 py-2 text-center shadow-lg">
                  Minimum 60% match required
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Apply flow information */}
        {role === "student" && canApply && (
          <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
            {instantApply ? (
              <p>⚡ <strong>Instant Apply:</strong> Auto-connect with recruiter and enable chat immediately!</p>
            ) : (
              <p>📋 <strong>Apply:</strong> Submit application and connection request to recruiter</p>
            )}
            {applied && (
              <p className="mt-1 text-green-600">✓ Application submitted • {isConnected ? "Chat enabled" : "Waiting for connection"}</p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
