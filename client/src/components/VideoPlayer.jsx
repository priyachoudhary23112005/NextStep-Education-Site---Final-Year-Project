export default function VideoPlayer({ youtubeId, title }) {
  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl bg-black">
      <iframe
        src={`https://www.youtube.com/embed/${youtubeId}?autoplay=0&rel=0&modestbranding=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  )
}