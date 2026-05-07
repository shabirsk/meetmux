import React from "react";

export const Button = ({ children, variant = "primary", className = "", ...props }) => {
  const variants = {
    primary: "btn btn-primary",
    secondary: "btn btn-secondary",
    ghost: "text-[#94a3b8] hover:bg-[#334155]/60 px-4 py-2.5 rounded-xl transition-all duration-200",
    danger: "bg-[#ef4444] text-white hover:bg-[#dc2626] shadow-lg hover:shadow-xl active:scale-[0.98] transition-all duration-200"
  };

  return (
    <button
      className={`${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Avatar = ({ name = "User", size = "md", className = "", src, alt }) => {
  const sizes = {
    sm: "h-9 w-9 text-sm",
    md: "h-12 w-12 text-base",
    lg: "h-20 w-20 text-2xl"
  };

  // If we have an image source, display it, otherwise show initials
  if (src) {
    return (
      <img 
        src={src} 
        alt={alt || name}
        className={`${sizes[size]} ${className} object-cover rounded-full border-2 transition-all duration-200 hover:scale-105`}
        style={{ borderColor: 'var(--border-color)' }}
        onError={(e) => {
          e.target.style.display = 'none';
          e.target.nextSibling.style.display = 'flex';
        }}
      />
    );
  }

  return (
    <div className={`${sizes[size]} ${className} grid shrink-0 place-items-center rounded-full font-bold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl`} style={{ background: 'linear-gradient(to bottom right, var(--primary), var(--accent), var(--success))' }}>
      {name?.trim()?.charAt(0)?.toUpperCase() || "M"}
    </div>
  );
};

export const Tag = ({ children, className = "" }) => (
  <span className={`badge badge-primary ${className}`}>
    {children}
  </span>
);

export const EmptyState = ({ title, body, action }) => (
  <div className="card max-w-md mx-auto text-center border-dashed" style={{ borderColor: 'var(--border-color)', opacity: 0.5 }}>
    <div className="mb-4">
      <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
        <span className="text-2xl" style={{ color: 'var(--text-secondary)' }}>📋</span>
      </div>
    </div>
    <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h3>
    <p className="mb-6 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{body}</p>
    {action && <div className="">{action}</div>}
  </div>
);

export const Skeleton = ({ className = "" }) => (
  <div className={`animate-pulse rounded-xl ${className}`} style={{ backgroundColor: 'var(--bg-tertiary)' }} />
);

export const PageHeader = ({ title, eyebrow, actions }) => (
  <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="space-y-2">
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>{eyebrow}</p>}
      <h1 className="text-4xl font-black" style={{ color: 'var(--text-primary)' }}>{title}</h1>
    </div>
    {actions && <div className="flex items-center gap-3">{actions}</div>}
  </div>
);

export const LoadingSpinner = ({ size = "md", className = "" }) => {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6", 
    lg: "h-8 w-8",
    xl: "h-12 w-12"
  };

  return (
    <div className={`inline-block animate-spin rounded-full border-2 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite] ${sizeClasses[size]} ${className}`}>
      <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">
        Loading...
      </span>
    </div>
  );
};
