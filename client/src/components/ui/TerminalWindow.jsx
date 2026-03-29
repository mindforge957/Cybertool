import React from 'react';

const TerminalWindow = ({ title = 'terminal', children, className = '' }) => (
  <div className={`terminal-panel ${className}`}>
    <div className="terminal-header">
      <div className="terminal-dot bg-red-500"></div>
      <div className="terminal-dot bg-yellow-500"></div>
      <div className="terminal-dot bg-green-500"></div>
      <span className="ml-3 text-xs text-gray-500 font-mono">{title}</span>
    </div>
    <div className="terminal-body font-mono text-sm">
      {children}
    </div>
  </div>
);

export default TerminalWindow;
