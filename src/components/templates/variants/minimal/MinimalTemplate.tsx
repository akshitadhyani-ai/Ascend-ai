import React from 'react';
import type { TemplateProps } from '@/types/templates';

export default function MinimalTemplate({ data, accentColor = '#374151', isPrint = false }: TemplateProps) {
  const accent = accentColor;

  return (
    <div
      style={{
        width:       '210mm',
        minHeight:   '297mm',
        fontFamily:  "'Georgia', 'Times New Roman', serif",
        fontSize:    '11px',
        lineHeight:  1.6,
        color:       '#1f2937',
        backgroundColor: '#ffffff',
        padding:     '28px 32px',
        boxSizing:   'border-box',
      }}
      className="resume-page minimal-template"
    >
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: '#111827', letterSpacing: '-0.5px', fontFamily: 'Georgia, serif' }}>
          {data.fullName}
        </div>
        {data.targetRole && (
          <div style={{ fontSize: 11.5, color: accent, fontWeight: 400, marginTop: 2, fontStyle: 'italic' }}>
            {data.targetRole}
          </div>
        )}
        <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 10, paddingTop: 8 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', fontSize: 10, color: '#6b7280', fontFamily: 'Arial, sans-serif' }}>
            {[data.email, data.phone, data.location, data.linkedin, data.portfolio].filter(Boolean).map((v, i) => (
              <span key={i}>{v}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <div style={{ marginBottom: 18 }}>
          <p style={{ fontSize: 10.5, color: '#374151', lineHeight: 1.75, fontStyle: 'italic', borderLeft: `2px solid ${accent}`, paddingLeft: 12 }}>
            {data.summary}
          </p>
        </div>
      )}

      {/* Experience */}
      {data.experience.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9.5, fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.25em', color: '#9ca3af', fontFamily: 'Arial, sans-serif', marginBottom: 10 }}>
            Experience
          </div>
          {data.experience.map(exp => {
            const dateRange = exp.current ? `${exp.startDate} — Present` : `${exp.startDate}${exp.endDate ? ` — ${exp.endDate}` : ''}`;
            const bullets = exp.description.split('\n').map(l => l.replace(/^[-•]\s*/, '').trim()).filter(Boolean);
            return (
              <div key={exp.id} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#111827' }}>{exp.title}</div>
                  <div style={{ fontSize: 10, color: '#9ca3af', fontFamily: 'Arial, sans-serif', fontStyle: 'normal' }}>{dateRange}</div>
                </div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4, fontStyle: 'italic' }}>{exp.company}</div>
                {bullets.map((b, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, fontSize: 10.5, color: '#374151', marginBottom: 2, fontFamily: 'Arial, sans-serif' }}>
                    <span style={{ color: accent, flexShrink: 0 }}>—</span>
                    {b}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Skills */}
      {data.skills && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9.5, fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.25em', color: '#9ca3af', fontFamily: 'Arial, sans-serif', marginBottom: 8 }}>
            Skills
          </div>
          <div style={{ fontSize: 10.5, color: '#374151', fontFamily: 'Arial, sans-serif', lineHeight: 1.8 }}>
            {data.skills.split(',').map(s => s.trim()).filter(Boolean).join('  ·  ')}
          </div>
        </div>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9.5, fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.25em', color: '#9ca3af', fontFamily: 'Arial, sans-serif', marginBottom: 8 }}>
            Education
          </div>
          {data.education.map(edu => (
            <div key={edu.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#111827' }}>{edu.degree}</div>
                <div style={{ fontSize: 10.5, color: '#6b7280', fontStyle: 'italic' }}>{edu.institution}</div>
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'Arial, sans-serif' }}>
                <div style={{ fontSize: 10, color: '#9ca3af' }}>{edu.year}</div>
                {edu.cgpa && <div style={{ fontSize: 10, color: accent }}>{edu.cgpa} GPA</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {data.projects.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9.5, fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.25em', color: '#9ca3af', fontFamily: 'Arial, sans-serif', marginBottom: 10 }}>
            Projects
          </div>
          {data.projects.map(p => {
            const bullets = p.description.split('\n').map(l => l.replace(/^[-•]\s*/, '').trim()).filter(Boolean);
            return (
              <div key={p.id} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>{p.name}</span>
                  <span style={{ fontSize: 10, color: '#9ca3af', fontFamily: 'Arial, sans-serif' }}>{p.techStack}</span>
                </div>
                {bullets.map((b, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, fontSize: 10.5, color: '#374151', marginTop: 2, fontFamily: 'Arial, sans-serif' }}>
                    <span style={{ color: accent }}>—</span>{b}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Certifications */}
      {data.certifications && (
        <div>
          <div style={{ fontSize: 9.5, fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.25em', color: '#9ca3af', fontFamily: 'Arial, sans-serif', marginBottom: 8 }}>
            Certifications
          </div>
          <div style={{ fontSize: 10.5, color: '#374151', fontFamily: 'Arial, sans-serif' }}>
            {data.certifications.split(',').map(c => c.trim()).filter(Boolean).join('  ·  ')}
          </div>
        </div>
      )}
    </div>
  );
}
