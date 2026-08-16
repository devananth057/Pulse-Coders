const API_URL = "http://localhost:5000/api/complaints";

// Manual Preview
export async function manualPreview(formData: FormData) {
  const response = await fetch(`${API_URL}/manual/preview`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Manual preview failed");
  }

  return response.json();
}

// Voice Preview
export async function voicePreview(formData: FormData) {
  const response = await fetch(`${API_URL}/voice/preview`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Voice preview failed");
  }

  return response.json();
}

// Final Submit
export async function submitComplaint(formData: FormData) {

  const response = await fetch("http://localhost:5000/api/complaints/submit", {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  console.log("Submit Response:", data);

  if (!response.ok) {
    throw new Error(data.message || "Complaint submission failed");
  }

  return data;
}

export async function getComplaintById(id: string) {

  const response = await fetch(

    `http://localhost:5000/api/complaints/${id}`

  );

  const data = await response.json();

  if (!response.ok) {

    throw new Error(

      data.message ||

      "Unable to fetch complaint"

    );

  }

  return data;

}

// Start Work
export async function startComplaint(id: string) {

  const response = await fetch(

    `http://localhost:5000/api/complaints/${id}/start`,

    {

      method: "PUT",

    }

  );

  const data = await response.json();

  if (!response.ok) {

    throw new Error(

      data.message || "Unable to start complaint"

    );

  }

  return data;

}

// Upload Resolution Image
export async function submitVerification(

  id: string,

  formData: FormData

) {

  const response = await fetch(

    `http://localhost:5000/api/complaints/${id}/verification`,

    {

      method: "PUT",

      body: formData,

    }

  );

  const data = await response.json();

  if (!response.ok) {

    throw new Error(

      data.message || "Unable to submit verification"

    );

  }

  return data;

}

// Citizen Approves
export async function approveComplaint(id: string) {

  const response = await fetch(

    `http://localhost:5000/api/complaints/${id}/approve`,

    {

      method: "PUT",

    }

  );

  const data = await response.json();

  if (!response.ok) {

    throw new Error(

      data.message || "Unable to approve complaint"

    );

  }

  return data;

}

// Citizen Rejects
export async function reopenComplaint(

  id: string,

  reason: string

) {

  const response = await fetch(

    `http://localhost:5000/api/complaints/${id}/reopen`,

    {

      method: "PUT",

      headers: {

        "Content-Type": "application/json",

      },

      body: JSON.stringify({

        reason,

      }),

    }

  );

  const data = await response.json();

  if (!response.ok) {

    throw new Error(

      data.message || "Unable to reopen complaint"

    );

  }

  return data;

}