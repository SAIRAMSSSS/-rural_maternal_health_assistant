import React from 'react';

const RiskResult = ({ result, onReset }) => {
    if (!result) return null;

    const getRiskColor = (level) => {
        switch (level) {
            case 'LOW': return 'var(--success)';
            case 'MEDIUM': return 'var(--warning)';
            case 'HIGH': return 'var(--danger)';
            case 'CRITICAL': return '#991b1b'; // Dark red
            default: return 'var(--text-muted)';
        }
    };

    const riskColor = getRiskColor(result.risk_level);

    return (
        <div className="card animate-fade-in" style={{ borderTop: `6px solid ${riskColor}` }}>
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)'
            }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Risk Assessment Result</h2>
                    <span style={{ color: 'var(--text-muted)' }}>Confidence: {(result.confidence * 100).toFixed(0)}%</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{
                        fontSize: '2rem', fontWeight: 800, color: riskColor,
                        background: `${riskColor}15`, padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)'
                    }}>
                        {result.risk_level}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gap: '2rem' }}>
                {/* Immediate Action */}
                <div style={{
                    background: 'var(--warning-bg)', padding: '1.5rem',
                    borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--warning)'
                }}>
                    <h3 style={{ color: '#92400e', marginBottom: '0.5rem', fontSize: '1.1rem' }}>⚠️ Immediate Action Required</h3>
                    <p style={{ fontWeight: 500, color: '#92400e' }}>{result.immediate_action}</p>
                </div>

                {/* Red Flags */}
                {result.red_flags && result.red_flags.length > 0 && (
                    <div>
                        <h3 style={{ color: 'var(--danger)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>🚩</span> Red Flags Detected
                        </h3>
                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {result.red_flags.map((flag, idx) => (
                                <div key={idx} style={{
                                    padding: '0.75rem 1rem', background: '#fef2f2',
                                    borderRadius: 'var(--radius-sm)', color: '#991b1b', fontWeight: 500
                                }}>
                                    {flag}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                    {/* Recommendations */}
                    <div>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Clinical Recommendations</h3>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {result.recommendations.map((rec, idx) => (
                                <li key={idx} style={{
                                    marginBottom: '0.75rem', paddingLeft: '1.5rem', position: 'relative'
                                }}>
                                    <span style={{ position: 'absolute', left: 0, color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
                                    {rec}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Patient Explanation */}
                    <div>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Patient Communication</h3>
                        <div style={{
                            padding: '1.5rem', background: '#eff6ff', borderRadius: 'var(--radius-md)',
                            fontStyle: 'italic', color: '#1e40af', lineHeight: 1.7
                        }}>
                            "{result.patient_friendly_explanation}"
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center' }}>
                <button className="btn btn-outline" onClick={onReset} style={{ minWidth: '200px' }}>
                    Start New Assessment
                </button>
            </div>
        </div>
    );
};

export default RiskResult;
