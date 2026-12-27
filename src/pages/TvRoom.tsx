import { useEffect, useRef } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { useAudioUnlock, useTvScale } from '../components';
import { useTvRoom } from '../lib/game';
import { sounds } from '../lib/sounds';

export type TvContext = ReturnType<typeof useTvRoom> & { room: string };

/** يبقى الاتصال حياً عند الانتقال من الربط إلى شاشة اللعب */
function Room({ room }: { room: string }) {
  const tv = useTvRoom(room);
  const { event, running, timeLeft } = tv.state;
  const lastEvent = useRef(event.id);
  useTvScale();
  useAudioUnlock();

  useEffect(() => {
    if (event.id !== lastEvent.current && event.kind !== 'none') sounds[event.kind]();
    lastEvent.current = event.id;
  }, [event]);

  useEffect(() => {
    if (running && timeLeft > 0 && timeLeft <= 5) sounds.tick();
  }, [running, timeLeft]);

  return <Outlet context={{ ...tv, room } satisfies TvContext} />;
}

export default function TvRoom() {
  const { roomCode = '' } = useParams();
  return <Room key={roomCode} room={roomCode} />;
}
