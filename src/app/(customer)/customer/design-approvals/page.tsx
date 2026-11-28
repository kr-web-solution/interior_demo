'use client';

import React, { useState } from 'react';
import { CheckCircle2, MessageSquarePlus } from 'lucide-react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatDate } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { SmartImage } from '@/components/common/SmartImage';
import { useToast } from '@/components/common/ToastProvider';

export default function CustomerDesignApprovalsPage() {
  const { designs, updateDesignApproval } = useActiveCustomer();
  const { toast } = useToast();
  const [comments, setComments] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-[#252923]">Design Approvals</h1>
        <p className="text-sm text-[#777D75]">
          Review 3D concepts submitted by your designer. Approvals and revision requests update the studio dashboard instantly.
        </p>
      </div>

      {designs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E7E5DF] bg-white p-10 text-center text-sm text-[#777D75]">
          No designs submitted for review yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {designs.map((dv) => (
            <div key={dv.id} className="overflow-hidden rounded-xl border border-[#E7E5DF] bg-white">
              <SmartImage src={dv.imageUrl} alt={dv.title} aspectClass="aspect-[16/10]" />
              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[#B18C62]">Version {dv.versionNumber} · {formatDate(dv.submittedAt)}</span>
                    <h2 className="font-editorial mt-0.5 text-xl font-semibold">{dv.title}</h2>
                  </div>
                  <Badge>{dv.status}</Badge>
                </div>

                <p className="text-sm text-[#777D75]">{dv.description}</p>

                {dv.customerComments ? (
                  <p className="rounded-md bg-[#F7F5F0] p-3 text-xs text-[#252923]">
                    <strong>Your Feedback:</strong> {dv.customerComments}
                  </p>
                ) : null}

                <div className="space-y-2 border-t border-[#E7E5DF] pt-4">
                  <Textarea
                    value={comments[dv.id] ?? ''}
                    onChange={(e) => setComments({ ...comments, [dv.id]: e.target.value })}
                    placeholder="Add approval notes or requested finish changes..."
                    rows={2}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        updateDesignApproval(dv.id, 'Approved', comments[dv.id] || 'Approved as presented.');
                        toast({ title: `Design v${dv.versionNumber} approved!`, description: 'Designer notified in Admin.' });
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Approve Design
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        updateDesignApproval(dv.id, 'Revision requested', comments[dv.id] || 'Requested subtle colour adjustment.');
                        toast({ title: 'Revision requested', variant: 'info' });
                      }}
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" /> Request Revision
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
