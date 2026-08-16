'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Tag,
  Flag,
} from 'lucide-react';

import {

  getComplaintById,

  approveComplaint,

  reopenComplaint

} from '@/lib/api';

import { Button } from '@/components/ui/button';

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';

export default function ComplaintDetail() {

  const params = useParams<{ id: string }>();

  const [complaint, setComplaint] =

    useState<any>(null);

  const [loading, setLoading] =

    useState(true);
    const [reason, setReason] =

useState("");

  useEffect(() => {

    async function loadComplaint() {

      try {

        const data = await getComplaintById(

          params.id

        );

        setComplaint(data.complaint);

      }

      catch (error) {

        console.error(error);

      }

      finally {

        setLoading(false);

      }

    }

    loadComplaint();

  }, [params.id]);

  async function approve() {

    try {

        await approveComplaint(

            complaint._id

        );

        alert(

            "Complaint Resolved."

        );

        window.location.reload();

    }

    catch(err){

        console.error(err);

    }

}

async function reopen() {

    if (!reason.trim()) {

        alert("Please enter the reason for reopening.");

        return;

    }

    try {

        await reopenComplaint(

            complaint._id,

            reason

        );

        alert("Complaint Reopened.");

        window.location.reload();

    }

    catch (err) {

        console.error(err);

        alert("Unable to reopen complaint.");

    }

}

  if (loading) {

    return (

      <div className="p-6">

        Loading...

      </div>

    );

  }

  if (!complaint) {

    return (

      <div className="p-6">

        Complaint not found.

      </div>

    );

  }

  return (

    <div className="space-y-6">

      <Link

        href="/citizen/complaint/history"

      >

        <Button variant="outline">

          <ArrowLeft className="mr-2 h-4 w-4"/>

          Back

        </Button>

      </Link>

      <Card>

        <CardHeader>

          <CardTitle>

            {complaint.complaintType}

          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-4">

          <div>

            <strong>Department</strong>

            <p>{complaint.department}</p>

          </div>

          <div>

            <strong>Description</strong>

            <p>{complaint.description}</p>

          </div>

          <div className="grid grid-cols-2 gap-4">

            <div>

              <Tag className="inline h-4 w-4 mr-2"/>

              {complaint.status}

            </div>

            <div>

              <Flag className="inline h-4 w-4 mr-2"/>

              {complaint.priority}

            </div>

          </div>

          <div>

            <MapPin className="inline h-4 w-4 mr-2"/>

            {complaint.latitude},

            {" "}

            {complaint.longitude}

          </div>

          <div>

            <Calendar className="inline h-4 w-4 mr-2"/>

            {new Date(

              complaint.createdAt

            ).toLocaleString()}

          </div>

          {complaint.imagePath && (

            <img

              src={`http://localhost:5000/${complaint.imagePath.replace(/\\\\/g,"/")}`}

              alt="Complaint"

              className="rounded-xl border max-h-96"

            />

          )}

{complaint.status === "verification" && (

<>

<hr />

<h3 className="text-lg font-semibold">

Department Resolution

</h3>

{complaint.resolutionImage && (

<img

src={`http://localhost:5000/${complaint.resolutionImage.replace(/\\\\/g,"/")}`}

className="rounded-xl border"

alt="Resolution"

/>

)}

<p>

<strong>

Remarks

</strong>

</p>

<p>

{complaint.resolutionRemarks}

</p>

<div className="flex gap-3">

<Button onClick={approve} disabled={loading}>


Approve

</Button>

<Button
variant="destructive"
onClick={reopen}
disabled={loading}
>

Reopen

</Button>

</div>

<textarea

className="border rounded p-2 w-full"

placeholder="Reason for reopening"

value={reason}

onChange={(e)=>

setReason(

e.target.value

)

}

/>

</>

)}

        </CardContent>

      </Card>

    </div>

  );

}