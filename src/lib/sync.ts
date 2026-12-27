import { createClient } from '@supabase/supabase-js';
import type { Message } from '../types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const supabase = url && key ? createClient(url, key) : null;

/** بدون مفاتيح Supabase تعمل المزامنة بين تبويبات نفس المتصفح فقط */
export const isLocalMode = !supabase;

export interface Link { send(m: Message): void; close(): void }

export function connect(room: string, onMessage: (m: Message) => void, onReady: (ok: boolean) => void): Link {
  if (!supabase) {
    const bc = new BroadcastChannel(`tahadi-${room}`);
    bc.onmessage = (e) => onMessage(e.data as Message);
    onReady(true);
    return { send: (m) => bc.postMessage(m), close: () => bc.close() };
  }
  let ready = false;
  const channel = supabase.channel(`tahadi-${room}`);
  channel
    .on('broadcast', { event: 'msg' }, ({ payload }) => onMessage(payload as Message))
    .subscribe((status) => {
      ready = status === 'SUBSCRIBED';
      onReady(ready);
    });
  return {
    send: (m) => { if (ready) void channel.send({ type: 'broadcast', event: 'msg', payload: m }); },
    close: () => { void supabase.removeChannel(channel); },
  };
}
