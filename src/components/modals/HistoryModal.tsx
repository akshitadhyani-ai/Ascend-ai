'use client';

import { useResumeStore } from '@/store/resumeStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Trash2, Download, FolderOpen } from 'lucide-react';

interface HistoryModalProps {
  open:    boolean;
  onClose: () => void;
  onLoad:  () => void;
}

export default function HistoryModal({ open, onClose, onLoad }: HistoryModalProps) {
  const { history, loadHistory, deleteHistory, clearHistory } = useResumeStore();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-card border border-border rounded-2xl w-[540px] max-w-[95vw] max-h-[80vh] overflow-y-auto p-7 relative animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="font-heading text-lg font-bold mb-1">Resume History</h2>
        <p className="text-sm text-muted-foreground mb-5">Previously generated resumes saved in this browser</p>

        {history.length === 0 ? (
          <div className="text-center py-10">
            <FolderOpen className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="font-medium text-sm mb-1">No saved resumes yet</p>
            <p className="text-xs text-muted-foreground">Generate a preview to save it automatically</p>
          </div>
        ) : (
          <div className="space-y-2">
            {history.map(item => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-border bg-secondary/50 hover:border-border/80 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-medium truncate">{item.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{item.date}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.score && (
                    <Badge variant="default" className="text-[11px]">ATS {item.score}</Badge>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => { loadHistory(item.id); onLoad(); onClose(); }}
                  >
                    <Download className="h-3 w-3" /> Load
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteHistory(item.id)}
                    aria-label="Delete"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {history.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <Button
              size="sm"
              variant="ghost"
              className="text-muted-foreground"
              onClick={() => { clearHistory(); }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear all history
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
