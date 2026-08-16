'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  ClipboardList,
  Loader2,
  CheckCircle2,
  Upload,
  MapPin,
  Clock,
  LogOut,
} from 'lucide-react';
import { toast } from 'sonner';

import { useStore } from '@/lib/store';
import { departmentBySlug } from '@/lib/mock-data';
import { DeptIcon } from '@/components/shared/dept-icon';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { fromNow } from '@/lib/format';
import type { DepartmentSlug } from '@/types';

const API_URL = 'http://localhost:5000/api/complaints';

type BackendComplaint = {
  _id: string;
  complaintType: string;
  description: string;
  department: string;
  status: string;
  priority: string;
  location?: string;
  createdAt: string;
  updatedAt: string;
  resolutionImage?: string;
  resolutionRemarks?: string;
};

export default function FieldWorkerDashboard() {
  const params = useParams<{ department: string }>();
  const slug = params.department as DepartmentSlug;

  const { currentUser, logout } = useStore();

  const [complaints, setComplaints] = useState<BackendComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const dept = departmentBySlug[slug];

  useEffect(() => {
    async function loadComplaints() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error('Unable to fetch complaints');
        }

        const data = await response.json();

        if (data.success) {
          setComplaints(data.complaints || []);
        } else {
          toast.error(data.message || 'Unable to load complaints');
        }
      } catch (error) {
        console.error(error);
        toast.error('Unable to connect to the complaint server');
      } finally {
        setLoading(false);
      }
    }

    loadComplaints();
  }, []);

  const departmentComplaints = useMemo(() => {
    return complaints
      .filter((complaint) => {
        const backendDept = complaint.department
          ?.toLowerCase()
          .replace(/\s+/g, '-');

        return backendDept === slug;
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
      );
  }, [complaints, slug]);

  const activeComplaints = departmentComplaints.filter(
    (complaint) =>
      complaint.status === 'In Progress' ||
      complaint.status === 'in_progress'
  );

  const verificationComplaints = departmentComplaints.filter(
    (complaint) =>
      complaint.status === 'Verification' ||
      complaint.status === 'verification'
  );

  async function uploadResolution(
    complaintId: string,
    file: File
  ) {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.');
      return;
    }

    setUploadingId(complaintId);

    try {
      const formData = new FormData();

      formData.append('image', file);

      const response = await fetch(
        `${API_URL}/${complaintId}/verification`,
        {
          method: 'PUT',
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to upload resolution image'
        );
      }

      toast.success(
        'Work completed. Complaint sent for citizen verification.'
      );

      // Refresh complaints from backend
      const refreshResponse = await fetch(API_URL);
      const refreshData = await refreshResponse.json();

      if (refreshData.success) {
        setComplaints(refreshData.complaints || []);
      }
    } catch (error) {
      console.error('Resolution upload error:', error);

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to upload resolution image'
      );
    } finally {
      setUploadingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading complaints...
        </div>
      </div>
    );
  }

  if (!dept) {
    return (
      <div className="p-6 text-sm text-red-500">
        Department not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <DeptIcon slug={slug} className="size-6" />
            </span>

            <div>
              <h1 className="font-heading text-2xl font-bold text-foreground">
                {dept.name} Field Worker
              </h1>

              <p className="text-sm text-muted-foreground">
                Complete assigned work and upload the finished-work image.
              </p>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={() => logout()}
          className="gap-2"
        >
          <LogOut className="size-4" />
          Sign out
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat
          label="Department complaints"
          value={departmentComplaints.length}
          icon={ClipboardList}
        />

        <Stat
          label="Work in progress"
          value={activeComplaints.length}
          icon={Loader2}
        />

        <Stat
          label="Awaiting verification"
          value={verificationComplaints.length}
          icon={CheckCircle2}
        />
      </div>

      {/* Active work */}
      <section>
        <div className="mb-4">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Assigned work
          </h2>

          <p className="text-sm text-muted-foreground">
            Upload a completion image when the work is finished.
          </p>
        </div>

        {activeComplaints.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
            <CheckCircle2 className="mx-auto size-10 text-emerald-500" />

            <h3 className="mt-3 font-heading font-semibold text-foreground">
              No active work
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              There are currently no complaints waiting for field completion.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeComplaints.map((complaint) => (
              <ComplaintWorkCard
                key={complaint._id}
                complaint={complaint}
                uploading={uploadingId === complaint._id}
                onUpload={(file) =>
                  uploadResolution(complaint._id, file)
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Already submitted for verification */}
      {verificationComplaints.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Submitted for verification
          </h2>

          <div className="space-y-3">
            {verificationComplaints.map((complaint) => (
              <div
                key={complaint._id}
                className="rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">
                      {complaint._id.slice(-6).toUpperCase()}
                    </p>

                    <h3 className="mt-1 font-semibold text-foreground">
                      {complaint.complaintType}
                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Completion image uploaded. Waiting for citizen approval.
                    </p>
                  </div>

                  <StatusBadge status="verification" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ComplaintWorkCard({
  complaint,
  uploading,
  onUpload,
}: {
  complaint: BackendComplaint;
  uploading: boolean;
  onUpload: (file: File) => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        {/* Complaint information */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-muted-foreground">
              {complaint._id.slice(-6).toUpperCase()}
            </span>

            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
              {complaint.priority}
            </span>

            <StatusBadge status="in_progress" />
          </div>

          <h3 className="mt-2 font-heading text-lg font-semibold text-foreground">
            {complaint.complaintType}
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {complaint.description}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {complaint.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" />
                {complaint.location}
              </span>
            )}

            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              {fromNow(complaint.updatedAt)}
            </span>
          </div>
        </div>

        {/* Upload */}
        <div className="w-full lg:w-72">
          <label
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
              uploading
                ? 'cursor-not-allowed border-border bg-muted/40'
                : 'border-primary/30 bg-primary/5 hover:border-primary hover:bg-primary/10'
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="size-7 animate-spin text-primary" />

                <span className="mt-2 text-sm font-semibold text-foreground">
                  Uploading...
                </span>
              </>
            ) : (
              <>
                <Upload className="size-7 text-primary" />

                <span className="mt-2 text-sm font-semibold text-foreground">
                  Upload finished image
                </span>

                <span className="mt-1 text-xs text-muted-foreground">
                  Show the completed work clearly
                </span>
              </>
            )}

            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              className="hidden"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];

                if (file) {
                  onUpload(file);
                }

                event.target.value = '';
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>

          <p className="mt-1 text-3xl font-bold text-foreground">
            {value}
          </p>
        </div>

        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
      </div>
    </div>
  );
}