import React from 'react';
import type { TemplateProps } from '@/types/templates';
import SectionHeading from '../../shared/SectionHeading';
import TimelineItem from '../../shared/TimelineItem';
import EducationBlock from '../../shared/EducationBlock';
import ProjectCard from '../../shared/ProjectCard';

export default function StudentTemplate({ data, accentColor = '#059669', isPrint = false }: TemplateProps) {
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
        padding:     '20px 24px',
        boxSizing:   'border-box',
      }}
      className="resume-page student-template"
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 26, fontWeight: 900, color: '#111827', letterSpacing: '-0.5px' }}>{data.fullName}</div>
        {data.targetRole && (
          <div style={{ fontSize: 11, color: accent, fontWeight: 700, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
            {data.targetRole}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 16px', marginTop: 8 }}>
          {[data.email, data.phone, data.location, data.linkedin, data.portfolio].filter(Boolean).map((v, i) => (
            <span key={i} style={{ fontSize: 10, color: '#6b7280' }}>{v}</span>
          ))}
        </div>
        <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${accent}, transparent)`, marginTop: 10 }} />
      </div>

      {/* Education FIRST for students */}
      {data.education.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="filled">Education</SectionHeading>
          {data.education.map(edu => (
            <EducationBlock key={edu.id} item={edu} accent={accent} variant="card" />
          ))}
        </div>
      )}

      {/* Summary */}
      {data.summary && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="filled">Objective</SectionHeading>
          <p style={{ fontSize: 10.5, color: '#374151', lineHeight: 1.65, padding: '0 4px' }}>{data.summary}</p>
        </div>
      )}

      {/* Projects PROMINENT for students */}
      {data.projects.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="filled">Projects</SectionHeading>
          {data.projects.map(p => (
            <ProjectCard key={p.id} item={p} accent={accent} variant="full" />
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="filled">Technical Skills</SectionHeading>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {data.skills.split(',').map(s => s.trim()).filter(Boolean).map((s, i) => (
              <span
                key={i}
                style={{ fontSize: 10, padding: '3px 9px', borderRadius: 99, backgroundColor: `${accent}12`, color: accent, fontWeight: 600 }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Experience (internships) */}
      {data.experience.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="filled">Internships & Experience</SectionHeading>
          {data.experience.map(exp => (
            <TimelineItem key={exp.id} item={exp} accent={accent} variant="dot" />
          ))}
        </div>
      )}

      {/* Certifications */}
      {data.certifications && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="filled">Certifications & Courses</SectionHeading>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {data.certifications.split(',').map(c => c.trim()).filter(Boolean).map((c, i) => (
              <span
                key={i}
                style={{ fontSize: 10, padding: '3px 9px', borderRadius: 4, border: `1px solid ${accent}30`, color: '#374151' }}
              >
                ✓ {c}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
