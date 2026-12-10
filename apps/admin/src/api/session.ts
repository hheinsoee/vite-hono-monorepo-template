import { apiFetch } from '../lib/api.js'

export interface MeResponse {
  userId: string
  name?: string
  email?: string
}

export interface UploadTicketInput {
  contentType: string
  extension?: string
}

export interface UploadTicket {
  key: string
  uploadUrl: string
  publicUrl: string
}

export function getMe(): Promise<MeResponse> {
  return apiFetch<MeResponse>('/v1/me')
}

/** Returns a pre-signed PUT URL; the caller uploads bytes straight to
 * storage, then uses `publicUrl` to display the result. */
export function createUploadTicket(input: UploadTicketInput): Promise<UploadTicket> {
  return apiFetch<UploadTicket>('/v1/uploads', { method: 'POST', body: input })
}
