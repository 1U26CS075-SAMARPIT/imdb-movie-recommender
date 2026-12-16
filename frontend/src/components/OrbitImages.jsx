import './OrbitImages.css';

const PLACEHOLDER = '/placeholder-movie.svg';

function OrbitImages({
  images = [],
  shape = 'ellipse',
  radiusX = 220,
  radiusY = 70,
  rotation = -8,
  duration = 30,
  itemSize = 84,
  depth = 0.6,
  showPath = false,
  centerContent = null,
}) {
  const count = images.length || 1;
  const motionPath = shape === 'circle'
    ? `circle(${radiusX}px)`
    : `ellipse(${radiusX}px ${radiusY}px)`;

  return (
    <div
      className="orbit-images-wrapper"
      style={{
        '--orbit-depth': depth,
        '--orbit-tilt': `${rotation}deg`,
      }}
    >
      <div className="orbit-tilt">
        {showPath && <div className="orbit-ring" style={{ width: radiusX * 2, height: radiusY * 2 }} />}
        {images.map((src, index) => (
          <div
            key={`${src}-${index}`}
            className="orbit-item"
            style={{
              width: `${itemSize}px`,
              height: `${Math.round(itemSize * 1.35)}px`,
              offsetPath: motionPath,
              offsetDistance: `${(index / count) * 100}%`,
              animationDuration: `${duration}s`,
              animationDelay: `-${(index / count) * duration}s`,
            }}
          >
            <img
              src={src || PLACEHOLDER}
              alt=""
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = PLACEHOLDER;
              }}
            />
          </div>
        ))}
      </div>
      {centerContent && <div className="orbit-center">{centerContent}</div>}
    </div>
  );
}

export default OrbitImages;