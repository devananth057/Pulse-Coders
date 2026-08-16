'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Type,
  Mic,
  Square,
  Loader2,
  MapPin,
  Send,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { Field, TextField, SelectField } from '@/components/shared/field';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

import { departments } from '@/lib/mock-data';
import {
  DEPARTMENT_CATEGORIES,
  PRIORITY_OPTIONS,
} from '@/lib/constants';
import { complaintSchema, type ComplaintValues } from '@/lib/validators';
import { cn } from '@/lib/utils';
import type { DepartmentSlug } from '@/types';
import {
  manualPreview,
  voicePreview,
  submitComplaint,
} from "@/lib/api";

function NewComplaintInner() {
 
  const router = useRouter();
  const params = useSearchParams();
  const [channel, setChannel] = useState<'text' | 'voice'>(
    params.get('channel') === 'voice' ? 'voice' : 'text'
  );
  
  //-------
  // -----------------------------
// Image
//------------------------------------

const [image, setImage] = useState<File | null>(null);

//------------------------------------
// Audio
//------------------------------------

const [audio, setAudio] = useState<File | null>(null);

//------------------------------------
// GPS
//------------------------------------

const [latitude, setLatitude] = useState("");

const [longitude, setLongitude] = useState("");

//------------------------------------
// Preview
//------------------------------------

const [previewGenerated, setPreviewGenerated] = useState(false);

const [previewLoading, setPreviewLoading] = useState(false);
const [previewReady, setPreviewReady] = useState(false);

const [previewData, setPreviewData] = useState<any>(null);

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ComplaintValues>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      department: '' as unknown as DepartmentSlug,
      category: '',
      title: '',
      description: '',
      location: '',
      priority: 'medium',
    },
  });

  const department = watch('department');
  const categories = department ? DEPARTMENT_CATEGORIES[department] : [];
  useEffect(() => {

    navigator.geolocation.getCurrentPosition(

        (position) => {

            setLatitude(position.coords.latitude.toString());

            setLongitude(position.coords.longitude.toString());

        },

        () => {

            toast.error("Unable to fetch current location.");

        }

    );

}, []);

  async function onSubmit(values: ComplaintValues) {

  try {

    //------------------------------------
    // Validation
    //------------------------------------

    if (!image) {

      toast.error("Please upload a complaint image.");

      return;

    }

    if (!latitude || !longitude) {

      toast.error("Unable to fetch your location.");

      return;

    }

    //------------------------------------
    // Create FormData
    //------------------------------------

    const formData = new FormData();

    formData.append(
  "complaintType",
  previewData.complaintType
);

    formData.append(
  "department",
  previewData.department
);

   formData.append(
  "description",
  previewData.description
);

    formData.append(
      "latitude",
      latitude
    );

    formData.append(
      "longitude",
      longitude
    );

    formData.append(
      "image",
      image
    );

    //------------------------------------
    // Submit Complaint
    //------------------------------------

    const response = await submitComplaint(formData);

    //------------------------------------
    // Success
    //------------------------------------

    if (response.success) {

      toast.success(response.message);

      router.push("/citizen/complaint/history");

      return;

    }

    //------------------------------------
    // Failure
    //------------------------------------

    toast.error(

      response.message ||

      "Complaint submission failed."

    );

  }

  catch (error: any) {

    console.error(error);

    toast.error(

      error.message ||

      "Unable to connect to backend."

    );

  }

}
async function generatePreview() {

    if (channel === "text") {

        await generateManualPreview();

    }

    else {

        await generateVoicePreview();

    }

}
async function generateManualPreview() {

  try {

    if (!image) {

      toast.error("Please upload a complaint image.");

      return;

    }

    if (!watch("description")) {

      toast.error("Please enter a description.");

      return;

    }

    setPreviewLoading(true);

    const formData = new FormData();

    formData.append(
      "description",
      watch("description")
    );

    formData.append(
      "language",
      "English"
    );

    formData.append(
      "latitude",
      latitude
    );

    formData.append(
      "longitude",
      longitude
    );

    formData.append(
      "image",
      image
    );

    const response = await manualPreview(formData);

    setPreviewData(response.preview);

    setPreviewReady(true);
    const departmentMap: Record<string, "roads" | "electricity" | "sanitation" | "water"> = {
  Roads: "roads",
  Electricity: "electricity",
  Sanitation: "sanitation",
  "Water Supply": "water",
};

setValue(
  "department",
  departmentMap[response.preview.department] ?? "roads",
  { shouldValidate: true }
);

setValue(
  "description",
  response.preview.description,
  { shouldValidate: true }
);

    toast.success("AI Preview Generated");

  }

  catch (error: any) {

    console.error(error);

    toast.error(

      error.message ||

      "Preview generation failed."

    );

  }

  finally {

    setPreviewLoading(false);

  }

}
async function generateVoicePreview() {

  try {

    if (!audio) {

      toast.error("Please record or upload an audio file.");

      return;

    }

    if (!image) {

      toast.error("Please upload a complaint image.");

      return;

    }

    if (!latitude || !longitude) {

      toast.error("Location not available.");

      return;

    }

    setPreviewLoading(true);

    const formData = new FormData();

    formData.append("audio", audio);

    formData.append("image", image);

    formData.append("language", "English");

    formData.append("latitude", latitude);

    formData.append("longitude", longitude);

    const response = await voicePreview(formData);

    if (response.success) {

      setPreviewData(response.preview);

      setPreviewReady(true);

      // Fill the hidden description so submit can use it
      const departmentMap: Record<string, "roads" | "electricity" | "sanitation" | "water"> = {
  Roads: "roads",
  Electricity: "electricity",
  Sanitation: "sanitation",
  "Water Supply": "water",
};

setValue(
  "department",
  departmentMap[response.preview.department] ?? "roads",
  { shouldValidate: true }
);

setValue(
  "description",
  response.preview.description,
  { shouldValidate: true }
);

      toast.success("Voice AI Preview Generated");

    }

  }

  catch (error: any) {

    console.error(error);

    toast.error(

      error.message ||

      "Voice preview failed."

    );

  }

  finally {

    setPreviewLoading(false);

  }

}

  return (
    <div>
      <PageHeader
        title="File a complaint"
        description="Tell us what's wrong. We'll route it to the right department automatically."
      />

      {/* Channel toggle */}
      <div className="mb-6 grid max-w-sm grid-cols-2 gap-2 rounded-xl bg-muted p-1">
        {(
          [
            { key: 'text', label: 'Type it', icon: Type },
            { key: 'voice', label: 'Speak it', icon: Mic },
          ] as const
        ).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setChannel(key)}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-all',
              channel === key
                ? 'bg-card text-primary shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
            aria-pressed={channel === key}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      
  <form
  onSubmit={handleSubmit(
    onSubmit,
    (errors) => {
      console.log("FORM ERRORS", errors);
    }
  )}
  className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]"
  noValidate
>
        <div className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
          {channel === 'voice' && (
            <VoiceRecorder

    audio={audio}

    setAudio={setAudio}

    onTranscribe={(text) => {

        setValue("description", text, {

            shouldValidate: true,

        });

        toast.success("Voice complaint transcribed.");

    }}

/>
          )}{channel === 'text' && (
<>        

          {/* Department */}
          <Field
            label="Department"
            htmlFor="department"
            error={errors.department?.message}
            required
            hint="Not sure? Pick the closest — staff can re-route if needed."
          >
            <SelectField
              id="department"
              placeholder="Choose a department"
              hasError={!!errors.department}
              {...register('department', {
                onChange: () => setValue('category', ''),
              })}
            >
              {departments.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </SelectField>
          </Field>

          {/* Category */}
          <Field
            label="Category"
            htmlFor="category"
            error={errors.category?.message}
            required
          >
            <SelectField
              id="category"
              placeholder={
                department ? 'Choose a category' : 'Select a department first'
              }
              disabled={!department}
              hasError={!!errors.category}
              {...register('category')}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectField>
          </Field>

          {/* Title */}
          <Field
            label="Title"
            htmlFor="title"
            error={errors.title?.message}
            required
          >
            <TextField
              id="title"
              placeholder="e.g. Street light not working on Lake View Road"
              hasError={!!errors.title}
              {...register('title')}
            />
          </Field>

          {/* Description */}
          <Field
            label="Describe the issue"
            htmlFor="description"
            error={errors.description?.message}
            required
          >
            <Textarea
              id="description"
              rows={5}
              placeholder="Share what's happening, since when, and how it's affecting you."
              className="resize-none bg-card"
              aria-invalid={!!errors.description}
              {...register('description')}
            />
            
          </Field> 
 </>)}
         {/* Complaint Image */}

<Field
  label="Complaint Image"
  htmlFor="image"
  required
>

  <input

    id="image"

    type="file"

    accept="image/*"

    className="block w-full rounded-lg border border-border p-2"

    onChange={(e) => {

      if (e.target.files?.length) {

        setImage(e.target.files[0]);

      }

    }}

  />

</Field>

{/* GPS */}

<Field
  label="Latitude"
  htmlFor="latitude"
>

  <TextField

    id="latitude"

    value={latitude}

    readOnly

  />

</Field>

<Field
  label="Longitude"
  htmlFor="longitude"
>

  <TextField

    id="longitude"

    value={longitude}

    readOnly

  />

</Field>

<Button

  type="button"

  variant="outline"

  onClick={() => {

    navigator.geolocation.getCurrentPosition(

      (position) => {

        setLatitude(position.coords.latitude.toString());

        setLongitude(position.coords.longitude.toString());

        toast.success("Location Updated");

      },

      () => {

        toast.error("Unable to fetch location.");

      }

    );

  }}

>

  <MapPin className="mr-2 h-4 w-4" />

  Use Current Location

</Button>
        </div>

        {/* Sidebar: priority + submit */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground">Priority</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              How urgent is this?
            </p>
            <Controller
              control={control}
              name="priority"
              render={({ field }) => (
                <div className="mt-3 space-y-2">
                  {PRIORITY_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={cn(
                        'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors',
                        field.value === opt.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/30'
                      )}
                    >
                      <input
                        type="radio"
                        className="mt-0.5 size-4 accent-primary"
                        checked={field.value === opt.value}
                        onChange={() => field.onChange(opt.value)}
                      />
                      <span>
                        <span className="block text-sm font-semibold text-foreground">
                          {opt.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {opt.hint}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            />
          </div>

          <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Sparkles className="size-4" />
              Before you submit
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-primary/80">
              You&rsquo;ll get a reference number and a live status pipeline to
              track your complaint end to end.
            </p>
          </div>
          <Button
  type="button"
  variant="secondary"
  className="mb-3 w-full"
  onClick={generatePreview}
  disabled={previewLoading}
>
  {previewLoading ? (
    <>
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Generating Preview...
    </>
  ) : (
    <>
      <Sparkles className="mr-2 h-4 w-4" />
      Generate AI Preview
    </>
  )}
</Button>
{/* ================= AI Preview ================= */}

{previewReady && previewData && (

  <div className="rounded-xl border border-green-300 bg-green-50 p-4 mb-4">

  <h3 className="text-xl font-bold text-green-700 mb-4">
    🤖 AI Preview
  </h3>

  <div className="space-y-3 text-gray-900">

    <div>
      <span className="font-bold">Department :</span>{" "}
      {previewData.department}
    </div>

    <div>
      <span className="font-bold">Complaint Type :</span>{" "}
      {previewData.complaintType}
    </div>

    <div>
      <span className="font-bold">Description :</span>
      <p className="mt-1 text-gray-800">
        {previewData.description}
      </p>
    </div>

    <div>
      <span className="font-bold">Latitude :</span>{" "}
      {previewData.latitude}
    </div>

    <div>
      <span className="font-bold">Longitude :</span>{" "}
      {previewData.longitude}
    </div>

  </div>

</div>

)}
          <Button
            type="submit"
            size="lg"
            className="h-12 w-full text-sm font-semibold"
            disabled={isSubmitting}
          >
            <Send className="size-4" />
            Submit complaint
          </Button>
          {/* TODO: backend integration — POST /complaints */}
        </aside>
      </form>
    </div>
  );
}

function VoiceRecorder({

  audio,

  onTranscribe,

  setAudio,

}: {

  audio: File | null;

  onTranscribe: (text: string) => void;

  setAudio: (file: File) => void;

}) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'processing'>(
    'idle'
  );
  const [seconds, setSeconds] = useState(0);
  const [mediaRecorder, setMediaRecorder] =
  useState<MediaRecorder | null>(null);

const [audioChunks, setAudioChunks] =
  useState<Blob[]>([]);

  useEffect(() => {
    if (status !== 'recording') return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  const stop = () => {

    if (!mediaRecorder) return;

    setStatus("processing");

    mediaRecorder.stop();

    mediaRecorder.stream
        .getTracks()
        .forEach(track => track.stop());

};

  

  return (
    <div className="rounded-2xl border border-dashed border-gold/40 bg-gold/5 p-5 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-gold/15 text-gold">
        {status === 'processing' ? (
          <Loader2 className="size-7 animate-spin" />
        ) : (
          <Mic className={cn('size-7', status === 'recording' && 'animate-pulse')} />
        )}
      </div>
      <p className="mt-3 text-sm font-semibold text-foreground">
        {status === 'idle' && 'Record your complaint'}
        {status === 'recording' && `Recording… 0:${String(seconds).padStart(2, '0')}`}
        {status === 'processing' && 'Transcribing your note…'}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {status === 'idle'
          ? 'Speak naturally — we’ll transcribe it into the form.'
          : 'A demo transcription will fill the description below.'}
      </p>
      <div className="mt-4">
        {status === 'recording' ? (
          <Button type="button" variant="destructive" onClick={stop}>
            <Square className="size-4" />
            Stop & transcribe
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={status === 'processing'}
            onClick={async () => {

    const stream = await navigator.mediaDevices.getUserMedia({

        audio: true

    });

    const recorder = new MediaRecorder(stream);

    const chunks: Blob[] = [];

    recorder.ondataavailable = (event) => {

        chunks.push(event.data);

    };

    recorder.onstop = () => {

        const blob = new Blob(

            chunks,

            {

                type: "audio/webm"

            }

        );

        const file = new File(

            [blob],

            "voice.webm",

            {

                type: "audio/webm"

            }

        );

        setAudio(file);
        setStatus("idle");
setSeconds(0);

    };

    recorder.start();

    setMediaRecorder(recorder);

    setStatus("recording");

}}
          >
            <Mic className="size-4" />
            Start recording
          </Button>
          
        )}
      </div>
      <div className="my-4 flex items-center gap-3">

    <div className="h-px flex-1 bg-border" />

    <span className="text-xs text-muted-foreground">

        OR

    </span>

    <div className="h-px flex-1 bg-border" />

</div>

<label className="block">

    <span className="mb-2 block text-sm font-medium">

        Upload Audio File

    </span>

    <input

        type="file"

        accept=".mp3,.wav,.m4a,.webm,.ogg,audio/*"

        className="block w-full rounded-lg border border-border p-2"

        onChange={(e) => {

            const file = e.target.files?.[0];

            if (!file) return;

            setAudio(file);

            toast.success("Audio file selected.");

        }}

    />

</label>

{audio && (

<div className="mt-4 rounded-lg border p-3">

    <p className="font-semibold">

        Selected Audio

    </p>

    <p className="text-sm text-muted-foreground">

        {audio.name}

    </p>

    <audio

        controls

        src={URL.createObjectURL(audio)}

        className="mt-3 w-full"

    />

</div>

)}
    </div>
  );
}

export default function NewComplaintPage() {
  return (
    <Suspense fallback={null}>
      <NewComplaintInner />
    </Suspense>
  );
}
