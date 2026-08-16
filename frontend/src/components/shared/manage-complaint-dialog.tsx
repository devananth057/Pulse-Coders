'use client';

import { useState } from 'react';

import {

  startComplaint,

  submitVerification

} from '@/lib/api';
import { toast } from 'sonner';
import { ArrowRight, MapPin, Tag, CalendarClock, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { StatusPipeline } from './status-pipeline';
import { StatusBadge, PriorityBadge } from './status-badge';
import { ComplaintTimeline } from './complaint-timeline';
import { STATUS_META } from '@/lib/constants';
import { departmentBySlug } from '@/lib/mock-data';
import { formatDate } from '@/lib/format';
import type { Complaint, ComplaintStatus } from '@/types';



export function ManageComplaintDialog({
  complaint,
  open,
  onOpenChange,
}: {
  complaint: Complaint | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Backend driven workflow.
// Mock advanceComplaint removed.
  const [remarks, setRemarks] = useState("");

const [image, setImage] =

useState<File | null>(null);

const [loading, setLoading] =

useState(false);

  if (!complaint) return null;

  const dept =
  departmentBySlug[complaint.department] ??
  {
    shortName: complaint.location,
  };
  const status = complaint.status;

 async function handleStartWork() {

    if (!complaint) return;

    try {

        setLoading(true);

        await startComplaint(

            complaint.id

        );

        toast.success("Complaint moved to In Progress.");

        window.location.reload();

    }

    catch (err) {

        console.error(err);

        toast.error("Unable to start work.");

    }

    finally {

        setLoading(false);

    }

}

async function handleVerification() {

    if (!complaint) return;

    if (!image) {

        alert(

            "Upload completion image."

        );

        return;

    }

    try {

        setLoading(true);

        const formData =

        new FormData();

        formData.append(

            "image",

            image

        );

        formData.append(

            "remarks",

            remarks

        );

        await submitVerification(

            complaint.id,

            formData

        );

        toast.success("Resolution submitted successfully.");

        window.location.reload();

    }

    catch (err) {

        console.error(err);

        toast.error("Unable to submit verification.");

    }

    finally {

        setLoading(false);

    }

}
    

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-border p-5 text-left sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-muted-foreground">
              {complaint.reference}
            </span>
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
          </div>
          <DialogTitle className="mt-1 font-heading text-lg">
            {complaint.title}
          </DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" /> {complaint.location}
            </span>
            <span className="inline-flex items-center gap-1">
              <Tag className="size-3.5" /> {dept.shortName} · {complaint.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="size-3.5" /> {formatDate(complaint.createdAt)}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 p-5 sm:p-6">
          <div className="rounded-2xl bg-muted/50 p-4">
            <StatusPipeline status={complaint.status} />
          </div>

          <div>
            <h4 className="mb-1.5 text-sm font-semibold text-foreground">
              Citizen’s report
            </h4>
            <p className="rounded-xl bg-muted/40 p-3 text-sm text-foreground/90">
              {complaint.description}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Filed by {complaint.citizenName}
            </p>
          </div>

         {/* Department Workflow */}

{status === "submitted" && (

<div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">

<h4 className="font-semibold">

New Complaint

</h4>

<p className="text-sm text-muted-foreground mt-2">

Click below to start working on this complaint.

</p>

<Button

className="mt-4"

onClick={handleStartWork}

disabled={loading}

>

Start Work

</Button>

</div>

)}

{status === "in_progress" && (

<div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">

<h4 className="font-semibold">

Upload Completion

</h4>

<div className="mt-4">

<input

type="file"

accept="image/*"

onChange={(e)=>

setImage(

e.target.files?.[0] ||

null

)

}

/>

</div>

<div className="mt-4">

<Textarea

placeholder="Remarks"

value={remarks}

onChange={(e)=>

setRemarks(

e.target.value

)

}

/>

</div>

<Button

className="mt-4"

onClick={handleVerification}

disabled={loading}

>

Send For Verification

</Button>

</div>

)}

{status === "verification" && (

<div className="rounded-2xl border border-yellow-300 bg-yellow-50 p-4">

<h4 className="font-semibold">

Waiting for Citizen Verification

</h4>

<p className="mt-2 text-sm">

Citizen needs to approve the completed work.

</p>

</div>

)}

{status === "resolved" && (

<div className="rounded-2xl border border-green-300 bg-green-50 p-4">

<h4 className="font-semibold text-green-700">

Complaint Completed

</h4>

<p className="mt-2">

Citizen approved this complaint.

</p>

</div>

)}

{status === "reopened" && (

<div className="rounded-2xl border border-red-300 bg-red-50 p-4">

<h4 className="font-semibold text-red-700">

Complaint Reopened

</h4>

<p className="mt-2">

Citizen rejected the work.

</p>

<Button

className="mt-4"

onClick={handleStartWork}

>

Resume Work

</Button>

</div>

)}

          

          {/* Timeline */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">
              Activity timeline
            </h4>
            {complaint.timeline ? (

<ComplaintTimeline events={complaint.timeline} />

) : (

<div className="text-sm text-muted-foreground">

No timeline available.

</div>

)}
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 gap-2 rounded-b-2xl border-t border-border p-5 sm:p-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
