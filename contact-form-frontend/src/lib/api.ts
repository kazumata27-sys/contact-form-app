const API_URL = import.meta.env.VITE_API_URL || "";

function getHeaders(contentType?: string): HeadersInit {
  const headers: Record<string, string> = {};
  if (contentType) headers["Content-Type"] = contentType;
  return headers;
}

export interface Contact {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ContactCreate {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactListResponse {
  contacts: Contact[];
  total: number;
}

export async function createContact(data: ContactCreate): Promise<Contact> {
  const res = await fetch(`${API_URL}/api/contacts`, {
    method: "POST",
    headers: getHeaders("application/json"),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create contact");
  return res.json();
}

export async function listContacts(skip = 0, limit = 50): Promise<ContactListResponse> {
  const res = await fetch(`${API_URL}/api/contacts?skip=${skip}&limit=${limit}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Failed to fetch contacts");
  return res.json();
}

export async function getContact(id: number): Promise<Contact> {
  const res = await fetch(`${API_URL}/api/contacts/${id}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Failed to fetch contact");
  return res.json();
}

export async function markAsRead(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/api/contacts/${id}/read`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Failed to mark as read");
}

export async function markAsUnread(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/api/contacts/${id}/unread`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Failed to mark as unread");
}

export async function deleteContact(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/api/contacts/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete contact");
}
