import { MusicTrack } from '@core/models';

/**
 * Songs that come with the app (public/music). They are original: composed and synthesized by
 * scripts/music/compose.py, without samples, so they can be used and shared freely.
 * With Supabase the list comes from the `music_tracks` table and the files from the `music` bucket.
 */
export const MUSIC_TRACKS: readonly MusicTrack[] = [
  {
    id: 'manana-en-la-cocina', title: 'Mañana en la cocina', mood: 'Alegre', emoji: '🍳', duration: 46,
    description: 'Marimba y acordes suaves para empezar el día.', tags: ['desayuno', 'alegre', 'marimba'],
    url: 'music/manana-en-la-cocina.mp3',
  },
  {
    id: 'mercado-fresco', title: 'Mercado fresco', mood: 'Con energía', emoji: '🥬', duration: 40,
    description: 'Ritmo movido para ordenar las compras.', tags: ['compras', 'energía', 'rápida'],
    url: 'music/mercado-fresco.mp3',
  },
  {
    id: 'sopa-a-fuego-lento', title: 'Sopa a fuego lento', mood: 'Tranquila', emoji: '🍲', duration: 50,
    description: 'Piano eléctrico relajado, para cocinar sin apuro.', tags: ['relajante', 'tranquila', 'piano', 'lofi'],
    url: 'music/sopa-a-fuego-lento.mp3',
  },
  {
    id: 'hora-del-almuerzo', title: 'Hora del almuerzo', mood: 'Animada', emoji: '🥗', duration: 43,
    description: 'Cuerdas punteadas y un ritmo con sabor a bossa.', tags: ['almuerzo', 'animada', 'guitarra'],
    url: 'music/hora-del-almuerzo.mp3',
  },
  {
    id: 'ordenando-la-despensa', title: 'Ordenando la despensa', mood: 'Para concentrarse', emoji: '🫙', duration: 51,
    description: 'Campanitas y fondo suave, sin batería.', tags: ['concentración', 'calma', 'campanas'],
    url: 'music/ordenando-la-despensa.mp3',
  },
  {
    id: 'postre-de-frutas', title: 'Postre de frutas', mood: 'Divertida', emoji: '🍓', duration: 37,
    description: 'Caja musical juguetona para terminar con algo dulce.', tags: ['postre', 'divertida', 'caja musical'],
    url: 'music/postre-de-frutas.mp3',
  },
];
