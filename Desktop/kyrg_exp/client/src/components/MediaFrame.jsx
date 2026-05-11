export function MediaFrame({
  src,
  alt,
  ratio = "16/10",
  className = "",
  frameClass = "",
  imgClassName = "",
  priority = false,
}) {
  return (
    <div
      className={`media-frame ${frameClass} ${className}`.trim()}
      style={{ "--media-ratio": ratio }}
    >
      <img
        src={src}
        alt={alt}
        className={`media-frame__img ${imgClassName}`.trim()}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
      <span className="media-frame__grain" aria-hidden />
    </div>
  );
}
