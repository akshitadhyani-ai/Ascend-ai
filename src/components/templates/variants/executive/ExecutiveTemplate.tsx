import React from 'react';
import type { TemplateProps } from '@/types/templates';
import SectionHeading from '../../shared/SectionHeading';
import TimelineItem from '../../shared/TimelineItem';
import EducationBlock from '../../shared/EducationBlock';
import ProjectCard from '../../shared/ProjectCard';

export default function ExecutiveTemplate({ data, accentColor = '#7c3aed', isPrint = false }: TemplateProps) {
  const accent = accentColor;

  return (
    <div
      style={{
        width:       '210mm',
        minHeight:   '297mm',
        fontFamily:  "'Arial', 'Helvetica Neue', sans-serif",
        fontSize:    '11px',
        lineHeight:  1.5,
        color:       '#1f2937',
        backgroundColor: '#ffffff',
        boxSizing:   'border-box',
      }}
      className="resume-page executive-template"
    >
      {/* Premium header */}
      <div
        style={{
          background: `linear-gradient(135deg, #0f0f1a 0%, #1e1b4b 60%, ${accent}44 100%)`,
          padding:    '28px 32px 22px',
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 900, color: 'white', letterSpacing: '-0.5px', fontFamily: 'Georgia, serif' }}>
          {data.fullName}
        </div>
        {data.targetRole && (
          <div style={{ fontSize: 12, color: '#c4b5fd', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.25em', fontWeight: 600 }}>
            {data.targetRole}
          </div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: 12 }}>
          {[
            data.email    && { label: data.email    },
            data.phone    && { label: data.phone    },
            data.location && { label: data.location },
            data.linkedin && { label: data.linkedin },
            data.portfolio && { label: data.portfolio },
          ].filter(Boolean).map((item: any, i) => (
            <span key={i} style={{ fontSize: 10, color: '#a5b4fc' }}>{item.label}</span>
          ))}
        </div>
      </div>

      {/* Gradient bar */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${accent}, #c4b5fd, transparent)` }} />

      {/* Body */}
      <div style={{ padding: '20px 32px' }}>
        {/* Summary */}
        {data.summary && (
          <div style={{ marginBottom: 18, padding: '12px 16px', backgroundColor: `${accent}08`, borderLeft: `4px solid ${accent}`, borderRadius: '0 4px 4px 0' }}>
            <div style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', color: accent, marginBottom: 6 }}>
              Executive Profile
            </div>
            <p style={{ fontSize: 10.5, color: '#374151', lineHeight: 1.7 }}>{data.summary}</p>
          </div>
        )}

        {/* Two-column layout for core competencies + achievements */}
        {data.skills && (
          <div style={{ marginBottom: 18 }}>
            <SectionHeading accent={accent} variant="bordered">Core Competencies</SectionHeading>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px 20px' }}>
              {data.skills.split(',').map(s => s.trim()).filter(Boolean).map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 10.5, color: '#374151' }}>
                  <span style={{ width: 5, height: 5, borderRadius: 1, backgroundColor: accent, flexShrink: 0, display: 'inline-block', transform: 'rotate(45deg)' }} />
                  {s}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <SectionHeading accent={accent} variant="bordered">Career History</SectionHeading>
            {data.experience.map(exp => {
              const dateRange = exp.current ? `${exp.startDate} – Present` : `${exp.startDate}${exp.endDate ? ` – ${exp.endDate}` : ''}`;
              const bullets = exp.description.split('\n').map(l => l.replace(/^[-•]\s*/, '').trim()).filter(Boolean);
              return (
                <div key={exp.id} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 }}>
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: '#111827' }}>{exp.title}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: accent }}>{exp.company}</div>
                    </div>
                    <div style={{ fontSize: 10, color: '#9ca3af', backgroundColor: `${accent}10`, padding: '2px 8px', borderRadius: 4, fontWeight: 500 }}>
                      {dateRange}
                    </div>
                  </div>
                  {bullets.map((b, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, fontSize: 10.5, color: '#374151', marginTop: 3 }}>
                      <span style={{ color: accent, fontWeight: 700, flexShrink: 0 }}>›</span>
                      {b}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <SectionHeading accent={accent} variant="bordered">Education</SectionHeading>
            {data.education.map(edu => (
              <EducationBlock key={edu.id} item={edu} accent={accent} variant="inline" />
            ))}
          </div>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <SectionHeading accent={accent} variant="bordered">Notable Projects</SectionHeading>
            {data.projects.map(p => (
              <ProjectCard key={p.id} item={p} accent={accent} variant="full" />
            ))}
          </div>
        )}

        {/* Certifications */}
        {data.certifications && (
          <div>
            <SectionHeading accent={accent} variant="bordered">Certifications & Credentials</SectionHeading>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {data.certifications.split(',').map(c => c.trim()).filter(Boolean).map((c, i) => (
                <span
                  key={i}
                  style={{ fontSize: 10, padding: '3px 10px', borderRadius: 4, border: `1px solid ${accent}40`, color: accent, fontWeight: 500 }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
