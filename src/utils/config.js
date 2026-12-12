// Mode mandiri (default): materi dari backend sendiri, identitas anonim per perangkat.
// Set VITE_CONTENT_PROVIDER=lms untuk dipakai di dalam Dicoding Classroom seperti sebelumnya.
export const STANDALONE = import.meta.env?.VITE_CONTENT_PROVIDER !== "lms";
