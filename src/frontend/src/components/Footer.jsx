import React from 'react';

const Footer = () => {
    return (
        <footer style={{
            background: 'var(--surface)',
            padding: '2rem 0',
            marginTop: 'auto',
            borderTop: '1px solid var(--border)'
        }}>
            <div className="container" style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    <strong>Disclaimer:</strong> MAMA-SAFE is a decision support tool and does not replace professional medical judgment.
                </p>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', opacity: 0.8 }}>
                    &copy; {new Date().getFullYear()} HealthAI Innovators. Powered by MedGemma & Gemma-3.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
