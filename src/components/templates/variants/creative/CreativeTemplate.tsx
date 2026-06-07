import React from 'react';
import type { TemplateProps } from '@/types/templates';
import TimelineItem from '../../shared/TimelineItem';
import ProjectCard from '../../shared/ProjectCard';

export default function CreativeTemplate({ data, accentColor = '#f97316', isPrint = false }: TemplateProps) {
  const accent = accentColor;

  return (
    <div
      style={{
        width:       '210mm',
        minHeight:   '297mm',
        fontFamily:  "'Arial', 'Helvetica Neue', sans-serif",
        fontSize:    '11px',
        lineHeight:  1.5,
        color:       '#1a1a2e',
        backgroundColor: '#ffffff',
        boxSizing:   'border-box',
      }}
      className="resume-page creative-template"
    >
      {/* Hero header */}
      <div style={{ backgroundColor: '#111827', padding: '24px 28px 20px', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', backgroundColor: `${accent}22` }} />
        <div style={{ position: 'absolute', bottom: -20, right: 60, width: 80, height: 80, borderRadius: '50%', backgroundColor: `${accent}15` }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: 'white', letterSpacing: '-1px', lineHeight: 1.1 }}>
            {data.fullName}
          </div>
          {data.targetRole && (
            <div style={{ fontSize: 12, color: accent, fontWeight: 700, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.2em' }}>
              {data.targetRole}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: 10 }}>
            {[
              data.email    && { icon: '✉', v: data.email    },
              data.phone    && { icon: '☏', v: data.phone    },
              data.location && { icon: '⌖', v: data.location },
              data.linkedin && { icon: 'in', v: data.linkedin },
              data.portfolio && { icon: '↗', v: data.portfolio },
            ].filter(Boolean).map((item: any, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#9ca3af' }}>
                <span style={{ color: accent, fontSize: 9 }}>{item.icon}</span>
                {item.v}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Accent bar */}
      <div style={{ height: 4, background: `linear-gradient(90deg, ${accent}, ${accent}44)` }} />

      {/* Body */}
      <div style={{ display: 'flex', gap: 0 }}>
        {/* Main column */}
        <div style={{ flex: 1, padding: '20px 20px 20px 28px' }}>
          {/* Summary */}
          {data.summary && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.18em', color: accent, marginBottom: 6 }}>
                About Me
              </div>
              <p style={{ fontSize: 10.5, color: '#374151', lineHeight: 1.7 }}>{data.summary}</p>
            </div>
          )}

          {/* Experience */}
          {data.experience.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.18em', color: accent, marginBottom: 8 }}>
                Experience
              </div>
              {data.experience.map((exp, i) => (
                <TimelineItem key={exp.id} item={exp} accent={accent} variant="line" last={i === data.experience.length - 1} />
              ))}
            </div>
          )}

          {/* Projects */}
          {data.projects.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.18em', color: accent, marginBottom: 8 }}>
                Projects
              </div>
              {data.projects.map(p => (
                <ProjectCard key={p.id} item={p} accent={accent} variant="full" />
              ))}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div style={{ width: '62mm', backgroundColor: '#f9fafb', padding: '20px 16px', borderLeft: `3px solid ${accent}`, boxSizing: 'border-box' }}>
          {/* Skills */}
          {data.skills && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 9.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.16em', color: '#374151', marginBottom: 8 }}>
                Skills
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {data.skills.split(',').map(s => s.trim()).filter(Boolean).map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: accent, flexShrink: 0, display: 'inline-block' }} />
                    <span style={{ fontSize: 10.5, color: '#374151' }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {data.education.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 9.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.16em', color: '#374151', marginBottom: 8 }}>
                Education
              </div>
              {data.education.map(edu => (
                <div key={edu.id} style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{edu.degree}</div>
                  <div style={{ fontSize: 10, color: '#6b7280' }}>{edu.institution}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                    <span style={{ fontSize: 9, color: '#9ca3af' }}>{edu.year}</span>
                    {edu.cgpa && <span style={{ fontSize: 9, color: accent, fontWeight: 600 }}>{edu.cgpa} GPA</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Certifications */}
          {data.certifications && (
            <div>
              <div style={{ fontSize: 9.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.16em', color: '#374151', marginBottom: 8 }}>
                Certifications
              </div>
              {data.certifications.split(',').map(c => c.trim()).filter(Boolean).map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 4 }}>
                  <span style={{ color: accent, fontWeight: 700, fontSize: 10 }}>✓</span>
                  <span style={{ fontSize: 10, color: '#374151', lineHeight: 1.4 }}>{c}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
