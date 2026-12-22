import React from 'react';

export const Watermark: React.FC = () => {
  return (
    <a
      href="https://abdullahNadeem.pro"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Visit Abdullah Nadeem's website"
      style={{
        position: 'fixed',
        right: '0',
        top: '50%',
        transform: 'translateY(-50%)',
        writingMode: 'vertical-rl',
        textOrientation: 'mixed',
        zIndex: 9999,
        backgroundColor: 'rgba(23, 19, 17, 0.85)', // BRAND_DATA.colors.ink
        color: '#F3EAD9', // BRAND_DATA.colors.cream
        padding: '14px 6px',
        borderRadius: '10px 0 0 10px',
        fontSize: '12px',
        fontWeight: 600,
        textDecoration: 'none',
        letterSpacing: '1.5px',
        boxShadow: '-3px 0 12px rgba(0, 0, 0, 0.25)',
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(247, 198, 49, 0.4)', // BRAND_DATA.colors.yellow
        borderRight: 'none',
        transition: 'padding 0.2s ease, opacity 0.2s ease, color 0.2s ease',
        opacity: 0.85,
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1';
        e.currentTarget.style.paddingRight = '10px';
        e.currentTarget.style.color = '#F7C631';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.opacity = '0.85';
        e.currentTarget.style.paddingRight = '6px';
        e.currentTarget.style.color = '#F3EAD9';
      }}
    >
      <span style={{ color: '#F7C631' }}>⚡</span>
      <span>Abdullah Nadeem</span>
    </a>
  );
};