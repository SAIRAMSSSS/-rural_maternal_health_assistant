import React from 'react';

const Header = ({ offline }) => {
    return (
        <header className="header glass" style={{
            position: 'sticky', top: 0, zIndex: 100,
            borderBottom: '1px solid var(--border)',
            padding: '1rem 0'
        }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                        width: '40px', height: '40px',
                        background: 'linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%)',
                        borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontSize: '1.5rem'
                    }}>
                        🤱
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0 }}>MAMA-SAFE</h1>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                            Maternal Assistant for Medical Assessment
                        </span>
                    </div>
                </div>

                <div className={`status-badge ${offline ? 'offline' : 'online'}`} style={{
                    display: 'flex', alignItems: 'center',
                    background: offline ? 'var(--warning-bg)' : 'var(--success-bg)',
                    color: offline ? 'var(--warning)' : 'var(--success)',
                    padding: '0.5rem 1rem', borderRadius: '2rem',
                    fontSize: '0.875rem', fontWeight: 600
                }}>
                    <div className={`status-blob ${offline ? 'offline' : 'online'}`}></div>
                    {offline ? 'Offline Mode' : 'System Online'}
                </div>
            </div>
        </header>
    );
};

export default Header;
