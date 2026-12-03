// Tells the user when it is safe to go offline.
export default function SaveStatus({ images }) {
  if (!images || images.saved >= images.total) return null;
  return (
    <span className="save-status" role="status">
      {images.isRunning ? 'Saving' : 'Saved'} {images.saved}/{images.total}
    </span>
  );
}
