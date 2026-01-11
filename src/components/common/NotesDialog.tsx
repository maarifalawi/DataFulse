// NotesDialog.tsx - dialog buat edit notes dan tags rekomendasi

import { useState } from 'react';
import { X, Plus, Tag } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Recommendation } from '@/lib/types';

interface NotesDialogProps {
  recommendation: Recommendation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (userId: string, notes: string, tags: string[]) => void;
}

export function NotesDialog({ recommendation, open, onOpenChange, onSave }: NotesDialogProps) {
  const [notes, setNotes] = useState(recommendation?.notes || '');
  const [tags, setTags] = useState<string[]>(recommendation?.tags || []);
  const [newTag, setNewTag] = useState('');

  // sync state waktu recommendation berubah
  useState(() => {
    if (recommendation) {
      setNotes(recommendation.notes || '');
      setTags(recommendation.tags || []);
    }
  });

  const handleAddTag = () => {
    const tag = newTag.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSave = () => {
    if (recommendation) {
      onSave(recommendation.user_id, notes, tags);
      onOpenChange(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  // suggested tags berdasarkan action
  const suggestedTags = ['high_value', 'urgent', 'follow_up', 'vip', 'risk', 'potential'];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Notes & Tags</DialogTitle>
        </DialogHeader>
        
        {recommendation && (
          <div className="space-y-4">
            {/* User Info */}
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium">User: <span className="font-mono">{recommendation.user_id}</span></p>
              <p className="text-sm text-muted-foreground">Action: {recommendation.action}</p>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Catatan</label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tambahkan catatan tentang user ini..."
                rows={4}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Tags</label>
              
              {/* Current tags */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button onClick={() => handleRemoveTag(tag)} className="ml-1 hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              
              {/* Add new tag */}
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Tambah tag..."
                  className="flex-1"
                />
                <Button type="button" variant="outline" size="icon" onClick={handleAddTag}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Suggested tags */}
              <div className="flex flex-wrap gap-1">
                <span className="text-xs text-muted-foreground mr-1">Saran:</span>
                {suggestedTags.filter(t => !tags.includes(t)).slice(0, 4).map(tag => (
                  <button
                    key={tag}
                    onClick={() => setTags([...tags, tag])}
                    className="text-xs px-2 py-0.5 rounded-full bg-accent hover:bg-accent/80 transition-colors"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSave}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
