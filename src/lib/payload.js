import config from '@payload-config'
import { getPayload } from 'payload'

/** Instance Payload untuk dipakai di server component, server action, dan route handler. */
export async function getPayloadClient() {
  return getPayload({ config: await config })
}
