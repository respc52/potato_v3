import React, { ReactNode } from 'react';
import { cn } from '../utils';

// Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    children: ReactNode;
}
export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', ...props }) => {
    const baseClasses = 'px-4 py-3 rounded-lg font-semibold text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    const variantClasses = {
        primary: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500',
        secondary: 'bg-gray-500 hover:bg-gray-600 focus:ring-gray-400',
        danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
    };
    return (
        <button className={cn(baseClasses, variantClasses[variant], className)} {...props}>
            {children}
        </button>
    );
};

// TabButton Component for app-like navigation
interface TabButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    isActive: boolean;
    onClick: () => void;
    children: ReactNode;
    icon: ReactNode;
}
export const TabButton: React.FC<TabButtonProps> = ({ isActive, onClick, children, icon, ...props }) => {
    return (
        <button
            onClick={onClick}
            className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                isActive
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
            {...props}
        >
            {icon}
            <span>{children}</span>
        </button>
    );
};


// Card Component
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
}
export const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
    return (
        <div className={cn("bg-white rounded-xl shadow-lg overflow-hidden", className)} {...props}>
            {children}
        </div>
    );
};
export const CardContent: React.FC<CardProps> = ({ children, className = '', ...props }) => {
    return <div className={cn("p-6", className)} {...props}>{children}</div>;
}


// Input Component
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}
export const Input: React.FC<InputProps> = ({ label, id, className, ...props }) => {
    return (
        <div>
            {label && <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
            <input 
                id={id} 
                className={cn(
                    "w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-colors",
                    className
                )} 
                {...props} 
            />
        </div>
    );
};


// Select Component
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    children: ReactNode;
}
export const Select: React.FC<SelectProps> = ({ label, id, children, className, ...props }) => {
     return (
        <div>
            {label && <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
            <select 
                id={id} 
                className={cn(
                    "w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm",
                    className
                )} 
                {...props}
            >
                {children}
            </select>
        </div>
    );
};

// Spinner Component
export const Spinner: React.FC = () => {
    return (
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    );
};

// Modal Component
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    size?: 'md' | 'lg' | 'xl';
}
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;
    const sizeClasses = {
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl'
    };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center backdrop-blur-sm">
            <div className={`bg-white rounded-lg shadow-xl w-full m-4 ${sizeClasses[size]}`}>
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                <div className="p-4">{children}</div>
            </div>
        </div>
    );
};

// StatCard Component
interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
}
export const StatCard: React.FC<StatCardProps> = ({ title, value, icon }) => {
    return (
        <Card className="flex items-center p-4">
            <div className="p-3 rounded-full bg-emerald-100 text-emerald-600 mr-4">
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-600">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
        </Card>
    );
};

// ConfidenceBar Component
interface ConfidenceBarProps {
  value: number; // 0 to 1
}
export const ConfidenceBar: React.FC<ConfidenceBarProps> = ({ value }) => {
  const percentage = (value * 100).toFixed(1);
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-medium text-gray-700">Confiança</span>
        <span className="text-lg font-semibold text-emerald-700">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-4">
        <div
          className="bg-emerald-500 h-4 rounded-full transition-all duration-500"
          style={{ width: `${value * 100}%` }}
        ></div>
      </div>
    </div>
  );
};