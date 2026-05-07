import React, { useEffect, useState } from "react";
import { Avatar, Button, PageHeader, Skeleton, Tag } from "../components";
import { authService, uploadService } from "../services/api";
import { useAuth } from "../context/AuthContext";

const fieldClass = "input-field";
const inputStyle = {
  backgroundColor: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  borderColor: 'var(--border-color)'
};
const split = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);

export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!user);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [uploadProgress, setUploadProgress] = useState({});

  const syncForm = (data) => {
    setForm({
      name: data?.name || "",
      role: data?.role || "student",
      headline: data?.headline || "",
      about: data?.about || "",
      company: data?.company || "",
      profilePhoto: data?.profilePhoto || "",
      coverBanner: data?.coverBanner || "",
      resumeUrl: data?.resumeUrl || "",
      skills: data?.skills?.join(", ") || "",
      interests: data?.interests?.join(", ") || "",
      experience: data?.experience?.map((item) => `${item.title || ""} @ ${item.company || ""}`).join("\n") || "",
      education: data?.education?.map((item) => `${item.degree || ""} - ${item.school || ""}`).join("\n") || "",
      projects: data?.projects?.map((item) => `${item.name || ""}: ${item.description || ""}`).join("\n") || "",
      lat: data?.location?.lat ?? "",
      lng: data?.location?.lng ?? ""
    });
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await authService.me();
        setProfile(data);
        syncForm(data);
        setUser(data);
        localStorage.setItem("meetmux_user", JSON.stringify(data));
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [setUser]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name?.trim(),
        role: form.role,
        headline: form.headline?.trim(),
        about: form.about?.trim(),
        company: form.company?.trim(),
        profilePhoto: form.profilePhoto?.trim(),
        coverBanner: form.coverBanner?.trim(),
        resumeUrl: form.resumeUrl?.trim(),
        skills: split(form.skills),
        interests: split(form.interests),
        experience: form.experience?.split("\n").map((line) => {
          const [title, ...companyParts] = line.split("@");
          return {
            title: title?.trim() || "",
            company: companyParts.join("@").trim() || ""
          };
        }).filter((item) => item.title),
        education: form.education?.split("\n").map((line) => {
          const [degree, ...schoolParts] = line.split("@");
          return {
            degree: degree?.trim() || "",
            school: schoolParts.join("@").trim() || ""
          };
        }).filter((item) => item.degree),
        projects: form.projects?.split("\n").map((line) => {
          const [name, ...descParts] = line.split(":");
          return {
            name: name?.trim() || "",
            description: descParts.join(":").trim() || ""
          };
        }).filter((item) => item.name),
        location: {
          lat: parseFloat(form.lat) || undefined,
          lng: parseFloat(form.lng) || undefined
        }
      };
      const updatedUser = await authService.updateMe(payload);
      setProfile(updatedUser);
      setUser(updatedUser);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleProfilePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    setError("");
    setUploadSuccess("");
    setUploadProgress({ ...uploadProgress, profilePhoto: "Uploading..." });
    
    // Create a simple file reader to preview and handle upload
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = await uploadService.uploadProfilePhoto(file);
        
        if (result.success) {
          // Update profile state immediately
          const updatedProfile = { ...profile, profilePhoto: result.profilePhoto };
          setProfile(updatedProfile);
          setUser(updatedProfile);
          setForm({ ...form, profilePhoto: result.profilePhoto });
          setUploadProgress({ ...uploadProgress, profilePhoto: "Completed!" });
          setUploadSuccess("✅ Profile photo uploaded successfully!");
          console.log("✅ Profile photo uploaded successfully");
          
          // Clear success message after 3 seconds
          setTimeout(() => setUploadSuccess(""), 3000);
        } else {
          throw new Error(result.message || "Upload failed");
        }
      } catch (err) {
        console.error("Profile photo upload error:", err);
        setError(err.message || "Failed to upload profile photo");
        setUploadProgress({ ...uploadProgress, profilePhoto: "Failed!" });
      } finally {
        setUploading(false);
      }
    };
    
    reader.readAsDataURL(file);
  };

  const handleCoverBannerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    setError("");
    setUploadSuccess("");
    setUploadProgress({ ...uploadProgress, coverBanner: "Uploading..." });
    
    // Create a simple file reader to preview and handle upload
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = await uploadService.uploadCoverBanner(file);
        
        if (result.success) {
          // Update profile state immediately
          const updatedProfile = { ...profile, coverBanner: result.coverBanner };
          setProfile(updatedProfile);
          setUser(updatedProfile);
          setForm({ ...form, coverBanner: result.coverBanner });
          setUploadProgress({ ...uploadProgress, coverBanner: "Completed!" });
          setUploadSuccess("✅ Cover banner uploaded successfully!");
          console.log("✅ Cover banner uploaded successfully");
          
          // Clear success message after 3 seconds
          setTimeout(() => setUploadSuccess(""), 3000);
        } else {
          throw new Error(result.message || "Upload failed");
        }
      } catch (err) {
        console.error("Banner upload error:", err);
        setError(err.message || "Failed to upload cover banner");
        setUploadProgress({ ...uploadProgress, coverBanner: "Failed!" });
      } finally {
        setUploading(false);
      }
    };
    
    reader.readAsDataURL(file);
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    setError("");
    setUploadSuccess("");
    setUploadProgress({ ...uploadProgress, resume: "Uploading..." });
    
    // Create a simple file reader to preview and handle upload
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = await uploadService.uploadResume(file);
        
        if (result.success) {
          // Update profile state immediately
          const updatedProfile = { ...profile, resumeUrl: result.resumeUrl, skills: result.extracted.skills };
          setProfile(updatedProfile);
          setUser(updatedProfile);
          setForm({ ...form, resumeUrl: result.resumeUrl });
          setUploadProgress({ ...uploadProgress, resume: "Completed!" });
          setUploadSuccess("✅ Resume uploaded and analyzed successfully!");
          console.log("✅ Resume uploaded successfully");
          
          // Clear success message after 3 seconds
          setTimeout(() => setUploadSuccess(""), 3000);
        } else {
          throw new Error(result.message || "Upload failed");
        }
      } catch (err) {
        console.error("Resume upload error:", err);
        setError(err.message || "Failed to upload resume");
        setUploadProgress({ ...uploadProgress, resume: "Failed!" });
      } finally {
        setUploading(false);
      }
    };
    
    reader.readAsDataURL(file);
  };

  const handleDownloadResume = async (resumeUrl) => {
    try {
      // Fetch the file
      const response = await fetch(`http://localhost:5000${resumeUrl}`);
      const blob = await response.blob();
      
      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'resume.pdf';
      
      // Trigger download
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (error) {
      console.error('Download error:', error);
      setError('Failed to download resume');
    }
  };

  const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm({
          ...form,
          lat: position.coords.latitude.toString(),
          lng: position.coords.longitude.toString()
        });
      },
      (err) => {
        setError("Unable to retrieve your location: " + err.message);
      }
    );
  };

  if (loading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader title="Profile" actions={
        <Button onClick={() => setEditing(!editing)}>
          {editing ? "Cancel" : "Edit Profile"}
        </Button>
      } />

      {error && (
        <div className="mb-6 rounded-xl border px-6 py-4" style={{ borderColor: 'var(--error, #ef4444)', backgroundColor: 'var(--error, #ef4444)', opacity: 0.1 }}>
          <p className="text-sm font-semibold" style={{ color: 'var(--error, #ef4444)' }}>{error}</p>
        </div>
      )}

      <div className="mb-8">
        <div className="relative h-48 w-full">
          {profile.coverBanner ? (
            <img
              src={`http://localhost:5000${profile.coverBanner}`}
              alt="Cover banner"
              className="h-full w-full object-cover rounded-xl shadow-lg"
              style={{ objectPosition: 'center 35%' }}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
          ) : (
            <div className="h-full w-full rounded-xl bg-gradient-to-br from-[#2563eb] via-[#7c3aed] to-[#22c55e] shadow-lg" />
          )}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center p-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleCoverBannerUpload}
              className="hidden"
              id="cover-upload"
            />
            <label
              htmlFor="cover-upload"
              className="btn btn-secondary px-4 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
            >
              📷 Update Cover
            </label>
          </div>
        </div>

        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4 -mt-12">
              {/* Profile Photo */}
              <div className="relative">
                {profile?.profilePhoto ? (
                  <img 
                    src={`http://localhost:5000${profile.profilePhoto}`} 
                    alt={profile?.name} 
                    className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-lg dark:border-slate-900"
                  />
                ) : (
                  <Avatar name={profile?.name} size="xl" className="border-4 border-white shadow-lg dark:border-slate-900" />
                )}
                
                {/* Upload Button */}
                <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-indigo-600 p-2 text-white hover:bg-indigo-700 shadow-lg transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePhotoUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15l-3-3m0 0l3-3m-3 3h12" />
                  </svg>
                </label>
              </div>
              
              {/* Profile Info */}
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{profile?.name}</h1>
                <p className="text-slate-600 dark:text-slate-400">{profile?.headline || "Add a headline"}</p>
                <p className="text-sm text-slate-500 dark:text-slate-500">{profile?.company || "Company / College"}</p>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setEditing((value) => !value)}>
                {editing ? "Cancel" : "Edit Profile"}
              </Button>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverBannerUpload}
                  disabled={uploading}
                  className="hidden"
                />
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15l-3-3m0 0l3-3m-3 3h12" />
                </svg>
              </label>
            </div>
          </div>
        </div>
      </div>
            
      {editing ? (
        <form onSubmit={handleSave} className="mt-6 grid gap-4 rounded-lg border border-[#475569] bg-[#1e293b] p-6 shadow-sm md:grid-cols-2">
          {["name", "headline", "company"].map((key) => (
            <input key={key} className={fieldClass} placeholder={key} value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          ))}
          
          {/* Location inputs */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Location</label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="text"
                value={form.lat || ""}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                className={fieldClass}
                placeholder="Latitude (e.g., 40.7128)"
                disabled={!editing}
              />
              <input
                type="text"
                value={form.lng || ""}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                className={fieldClass}
                placeholder="Longitude (e.g., -74.0060)"
                disabled={!editing}
              />
            </div>
            <div className="mt-3">
              <button
                type="button"
                onClick={getCurrentLocation}
                className="btn btn-secondary px-3 py-2"
                disabled={!editing}
              >
                📍 Use my location
              </button>
            </div>
          </div>
          
          {/* Resume Upload */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Resume (PDF, DOC, DOCX)</label>
            <label className="cursor-pointer">
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleResumeUpload}
                disabled={uploading}
                className="hidden"
              />
              <div className={`${fieldClass} cursor-pointer text-center ${uploading ? 'opacity-50' : ''}`} style={inputStyle}>
                {uploadProgress.resume || (uploading ? 'Uploading...' : profile?.resumeUrl ? '📄 Resume uploaded - Click to replace' : '📄 Click to upload resume')}
              </div>
            </label>
            {profile?.resumeUrl && (
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                <button 
                  onClick={() => handleDownloadResume(profile.resumeUrl)}
                  className="text-indigo-500 hover:underline cursor-pointer"
                >
                  📄 Download Resume
                </button>
              </p>
            )}
          </div>

          {/* Profile Photo Upload */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Profile Photo</label>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleProfilePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
              <div className={`${fieldClass} cursor-pointer text-center ${uploading ? 'opacity-50' : ''}`} style={inputStyle}>
                {uploadProgress.profilePhoto || (uploading ? 'Uploading...' : 'Click to upload profile photo')}
              </div>
            </label>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Show resume status when not editing */}
          <div>
            <h4 className="text-lg font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Resume</h4>
            {profile?.resumeUrl ? (
              <div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>📄 Resume uploaded</p>
                <button 
                  onClick={() => handleDownloadResume(profile.resumeUrl)}
                  className="text-indigo-500 hover:underline cursor-pointer text-sm"
                >
                  📄 Download Resume
                </button>
              </div>
            ) : (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No resume uploaded yet</p>
            )}
          </div>
          <aside className="space-y-6">
            <div className="space-y-6">
              <h4 className="text-lg font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Skills</h4>
              <div className="flex flex-wrap gap-2">{profile?.skills?.length ? profile.skills.map((skill) => <Tag key={skill}>{skill}</Tag>) : <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No skills added.</p>}</div>
            </div>
            <div className="space-y-6">
              <h4 className="text-lg font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Interests</h4>
              <div className="flex flex-wrap gap-2">{profile?.interests?.length ? profile.interests.map((interest) => <Tag key={interest}>{interest}</Tag>) : <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No interests added.</p>}</div>
            </div>
            <div className="space-y-6">
              <h4 className="text-lg font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Resume Analysis</h4>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{profile?.ai?.resumeAnalyzer}</p>
              {profile?.resumeAnalysis?.roles?.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {profile.resumeAnalysis.roles.map((role) => <Tag key={role}>Role: {role}</Tag>)}
                </div>
              ) : null}
              {profile?.resumeAnalysis?.keywords?.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {profile.resumeAnalysis.keywords.map((keyword) => <Tag key={keyword}>{keyword}</Tag>)}
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Section({ title, children, items, empty, render }) {
  return (
    <section className="card">
      <h3 className="mb-4 text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
      {items ? (items.length ? <div className="space-y-4">{items.map((item, index) => <div key={index}>{render(item)}</div>)}</div> : <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{empty}</p>) : children}
    </section>
  );
}

function Item({ title, subtitle, body }) {
  return (
    <div>
      <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{title}</p>
      {subtitle && <p className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>}
      {body && <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>{body}</p>}
    </div>
  );
}
