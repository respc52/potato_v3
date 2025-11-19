
import React from 'react';

const iconProps = {
    className: "h-6 w-6",
    strokeWidth: 1.5,
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24",
};

// Standard UI Icons (Used in Dashboards)
export const UploadIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>;
export const HistoryIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
export const LogoutIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" /></svg>;
export const DashboardIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h12A2.25 2.25 0 0020.25 14.25V3m-15.75 0h15.75M3.75 3A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75z" /></svg>;
export const AnalysesIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75l3 3m0 0l3-3m-3 3v-7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
export const UsersIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-4.663v.005zM18 7.5a.75.75 0 01.75.75v3.528a.75.75 0 01-1.5 0V8.25A.75.75 0 0118 7.5zm-6 3a.75.75 0 01.75.75v3.528a.75.75 0 01-1.5 0v-3.528a.75.75 0 01.75-.75zM6 10.5a.75.75 0 01.75.75v3.528a.75.75 0 01-1.5 0v-3.528A.75.75 0 016 10.5z" /></svg>;
export const AuditIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.286zm0 13.036h.008v.008h-.008v-.008z" /></svg>;
export const TotalIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M9 13.5l3 3m0 0l3-3m-3 3v-6m1.06-4.19l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>;
export const HealthyIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
export const DiseaseIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>;
export const ClockIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
export const MapIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503-6.998l-4.47 2.235a1.125 1.125 0 01-1.006 0l-4.47-2.235A1.125 1.125 0 013 7.875v6.5A1.125 1.125 0 004.125 15.5h15.75A1.125 1.125 0 0021 14.375v-6.5a1.125 1.125 0 00-.622-1.002z" /></svg>;
export const CameraIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" /></svg>;
export const MenuIcon = () => <svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>;


// === PREMIUM FEATURE ICONS (Landing Page) ===

const featureIconProps = {
    className: "h-10 w-10",
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
};

export const FeatureUploadIcon = () => (
    <svg {...featureIconProps}>
        <rect x="4" y="4" width="16" height="16" rx="3" className="text-emerald-200" fill="currentColor" opacity="0.3" />
        <path d="M12 16V8M12 8L9 11M12 8L15 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600" />
        <path d="M4 16C4 16 6 13 9 13C12 13 13 16 13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400" />
    </svg>
);

export const FeatureAiIcon = () => (
    <svg {...featureIconProps}>
        <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" className="text-emerald-100" fill="currentColor" />
        <path d="M12 6V18M6 12H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-emerald-300" />
        <path d="M8 8L16 16M16 8L8 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-emerald-300" />
        <rect x="9" y="9" width="6" height="6" rx="1" className="text-emerald-600" fill="currentColor" />
        <circle cx="12" cy="12" r="1" fill="white" />
    </svg>
);

export const FeatureResultIcon = () => (
    <svg {...featureIconProps}>
        <path d="M9 11L12 14L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600" />
        <path d="M21 12V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400" />
        <rect x="6" y="8" width="8" height="2" rx="1" className="text-emerald-200" fill="currentColor" />
        <rect x="6" y="13" width="12" height="2" rx="1" className="text-emerald-200" fill="currentColor" />
        <rect x="6" y="17" width="8" height="2" rx="1" className="text-emerald-200" fill="currentColor" />
    </svg>
);

export const FeatureMapIcon = () => (
    <svg {...featureIconProps}>
         <path d="M9 20L3 17V4L9 7M9 20L15 17M9 20V7M15 17L21 20V7L15 4M15 17V4M9 7L15 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-300" />
         <path d="M12 13C13.1046 13 14 12.1046 14 11C14 9.89543 13.1046 9 12 9C10.8954 9 10 9.89543 10 11C10 12.1046 10.8954 13 12 13Z" className="text-emerald-600" fill="currentColor" />
         <path d="M12 13L12 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-emerald-600" />
    </svg>
);

export const FeatureHistoryIcon = () => (
    <svg {...featureIconProps}>
        <circle cx="12" cy="12" r="10" className="text-emerald-100" fill="currentColor" />
        <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600" />
        <path d="M2 12H4M20 12H22M12 2V4M12 20V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-emerald-300" />
    </svg>
);

export const FeatureDashboardIcon = () => (
    <svg {...featureIconProps}>
        <rect x="3" y="3" width="7" height="7" rx="1" className="text-emerald-600" fill="currentColor" />
        <rect x="14" y="3" width="7" height="7" rx="1" className="text-emerald-200" fill="currentColor" />
        <rect x="14" y="14" width="7" height="7" rx="1" className="text-emerald-600" fill="currentColor" />
        <rect x="3" y="14" width="7" height="7" rx="1" className="text-emerald-300" fill="currentColor" />
    </svg>
);