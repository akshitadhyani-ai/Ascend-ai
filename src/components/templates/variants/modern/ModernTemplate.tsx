import React from 'react';
import type { TemplateProps } from '@/types/templates';
import SectionHeading from '../../shared/SectionHeading';
import { SkillList } from '../../shared/SkillBadge';
import TimelineItem from '../../shared/TimelineItem';
import EducationBlock from '../../shared/EducationBlock';
import ProjectCard from '../../shared/ProjectCard';
import ContactHeader from '../../shared/ContactHeader';

export default function ModernTemplate({ data, accentColor = '#6c63ff', isPrint = false }: TemplateProps) {
  const accent = accentColor;

  const pageStyle: React.CSSProperties = {
    width:       '210mm',
    minHeight:   '297mm',
    fontFamily:  "'Arial', 'Helvetica Neue', sans-serif",
    fontSize:    '11px',
    lineHeight:  1.5,
    color:       '#1a1a2e',
    backgroundColor: '#ffffff',
    display:     'flex',
    boxSizing:   'border-box',
  };

  return (
    <div style={pageStyle} className="resume-page modern-template">
      {/* Left sidebar */}
      <div
        style={{
          width:           '68mm',
          minHeight:       '297mm',
          backgroundColor: accent,
          padding:         '20px 16px',
          flexShrink:      0,
          boxSizing:       'border-box',
          display:         'flex',
          flexDirection:   'column',
          gap:             '16px',
        }}
      >
        {/* Header */}
        <ContactHeader data={data} accent={accent} variant="sidebar" />

        {/* Summary */}
        {data.summary && (
          <div>
            <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
              About
            </div>
            <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>{data.summary}</p>
          </div>
        )}

        {/* Skills */}
        {data.skills && (
          <div>
            <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
              Skills
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {data.skills.split(',').map(s => s.trim()).filter(Boolean).map((s, i) => (
                <span
                  key={i}
                  style={{ fontSize: 9, padding: '2px 7px', borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.18)', color: 'white', fontWeight: 500 }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Certifications */}
        {data.certifications && (
          <div>
            <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
              Certifications
            </div>
            {data.certifications.split(',').map(c => c.trim()).filter(Boolean).map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 3 }}>
                <span style={{ marginTop: 4, width: 5, height: 5, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.5)', flexShrink: 0, display: 'inline-block' }} />
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.85)' }}>{c}</span>
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <div>
            <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
              Education
            </div>
            {data.education.map(edu => (
              <div key={edu.id} style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'white' }}>{edu.degree}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)' }}>{edu.institution}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                  <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.55)' }}>{edu.year}</span>
                  {edu.cgpa && <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>{edu.cgpa} CGPA</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right main content */}
      <div style={{ flex: 1, padding: '20px 20px 20px 18px', boxSizing: 'border-box' }}>
        {/* Experience */}
        {data.experience.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <SectionHeading accent={accent} variant="underline">Experience</SectionHeading>
            {data.experience.map((exp, i) => (
              <TimelineItem
                key={exp.id}
                item={exp}
                accent={accent}
                last={i === data.experience.length - 1}
                variant="dot"
              />
            ))}
          </div>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <SectionHeading accent={accent} variant="underline">Projects</SectionHeading>
            {data.projects.map(p => (
              <ProjectCard key={p.id} item={p} accent={accent} variant="full" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
