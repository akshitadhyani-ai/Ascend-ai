import React from 'react';
import type { TemplateProps } from '@/types/templates';
import SectionHeading from '../../shared/SectionHeading';
import TimelineItem from '../../shared/TimelineItem';
import EducationBlock from '../../shared/EducationBlock';
import ProjectCard from '../../shared/ProjectCard';
import ContactHeader from '../../shared/ContactHeader';

export default function CorporateTemplate({ data, accentColor = '#1e3a5f', isPrint = false }: TemplateProps) {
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
        padding:     '24px 28px',
        boxSizing:   'border-box',
      }}
      className="resume-page corporate-template"
    >
      {/* Header bar */}
      <div style={{ borderBottom: `4px solid ${accent}`, paddingBottom: 12, marginBottom: 14 }}>
        <div style={{ fontSize: 26, fontWeight: 900, color: accent, letterSpacing: '-0.5px', fontFamily: 'Georgia, serif' }}>
          {data.fullName}
        </div>
        {data.targetRole && (
          <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600 }}>
            {data.targetRole}
          </div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: 8 }}>
          {[data.email, data.phone, data.location, data.linkedin, data.portfolio]
            .filter(Boolean)
            .map((v, i) => (
              <span key={i} style={{ fontSize: 10, color: '#4b5563' }}>{v}</span>
            ))}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="underline">Professional Summary</SectionHeading>
          <p style={{ fontSize: 10.5, color: '#374151', lineHeight: 1.65, textAlign: 'justify' }}>{data.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experience.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="underline">Professional Experience</SectionHeading>
          {data.experience.map(exp => (
            <TimelineItem key={exp.id} item={exp} accent={accent} variant="plain" />
          ))}
        </div>
      )}

      {/* Skills - two column */}
      {data.skills && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="underline">Core Competencies</SectionHeading>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '3px 16px' }}>
            {data.skills.split(',').map(s => s.trim()).filter(Boolean).map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5, color: '#374151' }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: accent, flexShrink: 0, display: 'inline-block' }} />
                {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="underline">Education</SectionHeading>
          {data.education.map(edu => (
            <EducationBlock key={edu.id} item={edu} accent={accent} variant="inline" />
          ))}
        </div>
      )}

      {/* Projects */}
      {data.projects.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <SectionHeading accent={accent} variant="underline">Key Projects</SectionHeading>
          {data.projects.map(p => (
            <ProjectCard key={p.id} item={p} accent={accent} variant="full" />
          ))}
        </div>
      )}

      {/* Certifications */}
      {data.certifications && (
        <div>
          <SectionHeading accent={accent} variant="underline">Certifications</SectionHeading>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 24px' }}>
            {data.certifications.split(',').map(c => c.trim()).filter(Boolean).map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5, color: '#374151' }}>
                <span style={{ color: accent }}>✓</span> {c}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
